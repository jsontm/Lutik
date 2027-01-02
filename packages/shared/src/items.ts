import type {
  ClassId,
  CoreStatKey,
  EquipmentMap,
  GearDifficultyTier,
  GearSourcePillar,
  ItemInstance,
  ItemTemplate,
  JobTier,
  LegendaryAspectId,
  Rarity,
  SetBonusId,
  StatBlock
} from './types.js';

export const MAX_BANK_SIZE = 60;

export interface LegendaryAspectDef {
  id: LegendaryAspectId;
  name: string;
  shortLabel: string;
  description: string;
}

export const LEGENDARY_ASPECTS: Record<LegendaryAspectId, LegendaryAspectDef> = {
  aspect_counter_wave: {
    id: 'aspect_counter_wave',
    name: 'Aspect of Aegis Retribution',
    shortLabel: 'Aegis Retribution',
    description: 'Blocking or taking a hit while shielded unleashes a 150% golden nova (2.2t radius, 4s CD).'
  },
  aspect_frost_wake: {
    id: 'aspect_frost_wake',
    name: "Aspect of Rimewalker's Wake",
    shortLabel: "Rimewalker's Wake",
    description: 'Blink and Roll shatter a 135% frost nova at your landing tile (2.3t radius).'
  },
  aspect_venom_crits: {
    id: 'aspect_venom_crits',
    name: 'Aspect of Venomous Precision',
    shortLabel: 'Venomous Precision',
    description: 'Critical hits trigger a 1.8t venom burst dealing +35% bonus poison damage to nearby foes.'
  },
  aspect_vampiric_edge: {
    id: 'aspect_vampiric_edge',
    name: 'Aspect of the Sanguine Reaver',
    shortLabel: 'Sanguine Reaver',
    description: 'Every attack and ability restores 8% of damage dealt as Health.'
  },
  aspect_arcane_echo: {
    id: 'aspect_arcane_echo',
    name: 'Aspect of Starlight Echo',
    shortLabel: 'Starlight Echo',
    description: 'Offensive abilities have a 30% chance to refund 50% MP and cut 1.5s off cooldown.'
  },
  aspect_swift_slayer: {
    id: 'aspect_swift_slayer',
    name: 'Aspect of Rift Momentum',
    shortLabel: 'Rift Momentum',
    description: 'Slaying a monster grants Slayer Rush (+20% Move Speed and +15% ATK/MAG for 6s).'
  },
  aspect_siphon_ward: {
    id: 'aspect_siphon_ward',
    name: 'Aspect of the Siphon Ward',
    shortLabel: 'Siphon Ward',
    description: 'Triggering an Elemental or Party Combo grants a 12% Max HP protective ward for 8s.'
  },
  aspect_thermal_echo: {
    id: 'aspect_thermal_echo',
    name: 'Aspect of Thermal Echo',
    shortLabel: 'Thermal Echo',
    description: 'Fire and Frost abilities deal +18% bonus damage to Chilled or Burning enemies.'
  },
  aspect_hemorrhage: {
    id: 'aspect_hemorrhage',
    name: 'Aspect of Crimson Hemorrhage',
    shortLabel: 'Hemorrhage',
    description: 'Melee abilities inflict Bleeding for 6s and deal +16% damage against Bleeding foes.'
  },
  aspect_sanctuary_aegis: {
    id: 'aspect_sanctuary_aegis',
    name: 'Aspect of Sanctuary Aegis',
    shortLabel: 'Sanctuary Aegis',
    description: 'Healing or shielding abilities restore 10% extra HP to nearby party allies.'
  },
  aspect_venom_bloom: {
    id: 'aspect_venom_bloom',
    name: 'Aspect of Venom Bloom',
    shortLabel: 'Venom Bloom',
    description: 'Poisoned enemies suffer +14% damage from all your ranged and shadow abilities.'
  },
  aspect_deadeye_surge: {
    id: 'aspect_deadeye_surge',
    name: 'Aspect of Deadeye Surge',
    shortLabel: 'Deadeye Surge',
    description: 'Landing a critical hit against an Exposed or far enemy (5+ tiles) refunds 1.2s cooldown.'
  }
};

export const LEGENDARY_ASPECT_IDS = Object.keys(LEGENDARY_ASPECTS) as LegendaryAspectId[];

export function rollLegendaryAspect(rng: () => number = Math.random): LegendaryAspectId {
  return LEGENDARY_ASPECT_IDS[Math.floor(rng() * LEGENDARY_ASPECT_IDS.length)] ?? 'aspect_vampiric_edge';
}

export function hasEquippedAspect(equipment: EquipmentMap, aspectId: LegendaryAspectId): boolean {
  for (const item of Object.values(equipment)) {
    if (item && item.legendaryAspect === aspectId) return true;
  }
  return false;
}

export interface SetBonusTier {
  pieces: number;
  label: string;
  stats: StatBlock;
  shieldPowerPct?: number;
  cooldownReduction?: number;
  critDamageBonus?: number;
  moveSpeedBonus?: number;
  gatherXpBonus?: number; // e.g. 0.20 = +20% skilling XP
  doubleGatherChance?: number; // e.g. 0.25 = +25% bonus catch/log chance
  damageReductionPct?: number; // e.g. 0.06 = 6% flat damage mitigation
  healPowerPct?: number; // e.g. 0.15 = +15% heal strength
  aoeRadiusBonus?: number; // e.g. 0.45 = +0.45 tiles AoE radius
  lifeLeechOnCrit?: number; // e.g. 0.08 = leech 8% of crit damage as HP
  passiveHpRegen?: number; // e.g. 5 = +5 passive HP regen per tick
}

export interface SetBonusDef {
  id: SetBonusId;
  name: string;
  color: string;
  /** Organic equip level — does not have to sit on exact multiples of 10 */
  reqLevel: number;
  category: 'combat' | 'skilling';
  sourcePillar: GearSourcePillar;
  /** Effort/difficulty tier: harder-to-earn or craft sets punch above their level */
  difficulty: GearDifficultyTier;
  roleTag: string;
  howToObtain: string;
  pieceIds: string[];
  tiers: SetBonusTier[];
}

export const SET_BONUS_DEFS: Record<SetBonusId, SetBonusDef> = {
  slime_touched: {
    id: 'slime_touched',
    name: 'Slime-Touched Vitality',
    color: '#34d399',
    reqLevel: 3,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'accessible',
    roleTag: 'HP Regen & Heal Sustain (2pc Micro)',
    howToObtain: 'Drops from Emerald Slimes in Whispering Meadows',
    pieceIds: ['slime_gel_ring', 'slime_spongy_boots'],
    tiers: [
      {
        pieces: 2,
        label: '+35 Max HP, +4 HP Regen/tick, +12% Heal Power',
        stats: { maxHp: 35 },
        passiveHpRegen: 4,
        healPowerPct: 0.12
      }
    ]
  },
  boarhide_bruiser: {
    id: 'boarhide_bruiser',
    name: 'Boarhide Bruiser',
    color: '#d97706',
    reqLevel: 4,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'accessible',
    roleTag: 'Melee Power & Scrapper Toughness',
    howToObtain: 'Drops from Wild Boars & Briar Brutes in Meadows / Briarwood',
    pieceIds: ['boarhide_vest', 'boarhide_bracers', 'boar_tusk_amulet'],
    tiers: [
      {
        pieces: 2,
        label: '+8 ATK, +45 Max HP, +4% Dmg Reduction',
        stats: { attack: 8, maxHp: 45 },
        damageReductionPct: 0.04
      },
      {
        pieces: 3,
        label: '+10 ATK, +5% Crit, +6% Crit Life Leech',
        stats: { attack: 10, critChance: 5 },
        lifeLeechOnCrit: 0.06
      }
    ]
  },
  crypt_warden: {
    id: 'crypt_warden',
    name: 'Crypt Warden',
    color: '#f59e0b',
    reqLevel: 15,
    category: 'combat',
    sourcePillar: 'pq_dungeon',
    difficulty: 'challenge',
    roleTag: 'Dungeon Tank & Shield Bruiser',
    howToObtain: "Moonlit Crypt PQ & Lutik's Crypt Warden Boss",
    pieceIds: ['warden_plate', 'crown_of_embers', 'crypt_warden_cloak', 'crypt_gauntlets'],
    tiers: [
      { pieces: 2, label: '+12 DEF, +65 Max HP', stats: { defense: 12, maxHp: 65 } },
      {
        pieces: 3,
        label: '+14 ATK, +10% Crit, +15% Shield Power',
        stats: { attack: 14, critChance: 10 },
        shieldPowerPct: 0.15
      }
    ]
  },
  oak_acolyte: {
    id: 'oak_acolyte',
    name: 'Runewoven Acolyte',
    color: '#60a5fa',
    reqLevel: 5,
    category: 'combat',
    sourcePillar: 'crafting',
    difficulty: 'accessible',
    roleTag: 'Spell AoE Radius, MP & Cooldowns',
    howToObtain: 'Crafted via Crafting / Forge (Oak Logs, Spun Flax & Rune Essence) & Era 1 drops',
    pieceIds: ['oak_runecowl', 'oak_rune_vestment', 'oak_rune_wraps', 'oak_focus_charm'],
    tiers: [
      {
        pieces: 2,
        label: '+10 MAG, +55 Max MP, -7% Cooldowns',
        stats: { magic: 10, maxMp: 55 },
        cooldownReduction: 0.07
      },
      {
        pieces: 3,
        label: '+12 MAG, +0.45t AoE Radius, +15% Heal Power',
        stats: { magic: 12 },
        aoeRadiusBonus: 0.45,
        healPowerPct: 0.15
      }
    ]
  },
  starlight_arcana: {
    id: 'starlight_arcana',
    name: 'Starlight Arcana',
    color: '#67e8f9',
    reqLevel: 16,
    category: 'combat',
    sourcePillar: 'boss_raid',
    difficulty: 'challenge',
    roleTag: 'High-Crit Arcane Caster',
    howToObtain: 'Elder Blightwood, Crypt Warden, Abyssal Archlich & Runecrafting',
    pieceIds: [
      'archlich_scepter',
      'starlight_arcana_hat',
      'starlight_arcana_robe',
      'starlight_mantle',
      'astral_gloves',
      'starlight_pendant'
    ],
    tiers: [
      { pieces: 2, label: '+16 MAG, +80 Max MP', stats: { magic: 16, maxMp: 80 } },
      {
        pieces: 3,
        label: '+10% Crit, -10% Cooldowns, +15% Crit Dmg',
        stats: { critChance: 10 },
        cooldownReduction: 0.1,
        critDamageBonus: 0.15
      }
    ]
  },
  briarstalker: {
    id: 'briarstalker',
    name: 'Briarstalker Hunt',
    color: '#4ade80',
    reqLevel: 9,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Ranger Kiting, Crit & Cooldowns',
    howToObtain: 'Briarwood Forest monsters, Regional Boss & Frontier quests',
    pieceIds: ['briarstalker_hood', 'briarstalker_jerkin', 'briarstalker_boots', 'briarstalker_quiver'],
    tiers: [
      { pieces: 2, label: '+10 ATK, +7% Crit, +5% Move Speed', stats: { attack: 10, critChance: 7 }, moveSpeedBonus: 0.05 },
      {
        pieces: 3,
        label: '+14 ATK, +12% Crit Dmg, -8% Cooldowns',
        stats: { attack: 14 },
        critDamageBonus: 0.12,
        cooldownReduction: 0.08
      }
    ]
  },
  wolf_stalker: {
    id: 'wolf_stalker',
    name: 'Timberwolf Fang',
    color: '#94a3b8',
    reqLevel: 12,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Attack Speed, Mobility & Crit Leech',
    howToObtain: 'Drops from Timber Wolves & Briar Spiders in Briarwood',
    pieceIds: ['wolf_pelt_cloak', 'wolf_fang_gloves', 'wolf_stride_boots'],
    tiers: [
      {
        pieces: 2,
        label: '+8 Speed, +6% Crit, +6% Move Speed',
        stats: { speed: 8, critChance: 6 },
        moveSpeedBonus: 0.06
      },
      {
        pieces: 3,
        label: '+12 ATK, +10% Crit Life Leech, +10% Crit Dmg',
        stats: { attack: 12 },
        lifeLeechOnCrit: 0.1,
        critDamageBonus: 0.1
      }
    ]
  },
  bronze_bulwark: {
    id: 'bronze_bulwark',
    name: 'Forged Bronze Bulwark',
    color: '#fbbf24',
    reqLevel: 13,
    category: 'combat',
    sourcePillar: 'crafting',
    difficulty: 'contested',
    roleTag: 'Heavy Fortress Tank & Mitigation',
    howToObtain: 'Smithed at Valenhold Forge (Bronze & Iron Bars)',
    pieceIds: ['bronze_bulwark_helm', 'bronze_bulwark_plate', 'bronze_bulwark_greaves', 'bronze_bulwark_shield'],
    tiers: [
      {
        pieces: 2,
        label: '+16 ATK, +15 DEF, +80 Max HP, +6% Dmg Reduction',
        stats: { attack: 16, defense: 15, maxHp: 80 },
        damageReductionPct: 0.06
      },
      {
        pieces: 3,
        label: '+18 ATK, +12 DEF, +22% Shield Power, +5 HP Regen/tick',
        stats: { attack: 18, defense: 12 },
        shieldPowerPct: 0.22,
        passiveHpRegen: 5
      }
    ]
  },
  goblin_cutthroat: {
    id: 'goblin_cutthroat',
    name: 'Goblin Cutthroat',
    color: '#f87171',
    reqLevel: 22,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Glass-Cannon Crit Burst & Haste',
    howToObtain: 'Drops from Goblin Footmen & Goblin Raiders in Briarwood / Ruins',
    pieceIds: ['cutthroat_bandana', 'cutthroat_gloves', 'cutthroat_signet'],
    tiers: [
      {
        pieces: 2,
        label: '+11% Crit, +12% Crit Dmg, +7% Move Speed',
        stats: { critChance: 11 },
        critDamageBonus: 0.12,
        moveSpeedBonus: 0.07
      },
      {
        pieces: 3,
        label: '+14 ATK, +8 Speed, +18% Crit Dmg',
        stats: { attack: 14, speed: 8 },
        critDamageBonus: 0.18
      }
    ]
  },
  hearthstone_chef: {
    id: 'hearthstone_chef',
    name: 'Hearthstone Chef',
    color: '#fb923c',
    reqLevel: 9,
    category: 'skilling',
    sourcePillar: 'crafting',
    difficulty: 'accessible',
    roleTag: 'Cooking / Gathering + Healer Micro (2pc)',
    howToObtain: 'Crafted at Valenhold Forge (Oak Logs & Bronze Bars)',
    pieceIds: ['chef_hearth_apron', 'chef_spice_amulet'],
    tiers: [
      {
        pieces: 2,
        label: '+22% Skilling XP, +20% Double Gather, +25% Heal Power, +5 HP Regen',
        stats: {},
        gatherXpBonus: 0.22,
        doubleGatherChance: 0.2,
        healPowerPct: 0.25,
        passiveHpRegen: 5
      }
    ]
  },
  ashen_raider: {
    id: 'ashen_raider',
    name: 'Ashen Warband',
    color: '#ef4444',
    reqLevel: 44,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'challenge',
    roleTag: 'Heavy AoE Cleave, Mitigation & Leech',
    howToObtain: 'Drops from Ashen Orcs, Crypt Dreadblades & Ashen Golems',
    pieceIds: ['ashen_warhelm', 'ashen_warplate', 'ashen_warboots', 'ashen_war_ring'],
    tiers: [
      {
        pieces: 2,
        label: '+14 ATK, +100 Max HP, +0.40t AoE Radius',
        stats: { attack: 14, maxHp: 100 },
        aoeRadiusBonus: 0.4
      },
      {
        pieces: 3,
        label: '+16 DEF, +8% Dmg Reduction, +9% Crit Life Leech',
        stats: { defense: 16 },
        damageReductionPct: 0.08,
        lifeLeechOnCrit: 0.09
      },
      {
        pieces: 4,
        label: '+20 ATK, +15% Crit Dmg, +0.60t Extra AoE Radius',
        stats: { attack: 20 },
        critDamageBonus: 0.15,
        aoeRadiusBonus: 0.6
      }
    ]
  },
  emberglass_pyre: {
    id: 'emberglass_pyre',
    name: 'Emberglass Pyromancy',
    color: '#f97316',
    reqLevel: 52,
    category: 'combat',
    sourcePillar: 'crafting',
    difficulty: 'challenge',
    roleTag: 'Explosive Spell AoE & Burst Casting',
    howToObtain: 'Ember Imps & Starlight Runeforge Crafting (punches like Lv.17–18)',
    pieceIds: ['emberglass_diadem', 'emberglass_robe', 'emberglass_signet'],
    tiers: [
      {
        pieces: 2,
        label: '+22 MAG, +95 Max MP, +0.55t AoE Radius',
        stats: { magic: 22, maxMp: 95 },
        aoeRadiusBonus: 0.55
      },
      {
        pieces: 3,
        label: '+12% Crit, +20% Crit Dmg, -11% Cooldowns',
        stats: { critChance: 12 },
        critDamageBonus: 0.2,
        cooldownReduction: 0.11
      }
    ]
  },
  vanguard_sentinel: {
    id: 'vanguard_sentinel',
    name: 'Ashwatch Vanguard Sentinel',
    color: '#facc15',
    reqLevel: 42,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'accessible',
    roleTag: 'Era 3 Frontline Guard & Mitigation',
    howToObtain: 'Ashen Axe-Raiders, Cinderjaw Ash-Hounds & Ashwatch Quests',
    pieceIds: ['vanguard_sentinel_helm', 'vanguard_sentinel_plate', 'vanguard_sentinel_greaves'],
    tiers: [
      { pieces: 2, label: '+24 DEF, +160 Max HP, +14 ATK', stats: { defense: 24, maxHp: 160, attack: 14 } },
      {
        pieces: 3,
        label: '+8% Dmg Reduction, +18% Shield Power, +10 HP Regen/tick',
        stats: {},
        damageReductionPct: 0.08,
        shieldPowerPct: 0.18,
        passiveHpRegen: 10
      }
    ]
  },
  cinderstep_stalker: {
    id: 'cinderstep_stalker',
    name: 'Cinderstep Stalker',
    color: '#fb923c',
    reqLevel: 45,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'High-Mobility Crit & Precision Ranged/Skirmisher',
    howToObtain: 'Ash-Veil Stalkers, Cinder Hounds & Basalt Wyrmlings in Cinder Flats',
    pieceIds: ['cinderstep_hood', 'cinderstep_jerkin', 'cinderstep_boots'],
    tiers: [
      { pieces: 2, label: '+22 ATK, +8% Crit, +8% Move Speed', stats: { attack: 22, critChance: 8 }, moveSpeedBonus: 0.08 },
      {
        pieces: 3,
        label: '+18% Crit Dmg, +8% Crit Life Leech, -8% Cooldowns',
        stats: {},
        critDamageBonus: 0.18,
        lifeLeechOnCrit: 0.08,
        cooldownReduction: 0.08
      }
    ]
  },
  foundry_artificer: {
    id: 'foundry_artificer',
    name: 'First-Foundry Artificer',
    color: '#f59e0b',
    reqLevel: 48,
    category: 'skilling',
    sourcePillar: 'crafting',
    difficulty: 'contested',
    roleTag: 'Era 3 Artisan Mastery, Double Harvest & Arcane Forge',
    howToObtain: 'Foundry Viaduct Constructs & Brek’s Crucible Foundry Smithing',
    pieceIds: ['foundry_artificer_visor', 'foundry_artificer_apron', 'foundry_artificer_gloves'],
    tiers: [
      {
        pieces: 2,
        label: '+20% Gather/Craft XP, +16% Double Harvest, +18 ATK/MAG',
        stats: { attack: 18, magic: 18 },
        gatherXpBonus: 0.2,
        doubleGatherChance: 0.16
      },
      {
        pieces: 3,
        label: '+18% Gather Speed, +12% Move Speed, +150 Max HP',
        stats: { maxHp: 150 },
        moveSpeedBonus: 0.12,
        doubleGatherChance: 0.1
      }
    ]
  },
  slag_juggernaut: {
    id: 'slag_juggernaut',
    name: 'Slag-Iron Juggernaut',
    color: '#ea580c',
    reqLevel: 51,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'challenge',
    roleTag: 'Heavy Siege Cleave & Magma-Plate Bruiser',
    howToObtain: 'Molten Slag Golems, Foundry Automatons & Slag-Trench Colossi',
    pieceIds: ['slag_juggernaut_helm', 'slag_juggernaut_cuirass', 'slag_juggernaut_gauntlets'],
    tiers: [
      { pieces: 2, label: '+26 ATK, +28 DEF, +220 Max HP', stats: { attack: 26, defense: 28, maxHp: 220 } },
      {
        pieces: 3,
        label: '+10% Dmg Reduction, +0.50t AoE Radius, +16% Crit Dmg',
        stats: {},
        damageReductionPct: 0.1,
        aoeRadiusBonus: 0.5,
        critDamageBonus: 0.16
      }
    ]
  },
  choir_emberweaver: {
    id: 'choir_emberweaver',
    name: 'Choir Emberweaver Regalia',
    color: '#c084fc',
    reqLevel: 53,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'challenge',
    roleTag: 'Arcane Burst, Spell CDR & Mana Resonance',
    howToObtain: 'Choir Pyromancers, Smelter Priests, Emberblades & Citadel Inquisitors',
    pieceIds: ['choir_emberweaver_crown', 'choir_emberweaver_vestments', 'choir_emberweaver_ring'],
    tiers: [
      { pieces: 2, label: '+32 MAG, +145 Max MP, +9% Crit', stats: { magic: 32, maxMp: 145, critChance: 9 } },
      {
        pieces: 3,
        label: '-12% Cooldowns, +20% Crit Dmg, +0.50t Spell AoE',
        stats: {},
        cooldownReduction: 0.12,
        critDamageBonus: 0.2,
        aoeRadiusBonus: 0.5
      }
    ]
  },
  citadel_siegelord: {
    id: 'citadel_siegelord',
    name: 'Citadel Siege-Lord',
    color: '#fb7185',
    reqLevel: 56,
    category: 'combat',
    sourcePillar: 'pq_dungeon',
    difficulty: 'challenge',
    roleTag: 'Siege Leadership, Multi-Role Power & Survivability',
    howToObtain: 'Ashen Citadel Elites, Ash Reliquary Lair & Crucible Warden Kael-Vorn',
    pieceIds: ['citadel_siegelord_helm', 'citadel_siegelord_plate', 'citadel_siegelord_amulet'],
    tiers: [
      { pieces: 2, label: '+30 ATK/MAG, +26 DEF, +240 Max HP', stats: { attack: 30, magic: 30, defense: 26, maxHp: 240 } },
      {
        pieces: 3,
        label: '+10% Crit, +18% Crit Dmg, +20% Shield & Heal Power',
        stats: { critChance: 10 },
        critDamageBonus: 0.18,
        shieldPowerPct: 0.2,
        healPowerPct: 0.2
      }
    ]
  },
  emberforged_sovereign: {
    id: 'emberforged_sovereign',
    name: 'Emberforged Sovereign (Raid Masterwork)',
    color: '#f43f5e',
    reqLevel: 58,
    category: 'combat',
    sourcePillar: 'boss_raid',
    difficulty: 'masterwork',
    roleTag: '8-Player Ashen Citadel Raid Apex Regalia',
    howToObtain: '8-Player Ashen Citadel Guild Raid (Ignis Sovereign Malakor) & Raid Core Masterwork Forging',
    pieceIds: [
      'emberforged_sovereign_crown',
      'emberforged_sovereign_plate',
      'emberforged_sovereign_mantle',
      'emberforged_sovereign_signet'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+36 ATK/MAG, +32 DEF, +290 Max HP, +120 Max MP',
        stats: { attack: 36, magic: 36, defense: 32, maxHp: 290, maxMp: 120 }
      },
      {
        pieces: 3,
        label: '+12% Crit, +22% Crit Dmg, +10% Dmg Reduction, +10% Crit Leech',
        stats: { critChance: 12 },
        critDamageBonus: 0.22,
        damageReductionPct: 0.1,
        lifeLeechOnCrit: 0.1
      },
      {
        pieces: 4,
        label: '+42 ATK/MAG, -12% Cooldowns, +0.60t AoE Radius & +12% Move Speed',
        stats: { attack: 42, magic: 42 },
        cooldownReduction: 0.12,
        aoeRadiusBonus: 0.6,
        moveSpeedBonus: 0.12
      }
    ]
  },
  sunscorched_nomad: {
    id: 'sunscorched_nomad',
    name: 'Sunscorched Nomad',
    color: '#f59e0b',
    reqLevel: 66,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Hybrid Desert Skirmisher & Crit Speed',
    howToObtain: 'Sunscorched Dunes monsters, Sun Pharaoh Boss & Sunsteel Smithing',
    pieceIds: ['dune_sunhelm', 'sunsteel_plate', 'dune_strider_boots', 'dune_gauntlets', 'scarab_amulet'],
    tiers: [
      { pieces: 2, label: '+16 ATK/MAG, +16 DEF, +95 Max HP', stats: { attack: 16, magic: 16, defense: 16, maxHp: 95 } },
      {
        pieces: 3,
        label: '+10% Crit, +14% Crit Dmg, +6% Move Speed',
        stats: { critChance: 10 },
        critDamageBonus: 0.14,
        moveSpeedBonus: 0.06
      }
    ]
  },
  oasis_nomad: {
    id: 'oasis_nomad',
    name: 'Oasis Nomad',
    color: '#fbbf24',
    reqLevel: 62,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'accessible',
    roleTag: 'Era 4 Desert Vanguard & Oasis Sustain',
    howToObtain: 'Act 4 Sunscorched Desert Story Quests & Sunscorched Dunes Drops',
    pieceIds: ['oasis_nomad_tunic', 'oasis_nomad_turban', 'oasis_nomad_sandals'],
    tiers: [
      { pieces: 2, label: '+24 ATK/MAG, +26 DEF, +220 Max HP', stats: { attack: 24, magic: 24, defense: 26, maxHp: 220 } },
      { pieces: 3, label: '+8% Move Speed, +14 HP/2s Regen & +10% Heal Power', stats: {}, moveSpeedBonus: 0.08, passiveHpRegen: 14, healPowerPct: 0.1 }
    ]
  },
  caravan_outrider: {
    id: 'caravan_outrider',
    name: 'Caravan Outrider',
    color: '#f97316',
    reqLevel: 66,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Desert Highway Crit & Speed',
    howToObtain: 'Dune Caravan Road Outlaws & Caravan Master Rashid Quests',
    pieceIds: ['caravan_outrider_coat', 'caravan_outrider_gloves', 'caravan_outrider_ring'],
    tiers: [
      { pieces: 2, label: '+28 ATK/MAG, +12 Speed, +240 Max HP', stats: { attack: 28, magic: 28, speed: 12, maxHp: 240 } },
      { pieces: 3, label: '+9% Crit, +16% Crit Dmg & +8% Move Speed', stats: { critChance: 9 }, critDamageBonus: 0.16, moveSpeedBonus: 0.08 }
    ]
  },
  scarab_carapace: {
    id: 'scarab_carapace',
    name: 'Gilded Scarab Carapace',
    color: '#eab308',
    reqLevel: 68,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Heavy Desert Bulwark & Ward Power',
    howToObtain: 'Hidden Scarab Vault Lair & Scarab Broodmother Drops',
    pieceIds: ['scarab_carapace_plate', 'scarab_carapace_helm', 'scarab_carapace_greaves'],
    tiers: [
      { pieces: 2, label: '+42 DEF, +320 Max HP & +18 ATK/MAG', stats: { defense: 42, maxHp: 320, attack: 18, magic: 18 } },
      { pieces: 3, label: '+10% Damage Reduction & +22% Shield Power', stats: {}, damageReductionPct: 0.1, shieldPowerPct: 0.22 }
    ]
  },
  mirage_weaver: {
    id: 'mirage_weaver',
    name: 'Mirage Cistern Weaver',
    color: '#2dd4bf',
    reqLevel: 72,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Arcane Mirage Tempo & Cooldown Reduction',
    howToObtain: 'Mirage Canyon & Hidden Mirage Cistern Lair',
    pieceIds: ['mirage_weaver_robe', 'mirage_weaver_veil', 'mirage_weaver_wrists'],
    tiers: [
      { pieces: 2, label: '+36 MAG/ATK, +240 Max MP & +22 DEF', stats: { magic: 36, attack: 36, maxMp: 240, defense: 22 } },
      { pieces: 3, label: '-10% Cooldowns, +0.45t AoE Radius & +9% Crit', stats: { critChance: 9 }, cooldownReduction: 0.1, aoeRadiusBonus: 0.45 }
    ]
  },
  obelisk_warden: {
    id: 'obelisk_warden',
    name: 'Starloom Obelisk Warden',
    color: '#38bdf8',
    reqLevel: 74,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Starloom Resonance Hybrid Battlemage',
    howToObtain: 'Sunken Obelisk Basin Sentinels & Scholar Farid Quests',
    pieceIds: ['obelisk_warden_cuirass', 'obelisk_warden_crown', 'obelisk_warden_amulet'],
    tiers: [
      { pieces: 2, label: '+38 ATK/MAG, +34 DEF & +310 Max HP', stats: { attack: 38, magic: 38, defense: 34, maxHp: 310 } },
      { pieces: 3, label: '+10% Crit, +18% Crit Dmg & +18% Shield Power', stats: { critChance: 10 }, critDamageBonus: 0.18, shieldPowerPct: 0.18 }
    ]
  },
  sandstorm_stalker: {
    id: 'sandstorm_stalker',
    name: 'Sandstorm Stalker',
    color: '#fb923c',
    reqLevel: 76,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'masterwork',
    roleTag: 'Apex Desert Skirmisher & Crit Leech',
    howToObtain: 'Sunspire Approaches & Hidden Sunspire Crypt Lair',
    pieceIds: ['sandstorm_stalker_jerkin', 'sandstorm_stalker_hood', 'sandstorm_stalker_boots'],
    tiers: [
      { pieces: 2, label: '+42 ATK/MAG, +14 Speed & +320 Max HP', stats: { attack: 42, magic: 42, speed: 14, maxHp: 320 } },
      { pieces: 3, label: '+11% Crit, +10% Crit Leech & +10% Move Speed', stats: { critChance: 11 }, lifeLeechOnCrit: 0.1, moveSpeedBonus: 0.1 }
    ]
  },
  sunspire_templar: {
    id: 'sunspire_templar',
    name: 'Sunspire Templar',
    color: '#fde047',
    reqLevel: 77,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'masterwork',
    roleTag: 'Lv.70+ 3rd Job Frontline Raid Bastion',
    howToObtain: 'Sunspire Approaches Jackal-Guards & Hierophants',
    pieceIds: ['sunspire_templar_plate', 'sunspire_templar_gauntlets', 'sunspire_templar_signet'],
    tiers: [
      { pieces: 2, label: '+44 ATK/MAG, +46 DEF & +380 Max HP', stats: { attack: 44, magic: 44, defense: 46, maxHp: 380 } },
      { pieces: 3, label: '+11% Damage Reduction, +22% Heal & Shield Power', stats: {}, damageReductionPct: 0.11, healPowerPct: 0.22, shieldPowerPct: 0.22 }
    ]
  },
  sunspire_archon: {
    id: 'sunspire_archon',
    name: 'Sunspire Archon (Raid Masterwork)',
    color: '#facc15',
    reqLevel: 78,
    category: 'combat',
    sourcePillar: 'boss_raid',
    difficulty: 'masterwork',
    roleTag: '8-Player Sunspire Vault Raid Apex Regalia',
    howToObtain: '8-Player Sunspire Vault Guild Raid (Archon Solarius) & Raid Core Sunforge Masterworks',
    pieceIds: [
      'sunspire_archon_crown',
      'sunspire_archon_plate',
      'sunspire_archon_mantle',
      'sunspire_archon_signet'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+54 ATK/MAG, +48 DEF, +420 Max HP, +180 Max MP',
        stats: { attack: 54, magic: 54, defense: 48, maxHp: 420, maxMp: 180 }
      },
      {
        pieces: 3,
        label: '+13% Crit, +24% Crit Dmg, +12% Dmg Reduction, +12% Crit Leech',
        stats: { critChance: 13 },
        critDamageBonus: 0.24,
        damageReductionPct: 0.12,
        lifeLeechOnCrit: 0.12
      },
      {
        pieces: 4,
        label: '+62 ATK/MAG, -14% Cooldowns, +0.75t AoE Radius & +14% Move Speed',
        stats: { attack: 62, magic: 62 },
        cooldownReduction: 0.14,
        aoeRadiusBonus: 0.75,
        moveSpeedBonus: 0.14
      }
    ]
  },
  mithril_sanctuary: {
    id: 'mithril_sanctuary',
    name: 'Masterwork Mithril Sanctuary',
    color: '#38bdf8',
    reqLevel: 32,
    category: 'combat',
    sourcePillar: 'crafting',
    difficulty: 'masterwork',
    roleTag: 'Masterwork Tank, Shield & Healer (Punches ~Lv.23)',
    howToObtain: 'High-Effort Smithing Masterwork (Mithril, Starlight & Magma Bars)',
    pieceIds: ['sanctuary_helm', 'sanctuary_aegis_plate', 'sanctuary_gauntlets', 'sanctuary_mantle'],
    tiers: [
      {
        pieces: 2,
        label: '+24 DEF, +150 Max HP, +10% Dmg Reduction',
        stats: { defense: 24, maxHp: 150 },
        damageReductionPct: 0.1
      },
      {
        pieces: 3,
        label: '+28% Shield Power, +30% Heal Power, +9 HP Regen/tick',
        stats: {},
        shieldPowerPct: 0.28,
        healPowerPct: 0.3,
        passiveHpRegen: 9
      },
      {
        pieces: 4,
        label: '+20 ATK/MAG, -12% Cooldowns, +6% Extra Dmg Reduction',
        stats: { attack: 20, magic: 20 },
        cooldownReduction: 0.12,
        damageReductionPct: 0.06
      }
    ]
  },
  master_gatherer: {
    id: 'master_gatherer',
    name: 'Master Angler & Woodsman',
    color: '#6ee787',
    reqLevel: 1,
    category: 'skilling',
    sourcePillar: 'crafting',
    difficulty: 'accessible',
    roleTag: 'Fishing, Woodcutting & Cooking XP / Double Yield',
    howToObtain: 'Skilling milestones, rare catches & Valenhold Artisan trade',
    pieceIds: ['angler_cape', 'woodsman_grips', 'harvesters_charm'],
    tiers: [
      {
        pieces: 2,
        label: '+20% Gathering/Cooking XP, +6% Move Speed',
        stats: {},
        gatherXpBonus: 0.2,
        moveSpeedBonus: 0.06
      },
      {
        pieces: 3,
        label: '+25% Double Catch/Log Chance, +20% Extra Skilling XP',
        stats: {},
        gatherXpBonus: 0.2,
        doubleGatherChance: 0.25
      }
    ]
  },
  ironpeak_artisan: {
    id: 'ironpeak_artisan',
    name: 'Ironpeak Artisan',
    color: '#f59e0b',
    reqLevel: 1,
    category: 'skilling',
    sourcePillar: 'crafting',
    difficulty: 'accessible',
    roleTag: 'Mining & Smithing XP + Double Ore',
    howToObtain: 'Mining / Smithing milestones & Quarry drops',
    pieceIds: ['prospector_helm', 'forgehand_apron', 'smelter_gauntlets'],
    tiers: [
      {
        pieces: 2,
        label: '+20% Mining/Smithing XP, +12 DEF',
        stats: { defense: 12 },
        gatherXpBonus: 0.2
      },
      {
        pieces: 3,
        label: '+25% Double Ore/Craft Chance, +18% Extra Skilling XP',
        stats: { maxHp: 65 },
        gatherXpBonus: 0.18,
        doubleGatherChance: 0.25
      }
    ]
  },
  mystic_artisan: {
    id: 'mystic_artisan',
    name: 'Mystic Artisan',
    color: '#c084fc',
    reqLevel: 1,
    category: 'skilling',
    sourcePillar: 'crafting',
    difficulty: 'accessible',
    roleTag: 'Herblore & Enchanting XP + Double Herbs',
    howToObtain: 'Herblore / Enchanting milestones & Altar crafts',
    pieceIds: ['herbalist_hood', 'runescribe_gloves', 'alchemist_satchel'],
    tiers: [
      {
        pieces: 2,
        label: '+20% Herblore/Enchanting XP, +60 Max MP',
        stats: { maxMp: 60 },
        gatherXpBonus: 0.2
      },
      {
        pieces: 3,
        label: '+25% Double Herb/Essence Chance, +18% Extra Skilling XP',
        stats: { magic: 12 },
        gatherXpBonus: 0.18,
        doubleGatherChance: 0.25
      }
    ]
  },
  frostguard_regalia: {
    id: 'frostguard_regalia',
    name: 'Frostguard Regalia',
    color: '#7dd3fc',
    reqLevel: 84,
    category: 'combat',
    sourcePillar: 'boss_raid',
    difficulty: 'challenge',
    roleTag: 'Glacial Tank / Spellblade + Shield & CDR',
    howToObtain: 'Frostpeak Pass, Glacier Sovereign Boss, PQ Shop & Magma/Starlight Smithing',
    pieceIds: ['frostguard_helm', 'frostguard_cuirass', 'frostguard_boots', 'frostguard_gauntlets', 'frostcrown_mantle'],
    tiers: [
      {
        pieces: 2,
        label: '+20 DEF, +120 Max HP, +6% Crit',
        stats: { defense: 20, maxHp: 120, critChance: 6 }
      },
      {
        pieces: 3,
        label: '+22 ATK/MAG, -12% Cooldowns, +15% Shield Power',
        stats: { attack: 22, magic: 22 },
        cooldownReduction: 0.12,
        shieldPowerPct: 0.15
      }
    ]
  },
  caldera_sovereign: {
    id: 'caldera_sovereign',
    name: 'Caldera Sovereign',
    color: '#fb923c',
    reqLevel: 122,
    category: 'combat',
    sourcePillar: 'boss_raid',
    difficulty: 'masterwork',
    roleTag: '2nd-Job Pinnacle Boss & Obsidian Masterwork',
    howToObtain: 'Obsidian Overlord Boss, Caldera PQ Shop & Obsidian Smithing',
    pieceIds: [
      'caldera_obsidian_plate',
      'caldera_obsidian_helm',
      'caldera_magma_greaves',
      'caldera_cinder_gauntlets',
      'caldera_ash_mantle'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+28 ATK/MAG, +24 DEF, +160 Max HP',
        stats: { attack: 28, magic: 28, defense: 24, maxHp: 160 }
      },
      {
        pieces: 3,
        label: '+14% Crit, +22% Crit Dmg, -12% Cooldowns',
        stats: { critChance: 14 },
        critDamageBonus: 0.22,
        cooldownReduction: 0.12
      },
      {
        pieces: 4,
        label: '+32 ATK/MAG, +220 Max HP, +8% Move Speed',
        stats: { attack: 32, magic: 32, maxHp: 220 },
        moveSpeedBonus: 0.08
      }
    ]
  },
  heartland_champion: {
    id: 'heartland_champion',
    name: 'Heartland Sovereign',
    color: '#4ade80',
    reqLevel: 16,
    category: 'combat',
    sourcePillar: 'crafting',
    difficulty: 'masterwork',
    roleTag: 'Era 1 Boss-Core Masterwork • Combat & Skilling Apex',
    howToObtain: "Forge at Orin's Grand Smithy using Elder Blightwood Heartcore, Golem Core Shards & Heartland materials",
    pieceIds: [
      'heartwood_greatsword',
      'heartwood_warbow',
      'heartwood_runestaff',
      'heartwood_sovereign_mantle'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+14 ATK/MAG, +12 DEF, +80 Max HP, +8% Crit & +15% Skilling XP',
        stats: { attack: 14, magic: 14, defense: 12, maxHp: 80, critChance: 8 },
        gatherXpBonus: 0.15
      }
    ]
  },
  bronze_pioneer: {
    id: 'bronze_pioneer',
    name: 'Bronze Pioneer',
    color: '#d97706',
    reqLevel: 3,
    category: 'combat',
    sourcePillar: 'crafting',
    difficulty: 'accessible',
    roleTag: 'Starter Forged Armor • Craft Once to Wear, Sell Extras',
    howToObtain: "Smelt Copper into Bronze Bars and forge at Starfall Quarry Forge or Orin's Smithy (Smithing Lv.2+)",
    pieceIds: ['bronze_traveler_helm', 'bronze_traveler_cuirass', 'bronze_traveler_boots'],
    tiers: [
      {
        pieces: 2,
        label: '+6 DEF, +32 Max HP & +8% Skilling XP',
        stats: { defense: 6, maxHp: 32 },
        gatherXpBonus: 0.08
      },
      {
        pieces: 3,
        label: '+10 ATK/MAG, +3% Crit & +5% Move Speed',
        stats: { attack: 10, magic: 10, critChance: 3 },
        moveSpeedBonus: 0.05
      }
    ]
  },
  heartland_forged: {
    id: 'heartland_forged',
    name: 'Heartland Forged Mail',
    color: '#f59e0b',
    reqLevel: 8,
    category: 'combat',
    sourcePillar: 'crafting',
    difficulty: 'contested',
    roleTag: 'Mid-Era 1 Forged Vanguard • Briarwood & 1st Job Prep',
    howToObtain: "Forge at Ironpeak Quarry Anvil or Orin's Smithy using Bronze Bars, Boar Hide & Briar Spider Silk (Smithing Lv.8+)",
    pieceIds: ['heartland_ward_helm', 'heartland_ward_mail', 'heartland_ward_greaves'],
    tiers: [
      {
        pieces: 2,
        label: '+10 DEF, +58 Max HP & +14 ATK/MAG',
        stats: { defense: 10, maxHp: 58, attack: 14, magic: 14 }
      },
      {
        pieces: 3,
        label: '+10 ATK/MAG, +5% Crit, +6% Dmg Reduction & +10% Skilling XP',
        stats: { attack: 10, magic: 10, critChance: 5 },
        damageReductionPct: 0.06,
        gatherXpBonus: 0.1
      }
    ]
  },
  starlight_sovereign: {
    id: 'starlight_sovereign',
    name: 'Starlight Sovereign',
    color: '#c084fc',
    reqLevel: 104,
    category: 'combat',
    sourcePillar: 'boss_raid',
    difficulty: 'challenge',
    roleTag: 'Era 6 Astral Tide Set • Starlight Shoals & Tide-Serpent',
    howToObtain: 'Starlight Shoals Reef Guardians, Astral Tide-Serpent World Boss & Starlight Smithing',
    pieceIds: [
      'starlight_sovereign_helm',
      'starlight_sovereign_plate',
      'starlight_sovereign_cloak',
      'starlight_sovereign_ring'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+22 ATK/MAG, +20 DEF, +135 Max HP',
        stats: { attack: 22, magic: 22, defense: 20, maxHp: 135 }
      },
      {
        pieces: 3,
        label: '+12% Crit, +18% Crit Dmg, -10% Cooldowns',
        stats: { critChance: 12 },
        critDamageBonus: 0.18,
        cooldownReduction: 0.1
      },
      {
        pieces: 4,
        label: '+14 ATK/MAG, +10% Life Leech on Crit & +10% Damage Reduction',
        stats: { attack: 14, magic: 14 },
        lifeLeechOnCrit: 0.1,
        damageReductionPct: 0.1
      }
    ]
  },
  frontier_artisan: {
    id: 'frontier_artisan',
    name: 'Frontier Artisan',
    color: '#4ade80',
    reqLevel: 24,
    category: 'skilling',
    sourcePillar: 'crafting',
    difficulty: 'accessible',
    roleTag: 'Era 2 Gathering, Timber, Mining & Field Speed',
    howToObtain: 'Forged at Ironfang Field Foundry or Orin’s Smithy (Iron Bars & Willow Logs)',
    pieceIds: ['frontier_artisan_hood', 'frontier_artisan_coat', 'frontier_prospector_ring'],
    tiers: [
      {
        pieces: 2,
        label: '+24% Skilling XP, +22% Double Gather, +8% Move Speed',
        stats: { defense: 18, maxHp: 90 },
        gatherXpBonus: 0.24,
        doubleGatherChance: 0.22,
        moveSpeedBonus: 0.08
      },
      {
        pieces: 3,
        label: '+18% Extra Skilling XP, +15% Gather Speed & +6 HP Regen/tick',
        stats: { speed: 8 },
        gatherXpBonus: 0.18,
        passiveHpRegen: 6
      }
    ]
  },
  ironfang_vanguard: {
    id: 'ironfang_vanguard',
    name: 'Ironfang Vanguard',
    color: '#f97316',
    reqLevel: 25,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Era 2 Frontline Knight Tank & Bastion Mitigation',
    howToObtain: 'Forged at Smithing Anvil (Lv.24+) & drops from Ironfang Bruisers, Sappers & Siegebreakers',
    pieceIds: [
      'ironfang_vanguard_helm',
      'ironfang_vanguard_plate',
      'ironfang_vanguard_greaves',
      'ironfang_vanguard_bulwark'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+24 DEF, +145 Max HP, +7% Dmg Reduction',
        stats: { defense: 24, maxHp: 145 },
        damageReductionPct: 0.07
      },
      {
        pieces: 3,
        label: '+24 ATK, +26% Shield Power, +8 HP Regen/tick',
        stats: { attack: 24 },
        shieldPowerPct: 0.26,
        passiveHpRegen: 8
      },
      {
        pieces: 4,
        label: '+18 ATK, +20 DEF, +110 Max HP & +5% Extra Dmg Reduction',
        stats: { attack: 18, defense: 20, maxHp: 110 },
        damageReductionPct: 0.05
      }
    ]
  },
  shamanic_hexweave: {
    id: 'shamanic_hexweave',
    name: 'Shamanic Hexweave',
    color: '#a3e635',
    reqLevel: 26,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Era 2 Wizard Arcane Crit, MP Regen & AoE Reach',
    howToObtain: 'Drops from Ironfang Hex-Shamans & Deep-Drift Broodlings in Timberlands & Lairs',
    pieceIds: ['hexweave_hood', 'hexweave_mantle', 'hexweave_grasp'],
    tiers: [
      {
        pieces: 2,
        label: '+24 MAG, +110 Max MP, +8% Crit',
        stats: { magic: 24, maxMp: 110, critChance: 8 }
      },
      {
        pieces: 3,
        label: '+18 MAG, -10% Cooldowns, +0.35t AoE Radius',
        stats: { magic: 18 },
        cooldownReduction: 0.1,
        aoeRadiusBonus: 0.35
      }
    ]
  },
  timberland_stalker: {
    id: 'timberland_stalker',
    name: 'Timberland Stalker',
    color: '#34d399',
    reqLevel: 27,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Era 2 Bowman Rapid Crit, Haste & Kiting Velocity',
    howToObtain: 'Drops from Timberland Direwolves, Frontier Grizzlies & Collapsed Drift Lair',
    pieceIds: [
      'timberland_stalker_cap',
      'timberland_stalker_jerkin',
      'timberland_stalker_treads',
      'timberland_stalker_quiver'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+20 ATK, +10% Crit, +9% Move Speed',
        stats: { attack: 20, critChance: 10 },
        moveSpeedBonus: 0.09
      },
      {
        pieces: 3,
        label: '+10 Speed, +20% Crit Dmg, +16 ATK',
        stats: { attack: 16, speed: 10 },
        critDamageBonus: 0.2
      },
      {
        pieces: 4,
        label: '+8% Crit, +8% Life Leech on Crit',
        stats: { critChance: 8 },
        lifeLeechOnCrit: 0.08
      }
    ]
  },
  warfront_siegebreaker: {
    id: 'warfront_siegebreaker',
    name: 'Warfront Siegebreaker',
    color: '#f59e0b',
    reqLevel: 30,
    category: 'combat',
    sourcePillar: 'pq_dungeon',
    difficulty: 'challenge',
    roleTag: 'Era 2 Ironfang Warfront PQ Hybrid Power & AoE Cleave',
    howToObtain: 'Ironfang Warfront 6-Zone PQ Bosses (Siege-Captain Grak & Overlord Vragh) & Fortress Elites',
    pieceIds: ['siegebreaker_helm', 'siegebreaker_cuirass', 'siegebreaker_gauntlets'],
    tiers: [
      {
        pieces: 2,
        label: '+22 ATK/MAG, +160 Max HP, +0.40t AoE Radius',
        stats: { attack: 22, magic: 22, maxHp: 160 },
        aoeRadiusBonus: 0.4
      },
      {
        pieces: 3,
        label: '+12% Crit, +18% Crit Dmg & -10% Cooldowns',
        stats: { critChance: 12 },
        critDamageBonus: 0.18,
        cooldownReduction: 0.1
      }
    ]
  },
  barrowbound_revenant: {
    id: 'barrowbound_revenant',
    name: 'Barrowbound Revenant',
    color: '#94a3b8',
    reqLevel: 34,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'challenge',
    roleTag: 'Era 2 Crypt/Barrow Leech, Frost-Crit & Sustain',
    howToObtain: 'Drops from Barrow Ghouls, Bonechill Wraiths, Crypt Necromancers & Gargoyles',
    pieceIds: ['barrowbound_mask', 'barrowbound_shroud', 'barrowbound_greaves', 'barrowbound_band'],
    tiers: [
      {
        pieces: 2,
        label: '+24 ATK/MAG, +9% Crit, +8% Crit Life Leech',
        stats: { attack: 24, magic: 24, critChance: 9 },
        lifeLeechOnCrit: 0.08
      },
      {
        pieces: 3,
        label: '+20 DEF, +160 Max HP, +8% Dmg Reduction',
        stats: { defense: 20, maxHp: 160 },
        damageReductionPct: 0.08
      },
      {
        pieces: 4,
        label: '+22% Crit Dmg & +10 HP Regen/tick',
        stats: { attack: 14, magic: 14 },
        critDamageBonus: 0.22,
        passiveHpRegen: 10
      }
    ]
  },
  warlord_ironfang: {
    id: 'warlord_ironfang',
    name: "Warlord's Ironfang",
    color: '#fb7185',
    reqLevel: 38,
    category: 'combat',
    sourcePillar: 'boss_raid',
    difficulty: 'masterwork',
    roleTag: 'Era 2 Apex World Boss & Field Foundry Masterwork',
    howToObtain: 'Warlord Krag World Boss (Ironfang Fortress), Ossuary Reavers & Tier 3 Field Foundry',
    pieceIds: [
      'warlord_ironfang_crown',
      'warlord_ironfang_warplate',
      'warlord_ironfang_mantle',
      'warlord_ironfang_signet'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+28 ATK/MAG, +26 DEF, +220 Max HP',
        stats: { attack: 28, magic: 28, defense: 26, maxHp: 220 }
      },
      {
        pieces: 3,
        label: '+12% Crit, +20% Crit Dmg & +9% Dmg Reduction',
        stats: { critChance: 12 },
        critDamageBonus: 0.2,
        damageReductionPct: 0.09
      },
      {
        pieces: 4,
        label: '+18 ATK/MAG, +10% Crit Life Leech & -10% Cooldowns',
        stats: { attack: 18, magic: 18 },
        lifeLeechOnCrit: 0.1,
        cooldownReduction: 0.1
      }
    ]
  },
  starthread_novice: {
    id: 'starthread_novice',
    name: 'Starthread Novice',
    color: '#60a5fa',
    reqLevel: 3,
    category: 'combat',
    sourcePillar: 'crafting',
    difficulty: 'accessible',
    roleTag: 'Era 1 Starter INT Mage Robes (Lv.3 Counterpart to Bronze & Meadowscout)',
    howToObtain: 'Tailored at Crafting Bench (Robes, Lv.2+) & drops from Meadows / Cellar / Crystal Slimes',
    pieceIds: ['starthread_novice_hat', 'starthread_novice_robe', 'starthread_novice_slippers'],
    tiers: [
      {
        pieces: 2,
        label: '+3 MAG, +25 Max MP, +2% Crit',
        stats: { magic: 3, maxMp: 25, critChance: 2 }
      },
      {
        pieces: 3,
        label: '+4 MAG, -6% Cooldowns, +4% Move Speed',
        stats: { magic: 4 },
        cooldownReduction: 0.06,
        moveSpeedBonus: 0.04
      }
    ]
  },
  leysilk_scholar: {
    id: 'leysilk_scholar',
    name: 'Leysilk Scholar',
    color: '#2dd4bf',
    reqLevel: 8,
    category: 'combat',
    sourcePillar: 'monsters',
    difficulty: 'contested',
    roleTag: 'Era 1 Mid INT Mage Silk Vestments & AoE Casting',
    howToObtain: 'Crafting Bench (Robes, Lv.8+) & drops from Lord Malrik, Crypt Acolyte & Briar Spiders',
    pieceIds: [
      'leysilk_scholar_hat',
      'leysilk_scholar_robe',
      'leysilk_scholar_gloves',
      'leysilk_scholar_slippers'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+8 MAG, +55 Max MP, +4% Crit',
        stats: { magic: 8, maxMp: 55, critChance: 4 }
      },
      {
        pieces: 3,
        label: '+10 MAG, -8% Cooldowns, +0.35t AoE Radius',
        stats: { magic: 10 },
        cooldownReduction: 0.08,
        aoeRadiusBonus: 0.35
      }
    ]
  },
  astral_weaver: {
    id: 'astral_weaver',
    name: 'Astral Weaver',
    color: '#a78bfa',
    reqLevel: 13,
    category: 'combat',
    sourcePillar: 'pq_dungeon',
    difficulty: 'contested',
    roleTag: '1st Job INT Wizard Robes, Arcane Ward & Spell Crit',
    howToObtain: 'Crafting Bench (Robes, Lv.13+) & drops from Belfry Specters, Rift Shades & Chronomancers',
    pieceIds: ['astral_weaver_hat', 'astral_weaver_robe', 'astral_weaver_wraps', 'astral_weaver_boots'],
    tiers: [
      {
        pieces: 2,
        label: '+10 MAG, +75 Max MP, +12% Shield Power',
        stats: { magic: 10, maxMp: 75 },
        shieldPowerPct: 0.12
      },
      {
        pieces: 3,
        label: '+14 MAG, +6% Crit, -9% Cooldowns, +12% Crit Dmg',
        stats: { magic: 14, critChance: 6 },
        cooldownReduction: 0.09,
        critDamageBonus: 0.12
      }
    ]
  },
  archmage_spire: {
    id: 'archmage_spire',
    name: 'Archmage Spire',
    color: '#f472b6',
    reqLevel: 30,
    category: 'combat',
    sourcePillar: 'boss_raid',
    difficulty: 'challenge',
    roleTag: '2nd Job Pyromancer & Cryomancer Pinnacle INT Regalia',
    howToObtain: 'Crafting Bench (Robes, Lv.28+) & drops from Bone Necromancers, Wraiths & Abyssal Archlich',
    pieceIds: [
      'archmage_spire_hat',
      'archmage_spire_robe',
      'archmage_spire_gloves',
      'archmage_spire_boots'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+20 MAG, +120 Max MP, +0.45t AoE Radius',
        stats: { magic: 20, maxMp: 120 },
        aoeRadiusBonus: 0.45
      },
      {
        pieces: 3,
        label: '+24 MAG, +10% Crit, +18% Crit Dmg, -11% Cooldowns',
        stats: { magic: 24, critChance: 10 },
        critDamageBonus: 0.18,
        cooldownReduction: 0.11
      },
      {
        pieces: 4,
        label: '+18 MAG, +16% Shield Power, +14% Extra Crit Dmg',
        stats: { magic: 18 },
        shieldPowerPct: 0.16,
        critDamageBonus: 0.14
      }
    ]
  },
  meadowscout: {
    id: 'meadowscout',
    name: 'Meadowscout Hide',
    color: '#4ade80',
    reqLevel: 3,
    category: 'combat',
    sourcePillar: 'crafting',
    difficulty: 'accessible',
    roleTag: 'Era 1 Starter DEX Ranger Leather (Lv.3 Counterpart to Bronze & Starthread)',
    howToObtain: 'Tailored at Crafting Bench (Leather, Lv.2+) & drops from Meadow Boarlets, Gnawers & Timber Beetles',
    pieceIds: ['meadowscout_hood', 'meadowscout_jerkin', 'meadowscout_treads'],
    tiers: [
      {
        pieces: 2,
        label: '+3 ATK, +28 Max HP, +3% Crit',
        stats: { attack: 3, maxHp: 28, critChance: 3 }
      },
      {
        pieces: 3,
        label: '+4 ATK, +5% Crit Dmg, +5% Move Speed',
        stats: { attack: 4 },
        critDamageBonus: 0.05,
        moveSpeedBonus: 0.05
      }
    ]
  },
  thornwood_ranger: {
    id: 'thornwood_ranger',
    name: 'Thornwood Ranger',
    color: '#10b981',
    reqLevel: 13,
    category: 'combat',
    sourcePillar: 'crafting',
    difficulty: 'contested',
    roleTag: '1st Job DEX Ranger Brigandine, Agile Crit & Kiting',
    howToObtain: 'Crafting Bench (Leather, Lv.13+) & drops from Timber Wolves, Broodspinners, Moss Trolls & Horologium',
    pieceIds: [
      'thornwood_ranger_hood',
      'thornwood_ranger_brigandine',
      'thornwood_ranger_bracers',
      'thornwood_ranger_boots'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+10 ATK, +55 Max HP, +5% Crit',
        stats: { attack: 10, maxHp: 55, critChance: 5 }
      },
      {
        pieces: 3,
        label: '+12 ATK, +14% Crit Dmg, +8% Move Speed',
        stats: { attack: 12 },
        critDamageBonus: 0.14,
        moveSpeedBonus: 0.08
      }
    ]
  },
  windrider_marksman: {
    id: 'windrider_marksman',
    name: 'Windrider Marksman',
    color: '#22d3ee',
    reqLevel: 30,
    category: 'combat',
    sourcePillar: 'boss_raid',
    difficulty: 'challenge',
    roleTag: '2nd Job Marksman & Shadowblade Pinnacle DEX Brigandine',
    howToObtain: 'Crafting Bench (Leather, Lv.28+) & drops from Bone Archers, Overlord Vragh & Warlord Krag',
    pieceIds: [
      'windrider_marksman_hood',
      'windrider_marksman_brigandine',
      'windrider_marksman_bracers',
      'windrider_marksman_boots'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+20 ATK, +5% Crit, +8% Move Speed',
        stats: { attack: 20, critChance: 5 },
        moveSpeedBonus: 0.08
      },
      {
        pieces: 3,
        label: '+22 ATK, +5% Crit, +18% Crit Dmg, -9% Cooldowns',
        stats: { attack: 22, critChance: 5 },
        critDamageBonus: 0.18,
        cooldownReduction: 0.09
      },
      {
        pieces: 4,
        label: '+16 ATK, +10% Crit Life Leech, +12% Extra Crit Dmg',
        stats: { attack: 16 },
        lifeLeechOnCrit: 0.1,
        critDamageBonus: 0.12
      }
    ]
  },
  cinderstalker: {
    id: 'cinderstalker',
    name: 'Cinderstalker Leather',
    color: '#fb923c',
    reqLevel: 48,
    category: 'combat',
    sourcePillar: 'crafting',
    difficulty: 'challenge',
    roleTag: 'Era 3 Ashen DEX Ranger Crit-Burst & Mobility Set',
    howToObtain: 'Crafting Bench (Leather, Lv.46+) & drops from Orc Marauders, Dread Knights & Emberforged Titan',
    pieceIds: ['cinderstalker_hood', 'cinderstalker_vest', 'cinderstalker_treads'],
    tiers: [
      {
        pieces: 2,
        label: '+24 ATK, +6% Crit, +10% Move Speed',
        stats: { attack: 24, critChance: 6 },
        moveSpeedBonus: 0.1
      },
      {
        pieces: 3,
        label: '+30 ATK, +5% Crit, +22% Crit Dmg, +8% Crit Life Leech',
        stats: { attack: 30, critChance: 5 },
        critDamageBonus: 0.22,
        lifeLeechOnCrit: 0.08
      }
    ]
  },
  valiant_bastion: {
    id: 'valiant_bastion',
    name: 'Valiant Bastion',
    color: '#facc15',
    reqLevel: 30,
    category: 'combat',
    sourcePillar: 'boss_raid',
    difficulty: 'challenge',
    roleTag: '2nd Job Paladin & Berserker Pinnacle STR Warplate',
    howToObtain: 'Smithing Anvil (Lv.28+) & drops from Dread Legionnaires, Overlord Vragh & Warlord Krag',
    pieceIds: [
      'valiant_bastion_helm',
      'valiant_bastion_plate',
      'valiant_bastion_gauntlets',
      'valiant_bastion_greaves'
    ],
    tiers: [
      {
        pieces: 2,
        label: '+22 ATK, +24 DEF, +150 Max HP, +6% Dmg Reduction',
        stats: { attack: 22, defense: 24, maxHp: 150 },
        damageReductionPct: 0.06
      },
      {
        pieces: 3,
        label: '+22 ATK, +20 DEF, +24% Shield Power, +10 HP Regen/tick',
        stats: { attack: 22, defense: 20 },
        shieldPowerPct: 0.24,
        passiveHpRegen: 10
      },
      {
        pieces: 4,
        label: '+16 ATK, +80 Max HP, +5% Crit, +6% Extra Dmg Reduction',
        stats: { attack: 16, maxHp: 80, critChance: 5 },
        damageReductionPct: 0.06
      }
    ]
  }
};

export interface ActiveSetSummary {
  id: SetBonusId;
  name: string;
  color: string;
  equippedCount: number;
  totalPieces: number;
  unlockedTiers: SetBonusTier[];
}

export function computeActiveSetBonuses(equipment: EquipmentMap): {
  stats: StatBlock;
  shieldPowerPct: number;
  cooldownReduction: number;
  critDamageBonus: number;
  moveSpeedBonus: number;
  gatherXpBonus: number;
  doubleGatherChance: number;
  damageReductionPct: number;
  healPowerPct: number;
  aoeRadiusBonus: number;
  lifeLeechOnCrit: number;
  passiveHpRegen: number;
  sets: ActiveSetSummary[];
} {
  const counts = new Map<SetBonusId, number>();
  for (const item of Object.values(equipment)) {
    if (!item) continue;
    const sid = item.setId ?? ITEM_TEMPLATES[item.templateId]?.setId;
    if (sid) counts.set(sid, (counts.get(sid) ?? 0) + 1);
  }

  const stats: StatBlock = {};
  let shieldPowerPct = 0;
  let cooldownReduction = 0;
  let critDamageBonus = 0;
  let moveSpeedBonus = 0;
  let gatherXpBonus = 0;
  let doubleGatherChance = 0;
  let damageReductionPct = 0;
  let healPowerPct = 0;
  let aoeRadiusBonus = 0;
  let lifeLeechOnCrit = 0;
  let passiveHpRegen = 0;
  const sets: ActiveSetSummary[] = [];

  for (const [sid, count] of counts.entries()) {
    const def = SET_BONUS_DEFS[sid];
    if (!def) continue;
    const unlocked = def.tiers.filter((t) => count >= t.pieces);
    sets.push({
      id: sid,
      name: def.name,
      color: def.color,
      equippedCount: count,
      totalPieces: def.pieceIds.length,
      unlockedTiers: unlocked
    });
    for (const tier of unlocked) {
      for (const [k, v] of Object.entries(tier.stats)) {
        if (typeof v === 'number') {
          const key = k as keyof StatBlock;
          stats[key] = (stats[key] ?? 0) + v;
        }
      }
      shieldPowerPct += tier.shieldPowerPct ?? 0;
      cooldownReduction += tier.cooldownReduction ?? 0;
      critDamageBonus += tier.critDamageBonus ?? 0;
      moveSpeedBonus += tier.moveSpeedBonus ?? 0;
      gatherXpBonus += tier.gatherXpBonus ?? 0;
      doubleGatherChance += tier.doubleGatherChance ?? 0;
      damageReductionPct += tier.damageReductionPct ?? 0;
      healPowerPct += tier.healPowerPct ?? 0;
      aoeRadiusBonus += tier.aoeRadiusBonus ?? 0;
      lifeLeechOnCrit += tier.lifeLeechOnCrit ?? 0;
      passiveHpRegen += tier.passiveHpRegen ?? 0;
    }
  }

  return {
    stats,
    shieldPowerPct,
    cooldownReduction,
    critDamageBonus,
    moveSpeedBonus,
    gatherXpBonus,
    doubleGatherChance,
    damageReductionPct,
    healPowerPct,
    aoeRadiusBonus,
    lifeLeechOnCrit,
    passiveHpRegen,
    sets
  };
}

export function getDefaultScrollSlots(tpl: Pick<ItemTemplate, 'kind' | 'minLevel' | 'scrollSlots'>): number {
  if (tpl.kind !== 'equipment') return 0;
  if (typeof tpl.scrollSlots === 'number') return tpl.scrollSlots;
  return tpl.minLevel >= 5 ? 7 : tpl.minLevel >= 4 ? 6 : 5;
}

export interface RarityMeta {
  id: Rarity;
  label: string;
  color: string;
  weight: number; // relative drop weight out of 100
  statMultiplier: number;
  bonusAffixCount: number;
}

export const RARITY_TABLE: Record<Rarity, RarityMeta> = {
  common: {
    id: 'common',
    label: 'Common',
    color: '#d8d2c5',
    weight: 78,
    statMultiplier: 1.0,
    bonusAffixCount: 0
  },
  uncommon: {
    id: 'uncommon',
    label: 'Uncommon',
    color: '#5ed17e',
    weight: 15,
    statMultiplier: 1.12,
    bonusAffixCount: 1
  },
  rare: {
    id: 'rare',
    label: 'Rare',
    color: '#52a7f2',
    weight: 5.2,
    statMultiplier: 1.25,
    bonusAffixCount: 2
  },
  epic: {
    id: 'epic',
    label: 'Epic',
    color: '#e67e22',
    weight: 1.5,
    statMultiplier: 1.4,
    bonusAffixCount: 3
  },
  mythic: {
    id: 'mythic',
    label: 'Mythic',
    color: '#ffd54f',
    weight: 0.3,
    statMultiplier: 1.6,
    bonusAffixCount: 3
  }
};

export const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'mythic'];

export interface UpgradeTier {
  targetLevel: number; // 1..10
  successRate: number; // 0..1
  goldCost: number;
  stoneCost: number;
  downgradeOnFail: boolean;
}

export const MAX_UPGRADE_LEVEL = 10;

export const UPGRADE_TIERS: UpgradeTier[] = [
  { targetLevel: 1, successRate: 1.0, goldCost: 30, stoneCost: 1, downgradeOnFail: false },
  { targetLevel: 2, successRate: 1.0, goldCost: 55, stoneCost: 1, downgradeOnFail: false },
  { targetLevel: 3, successRate: 0.95, goldCost: 90, stoneCost: 1, downgradeOnFail: false },
  { targetLevel: 4, successRate: 0.85, goldCost: 140, stoneCost: 2, downgradeOnFail: false },
  { targetLevel: 5, successRate: 0.72, goldCost: 210, stoneCost: 2, downgradeOnFail: true },
  { targetLevel: 6, successRate: 0.58, goldCost: 310, stoneCost: 3, downgradeOnFail: true },
  { targetLevel: 7, successRate: 0.45, goldCost: 450, stoneCost: 3, downgradeOnFail: true },
  { targetLevel: 8, successRate: 0.32, goldCost: 650, stoneCost: 4, downgradeOnFail: true },
  { targetLevel: 9, successRate: 0.22, goldCost: 920, stoneCost: 5, downgradeOnFail: true },
  { targetLevel: 10, successRate: 0.14, goldCost: 1300, stoneCost: 6, downgradeOnFail: true }
];

export function getUpgradeTier(currentLevel: number): UpgradeTier | null {
  if (currentLevel < 0 || currentLevel >= MAX_UPGRADE_LEVEL) return null;
  return UPGRADE_TIERS[currentLevel] ?? null;
}

export const ITEM_TEMPLATES: Record<string, ItemTemplate> = {
  // Consumables & Upgrade Materials
  health_potion: {
    id: 'health_potion',
    name: 'Crimson Potion',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'hp_pot',
    description: 'Minor early healing draught (+70 HP). Cooked food heals far more in your Food Quickslot (Q).',
    sellValue: 12,
    stackable: true,
    healHp: 70
  },
  mana_potion: {
    id: 'mana_potion',
    name: 'Sapphire Potion',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'mp_pot',
    description: 'Crafted mana potion (Herblore Lv.1). Restores 60 MP instantly — bind to your MP Quickslot (E).',
    sellValue: 12,
    stackable: true,
    healMp: 60
  },
  starlight_stone: {
    id: 'starlight_stone',
    name: 'Starlight Stone',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'stone',
    description: 'Forging catalyst used at the Blacksmith to upgrade gear from +0 to +10.',
    sellValue: 25,
    stackable: true
  },
  safe_charm: {
    id: 'safe_charm',
    name: 'Warding Charm',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'charm',
    description: 'Protects an item from downgrading if a +5 to +10 upgrade attempt fails.',
    sellValue: 90,
    stackable: true
  },
  ap_reset_scroll: {
    id: 'ap_reset_scroll',
    name: 'Stat Reset Scroll',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll_ap',
    description: 'Resets STR, DEX, INT, and VIT to base 4 and refunds all spent Stat Points.',
    sellValue: 60,
    stackable: true,
    defaultRarity: 'rare'
  },
  sp_reset_scroll: {
    id: 'sp_reset_scroll',
    name: 'Ability Reset Scroll',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll_sp',
    description: 'Clears all Ability Tree ranks & Mutator Runes and refunds every spent Ability Point.',
    sellValue: 60,
    stackable: true,
    defaultRarity: 'rare'
  },

  // MapleStory-inspired Equipment Upgrade Scrolls (applied in Forge Scroll Slotting)
  scroll_100_atk: {
    id: 'scroll_100_atk',
    name: '100% Scroll for Weapon Power',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll_100',
    description: '100% pass rate. Permanently adds +2 ATK & +2 MAG to any weapon (uses 1 slot).',
    sellValue: 28,
    stackable: true,
    defaultRarity: 'common',
    scrollSpec: {
      successRate: 1.0,
      targetSlots: ['weapon'],
      stats: { attack: 2, magic: 2 }
    }
  },
  scroll_60_atk: {
    id: 'scroll_60_atk',
    name: '60% Scroll for Weapon Power',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll_60',
    description: '60% pass rate. Adds +5 ATK, +5 MAG & +1% Crit to a weapon (uses 1 slot even on fail).',
    sellValue: 65,
    stackable: true,
    defaultRarity: 'uncommon',
    scrollSpec: {
      successRate: 0.6,
      targetSlots: ['weapon'],
      stats: { attack: 5, magic: 5, critChance: 1 }
    }
  },
  scroll_10_legend: {
    id: 'scroll_10_legend',
    name: '10% Masterwork Legend Scroll',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll_10',
    description: '10% pass rate! Massive +12 ATK, +12 MAG, +4% Crit & +25 HP on any gear piece.',
    sellValue: 130,
    stackable: true,
    defaultRarity: 'epic',
    scrollSpec: {
      successRate: 0.1,
      stats: { attack: 12, magic: 12, critChance: 4, maxHp: 25 }
    }
  },
  scroll_60_armor: {
    id: 'scroll_60_armor',
    name: '60% Scroll for Armor Fortitude',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll_armor',
    description: '60% pass rate. Adds +4 DEF & +22 Max HP to Armor, Helm, Boots, Cape, Gloves, or Offhand.',
    sellValue: 60,
    stackable: true,
    defaultRarity: 'uncommon',
    scrollSpec: {
      successRate: 0.6,
      targetSlots: ['armor', 'helm', 'boots', 'cape', 'gloves', 'offhand'],
      stats: { defense: 4, maxHp: 22 }
    }
  },
  scroll_30_dark: {
    id: 'scroll_30_dark',
    name: '30% Dark Chaos Scroll',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll_dark',
    description: '30% pass: +9 ATK, +9 MAG, +5 DEF, +3% Crit! Warning: 50% destroy risk on fail unless Warding Charm is checked.',
    sellValue: 115,
    stackable: true,
    defaultRarity: 'rare',
    scrollSpec: {
      successRate: 0.3,
      destroyOnFailChance: 0.5,
      stats: { attack: 9, magic: 9, defense: 5, critChance: 3 }
    }
  },

  // Beginner Lv.1–9 Training Weapons (Sticks, Toy Wands & Slingshots — roll all rarities before 1st Job at Lv.10!)
  wooden_stick: {
    id: 'wooden_stick',
    name: 'Wooden Stick',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    minLevel: 1,
    baseStats: { attack: 3, maxHp: 4 },
    icon: 'sword',
    description: 'A knobby oak stick for Beginners practicing swings. Higher-rarity sticks drop in early zones until 1st Job Knight (Lv.10)!',
    sellValue: 5
  },
  gnarled_oak_branch: {
    id: 'gnarled_oak_branch',
    name: 'Gnarled Oak Stick',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    minLevel: 4,
    baseStats: { attack: 6, defense: 1, maxHp: 10 },
    icon: 'sword',
    description: 'Dense briarwood walking stick prized by Lv.4+ Knight Beginners before earning real blades at Lv.10.',
    sellValue: 16
  },
  ironbark_stick: {
    id: 'ironbark_stick',
    name: 'Ironbark Stick',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    minLevel: 7,
    baseStats: { attack: 9, defense: 2, maxHp: 16, critChance: 2 },
    icon: 'sword',
    description: 'Hardened ancient ironbark club-stick for seasoned Lv.7–9 Knight Beginners preparing for 1st Job.',
    sellValue: 32
  },
  pot_lid_buckler: {
    id: 'pot_lid_buckler',
    name: 'Wooden Training Lid',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    requiredJobTier: 0,
    minLevel: 4,
    baseStats: { defense: 3, maxHp: 8 },
    icon: 'shield',
    description: 'Banded wooden barrel lid strapped as a Beginner Knight offhand until unlocking real shields at Lv.10.',
    sellValue: 14
  },
  toy_wand: {
    id: 'toy_wand',
    name: 'Toy Wand',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    minLevel: 1,
    baseStats: { magic: 3, maxMp: 6 },
    icon: 'staff',
    description: 'A star-tipped toy wand for Beginners practicing sparks. Higher-rarity toy wands drop in early zones until 1st Job Wizard (Lv.10)!',
    sellValue: 5
  },
  sparkler_toy_wand: {
    id: 'sparkler_toy_wand',
    name: 'Starspark Toy Wand',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    minLevel: 4,
    baseStats: { magic: 6, maxMp: 14, critChance: 2 },
    icon: 'staff',
    description: 'Glittering brass-star toy wand brimming with bright sparks for Lv.4+ Wizard Beginners.',
    sellValue: 16
  },
  moonbeam_toy_wand: {
    id: 'moonbeam_toy_wand',
    name: 'Moonbeam Toy Wand',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    minLevel: 7,
    baseStats: { magic: 9, maxMp: 22, critChance: 4 },
    icon: 'staff',
    description: 'Crescent-tipped glowing toy wand coveted by Lv.7–9 Wizard Beginners ahead of 1st Job.',
    sellValue: 32
  },
  slingshot: {
    id: 'slingshot',
    name: 'Slingshot',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    minLevel: 1,
    baseStats: { attack: 3, critChance: 2 },
    icon: 'bow',
    description: 'A forked Y-branch slingshot for Beginners learning aim. Higher-rarity slingshots drop in early zones until 1st Job Bowman (Lv.10)!',
    sellValue: 5
  },
  oak_slingshot: {
    id: 'oak_slingshot',
    name: 'Oakwood Slingshot',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    minLevel: 4,
    baseStats: { attack: 6, critChance: 4, speed: 2 },
    icon: 'bow',
    description: 'Supple cured-oak slingshot with taut sinew bands for Lv.4+ Bowman Beginners.',
    sellValue: 16
  },
  catacomb_slingshot: {
    id: 'catacomb_slingshot',
    name: 'Horn-Bound Slingshot',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    minLevel: 7,
    baseStats: { attack: 9, critChance: 6, speed: 4 },
    icon: 'bow',
    description: 'Master-carved horn-wrapped slingshot firing high-speed pebbles for Lv.7–9 Bowman Beginners.',
    sellValue: 32
  },

  // Knight Weapons & Shields (Real Weapons — require 1st Job Lv.10)
  iron_runeblade: {
    id: 'iron_runeblade',
    name: 'Iron Runeblade',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 1,
    minLevel: 1,
    baseStats: { attack: 17, defense: 3, maxHp: 26 },
    icon: 'sword',
    description: 'Balanced 1st Job Knight blade etched with starter runes.',
    sellValue: 55
  },
  valen_greatsword: {
    id: 'valen_greatsword',
    name: 'Valenhold Longsword',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 3,
    baseStats: { attack: 18, defense: 3, maxHp: 22 },
    icon: 'sword',
    description: 'Forged in Valenhold steel for seasoned knights.',
    sellValue: 80
  },
  moonlit_claymore: {
    id: 'moonlit_claymore',
    name: 'Moonlit Sovereign Blade',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 5,
    reqStats: { str: 14 },
    baseStats: { attack: 28, defense: 6, maxHp: 38, critChance: 4 },
    icon: 'sword',
    description: 'Relic blade dropped from the Moonlit Crypt.',
    sellValue: 175
  },
  oak_buckler: {
    id: 'oak_buckler',
    name: 'Oak Buckler',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    requiredJobTier: 1,
    minLevel: 1,
    baseStats: { defense: 10, maxHp: 32 },
    icon: 'shield',
    description: 'Sturdy wooden shield banded with bronze.',
    sellValue: 45
  },
  aegis_kite: {
    id: 'aegis_kite',
    name: 'Aegis Kite Shield',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    minLevel: 4,
    baseStats: { defense: 16, maxHp: 40 },
    icon: 'shield',
    description: 'Heavy mystic shield built to tank dungeon bosses.',
    sellValue: 130
  },

  // Wizard Staves
  apprentice_staff: {
    id: 'apprentice_staff',
    name: 'Apprentice Staff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 1,
    baseStats: { magic: 18, maxMp: 38, critChance: 3 },
    icon: 'staff',
    description: 'Ash staff tipped with a glowing quartz prism.',
    sellValue: 55
  },
  frostweave_spire: {
    id: 'frostweave_spire',
    name: 'Frostweave Spire',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 3,
    baseStats: { magic: 20, maxMp: 35, critChance: 3 },
    icon: 'staff',
    description: 'Amplifies elemental spells with crystalline resonance.',
    sellValue: 85
  },
  archlich_scepter: {
    id: 'archlich_scepter',
    name: 'Astral Archlich Scepter',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 16,
    reqStats: { int: 18 },
    setId: 'starlight_arcana',
    baseStats: { magic: 46, maxMp: 95, critChance: 6 },
    icon: 'staff',
    description: 'Pulses with ancient power from the Moonlit Crypt and Sunken Sanctum.',
    sellValue: 190
  },

  // Ranger Bows
  ashwood_bow: {
    id: 'ashwood_bow',
    name: 'Ashwood Shortbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 1,
    minLevel: 1,
    baseStats: { attack: 17, critChance: 6, speed: 5 },
    icon: 'bow',
    description: 'Nimble recurve bow favored by meadow scouts.',
    sellValue: 55
  },
  windrunner_longbow: {
    id: 'windrunner_longbow',
    name: 'Windrunner Longbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 3,
    baseStats: { attack: 18, critChance: 8, speed: 6 },
    icon: 'bow',
    description: 'Silently looses arrows across the ruins.',
    sellValue: 85
  },
  eclipse_warbow: {
    id: 'eclipse_warbow',
    name: 'Eclipse Warbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 5,
    reqStats: { dex: 14 },
    baseStats: { attack: 29, critChance: 12, speed: 10 },
    icon: 'bow',
    description: 'Masterwork bow forged from crypt-heart yew.',
    sellValue: 185
  },

  // Armor, Helms, Boots, Rings, Capes, Gloves, Amulets (Shared or Set-tuned)
  squire_hauberk: {
    id: 'squire_hauberk',
    name: 'Squire Hauberk',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 1,
    baseStats: { defense: 8, maxHp: 20 },
    icon: 'armor',
    description: 'Chainmail tunic offering dependable protection.',
    sellValue: 32
  },
  initiate_robe: {
    id: 'initiate_robe',
    name: 'Initiate Robe',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 1,
    baseStats: { defense: 4, magic: 4, maxMp: 24 },
    icon: 'armor',
    description: 'Woven mantle threaded with silver mana-silk.',
    sellValue: 32
  },
  scout_jerkin: {
    id: 'scout_jerkin',
    name: 'Scout Jerkin',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 1,
    baseStats: { defense: 6, attack: 3, critChance: 2 },
    icon: 'armor',
    description: 'Supple leather armor built for agility.',
    sellValue: 32
  },
  warden_plate: {
    id: 'warden_plate',
    name: 'Crypt Warden Cuirass',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 15,
    setId: 'crypt_warden',
    baseStats: { defense: 49, maxHp: 168, magic: 18, attack: 15 },
    icon: 'armor',
    description: 'Enchanted chestguard claimed from dungeon guardians.',
    sellValue: 150
  },
  iron_coif: {
    id: 'iron_coif',
    name: 'Traveler Helm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 1,
    baseStats: { defense: 5, maxHp: 14 },
    icon: 'helm',
    description: 'Riveted helm guarding against ambushes.',
    sellValue: 40
  },
  crown_of_embers: {
    id: 'crown_of_embers',
    name: 'Ashen Circlet',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 15,
    setId: 'crypt_warden',
    baseStats: { defense: 27, magic: 24, attack: 21, maxHp: 86 },
    icon: 'helm',
    description: 'Warm bronze circlet radiating subtle battle focus.',
    sellValue: 135
  },
  strider_boots: {
    id: 'strider_boots',
    name: 'Strider Boots',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 1,
    baseStats: { defense: 4, speed: 5, maxHp: 12 },
    icon: 'boots',
    description: 'Lightweight boots suited for long dungeon delves.',
    sellValue: 42
  },
  signet_of_lutik: {
    id: 'signet_of_lutik',
    name: 'Lutik Signet Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 2,
    baseStats: { attack: 5, magic: 5, defense: 4, critChance: 4 },
    icon: 'ring',
    description: 'Heirloom band prized by adventurers across the realm.',
    sellValue: 110
  },

  // Starfall Archipelago Starter Gear & Loaned Island Practice Tools
  starfall_novice_cape: {
    id: 'starfall_novice_cape',
    name: 'Starfall Novice Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    baseStats: { defense: 2, maxHp: 12 },
    icon: 'cape',
    description: 'Warm sea-blue woven cape gifted by Elder Lyra on Starfall Isle.',
    sellValue: 18
  },
  starfall_training_gloves: {
    id: 'starfall_training_gloves',
    name: 'Starfall Training Gloves',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 1,
    baseStats: { attack: 2, magic: 2, defense: 1 },
    icon: 'gloves',
    description: 'Padded sparring wraps awarded by Captain Garrick on Starfall Landing.',
    sellValue: 20
  },
  starfall_bronze_ring: {
    id: 'starfall_bronze_ring',
    name: 'Starfall Forged Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 1,
    baseStats: { defense: 2, maxHp: 14, critChance: 2 },
    icon: 'ring',
    defaultRarity: 'uncommon',
    description: 'Humble copper-bronze band hammered in Starfall Grove with Apprentice Bramwell.',
    sellValue: 28
  },
  starfall_practice_net: {
    id: 'starfall_practice_net',
    name: 'Starfall Practice Net',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'fishing_pole',
    description: 'Loaned practice net for Starfall Grove. Auto-uses straight from your Tool Belt! Returned to Harbormaster Voss before sailing.',
    sellValue: 0,
    toolKind: 'fishing_pole',
    fishingToolStyle: 'net',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },
  starfall_practice_hatchet: {
    id: 'starfall_practice_hatchet',
    name: 'Starfall Practice Hatchet',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'axe',
    description: 'Loaned practice hatchet for Starfall Grove. Auto-uses straight from your Tool Belt! Returned to Harbormaster Voss before sailing.',
    sellValue: 0,
    toolKind: 'axe',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },
  starfall_practice_pickaxe: {
    id: 'starfall_practice_pickaxe',
    name: 'Starfall Practice Pickaxe',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'pickaxe',
    description: 'Loaned practice pickaxe for Starfall Grove. Auto-uses straight from your Tool Belt! Returned to Harbormaster Voss before sailing.',
    sellValue: 0,
    toolKind: 'pickaxe',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },
  starfall_practice_shears: {
    id: 'starfall_practice_shears',
    name: 'Starfall Practice Shears',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'tool',
    description: 'Loaned herbalist shears from Mystic Talia for Starfall Ruin Glade. Auto-draws straight from your Tool Belt! Returned to Harbormaster Voss before sailing.',
    sellValue: 0,
    toolKind: 'shears',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },
  barnaby_driftwood_rod: {
    id: 'barnaby_driftwood_rod',
    name: "Barnaby's Driftwood Rod",
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'fishing_pole',
    description:
      'Weathered driftwood casting rod handed down from Barnaby’s Boathouse. Auto-draws from your Tool Belt at any Rod Pool! Complete Line & Lure to unlock full Tackle Shop gear.',
    sellValue: 0,
    toolKind: 'fishing_pole',
    fishingToolStyle: 'rod',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },
  rowan_field_hatchet: {
    id: 'rowan_field_hatchet',
    name: "Rowan's Field Hatchet",
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'axe',
    description:
      'Sturdy forester’s felling hatchet loaned by Forester Rowan in Whisperwood Grove. Auto-draws from your Tool Belt to chop Oak Trees!',
    sellValue: 0,
    toolKind: 'axe',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },
  torin_prospector_pick: {
    id: 'torin_prospector_pick',
    name: "Torin's Prospector Pick",
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'pickaxe',
    description:
      'Well-balanced quarry prospector pick handed over by Master Miner Torin in Ironpeak Quarry. Auto-draws from your Tool Belt to mine Copper Seams!',
    sellValue: 0,
    toolKind: 'pickaxe',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },

  // Capes (rendered live behind your hero!)
  traveler_cloak: {
    id: 'traveler_cloak',
    name: 'Valenhold Cloak',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    baseStats: { defense: 4, maxHp: 16 },
    icon: 'cape',
    description: 'Weathered crimson travel cloak stitched in Valenhold.',
    sellValue: 45
  },
  crypt_warden_cloak: {
    id: 'crypt_warden_cloak',
    name: 'Crypt Warden Mantle',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 15,
    setId: 'crypt_warden',
    baseStats: { defense: 31, attack: 18, maxHp: 107 },
    icon: 'cape',
    description: 'Gilded obsidian war-cloak worn by Crypt Wardens.',
    sellValue: 145
  },
  starlight_mantle: {
    id: 'starlight_mantle',
    name: 'Starlight Arcana Cloak',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 16,
    setId: 'starlight_arcana',
    baseStats: { magic: 33, maxMp: 123, defense: 16, critChance: 5 },
    icon: 'cape',
    description: 'Luminous astral silk shimmering with constellations.',
    sellValue: 175
  },
  angler_cape: {
    id: 'angler_cape',
    name: 'Master Gatherer Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    setId: 'master_gatherer',
    baseStats: { defense: 5, maxHp: 18, speed: 4 },
    icon: 'cape',
    description: 'Emerald-trimmed skilling cloak prized by anglers and woodsmen.',
    sellValue: 85
  },

  // Gloves
  leather_bracers: {
    id: 'leather_bracers',
    name: 'Leather Bracers',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 1,
    baseStats: { attack: 3, magic: 3, speed: 3 },
    icon: 'gloves',
    description: 'Supple wristguards steadying swings and spellcasting.',
    sellValue: 40
  },
  crypt_gauntlets: {
    id: 'crypt_gauntlets',
    name: 'Crypt Warden Gauntlets',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 15,
    setId: 'crypt_warden',
    baseStats: { attack: 27, defense: 24, critChance: 5 },
    icon: 'gloves',
    description: 'Steel-plated gauntlets forged in crypt ember.',
    sellValue: 140
  },
  astral_gloves: {
    id: 'astral_gloves',
    name: 'Starlight Weave Gloves',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 16,
    setId: 'starlight_arcana',
    baseStats: { magic: 30, critChance: 6, speed: 5, maxMp: 76 },
    icon: 'gloves',
    description: 'Rune-embroidered silk gloves accelerating arcane weaves.',
    sellValue: 165
  },
  woodsman_grips: {
    id: 'woodsman_grips',
    name: 'Woodsman Grips',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 1,
    setId: 'master_gatherer',
    baseStats: { attack: 4, defense: 4, speed: 4 },
    icon: 'gloves',
    description: 'Reinforced bark-leather gloves built for long gathering sessions.',
    sellValue: 80
  },

  // Amulets
  bronze_talisman: {
    id: 'bronze_talisman',
    name: 'Traveler Talisman',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 1,
    baseStats: { maxHp: 22, maxMp: 18, defense: 3 },
    icon: 'amulet',
    description: 'Warm bronze pendant engraved with a Valenhold ward.',
    sellValue: 48
  },
  starlight_pendant: {
    id: 'starlight_pendant',
    name: 'Starlight Arcana Pendant',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 16,
    setId: 'starlight_arcana',
    baseStats: { magic: 32, maxMp: 136, critChance: 6 },
    icon: 'amulet',
    description: 'Crystalline pendant housing a fragment of fallen starlight.',
    sellValue: 155
  },
  harvesters_charm: {
    id: 'harvesters_charm',
    name: "Harvester's Amulet",
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 1,
    setId: 'master_gatherer',
    baseStats: { maxHp: 25, maxMp: 20, critChance: 3 },
    icon: 'amulet',
    description: 'Jade-leaf amulet bringing bounty to anglers, woodcutters, and chefs.',
    sellValue: 90
  },

  // Gathering Tools (Fishing Tools & Woodcutting Axes — must be equipped in Weapon slot to use)
  small_cast_net: {
    id: 'small_cast_net',
    name: 'Woven Cast Net',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'fishing_pole',
    description: 'Weighted rope mesh net (Req Fishing Lv.1). Ideal for sweeping shallow schooling fish like Silver Perch & Brook Trout.',
    sellValue: 18,
    toolKind: 'fishing_pole',
    fishingToolStyle: 'net',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },
  wooden_fishing_pole: {
    id: 'wooden_fishing_pole',
    name: 'Ash Fishing Pole',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'fishing_pole',
    description: 'Supple ash rod (Req Fishing Lv.1). Classic baited bobber fishing for ponds and lakes.',
    sellValue: 15,
    toolKind: 'fishing_pole',
    fishingToolStyle: 'rod',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },
  riverwood_rod: {
    id: 'riverwood_rod',
    name: 'Riverwood Pole',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'fishing_pole',
    description: 'Tier 2 Fishing Rod (Req Fishing Lv.15). Balanced bait rod for River Bass, Golden Carp & deeper waters.',
    sellValue: 90,
    toolKind: 'fishing_pole',
    fishingToolStyle: 'rod',
    toolTier: 2,
    reqSkillLevel: 15,
    defaultRarity: 'uncommon'
  },
  willow_fly_rod: {
    id: 'willow_fly_rod',
    name: 'Willow Fly Rod',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'fishing_pole',
    description: 'Whippy Tier 2 Fly Rod (Req Fishing Lv.10). Graceful false-cast dry-fly loops prized by Brook Trout, Oasis Koi & Salmon.',
    sellValue: 95,
    toolKind: 'fishing_pole',
    fishingToolStyle: 'fly_rod',
    toolTier: 2,
    reqSkillLevel: 10,
    defaultRarity: 'uncommon'
  },
  barbed_fishing_spear: {
    id: 'barbed_fishing_spear',
    name: 'Barbed Fishing Spear',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: { attack: 2 },
    icon: 'fishing_pole',
    description: 'Pronged Tier 2 Fishing Spear (Req Fishing Lv.28). Required for Spear Dropoff spots (River Bass & rare Moonfin Pike).',
    sellValue: 135,
    toolKind: 'fishing_pole',
    fishingToolStyle: 'spear',
    toolTier: 2,
    reqSkillLevel: 28,
    defaultRarity: 'uncommon'
  },
  starlight_rod: {
    id: 'starlight_rod',
    name: 'Starlight Angler Rod',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'fishing_pole',
    description: 'Tier 3 Master Rod (Req Fishing Lv.55). Faster bites & rare fish luck at Bait Rod spots.',
    sellValue: 225,
    toolKind: 'fishing_pole',
    fishingToolStyle: 'rod',
    toolTier: 3,
    reqSkillLevel: 55,
    defaultRarity: 'rare'
  },
  iron_harpoon: {
    id: 'iron_harpoon',
    name: 'Iron Whaler Harpoon',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: { attack: 3 },
    icon: 'fishing_pole',
    description: 'Heavy corded Tier 3 Harpoon (Req Fishing Lv.45). Required for Deep Harpoon spots (Moonfin Pike & rare Starlight Salmon).',
    sellValue: 245,
    toolKind: 'fishing_pole',
    fishingToolStyle: 'harpoon',
    toolTier: 3,
    reqSkillLevel: 45,
    defaultRarity: 'rare'
  },
  iron_hatchet: {
    id: 'iron_hatchet',
    name: 'Iron Hatchet',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'axe',
    description: 'Sturdy felling hatchet. Clip to your Tool Belt to chop timber in Whisperwood Grove (very weak in combat).',
    sellValue: 15,
    toolKind: 'axe',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },
  steel_woodaxe: {
    id: 'steel_woodaxe',
    name: 'Valenhold Woodaxe',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'axe',
    description: 'Tier 2 Woodcutting Axe (Req Woodcutting Lv.12). Faster chops & bonus logs across Silver Birch and Oak.',
    sellValue: 90,
    toolKind: 'axe',
    toolTier: 2,
    reqSkillLevel: 12,
    defaultRarity: 'uncommon'
  },
  runic_lumberaxe: {
    id: 'runic_lumberaxe',
    name: 'Runic Elderaxe',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'axe',
    description: 'Tier 3 Master Axe (Req Woodcutting Lv.30). Blazing chop speed & double-log chance on Willow and hardwood groves.',
    sellValue: 225,
    toolKind: 'axe',
    toolTier: 3,
    reqSkillLevel: 30,
    defaultRarity: 'rare'
  },

  // Raw Fish (OSRS-style: 1 slot per raw fish in your backpack; stacks neatly in your Bank Vault!)
  raw_perch: {
    id: 'raw_perch',
    name: 'Raw Silver Perch',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Fresh lake perch. Cook at a campfire with an Oak Log to make Grilled Silver Perch.',
    sellValue: 10,
    stackable: false,
    defaultRarity: 'common'
  },
  raw_trout: {
    id: 'raw_trout',
    name: 'Raw Brook Trout',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Speckled stream trout. Cook over a campfire for restorative Seared Brook Trout.',
    sellValue: 16,
    stackable: false,
    defaultRarity: 'common'
  },
  raw_bass: {
    id: 'raw_bass',
    name: 'Raw River Bass',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Hearty emerald bass. Smoke with Birch Logs for Hearth-Smoked Bass (+DEF buff).',
    sellValue: 24,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  raw_golden_carp: {
    id: 'raw_golden_carp',
    name: 'Raw Golden Carp',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Shimmering golden carp prized by chefs for regenerating Golden Carp Feasts.',
    sellValue: 38,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  raw_moonfin: {
    id: 'raw_moonfin',
    name: 'Raw Moonfin Pike',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Rare lunar-scaled pike. Cook with Willow Logs for a crit-boosting Hunter Fillet.',
    sellValue: 55,
    stackable: false,
    defaultRarity: 'rare'
  },
  raw_starlight_salmon: {
    id: 'raw_starlight_salmon',
    name: 'Raw Starlight Salmon',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Legendary glowing salmon from Mirrorlake depths. Simmer with Elderwood for Starlight Stew.',
    sellValue: 85,
    stackable: false,
    defaultRarity: 'epic'
  },

  // Timber Logs (1-per-slot in Backpack, auto-stored in Timber Harness & stacked infinitely in Bank!)
  oak_log: {
    id: 'oak_log',
    name: 'Oak Log',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'log',
    description: 'Warm-burning oak firewood used for campfire cooking.',
    sellValue: 8,
    stackable: false,
    defaultRarity: 'common'
  },
  birch_log: {
    id: 'birch_log',
    name: 'Silver Birch Log',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'log',
    description: 'Aromatic pale birch timber ideal for smoking hearty river fish.',
    sellValue: 16,
    stackable: false,
    defaultRarity: 'common'
  },
  willow_log: {
    id: 'willow_log',
    name: 'Willow Log',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'log',
    description: 'Fragrant riverside willow wood that infuses gourmet fillets with keen focus.',
    sellValue: 28,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  elderwood_log: {
    id: 'elderwood_log',
    name: 'Elderwood Log',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'log',
    description: 'Ancient ember-hearted timber used to brew legendary Starlight Salmon Stew.',
    sellValue: 52,
    stackable: false,
    defaultRarity: 'rare'
  },

  // Burnt Cooking Outcome (Stackable so AFK cooking batches never clutter your backpack)
  burnt_food: {
    id: 'burnt_food',
    name: 'Charred Food',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description:
      'Overcooked to a smoky crisp. Stackable so burnt dishes only ever take 1 bag slot — drop it or toss it at any town shop.',
    sellValue: 1,
    stackable: true,
    defaultRarity: 'common'
  },

  // Cooked Foods (Primary HP healing — bind to Food Quickslot Q!)
  grilled_perch: {
    id: 'grilled_perch',
    name: 'Grilled Silver Perch',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 95 HP instantly (stronger than a Crimson Potion) — bind to your Food Quickslot (Q).',
    sellValue: 22,
    stackable: true,
    healHp: 95,
    defaultRarity: 'common'
  },
  seared_trout: {
    id: 'seared_trout',
    name: 'Seared Brook Trout',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 125 HP & 45 MP instantly.',
    sellValue: 34,
    stackable: true,
    healHp: 125,
    healMp: 45,
    defaultRarity: 'common'
  },
  smoked_bass: {
    id: 'smoked_bass',
    name: 'Hearth-Smoked Bass',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 145 HP & grants Ironbark (+14 Defense for 60s).',
    sellValue: 52,
    stackable: true,
    healHp: 145,
    foodBuff: {
      id: 'food_buff',
      name: 'Ironbark',
      durationMs: 60_000,
      defenseBonus: 14
    },
    defaultRarity: 'uncommon'
  },
  golden_carp_feast: {
    id: 'golden_carp_feast',
    name: 'Golden Carp Feast',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 185 HP & grants Hearty Vigor (+10 ATK/MAG & +10 HP/2s Regen for 60s).',
    sellValue: 78,
    stackable: true,
    healHp: 185,
    foodBuff: {
      id: 'food_buff',
      name: 'Hearty Vigor',
      durationMs: 60_000,
      attackBonus: 10,
      magicBonus: 10,
      hpRegenPerTick: 10
    },
    defaultRarity: 'uncommon'
  },
  moonfin_fillet: {
    id: 'moonfin_fillet',
    name: 'Moonfin Hunter Fillet',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 160 HP & 60 MP + Keen Instinct (+14% Crit & +14 ATK/MAG for 60s).',
    sellValue: 110,
    stackable: true,
    healHp: 160,
    healMp: 60,
    foodBuff: {
      id: 'food_buff',
      name: 'Keen Instinct',
      durationMs: 60_000,
      attackBonus: 14,
      magicBonus: 14,
      critBonus: 14
    },
    defaultRarity: 'rare'
  },
  starlight_salmon_stew: {
    id: 'starlight_salmon_stew',
    name: 'Starlight Salmon Stew',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 230 HP & 140 MP + Starlight Rush (+18% Move Speed, +18 ATK/MAG, +10 DEF for 75s).',
    sellValue: 175,
    stackable: true,
    healHp: 230,
    healMp: 140,
    foodBuff: {
      id: 'food_buff',
      name: 'Starlight Rush',
      durationMs: 75_000,
      attackBonus: 18,
      magicBonus: 18,
      defenseBonus: 10,
      moveSpeedBonus: 0.18
    },
    defaultRarity: 'epic'
  },

  // === Mining Pickaxes (OSRS Skilling Tools — must be equipped in Weapon slot to mine) ===
  bronze_pickaxe: {
    id: 'bronze_pickaxe',
    name: 'Bronze Pickaxe',
    kind: 'tool',
    slot: 'weapon',
    toolKind: 'pickaxe',
    toolTier: 1,
    reqSkillLevel: 1,
    minLevel: 1,
    baseStats: {},
    icon: 'tool',
    description: 'Tier 1 pickaxe. Equip in your Weapon slot to mine ore veins in Ironpeak Quarry (very weak in combat).',
    sellValue: 18,
    stackable: false,
    defaultRarity: 'common'
  },
  iron_pickaxe: {
    id: 'iron_pickaxe',
    name: 'Tempered Iron Pickaxe',
    kind: 'tool',
    slot: 'weapon',
    toolKind: 'pickaxe',
    toolTier: 2,
    reqSkillLevel: 12,
    minLevel: 1,
    baseStats: {},
    icon: 'tool',
    description: 'Tier 2 pickaxe (Req Mining Lv.12). Clip to your Tool Belt for faster strikes & bonus ore luck on Iron Veins.',
    sellValue: 95,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  mithril_pickaxe: {
    id: 'mithril_pickaxe',
    name: 'Mithril Quarry Pickaxe',
    kind: 'tool',
    slot: 'weapon',
    toolKind: 'pickaxe',
    toolTier: 3,
    reqSkillLevel: 30,
    minLevel: 1,
    baseStats: {},
    icon: 'tool',
    description: 'Tier 3 pickaxe (Req Mining Lv.30). Clip to your Tool Belt to cleave Mithril & deeper mineral lodes.',
    sellValue: 225,
    stackable: false,
    defaultRarity: 'rare'
  },
  starlight_pickaxe: {
    id: 'starlight_pickaxe',
    name: 'Starlight Runepick',
    kind: 'tool',
    slot: 'weapon',
    toolKind: 'pickaxe',
    toolTier: 4,
    reqSkillLevel: 65,
    minLevel: 1,
    baseStats: {},
    icon: 'tool',
    description: 'Masterwork Tier 4 pickaxe (Req Mining Lv.65). High-era speed & yield across Starlight Crystal veins.',
    sellValue: 480,
    stackable: false,
    defaultRarity: 'epic'
  },

  // === Herbalist Shears (Tool Belt skilling tools for Herblore wild foraging & Farm harvest bonus) ===
  bronze_shears: {
    id: 'bronze_shears',
    name: 'Bronze Shears',
    kind: 'tool',
    slot: 'weapon',
    toolKind: 'shears',
    toolTier: 1,
    reqSkillLevel: 1,
    minLevel: 1,
    baseStats: {},
    icon: 'tool',
    description: 'Tier 1 herbalist shears. Clip to your Tool Belt to cleanly snip wild herb patches across the realm.',
    sellValue: 18,
    stackable: false,
    defaultRarity: 'common'
  },
  iron_shears: {
    id: 'iron_shears',
    name: 'Iron Shears',
    kind: 'tool',
    slot: 'weapon',
    toolKind: 'shears',
    toolTier: 2,
    reqSkillLevel: 12,
    minLevel: 1,
    baseStats: {},
    icon: 'tool',
    description: 'Tier 2 shears (Req Herblore Lv.12). Clip to your Tool Belt for brisk snips & +8% bonus herb yield.',
    sellValue: 95,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  mithril_shears: {
    id: 'mithril_shears',
    name: 'Mithril Secateurs',
    kind: 'tool',
    slot: 'weapon',
    toolKind: 'shears',
    toolTier: 3,
    reqSkillLevel: 30,
    minLevel: 1,
    baseStats: {},
    icon: 'tool',
    description: 'Tier 3 secateurs (Req Herblore Lv.30). Razor-light blades grant swift snips & +16% bonus herb yield.',
    sellValue: 225,
    stackable: false,
    defaultRarity: 'rare'
  },
  starlight_shears: {
    id: 'starlight_shears',
    name: 'Starlight Secateurs',
    kind: 'tool',
    slot: 'weapon',
    toolKind: 'shears',
    toolTier: 4,
    reqSkillLevel: 65,
    minLevel: 1,
    baseStats: {},
    icon: 'tool',
    description: 'Masterwork Tier 4 secateurs (Req Herblore Lv.65). High-era speed & +24% bonus herb yield.',
    sellValue: 480,
    stackable: false,
    defaultRarity: 'epic'
  },

  // === Raw Ores (1-per-slot in Backpack, auto-stored in Ore Sack & stacked infinitely in Bank!) & Smelted Bars ===
  copper_ore: {
    id: 'copper_ore',
    name: 'Copper Ore',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'ore',
    description: 'Warm reddish copper ore mined in Ironpeak Quarry. Smelt into Bronze Bars.',
    sellValue: 11,
    stackable: false,
    defaultRarity: 'common'
  },
  iron_ore: {
    id: 'iron_ore',
    name: 'Iron Ore',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'ore',
    description: 'Dense grey iron ore. Smelt into Iron Bars or forge Starlight Stones.',
    sellValue: 22,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  mithril_ore: {
    id: 'mithril_ore',
    name: 'Mithril Ore',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'ore',
    description: 'Azure-veined mithril ore prized by master smiths for endgame arms & plate.',
    sellValue: 46,
    stackable: false,
    defaultRarity: 'rare'
  },
  starlight_ore: {
    id: 'starlight_ore',
    name: 'Starlight Ore',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'ore',
    description: 'Celestial crystalline ore from deep Ironpeak. Smelts into radiant Starlight Bars.',
    sellValue: 88,
    stackable: false,
    defaultRarity: 'epic'
  },
  bronze_bar: {
    id: 'bronze_bar',
    name: 'Bronze Bar',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'bar',
    description: 'Smelted bronze ingot. Used to forge Sharpening Whetstones.',
    sellValue: 24,
    stackable: true,
    defaultRarity: 'common'
  },
  iron_bar: {
    id: 'iron_bar',
    name: 'Iron Bar',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'bar',
    description: 'Refined iron ingot. Used to temper Starlight Stones and sturdy gear.',
    sellValue: 48,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  mithril_bar: {
    id: 'mithril_bar',
    name: 'Mithril Bar',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'bar',
    description: 'Gleaming azure mithril ingot forged at the Ironpeak Anvil.',
    sellValue: 95,
    stackable: true,
    defaultRarity: 'rare'
  },
  starlight_bar: {
    id: 'starlight_bar',
    name: 'Starlight Bar',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'bar',
    description: 'Luminous starlight bullion used to craft Warding Charms & 60% Weapon Scrolls.',
    sellValue: 185,
    stackable: true,
    defaultRarity: 'epic'
  },

  // === Smithed Consumable & Craftable Endgame Gear ===
  sharpening_whetstone: {
    id: 'sharpening_whetstone',
    name: 'Runed Whetstone',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'whetstone',
    description: 'Hones your weapon for 90s: +14 ATK/MAG & +10% Crit Chance. Use straight from your Bag.',
    sellValue: 45,
    stackable: true,
    foodBuff: {
      id: 'whetstone_buff',
      name: 'Honed Edge',
      durationMs: 90_000,
      attackBonus: 14,
      magicBonus: 14,
      critBonus: 10
    },
    defaultRarity: 'uncommon'
  },
  mithril_warblade: {
    id: 'mithril_warblade',
    name: 'Mithril Warblade',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 5,
    baseStats: { attack: 26, defense: 6, critChance: 6, maxHp: 45 },
    icon: 'sword',
    description: 'Hand-forged azure warblade smithed at Ironpeak Quarry.',
    sellValue: 290,
    stackable: false,
    defaultRarity: 'rare'
  },
  starlight_runestaff: {
    id: 'starlight_runestaff',
    name: 'Starlight Runestaff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 5,
    baseStats: { magic: 30, maxMp: 65, critChance: 7 },
    icon: 'staff',
    description: 'Mithril-inlaid focus rod forged to amplify arcane bursts.',
    sellValue: 290,
    stackable: false,
    defaultRarity: 'rare'
  },
  mithril_recurve_bow: {
    id: 'mithril_recurve_bow',
    name: 'Mithril Recurve Bow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 5,
    baseStats: { attack: 27, speed: 9, critChance: 9 },
    icon: 'bow',
    description: 'Feather-light mithril-laminated bow smithed for lethal precision.',
    sellValue: 290,
    stackable: false,
    defaultRarity: 'rare'
  },
  mithril_bastion_plate: {
    id: 'mithril_bastion_plate',
    name: 'Mithril Bastion Plate',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 5,
    baseStats: { defense: 18, maxHp: 110, speed: 3 },
    icon: 'armor',
    description: 'Master-smithed mithril cuirass balancing ironclad protection with agility.',
    sellValue: 310,
    stackable: false,
    defaultRarity: 'epic'
  },

  // === Zone Achievement Diary Reward Capes ===
  valenhold_diary_cape: {
    id: 'valenhold_diary_cape',
    name: 'Valenhold Herald Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    baseStats: { defense: 6, maxHp: 45, attack: 5, magic: 5 },
    icon: 'cape',
    description: 'Awarded for completing the Valenhold Haven Achievement Diary.',
    sellValue: 180,
    stackable: false,
    defaultRarity: 'rare'
  },
  mirrorlake_diary_cape: {
    id: 'mirrorlake_diary_cape',
    name: 'Mirrorlake Angler Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    baseStats: { defense: 5, maxMp: 45, critChance: 5, speed: 5 },
    icon: 'cape',
    description: 'Awarded for completing the Mirrorlake Shores Achievement Diary.',
    sellValue: 180,
    stackable: false,
    defaultRarity: 'rare'
  },
  whisperwood_diary_cape: {
    id: 'whisperwood_diary_cape',
    name: 'Whisperwood Forester Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    baseStats: { defense: 6, maxHp: 40, speed: 7, critChance: 4 },
    icon: 'cape',
    description: 'Awarded for completing the Whisperwood Grove Achievement Diary.',
    sellValue: 180,
    stackable: false,
    defaultRarity: 'rare'
  },
  ironpeak_diary_cape: {
    id: 'ironpeak_diary_cape',
    name: 'Ironpeak Forgemaster Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    baseStats: { defense: 9, attack: 7, magic: 7, maxHp: 60 },
    icon: 'cape',
    description: 'Awarded for completing the Ironpeak Quarry Achievement Diary.',
    sellValue: 220,
    stackable: false,
    defaultRarity: 'epic'
  },

  // === Cooperative Party Quest Drops, Tokens & Shop Exclusives ===
  pq_coupon: {
    id: 'pq_coupon',
    name: 'Vault PQ Coupon',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'coupon',
    description: 'Glowing Party Quest pass dropped by Vault Guardians.',
    sellValue: 5,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  pq_token: {
    id: 'pq_token',
    name: 'PQ Commendation Token',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'pq_token',
    description: 'Earned from Party Quest clears & Bonus Treasure Chests. Redeem in the PQ Token Shop!',
    sellValue: 25,
    stackable: true,
    defaultRarity: 'rare'
  },
  pq_ribbon_cap: {
    id: 'pq_ribbon_cap',
    name: 'Vault Ribbon Cap',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 2,
    baseStats: { defense: 8, maxHp: 65, critChance: 6, speed: 6 },
    icon: 'helm',
    description: 'Iconic Party Quest trophy helm redeemed from Lyra’s PQ Token Shop.',
    sellValue: 240,
    stackable: false,
    defaultRarity: 'epic'
  },
  pq_guardian_ring: {
    id: 'pq_guardian_ring',
    name: 'Moonlit Guardian Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 3,
    baseStats: { attack: 9, magic: 9, maxHp: 50, critChance: 8 },
    icon: 'ring',
    description: 'Cooperative PQ ring humming with allied synergy. Exclusive to the PQ Token Shop.',
    sellValue: 280,
    stackable: false,
    defaultRarity: 'epic'
  },
  pq_wing_cloak: {
    id: 'pq_wing_cloak',
    name: 'Astral Squad Cloak',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 4,
    baseStats: { defense: 8, attack: 8, magic: 8, speed: 9, maxHp: 55 },
    icon: 'cape',
    description: 'Shimmering feathered squad cape awarded to veteran Party Quest leaders.',
    sellValue: 340,
    stackable: false,
    defaultRarity: 'epic'
  },
  belfry_pass: {
    id: 'belfry_pass',
    name: 'Belfry Gear Pass',
    kind: 'material',
    minLevel: 10,
    baseStats: {},
    icon: 'belfry_pass',
    description: 'Engraved brass gear seal dropped inside the Fractured Belfry PQ.',
    sellValue: 5,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  belfry_apprentice_monocle: {
    id: 'belfry_apprentice_monocle',
    name: 'Belfry Apprentice Monocle',
    kind: 'equipment',
    slot: 'eyewear',
    minLevel: 10,
    scrollSlots: 5,
    baseStats: { attack: 4, magic: 4, defense: 4, maxHp: 35, critChance: 2, speed: 3 },
    icon: 'belfry_apprentice_monocle',
    description:
      'Brass starlight monocle awarded exclusively for completing the Fractured Belfry PQ 3 times.',
    sellValue: 260,
    stackable: false,
    defaultRarity: 'rare'
  },
  cracked_astrolabe_spectacles: {
    id: 'cracked_astrolabe_spectacles',
    name: 'Cracked Astrolabe Spectacles',
    kind: 'equipment',
    slot: 'eyewear',
    minLevel: 10,
    scrollSlots: 7,
    baseStats: { attack: 10, magic: 10, defense: 8, maxHp: 85, maxMp: 35, critChance: 6, speed: 6 },
    icon: 'cracked_astrolabe_spectacles',
    description:
      'Fractured brass spectacles salvaged from Horologium’s shattered orrery. Prized well into the midgame — earned exclusively from 10 Fractured Belfry PQ clears (repeatable every 10 clears).',
    sellValue: 640,
    stackable: false,
    defaultRarity: 'epic'
  },
  gilded_astrolabe_spectacles: {
    id: 'gilded_astrolabe_spectacles',
    name: 'Gilded Astrolabe Spectacles',
    kind: 'equipment',
    slot: 'eyewear',
    minLevel: 15,
    scrollSlots: 7,
    baseStats: { attack: 16, magic: 16, defense: 12, maxHp: 135, maxMp: 55, critChance: 9, speed: 9 },
    icon: 'gilded_astrolabe_spectacles',
    description:
      'Flawlessly restored celestial spectacles radiating twin rings of starlight. Awarded exclusively to veterans with 25 Fractured Belfry PQ clears.',
    sellValue: 1450,
    stackable: false,
    defaultRarity: 'mythic'
  },
  slayer_helm: {
    id: 'slayer_helm',
    name: 'Black Slayer Helm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 1,
    baseStats: { attack: 6, magic: 6, defense: 12, maxHp: 45, critChance: 5 },
    icon: 'helm',
    description: 'Forged by Slayer Master Vex. Grants +15% Damage & +10% Crit Chance against your active Slayer task!',
    sellValue: 180,
    stackable: false,
    defaultRarity: 'epic'
  },
  imbued_heart_charm: {
    id: 'imbued_heart_charm',
    name: 'Imbued Heart Charm',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 3,
    baseStats: { attack: 10, magic: 12, defense: 8, maxHp: 55, maxMp: 40, critChance: 8 },
    icon: 'amulet',
    description: 'Pulsing crystalline trophy heart dropped by Superior Slayer Monsters or redeemed from Slayer Master Vex.',
    sellValue: 360,
    stackable: false,
    defaultRarity: 'mythic'
  },
  town_return_scroll: {
    id: 'town_return_scroll',
    name: 'Town Return Scroll',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll_town',
    description: 'Town Return Scroll. Instantly warps you safely to Valenhold Haven with no cooldown!',
    sellValue: 15,
    stackable: true,
    defaultRarity: 'uncommon'
  },

  // === Herblore Wild Herbs ===
  sunleaf_herb: {
    id: 'sunleaf_herb',
    name: 'Sunleaf Herb',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'herb',
    description: 'Sun-warmed medicinal leaf gathered across Valenhold and Whispering Meadows. Brewed at an Alchemy Cauldron.',
    sellValue: 10,
    stackable: true,
    defaultRarity: 'common'
  },
  moonpetal_leaf: {
    id: 'moonpetal_leaf',
    name: 'Moonpetal Leaf',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'herb',
    description: 'Luminous silver-blue blossom growing near Mirrorlake Shores and Whisperwood Grove.',
    sellValue: 20,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  emberroot: {
    id: 'emberroot',
    name: 'Emberroot',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'herb',
    description: 'Warm, iron-rich root unearthed near Ironpeak Quarry and Ashen Ruins.',
    sellValue: 34,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  desert_saffron: {
    id: 'desert_saffron',
    name: 'Desert Saffron',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'herb',
    description: 'Prized golden spice-blossom blooming around the oases of Sunscorched Dunes.',
    sellValue: 54,
    stackable: true,
    defaultRarity: 'rare'
  },
  frostbloom: {
    id: 'frostbloom',
    name: 'Frostbloom Petal',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'herb',
    description: 'Crystalline alpine flower thriving in the snowdrifts of Frostpeak Summit.',
    sellValue: 82,
    stackable: true,
    defaultRarity: 'epic'
  },

  // === Herblore Stat-Buff Elixirs (Drink straight from Bag/Inventory — no Q/E slots!) ===
  elixir_might: {
    id: 'elixir_might',
    name: 'Elixir of Might',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Brewed Sunleaf stat-buff draught: +12 ATK & +6% Crit Chance for 90s. Drink straight from your Bag.',
    sellValue: 30,
    stackable: true,
    foodBuff: {
      id: 'elixir_buff',
      name: 'Elixir of Might',
      durationMs: 90_000,
      attackBonus: 12,
      critBonus: 6
    },
    defaultRarity: 'common'
  },
  elixir_arcana: {
    id: 'elixir_arcana',
    name: 'Elixir of Arcana',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Moonpetal infusion: +14 MAG & +12 MP/2s Regen for 90s.',
    sellValue: 48,
    stackable: true,
    foodBuff: {
      id: 'elixir_buff',
      name: 'Elixir of Arcana',
      durationMs: 90_000,
      magicBonus: 14,
      mpRegenPerTick: 12
    },
    defaultRarity: 'uncommon'
  },
  elixir_ironbark: {
    id: 'elixir_ironbark',
    name: 'Ironbark Tonic',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Emberroot distillation: +18 DEF & +12 HP/2s Regen for 90s.',
    sellValue: 68,
    stackable: true,
    foodBuff: {
      id: 'elixir_buff',
      name: 'Ironbark Tonic',
      durationMs: 90_000,
      defenseBonus: 18,
      hpRegenPerTick: 12
    },
    defaultRarity: 'uncommon'
  },
  elixir_swiftfoot: {
    id: 'elixir_swiftfoot',
    name: 'Swiftfoot Draught',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Spiced Desert Saffron flask: +22% Move Speed & +10% Crit Chance for 90s.',
    sellValue: 96,
    stackable: true,
    foodBuff: {
      id: 'elixir_buff',
      name: 'Swiftfoot Rush',
      durationMs: 90_000,
      moveSpeedBonus: 0.22,
      critBonus: 10
    },
    defaultRarity: 'rare'
  },
  elixir_scholar: {
    id: 'elixir_scholar',
    name: 'Elixir of the Scholar',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Radiant focus tonic: +25% Character & Skill XP for 120s! Stacks with combat Elixirs.',
    sellValue: 120,
    stackable: true,
    foodBuff: {
      id: 'elixir_xp_buff',
      name: 'Scholar Focus (+25% XP)',
      durationMs: 120_000,
      xpBonusPct: 0.25
    },
    defaultRarity: 'rare'
  },
  elixir_frostfury: {
    id: 'elixir_frostfury',
    name: 'Frostfury Flask',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Masterwork Frostbloom alchemy: +24 ATK/MAG, +16 DEF, +14% Crit & +14% Move Speed for 105s.',
    sellValue: 185,
    stackable: true,
    foodBuff: {
      id: 'elixir_buff',
      name: 'Frostfury',
      durationMs: 105_000,
      attackBonus: 24,
      magicBonus: 24,
      defenseBonus: 16,
      critBonus: 14,
      moveSpeedBonus: 0.14
    },
    defaultRarity: 'epic'
  },

  // === Runecrafting Essence & Craftable Runes ===
  rune_essence: {
    id: 'rune_essence',
    name: 'Rune Essence',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'rune_essence',
    description: 'Raw resonant stone siphoned from Rune Essence Monoliths. Enchant at any Arcane Altar into sigils, wards, staves & scrolls.',
    sellValue: 12,
    stackable: true,
    defaultRarity: 'common'
  },
  waystone_rune: {
    id: 'waystone_rune',
    name: 'Waystone Rune',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'rune',
    description: 'Arcane travel rune: immediately resets Home Teleport & Waystone cooldowns and restores 50 MP!',
    sellValue: 36,
    stackable: true,
    healMp: 50,
    clearTeleportCooldowns: true,
    defaultRarity: 'uncommon'
  },
  hearth_ward_rune: {
    id: 'hearth_ward_rune',
    name: 'Hearth Ward Rune',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'rune',
    description: 'Heartland warding rune: restores 45 HP & 35 MP plus +10 DEF & +6 HP/2s Regen for 45s. Stacks with Food & Elixirs!',
    sellValue: 46,
    stackable: true,
    healHp: 45,
    healMp: 35,
    foodBuff: {
      id: 'rune_buff',
      name: 'Hearth Ward',
      durationMs: 45_000,
      defenseBonus: 10,
      hpRegenPerTick: 6
    },
    defaultRarity: 'uncommon'
  },
  ember_surge_rune: {
    id: 'ember_surge_rune',
    name: 'Ember Surge Rune',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'rune',
    description: 'Crackling combat rune: +18 ATK/MAG & +12% Crit Chance for 45s. Stacks with Food & Elixirs!',
    sellValue: 64,
    stackable: true,
    foodBuff: {
      id: 'rune_buff',
      name: 'Ember Surge',
      durationMs: 45_000,
      attackBonus: 18,
      magicBonus: 18,
      critBonus: 12
    },
    defaultRarity: 'uncommon'
  },
  aegis_ward_rune: {
    id: 'aegis_ward_rune',
    name: 'Aegis Ward Rune',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'rune',
    description: 'Defensive bastion rune: grants an instant 140 HP Barrier Shield & +16 DEF for 45s!',
    sellValue: 96,
    stackable: true,
    foodBuff: {
      id: 'rune_buff',
      name: 'Aegis Ward',
      durationMs: 45_000,
      defenseBonus: 16,
      shieldHp: 140
    },
    defaultRarity: 'rare'
  },
  astral_overcharge_rune: {
    id: 'astral_overcharge_rune',
    name: 'Astral Overcharge Rune',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'rune',
    description: 'Apex Frostpeak rune: restores 120 MP + grants +26 ATK/MAG, +16% Crit & +20% XP for 60s!',
    sellValue: 180,
    stackable: true,
    healMp: 120,
    foodBuff: {
      id: 'rune_buff',
      name: 'Astral Overcharge',
      durationMs: 60_000,
      attackBonus: 26,
      magicBonus: 26,
      critBonus: 16,
      xpBonusPct: 0.2
    },
    defaultRarity: 'epic'
  },

  // === Desert Oasis Catch & Dish ===
  raw_oasis_koi: {
    id: 'raw_oasis_koi',
    name: 'Raw Oasis Koi',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Iridescent gold-and-turquoise koi fished from the oasis of Sunscorched Dunes.',
    sellValue: 62,
    stackable: false,
    defaultRarity: 'rare'
  },
  spiced_oasis_koi: {
    id: 'spiced_oasis_koi',
    name: 'Spiced Oasis Koi',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 205 HP & 85 MP + Desert Vigor (+16 ATK/MAG, +12 DEF & +12 HP/2s Regen for 70s).',
    sellValue: 135,
    stackable: true,
    healHp: 205,
    healMp: 85,
    foodBuff: {
      id: 'food_buff',
      name: 'Desert Vigor',
      durationMs: 70_000,
      attackBonus: 16,
      magicBonus: 16,
      defenseBonus: 12,
      hpRegenPerTick: 12
    },
    defaultRarity: 'rare'
  },

  // === Sunscorched Dunes & Frostpeak Summit Relics (Lv.15–30 1st Job -> 2nd Job Curve) ===
  scorpion_fang_blade: {
    id: 'scorpion_fang_blade',
    name: 'Scorpion Fang Scimitar',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 1,
    minLevel: 62,
    baseStats: { attack: 139, critChance: 13, speed: 6, maxHp: 213 },
    icon: 'sword',
    description: 'Curved desert scimitar tempered with dune scorpion chitin.',
    sellValue: 410,
    stackable: false,
    defaultRarity: 'rare'
  },
  solaris_rod: {
    id: 'solaris_rod',
    name: 'Solaris Mirage Rod',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 62,
    baseStats: { magic: 147, maxMp: 302, critChance: 11, speed: 5 },
    icon: 'staff',
    description: 'Gilded sun-crystal conduit wielded by 1st Job Wizards braving Sunscorched Dunes.',
    sellValue: 410,
    stackable: false,
    defaultRarity: 'rare'
  },
  dune_recurve: {
    id: 'dune_recurve',
    name: 'Sunrunner Recurve Bow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 1,
    minLevel: 62,
    baseStats: { attack: 136, critChance: 14, speed: 11, maxHp: 136 },
    icon: 'bow',
    description: 'Sun-cured horn recurve strung for long-range dune hunting.',
    sellValue: 410,
    stackable: false,
    defaultRarity: 'rare'
  },
  sunfire_amulet: {
    id: 'sunfire_amulet',
    name: 'Sunfire Compass Amulet',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 66,
    baseStats: { attack: 68, magic: 68, defense: 42, maxHp: 390, critChance: 8 },
    icon: 'amulet',
    description: 'Radiant solar compass gifted by Nomad Sage Zahra or dropped across Sunscorched Dunes.',
    sellValue: 340,
    stackable: false,
    defaultRarity: 'epic'
  },
  glacier_greatsword: {
    id: 'glacier_greatsword',
    name: 'Glacier Vanguard Greatsword',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 1,
    minLevel: 84,
    baseStats: { attack: 168, defense: 37, maxHp: 347, critChance: 13 },
    icon: 'sword',
    description: 'Permafrost-forged claymore carried by Rime Knights atop Frostpeak Summit.',
    sellValue: 530,
    stackable: false,
    defaultRarity: 'epic'
  },
  glacier_longstaff: {
    id: 'glacier_longstaff',
    name: 'Glacier Spire Staff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 84,
    baseStats: { magic: 175, maxMp: 402, critChance: 14, defense: 26 },
    icon: 'staff',
    description: 'Crystalline frostpeak spire channeling razor-sharp alpine starlight.',
    sellValue: 530,
    stackable: false,
    defaultRarity: 'epic'
  },
  aurora_greatbow: {
    id: 'aurora_greatbow',
    name: 'Aurora Frost Greatbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 1,
    minLevel: 84,
    baseStats: { attack: 161, speed: 13, critChance: 17, maxHp: 201 },
    icon: 'bow',
    description: 'High-tension glacier yew greatbow humming with northern aurora winds.',
    sellValue: 530,
    stackable: false,
    defaultRarity: 'epic'
  },
  frostcrown_mantle: {
    id: 'frostcrown_mantle',
    name: 'Frostcrown Summit Mantle',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 92,
    setId: 'frostguard_regalia',
    baseStats: { defense: 140, attack: 140, magic: 140, maxHp: 898, critChance: 12, speed: 8 },
    icon: 'cape',
    description: 'Royal frost-trimmed expedition mantle awarded for "Crown of Frostpeak" or dropped by Alpine Knights.',
    sellValue: 560,
    stackable: false,
    defaultRarity: 'epic'
  },
  ascendant_signet: {
    id: 'ascendant_signet',
    name: 'Ascendant Mastery Signet',
    kind: 'equipment',
    slot: 'ring',
    requiredJobTier: 1,
    minLevel: 30,
    baseStats: { attack: 30, magic: 30, defense: 18, maxHp: 175, maxMp: 105, critChance: 10, speed: 5 },
    icon: 'ring',
    description: "Seal of Valenhold's Hall of Arms awarded upon completing the Second Job Trial.",
    sellValue: 640,
    stackable: false,
    defaultRarity: 'epic'
  },
  caldera_sunblade: {
    id: 'caldera_sunblade',
    name: 'Caldera Sunblade',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 2,
    minLevel: 122,
    reqStats: { str: 104 },
    baseStats: { attack: 268, defense: 63, maxHp: 570, critChance: 19 },
    icon: 'sword',
    description: '2nd Job Knight volcanic greatsword forged in the Obsidian Caldera. Radiates searing molten edge.',
    sellValue: 1150,
    stackable: false,
    defaultRarity: 'epic'
  },
  caldera_emberstaff: {
    id: 'caldera_emberstaff',
    name: 'Emberheart Sovereign Staff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 2,
    minLevel: 122,
    reqStats: { int: 104 },
    baseStats: { magic: 283, maxMp: 551, critChance: 20, speed: 6 },
    icon: 'staff',
    description: '2nd Job Wizard spire crowned with an eternal magma core from the Obsidian Caldera.',
    sellValue: 1150,
    stackable: false,
    defaultRarity: 'epic'
  },
  caldera_ashbow: {
    id: 'caldera_ashbow',
    name: 'Ashfire Sovereign Bow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 2,
    minLevel: 122,
    reqStats: { dex: 104 },
    baseStats: { attack: 260, critChance: 24, speed: 12, maxHp: 334 },
    icon: 'bow',
    description: '2nd Job Bowman recurve laminated from Caldera dragonbone and volcanic glass.',
    sellValue: 1150,
    stackable: false,
    defaultRarity: 'epic'
  },
  caldera_obsidian_plate: {
    id: 'caldera_obsidian_plate',
    name: 'Obsidian Sovereign Cuirass',
    kind: 'equipment',
    slot: 'armor',
    requiredJobTier: 2,
    minLevel: 122,
    setId: 'caldera_sovereign',
    baseStats: { defense: 173, maxHp: 944, attack: 63, magic: 63, critChance: 11 },
    icon: 'armor',
    description: 'Endgame 2nd Job basalt armor etched with molten gold wards from the Obsidian Caldera.',
    sellValue: 1080,
    stackable: false,
    defaultRarity: 'epic'
  },
  caldera_magma_band: {
    id: 'caldera_magma_band',
    name: 'Ignis Molten Band',
    kind: 'equipment',
    slot: 'ring',
    requiredJobTier: 2,
    minLevel: 126,
    baseStats: { attack: 99, magic: 99, defense: 53, maxHp: 515, maxMp: 305, critChance: 17, speed: 8 },
    icon: 'ring',
    description: "Mythic ring tempered in Ignis's caldera heart. Coveted by 2nd Job veterans.",
    sellValue: 1320,
    stackable: false,
    defaultRarity: 'mythic'
  },

  // === Lv.10–14 First-Job Vanguard Slot Fills ===
  vanguard_helm: {
    id: 'vanguard_helm',
    name: 'Vanguard Crested Helm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 24,
    baseStats: { defense: 29, attack: 16, magic: 16, maxHp: 130 },
    icon: 'helm',
    description: 'Tempered steel helm forged for 1st Job adventurers pushing beyond Ashenridge.',
    sellValue: 210,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  vanguard_greaves: {
    id: 'vanguard_greaves',
    name: 'Vanguard Strider Greaves',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 24,
    baseStats: { defense: 25, maxHp: 103, speed: 6 },
    icon: 'boots',
    description: 'Reinforced marching greaves worn by patrols of the Northern Frontier.',
    sellValue: 205,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  vanguard_gauntlets: {
    id: 'vanguard_gauntlets',
    name: 'Vanguard War Gauntlets',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 26,
    baseStats: { attack: 23, magic: 23, defense: 18, critChance: 6 },
    icon: 'gloves',
    description: 'Articulated ironclad gloves steadying strikes and spellweaving.',
    sellValue: 245,
    stackable: false,
    defaultRarity: 'rare'
  },
  vanguard_cloak: {
    id: 'vanguard_cloak',
    name: 'Vanguard Banner Cloak',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 26,
    baseStats: { defense: 25, maxHp: 131, attack: 16, magic: 16 },
    icon: 'cape',
    description: 'Heavy woolen battle-cloak stitched with Valenhold silver thread.',
    sellValue: 255,
    stackable: false,
    defaultRarity: 'rare'
  },
  sunforged_bulwark: {
    id: 'sunforged_bulwark',
    name: 'Sunforged Kite Shield',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    requiredJobTier: 1,
    minLevel: 68,
    baseStats: { defense: 148, maxHp: 780, attack: 54 },
    icon: 'shield',
    description: 'Gilded knight kite shield crafted to turn aside dune predators and dungeon bosses.',
    sellValue: 330,
    stackable: false,
    defaultRarity: 'rare'
  },
  runic_grimoire: {
    id: 'runic_grimoire',
    name: 'Runic Ley-Grimoire',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 30,
    reqStats: { int: 60 },
    baseStats: { magic: 45, maxMp: 194, critChance: 8, defense: 12 },
    icon: 'orb',
    description: 'Bound spellbook humming with starlight formulae for 1st Job Wizards.',
    sellValue: 330,
    stackable: false,
    defaultRarity: 'rare'
  },
  gale_quiver: {
    id: 'gale_quiver',
    name: 'Galewind Quiver',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'ranger',
    requiredJobTier: 1,
    minLevel: 30,
    baseStats: { attack: 37, critChance: 11, speed: 10, maxHp: 92 },
    icon: 'quiver',
    description: 'Feather-trimmed quiver steeped in canyon wind charms for rapid draws.',
    sellValue: 330,
    stackable: false,
    defaultRarity: 'rare'
  },
  desert_nomad_amulet: {
    id: 'desert_nomad_amulet',
    name: 'Nomad Wayfarer Amulet',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 64,
    baseStats: { attack: 47, magic: 47, defense: 38, maxHp: 306, maxMp: 192, critChance: 9 },
    icon: 'amulet',
    description: 'Turquoise desert charm guarding travelers across Sunscorched Dunes.',
    sellValue: 320,
    stackable: false,
    defaultRarity: 'rare'
  },

  // === Lv.16–22 Sunsteel & Dune Expedition Gear ===
  sunsteel_longsword: {
    id: 'sunsteel_longsword',
    name: 'Sunsteel Bastard Sword',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 1,
    minLevel: 72,
    baseStats: { attack: 159, defense: 38, maxHp: 322, critChance: 14 },
    icon: 'sword',
    description: 'Magma-tempered desert longsword smithed from refined Magma Bars.',
    sellValue: 490,
    stackable: false,
    defaultRarity: 'rare'
  },
  sunsteel_staff: {
    id: 'sunsteel_staff',
    name: 'Sunsteel Conduit Staff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 72,
    baseStats: { magic: 171, maxMp: 360, critChance: 14, speed: 5 },
    icon: 'staff',
    description: 'Radiant volcanic-glass conduit staff channeling intense elemental beams.',
    sellValue: 490,
    stackable: false,
    defaultRarity: 'rare'
  },
  sunsteel_longbow: {
    id: 'sunsteel_longbow',
    name: 'Sunsteel Warbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 1,
    minLevel: 72,
    baseStats: { attack: 155, critChance: 17, speed: 12, maxHp: 208 },
    icon: 'bow',
    description: 'Heavy-draw warbow reinforced with flexible magma-forged laminations.',
    sellValue: 490,
    stackable: false,
    defaultRarity: 'rare'
  },
  sunsteel_plate: {
    id: 'sunsteel_plate',
    name: 'Sunsteel Vanguard Plate',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 70,
    setId: 'sunscorched_nomad',
    baseStats: { defense: 107, maxHp: 608, attack: 37, magic: 37 },
    icon: 'armor',
    description: 'Heat-treated breastplate bridging Sunscorched Dunes and Frostpeak Summit.',
    sellValue: 495,
    stackable: false,
    defaultRarity: 'epic'
  },
  dune_sunhelm: {
    id: 'dune_sunhelm',
    name: 'Dune Suncrest Helm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 66,
    setId: 'sunscorched_nomad',
    baseStats: { defense: 70, attack: 43, magic: 43, maxHp: 330, critChance: 8 },
    icon: 'helm',
    description: 'Gilded bronze desert helm deflecting blinding sun glare and stinger strikes.',
    sellValue: 390,
    stackable: false,
    defaultRarity: 'rare'
  },
  dune_strider_boots: {
    id: 'dune_strider_boots',
    name: 'Mirage Strider Boots',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 68,
    setId: 'sunscorched_nomad',
    baseStats: { defense: 57, maxHp: 280, speed: 10, critChance: 8 },
    icon: 'boots',
    description: 'Sand-woven expedition boots granting nimble footing over dunes and canyons.',
    sellValue: 415,
    stackable: false,
    defaultRarity: 'rare'
  },

  // === Lv.22–28 Frostguard Regalia Set & Offhands ===
  frostguard_helm: {
    id: 'frostguard_helm',
    name: 'Frostguard Greathelm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 84,
    setId: 'frostguard_regalia',
    baseStats: { defense: 88, maxHp: 457, attack: 48, magic: 48, critChance: 9 },
    icon: 'helm',
    description: 'Glacier-forged visored helm worn by Frostpeak guardians.',
    sellValue: 590,
    stackable: false,
    defaultRarity: 'epic'
  },
  frostguard_boots: {
    id: 'frostguard_boots',
    name: 'Frostguard Ice-Treads',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 88,
    setId: 'frostguard_regalia',
    baseStats: { defense: 78, maxHp: 388, speed: 11, critChance: 9 },
    icon: 'boots',
    description: 'Cleated permafrost greaves steady even across sheer glacier sheets.',
    sellValue: 615,
    stackable: false,
    defaultRarity: 'epic'
  },
  frostguard_gauntlets: {
    id: 'frostguard_gauntlets',
    name: 'Frostguard War-Gauntlets',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 88,
    setId: 'frostguard_regalia',
    baseStats: { attack: 63, magic: 63, defense: 63, critChance: 12, speed: 6 },
    icon: 'gloves',
    description: 'Rime-etched battle gauntlets amplifying lethal precision.',
    sellValue: 620,
    stackable: false,
    defaultRarity: 'epic'
  },
  glacial_aegis: {
    id: 'glacial_aegis',
    name: 'Glacial Starlight Aegis',
    kind: 'equipment',
    slot: 'offhand',
    requiredJobTier: 1,
    minLevel: 92,
    baseStats: { defense: 99, attack: 57, magic: 64, maxHp: 514, maxMp: 283, critChance: 11 },
    icon: 'shield',
    description: 'Crystalline offhand focus cherished by all 1st Job champions scaling Frostpeak Summit.',
    sellValue: 690,
    stackable: false,
    defaultRarity: 'epic'
  },
  frostheart_amulet: {
    id: 'frostheart_amulet',
    name: 'Frostheart Crest Amulet',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 96,
    baseStats: { attack: 71, magic: 71, defense: 50, maxHp: 427, maxMp: 267, critChance: 14 },
    icon: 'amulet',
    description: 'Frozen starlight talisman harvested from the summit glacier.',
    sellValue: 720,
    stackable: false,
    defaultRarity: 'epic'
  },

  // === Lv.30–36 Caldera Sovereign Set & Apex Offhand/Amulet ===
  caldera_obsidian_helm: {
    id: 'caldera_obsidian_helm',
    name: 'Obsidian Sovereign Crown',
    kind: 'equipment',
    slot: 'helm',
    requiredJobTier: 2,
    minLevel: 122,
    setId: 'caldera_sovereign',
    baseStats: { defense: 126, maxHp: 689, attack: 79, magic: 79, critChance: 14 },
    icon: 'helm',
    description: 'Volcanic basalt helm crowned with glowing magma filigree for 2nd Job heroes.',
    sellValue: 1020,
    stackable: false,
    defaultRarity: 'epic'
  },
  caldera_magma_greaves: {
    id: 'caldera_magma_greaves',
    name: 'Magma-Strider Greaves',
    kind: 'equipment',
    slot: 'boots',
    requiredJobTier: 2,
    minLevel: 124,
    setId: 'caldera_sovereign',
    baseStats: { defense: 112, maxHp: 620, speed: 14, critChance: 13, attack: 56, magic: 56 },
    icon: 'boots',
    description: 'Obsidian-shod warboots that glide unfazed across molten ash and lava cracks.',
    sellValue: 990,
    stackable: false,
    defaultRarity: 'epic'
  },
  caldera_cinder_gauntlets: {
    id: 'caldera_cinder_gauntlets',
    name: 'Cinderflame Gauntlets',
    kind: 'equipment',
    slot: 'gloves',
    requiredJobTier: 2,
    minLevel: 126,
    setId: 'caldera_sovereign',
    baseStats: { attack: 99, magic: 99, defense: 84, critChance: 17, speed: 8 },
    icon: 'gloves',
    description: 'Masterwork Caldera gauntlets smithed from pure Obsidian Bars.',
    sellValue: 1120,
    stackable: false,
    defaultRarity: 'epic'
  },
  caldera_ash_mantle: {
    id: 'caldera_ash_mantle',
    name: 'Ashfire Sovereign Mantle',
    kind: 'equipment',
    slot: 'cape',
    requiredJobTier: 2,
    minLevel: 124,
    setId: 'caldera_sovereign',
    baseStats: { defense: 104, attack: 88, magic: 88, maxHp: 600, critChance: 15, speed: 9 },
    icon: 'cape',
    description: 'Ember-edged cloak of the Caldera Vanguard awarded for conquering Caldera Core.',
    sellValue: 1060,
    stackable: false,
    defaultRarity: 'epic'
  },
  caldera_bulwark: {
    id: 'caldera_bulwark',
    name: 'Caldera Obsidian Focus',
    kind: 'equipment',
    slot: 'offhand',
    requiredJobTier: 2,
    minLevel: 126,
    baseStats: { defense: 145, attack: 99, magic: 107, maxHp: 802, maxMp: 420, critChance: 16 },
    icon: 'shield',
    description: 'Endgame offhand relic balancing volcanic might and impenetrable warding.',
    sellValue: 1240,
    stackable: false,
    defaultRarity: 'mythic'
  },
  caldera_heart_amulet: {
    id: 'caldera_heart_amulet',
    name: 'Heart of the Caldera',
    kind: 'equipment',
    slot: 'amulet',
    requiredJobTier: 2,
    minLevel: 128,
    baseStats: { attack: 109, magic: 109, defense: 70, maxHp: 640, maxMp: 368, critChance: 19, speed: 7 },
    icon: 'amulet',
    description: 'Pulsing volcanic gem amulet prized by Apex Slayers and Caldera conquerors.',
    sellValue: 1280,
    stackable: false,
    defaultRarity: 'mythic'
  },

  // === Outer Realm & Frontier Zone Achievement Diary Capes ===
  catacombs_diary_cape: {
    id: 'catacombs_diary_cape',
    name: 'Catacomb Warden Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 28,
    baseStats: { defense: 30, attack: 26, magic: 26, maxHp: 190, speed: 6 },
    icon: 'cape',
    description: 'Awarded for completing the Sunken Catacombs & Outpost Achievement Diary.',
    sellValue: 290,
    stackable: false,
    defaultRarity: 'rare'
  },
  citadel_diary_cape: {
    id: 'citadel_diary_cape',
    name: 'Ashen Vanguard Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 48,
    baseStats: { defense: 52, attack: 48, magic: 48, maxHp: 330, critChance: 8, speed: 7 },
    icon: 'cape',
    description: 'Awarded for completing the Ashen Ruins & Citadel Achievement Diary.',
    sellValue: 380,
    stackable: false,
    defaultRarity: 'epic'
  },
  dunes_diary_cape: {
    id: 'dunes_diary_cape',
    name: 'Sunscorched Nomad Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 65,
    baseStats: { defense: 75, attack: 70, magic: 70, maxHp: 472, speed: 8 },
    icon: 'cape',
    description: 'Awarded for completing the Sunscorched Dunes Achievement Diary.',
    sellValue: 460,
    stackable: false,
    defaultRarity: 'epic'
  },
  frostpeak_diary_cape: {
    id: 'frostpeak_diary_cape',
    name: 'Frostpeak Sentinel Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 85,
    baseStats: { defense: 81, attack: 77, magic: 77, maxHp: 526, critChance: 12 },
    icon: 'cape',
    description: 'Awarded for completing the Frostpeak Summit Achievement Diary.',
    sellValue: 680,
    stackable: false,
    defaultRarity: 'epic'
  },
  caldera_diary_cape: {
    id: 'caldera_diary_cape',
    name: 'Caldera Sovereign Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 125,
    baseStats: { defense: 121, attack: 112, magic: 112, maxHp: 775, critChance: 16, speed: 9 },
    icon: 'cape',
    description: 'Awarded for completing the Obsidian Caldera Achievement Diary.',
    sellValue: 980,
    stackable: false,
    defaultRarity: 'mythic'
  },

  // === Tier-4 Epic Skilling Tools & Artisan Skilling Outfits ===
  starlight_fishing_rod: {
    id: 'starlight_fishing_rod',
    name: 'Starlight Astral Rod',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'fishing_pole',
    description: 'Masterwork Tier 4 Fly Rod (Req Fishing Lv.70). Maximum catch bar & rare fish luck across Oasis & Starlight waters.',
    sellValue: 480,
    stackable: false,
    toolKind: 'fishing_pole',
    fishingToolStyle: 'fly_rod',
    toolTier: 4,
    reqSkillLevel: 70,
    defaultRarity: 'epic'
  },
  starlight_axe: {
    id: 'starlight_axe',
    name: 'Starlight Astral Axe',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    baseStats: {},
    icon: 'axe',
    description: 'Masterwork Tier 4 Woodcutting Axe (Req Woodcutting Lv.60). High-era chop speed & bonus Elderwood log yield.',
    sellValue: 480,
    stackable: false,
    toolKind: 'axe',
    toolTier: 4,
    reqSkillLevel: 60,
    defaultRarity: 'epic'
  },
  prospector_helm: {
    id: 'prospector_helm',
    name: "Prospector's Lantern Helm",
    kind: 'equipment',
    slot: 'helm',
    minLevel: 1,
    setId: 'ironpeak_artisan',
    baseStats: { defense: 8, maxHp: 32 },
    icon: 'helm',
    description: 'Brass-lit quarry helmet part of the Ironpeak Artisan Mining & Smithing outfit.',
    sellValue: 135,
    stackable: false,
    defaultRarity: 'rare'
  },
  forgehand_apron: {
    id: 'forgehand_apron',
    name: "Forgehand's Leather Apron",
    kind: 'equipment',
    slot: 'armor',
    minLevel: 1,
    setId: 'ironpeak_artisan',
    baseStats: { defense: 11, maxHp: 45 },
    icon: 'armor',
    description: 'Heatproof smithing apron part of the Ironpeak Artisan Mining & Smithing outfit.',
    sellValue: 145,
    stackable: false,
    defaultRarity: 'rare'
  },
  smelter_gauntlets: {
    id: 'smelter_gauntlets',
    name: "Smelter's Cinder Gloves",
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 1,
    setId: 'ironpeak_artisan',
    baseStats: { defense: 7, attack: 6, speed: 4 },
    icon: 'gloves',
    description: 'Quilted forge gauntlets part of the Ironpeak Artisan Mining & Smithing outfit.',
    sellValue: 130,
    stackable: false,
    defaultRarity: 'rare'
  },
  herbalist_hood: {
    id: 'herbalist_hood',
    name: "Herbalist's Dew Hood",
    kind: 'equipment',
    slot: 'helm',
    minLevel: 1,
    setId: 'mystic_artisan',
    baseStats: { defense: 6, maxMp: 40, magic: 6 },
    icon: 'helm',
    description: 'Botanist cowl part of the Mystic Artisan Herblore & Enchanting outfit.',
    sellValue: 135,
    stackable: false,
    defaultRarity: 'rare'
  },
  runescribe_gloves: {
    id: 'runescribe_gloves',
    name: "Runescribe's Silk Gloves",
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 1,
    setId: 'mystic_artisan',
    baseStats: { magic: 8, maxMp: 35, speed: 4 },
    icon: 'gloves',
    description: 'Glyph-threaded gloves part of the Mystic Artisan Herblore & Enchanting outfit.',
    sellValue: 130,
    stackable: false,
    defaultRarity: 'rare'
  },
  alchemist_satchel: {
    id: 'alchemist_satchel',
    name: "Alchemist's Cape Satchel",
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    setId: 'mystic_artisan',
    baseStats: { defense: 7, maxHp: 28, maxMp: 45 },
    icon: 'cape',
    description: 'Vial-lined traveler cloak part of the Mystic Artisan Herblore & Enchanting outfit.',
    sellValue: 145,
    stackable: false,
    defaultRarity: 'rare'
  },

  // === Endgame Potions, Cleanse Draught & 2nd-Job Subclass Respec Tome ===
  cleanse_draught: {
    id: 'cleanse_draught',
    name: 'Purity Cleanse Draught',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Instantly purges Poison, Burn, & Chill debuffs, restores 120 HP, and grants 3s Purity Ward!',
    sellValue: 45,
    stackable: true,
    healHp: 120,
    cleanseDebuffs: true,
    defaultRarity: 'uncommon'
  },
  greater_health_potion: {
    id: 'greater_health_potion',
    name: 'Greater Crimson Potion',
    kind: 'consumable',
    minLevel: 10,
    baseStats: {},
    icon: 'potion_hp',
    description: 'Potent 1st Job restorative vial recovering 220 HP instantly.',
    sellValue: 42,
    stackable: true,
    healHp: 220,
    defaultRarity: 'uncommon'
  },
  greater_mana_potion: {
    id: 'greater_mana_potion',
    name: 'Greater Azure Potion',
    kind: 'consumable',
    minLevel: 10,
    baseStats: {},
    icon: 'potion_mp',
    description: 'Potent crafted arcane vial recovering 165 MP instantly — bind to your MP Quickslot (E).',
    sellValue: 42,
    stackable: true,
    healMp: 165,
    defaultRarity: 'uncommon'
  },
  supreme_health_potion: {
    id: 'supreme_health_potion',
    name: 'Supreme Caldera Potion',
    kind: 'consumable',
    minLevel: 24,
    baseStats: {},
    icon: 'potion_hp',
    description: 'Masterwork crimson draught recovering 420 HP instantly (bindable to Q alongside Food).',
    sellValue: 95,
    stackable: true,
    healHp: 420,
    defaultRarity: 'rare'
  },
  supreme_mana_potion: {
    id: 'supreme_mana_potion',
    name: 'Supreme Astral Potion',
    kind: 'consumable',
    minLevel: 24,
    baseStats: {},
    icon: 'potion_mp',
    description: 'Masterwork crafted azure vial recovering 310 MP instantly — bind to your MP Quickslot (E).',
    sellValue: 95,
    stackable: true,
    healMp: 310,
    defaultRarity: 'rare'
  },
  subclass_respec_scroll: {
    id: 'subclass_respec_scroll',
    name: 'Tome of Reawakening',
    kind: 'consumable',
    minLevel: 30,
    baseStats: {},
    icon: 'scroll',
    description: 'Present to your Class Master in Valenhold to switch your 2nd Job specialization and refund 2nd Job ability points.',
    sellValue: 260,
    stackable: true,
    defaultRarity: 'epic'
  },

  // === Lv.9–12 Endgame Caldera Materials, Food, Elixir & Runes ===
  magma_ore: {
    id: 'magma_ore',
    name: 'Magma Ore',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'ore',
    description: 'Glowing volcanic ore mined in Obsidian Caldera (Mining Lv.9). Smelts into Magma Bars.',
    sellValue: 135,
    stackable: false,
    defaultRarity: 'epic'
  },
  obsidian_ore: {
    id: 'obsidian_ore',
    name: 'Obsidian Heart Ore',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'ore',
    description: 'Apex volcanic crystal mined in Caldera Core (Mining Lv.11). Smelts into Obsidian Bars.',
    sellValue: 210,
    stackable: false,
    defaultRarity: 'mythic'
  },
  magma_bar: {
    id: 'magma_bar',
    name: 'Magma Bar',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'bar',
    description: 'Incandescent smelted ingot used to forge Sunsteel and Frostguard equipment.',
    sellValue: 280,
    stackable: true,
    defaultRarity: 'epic'
  },
  obsidian_bar: {
    id: 'obsidian_bar',
    name: 'Obsidian Bar',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'bar',
    description: 'Masterwork volcanic alloy ingot forged into Caldera Sovereign armor and gear.',
    sellValue: 440,
    stackable: true,
    defaultRarity: 'mythic'
  },
  raw_cinderfish: {
    id: 'raw_cinderfish',
    name: 'Raw Caldera Cinderfish',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Heat-scaled lava fish caught from thermal vents in Obsidian Caldera (Fishing Lv.9).',
    sellValue: 140,
    stackable: false,
    defaultRarity: 'epic'
  },
  ashen_log: {
    id: 'ashen_log',
    name: 'Ashen Ironwood Log',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'log',
    description: 'Charred iron-hard volcanic timber felled in Obsidian Caldera (Woodcutting Lv.9).',
    sellValue: 115,
    stackable: false,
    defaultRarity: 'epic'
  },
  emberbloom_herb: {
    id: 'emberbloom_herb',
    name: 'Emberbloom Petal',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'herb',
    description: 'Radiant caldera blossom harvested in Obsidian Caldera (Herblore Lv.10).',
    sellValue: 155,
    stackable: true,
    defaultRarity: 'epic'
  },
  cinderfish_feast: {
    id: 'cinderfish_feast',
    name: 'Caldera Cinderfish Feast',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 360 HP & 180 MP + Caldera Vigor (+26 ATK/MAG, +18 DEF, +16 HP/2s Regen for 90s).',
    sellValue: 295,
    stackable: true,
    healHp: 360,
    healMp: 180,
    foodBuff: {
      id: 'food_buff',
      name: 'Caldera Vigor',
      durationMs: 90_000,
      attackBonus: 26,
      magicBonus: 26,
      defenseBonus: 18,
      hpRegenPerTick: 16
    },
    defaultRarity: 'epic'
  },
  elixir_caldera: {
    id: 'elixir_caldera',
    name: 'Caldera Fury Elixir',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Apex Emberbloom alchemy: +34 ATK/MAG, +22 DEF, +18% Crit & +16% Move Speed for 120s!',
    sellValue: 320,
    stackable: true,
    foodBuff: {
      id: 'elixir_buff',
      name: 'Caldera Fury',
      durationMs: 120_000,
      attackBonus: 34,
      magicBonus: 34,
      defenseBonus: 22,
      critBonus: 18,
      moveSpeedBonus: 0.16
    },
    defaultRarity: 'mythic'
  },
  frostbite_ward_rune: {
    id: 'frostbite_ward_rune',
    name: 'Frostbite Ward Rune',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'rune',
    description: 'Glacial barrier rune: grants 240 HP Shield & +24 DEF for 60s, or imbue at the Forge (RC Lv.9).',
    sellValue: 230,
    stackable: true,
    foodBuff: {
      id: 'rune_buff',
      name: 'Frostbite Ward',
      durationMs: 60_000,
      defenseBonus: 24,
      shieldHp: 240
    },
    defaultRarity: 'epic'
  },
  obsidian_wrath_rune: {
    id: 'obsidian_wrath_rune',
    name: 'Obsidian Wrath Rune',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'rune',
    description: 'Apex volcanic rune: restores 180 MP & grants +34 ATK/MAG, +20% Crit for 60s, or imbue at the Forge (RC Lv.11).',
    sellValue: 360,
    stackable: true,
    healMp: 180,
    foodBuff: {
      id: 'rune_buff',
      name: 'Obsidian Wrath',
      durationMs: 60_000,
      attackBonus: 34,
      magicBonus: 34,
      critBonus: 20
    },
    defaultRarity: 'mythic'
  },
  // ==================== QUEST ITEMS (Dedicated Quest Inventory — non-bankable) ====================
  quest_brass_lures: {
    id: 'quest_brass_lures',
    name: "Barnaby's Brass Lures",
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'safe_charm',
    description: "Old Barnaby's recovered brass fishing lures. Stored in your Quest Items inventory (cannot be banked).",
    sellValue: 0,
    stackable: true
  },
  quest_waxed_twine: {
    id: 'quest_waxed_twine',
    name: 'Waxed Fishing Twine',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'sunleaf_herb',
    description: "Bram's spool of waxed fishing line for Old Barnaby. Stored in your Quest Items inventory (cannot be banked).",
    sellValue: 0,
    stackable: true
  },
  quest_hatchet_head: {
    id: 'quest_hatchet_head',
    name: 'Tempered Hatchet Head',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'iron_bar',
    description: "Orin's freshly quenched iron hatchet head for Forester Rowan. Stored in your Quest Items inventory (cannot be banked).",
    sellValue: 0,
    stackable: true
  },
  quest_pick_head: {
    id: 'quest_pick_head',
    name: 'Quenched Bronze Pick Head',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'bronze_bar',
    description: "Orin's quenched bronze pickaxe head for Master Miner Torin. Stored in your Quest Items inventory (cannot be banked).",
    sellValue: 0,
    stackable: true
  },
  quest_briar_fang: {
    id: 'quest_briar_fang',
    name: 'Venomous Briar Fang',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'slime_gel',
    description: 'Crystallized spider fang proof gathered in Briarwood Thicket. Stored in your Quest Items inventory (cannot be banked).',
    sellValue: 0,
    stackable: true
  },
  quest_citadel_sigil: {
    id: 'quest_citadel_sigil',
    name: 'Ashen Citadel War-Sigil',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'ancient_seal',
    description: 'Charred iron standard reclaimed from Ashen Citadel commanders. Stored in your Quest Items inventory (cannot be banked).',
    sellValue: 0,
    stackable: true
  },
  quest_mirage_prism: {
    id: 'quest_mirage_prism',
    name: 'Sun-Glass Mirage Prism',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'starlight_stone',
    description: 'Refracted desert relic recovered from Mirage Canyon. Stored in your Quest Items inventory (cannot be banked).',
    sellValue: 0,
    stackable: true
  },
  quest_glacier_shard: {
    id: 'quest_glacier_shard',
    name: 'Eternal Rime Shard',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'starlight_stone',
    description: 'Unmelting crystalline heart gathered atop Glacier Ridge. Stored in your Quest Items inventory (cannot be banked).',
    sellValue: 0,
    stackable: true
  },
  quest_caldera_ember_core: {
    id: 'quest_caldera_ember_core',
    name: 'Sovereign Magma Heart',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'ancient_seal',
    description: 'Pulsing core pried from Caldera Core infernal guardians. Stored in your Quest Items inventory (cannot be banked).',
    sellValue: 0,
    stackable: true
  },
  quest_meadow_slime_gel: {
    id: 'quest_meadow_slime_gel',
    name: 'Meadow Slime Core',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'slime_gel',
    description: 'Concentrated emerald gel recovered from Whispering Meadows slimes for Sister Elara. Stored in your Quest Items inventory (cannot be banked).',
    sellValue: 0,
    stackable: true
  },
  quest_quarry_sample: {
    id: 'quest_quarry_sample',
    name: 'Ironpeak Ore Sample',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'ore',
    description: "Master Miner Torin's high-grade ore sample bound for Orin's Grand Smithy. Stored in your Quest Items inventory (cannot be banked).",
    sellValue: 0,
    stackable: true
  },
  quest_stolen_supply_crate: {
    id: 'quest_stolen_supply_crate',
    name: 'Valenhold Supply Crate',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'log',
    description: "Stolen Valenhold caravan crate reclaimed from Goblin Outpost raiders for Bram. Stored in your Quest Items inventory (cannot be banked).",
    sellValue: 0,
    stackable: true
  },
  quest_boar_tusk: {
    id: 'quest_boar_tusk',
    name: 'Cracked Boar Tusk',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'whetstone',
    description: 'Heavy ivory tusk collected from Wild Boars in Whispering Meadows for Bram’s hunting bounty. Stored in your Quest Items inventory (cannot be banked).',
    sellValue: 0,
    stackable: true
  },

  // ==================== WAVE 4: GEAR DEAD-ZONE FILLERS, SETS & OFFHANDS ====================
  // Lv.5 Early Wizard & Bowman Offhands
  apprentice_tome: {
    id: 'apprentice_tome',
    name: 'Whisperwood Spellbook',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'wizard',
    minLevel: 5,
    baseStats: { magic: 6, maxMp: 35, critChance: 3 },
    runeSaveChance: 0.3,
    icon: 'staff',
    description: 'Carved willow-bound grimoire crafted from Whisperwood timber for novice mages. Sharpens arcane focus & ward weaving.',
    sellValue: 78,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  hunting_quiver: {
    id: 'hunting_quiver',
    name: 'Oak-Fletched Quiver',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'ranger',
    minLevel: 5,
    baseStats: { attack: 6, critChance: 4, speed: 4 },
    arrowSaveChance: 0.45,
    icon: 'bow',
    description: 'Lightweight oak-ribbed quiver holding balanced hunting shafts. Conserves 45% of fired Arrows.',
    sellValue: 78,
    stackable: false,
    defaultRarity: 'uncommon'
  },

  // Lv.6–8 Briarstalker Bowman Set
  briarstalker_hood: {
    id: 'briarstalker_hood',
    name: 'Briarstalker Hood',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'ranger',
    minLevel: 9,
    setId: 'briarstalker',
    baseStats: { defense: 11, attack: 8, critChance: 4, maxHp: 59 },
    icon: 'helm',
    description: 'Thorn-dyed scout hood blending seamlessly into Briarwood thickets.',
    sellValue: 110,
    stackable: false,
    defaultRarity: 'rare'
  },
  briarstalker_jerkin: {
    id: 'briarstalker_jerkin',
    name: 'Briarstalker Leather Jerkin',
    kind: 'equipment',
    slot: 'armor',
    classRestriction: 'ranger',
    minLevel: 10,
    setId: 'briarstalker',
    baseStats: { defense: 18, attack: 11, speed: 5, maxHp: 92 },
    icon: 'armor',
    description: 'Supple stitched jerkin worn by Valenhold frontier archers.',
    sellValue: 365,
    stackable: false,
    defaultRarity: 'rare'
  },
  briarstalker_boots: {
    id: 'briarstalker_boots',
    name: 'Briarstalker Treads',
    kind: 'equipment',
    slot: 'boots',
    classRestriction: 'ranger',
    minLevel: 9,
    setId: 'briarstalker',
    baseStats: { defense: 10, speed: 7, critChance: 3, maxHp: 54 },
    icon: 'boots',
    description: 'Quiet moss-soled ranger boots built for agile kiting.',
    sellValue: 105,
    stackable: false,
    defaultRarity: 'rare'
  },
  briarstalker_quiver: {
    id: 'briarstalker_quiver',
    name: 'Briarstalker Thorn Quiver',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'ranger',
    minLevel: 11,
    setId: 'briarstalker',
    baseStats: { attack: 15, critChance: 6, speed: 6 },
    icon: 'bow',
    description: 'Barbed-arrow quiver completing the Briarstalker Hunt ensemble.',
    sellValue: 145,
    stackable: false,
    defaultRarity: 'rare'
  },

  // Lv.8–18 Rings (closing the Lv.4–23 Ring dead-zone)
  emerald_band: {
    id: 'emerald_band',
    name: 'Briarwood Emerald Band',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 8,
    baseStats: { attack: 7, magic: 7, critChance: 4, maxHp: 35 },
    icon: 'ring',
    description: 'Forest-cut emerald signet recovered from Briarwood and Catacomb chests.',
    sellValue: 140,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  citadel_signet: {
    id: 'citadel_signet',
    name: 'Ashen Citadel Signet',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 52,
    baseStats: { attack: 45, magic: 45, defense: 22, critChance: 7, maxHp: 204 },
    icon: 'ring',
    description: 'Black-iron war ring forged for Ashen Citadel lieutenants.',
    sellValue: 290,
    stackable: false,
    defaultRarity: 'rare'
  },
  sunfire_band: {
    id: 'sunfire_band',
    name: 'Sunfire Mirage Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 70,
    baseStats: { attack: 59, magic: 59, critChance: 10, speed: 5, maxHp: 277 },
    icon: 'ring',
    description: 'Radiant topaz ring tempered by Sunscorched Dune heat.',
    sellValue: 440,
    stackable: false,
    defaultRarity: 'epic'
  },

  // Lv.10–14 Vanguard / Citadel Tier (closing Lv.6–17 Armor & Lv.10–14 Weapon gap)
  citadel_broadsword: {
    id: 'citadel_broadsword',
    name: 'Citadel Steel Broadsword',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 1,
    minLevel: 46,
    baseStats: { attack: 100, defense: 27, maxHp: 222, critChance: 8 },
    icon: 'sword',
    description: 'Heavy-pommeled 1st-Job steel blade tempered for Ruins and Ashen Citadel.',
    sellValue: 240,
    stackable: false,
    defaultRarity: 'rare'
  },
  citadel_spellstaff: {
    id: 'citadel_spellstaff',
    name: 'Ashenwood Spellstaff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 46,
    baseStats: { magic: 107, maxMp: 249, critChance: 9, speed: 4 },
    icon: 'staff',
    description: 'Heartwood-carved conduit staff channeling sharpened 1st-Job spells.',
    sellValue: 240,
    stackable: false,
    defaultRarity: 'rare'
  },
  citadel_recurve: {
    id: 'citadel_recurve',
    name: 'Heartwood War Recurve',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 1,
    minLevel: 46,
    baseStats: { attack: 96, critChance: 11, speed: 9, maxHp: 134 },
    icon: 'bow',
    description: 'Laminated timber recurve bow crafted for 1st-Job Bowmen.',
    sellValue: 240,
    stackable: false,
    defaultRarity: 'rare'
  },
  citadel_breastplate: {
    id: 'citadel_breastplate',
    name: 'Citadel Bastion Cuirass',
    kind: 'equipment',
    slot: 'armor',
    requiredJobTier: 1,
    minLevel: 50,
    baseStats: { defense: 81, maxHp: 442, attack: 23, magic: 23 },
    icon: 'armor',
    description: 'Riveted iron-mithril armor bridging early dungeons into Sunscorched Dunes.',
    sellValue: 265,
    stackable: false,
    defaultRarity: 'rare'
  },

  // Lv.16–19 Desert Gloves, Amulet & Offhands (completing Sunscorched Nomad Set)
  dune_gauntlets: {
    id: 'dune_gauntlets',
    name: 'Sunscorched Nomad Grips',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 66,
    setId: 'sunscorched_nomad',
    baseStats: { defense: 54, attack: 47, magic: 47, critChance: 8, speed: 5 },
    icon: 'gloves',
    description: 'Reinforced desert gauntlets offering steady aim and blade control in sandstorms.',
    sellValue: 370,
    stackable: false,
    defaultRarity: 'rare'
  },
  scarab_amulet: {
    id: 'scarab_amulet',
    name: 'Gilded Scarab Amulet',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 68,
    setId: 'sunscorched_nomad',
    baseStats: { attack: 53, magic: 53, defense: 38, maxHp: 302, critChance: 9 },
    icon: 'amulet',
    description: 'Sun-carved amulet blessed by Oasis scholars.',
    sellValue: 410,
    stackable: false,
    defaultRarity: 'epic'
  },
  sunsteel_grimoire: {
    id: 'sunsteel_grimoire',
    name: 'Sunsteel Arcane Grimoire',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 74,
    reqStats: { int: 112 },
    baseStats: { magic: 86, maxMp: 331, critChance: 10, defense: 31 },
    runeSaveChance: 0.48,
    icon: 'staff',
    description: 'Desert-gilded spell tome amplifying fire and frost invocations & Enchanting ward strength.',
    sellValue: 455,
    stackable: false,
    defaultRarity: 'epic'
  },
  sunsteel_quiver: {
    id: 'sunsteel_quiver',
    name: 'Sunsteel Falcon Quiver',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'ranger',
    requiredJobTier: 1,
    minLevel: 74,
    baseStats: { attack: 82, critChance: 11, speed: 8, defense: 31 },
    arrowSaveChance: 0.6,
    icon: 'bow',
    description: 'Magma-tempered arrow quiver built for high-tempo Marksman volleys. Conserves 60% of fired Arrows.',
    sellValue: 455,
    stackable: false,
    defaultRarity: 'epic'
  },

  // Lv.22 Frostguard Regalia Chestpiece (fills Lv.19–29 Armor gap!)
  frostguard_cuirass: {
    id: 'frostguard_cuirass',
    name: 'Frostguard Glacier Cuirass',
    kind: 'equipment',
    slot: 'armor',
    requiredJobTier: 1,
    minLevel: 84,
    setId: 'frostguard_regalia',
    baseStats: { defense: 139, maxHp: 822, attack: 51, magic: 51, critChance: 8 },
    icon: 'armor',
    description: 'Rime-forged heavy cuirass completing the Frostguard Regalia set.',
    sellValue: 640,
    stackable: false,
    defaultRarity: 'epic'
  },

  // Lv.32 Endgame Class Offhands (Wizard & Bowman)
  obsidian_grimoire: {
    id: 'obsidian_grimoire',
    name: 'Caldera Obsidian Grimoire',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'wizard',
    requiredJobTier: 2,
    minLevel: 128,
    reqStats: { int: 148 },
    baseStats: { magic: 140, maxMp: 543, critChance: 15, defense: 54 },
    runeSaveChance: 0.65,
    icon: 'staff',
    description: 'Volcanic-slate spellbook etched with glowing 2nd-Job sigils for peak arcane mastery.',
    sellValue: 960,
    stackable: false,
    defaultRarity: 'epic'
  },
  obsidian_quiver: {
    id: 'obsidian_quiver',
    name: 'Ashen-Fletched Obsidian Quiver',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'ranger',
    requiredJobTier: 2,
    minLevel: 128,
    baseStats: { attack: 136, critChance: 17, speed: 12, defense: 54 },
    arrowSaveChance: 0.75,
    icon: 'bow',
    description: 'Obsidian-tipped war quiver carved from ancient Caldera timber. Conserves 75% of fired Arrows.',
    sellValue: 960,
    stackable: false,
    defaultRarity: 'epic'
  },

  // ==================== WAVE 4: 6 SUBCLASS-TAILORED LV.35 APEX WEAPONS ====================
  dawnbreaker_hammer: {
    id: 'dawnbreaker_hammer',
    name: 'Dawnbreaker Sanctum Hammer',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    subClassRestriction: 'paladin',
    requiredJobTier: 2,
    minLevel: 134,
    baseStats: { attack: 276, defense: 97, maxHp: 894, critChance: 17 },
    icon: 'sword',
    description: '[Paladin] Radiant consecration warhammer forged to anchor parties against Caldera titans.',
    sellValue: 1650,
    stackable: false,
    defaultRarity: 'mythic'
  },
  bloodreaver_greataxe: {
    id: 'bloodreaver_greataxe',
    name: 'Bloodreaver Obsidian Greataxe',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    subClassRestriction: 'berserker',
    requiredJobTier: 2,
    minLevel: 134,
    baseStats: { attack: 328, critChance: 23, speed: 10, maxHp: 540 },
    icon: 'sword',
    description: '[Berserker] Jagged volcanic cleaver built for relentless Crimson Rend combos.',
    sellValue: 1650,
    stackable: false,
    defaultRarity: 'mythic'
  },
  cinderheart_scepter: {
    id: 'cinderheart_scepter',
    name: 'Cinderheart Sovereign Scepter',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    subClassRestriction: 'pyromancer',
    requiredJobTier: 2,
    minLevel: 134,
    baseStats: { magic: 335, critChance: 23, maxMp: 689, speed: 8 },
    icon: 'staff',
    description: '[Fire Mage] Molten-core scepter amplifying Inferno Meteor and Thermal Shatter detonations.',
    sellValue: 1650,
    stackable: false,
    defaultRarity: 'mythic'
  },
  permafrost_orb_staff: {
    id: 'permafrost_orb_staff',
    name: 'Permafrost Astral Archstaff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    subClassRestriction: 'cryomancer',
    requiredJobTier: 2,
    minLevel: 134,
    baseStats: { magic: 305, defense: 74, maxMp: 819, maxHp: 503, critChance: 19 },
    icon: 'staff',
    description: '[Ice Mage] Glacier-crowned archstaff empowering Shatter Lance and Permafrost Wards.',
    sellValue: 1650,
    stackable: false,
    defaultRarity: 'mythic'
  },
  deadeye_siegebow: {
    id: 'deadeye_siegebow',
    name: 'Deadeye Caldera Siegebow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    subClassRestriction: 'sniper',
    requiredJobTier: 2,
    minLevel: 134,
    baseStats: { attack: 320, critChance: 26, speed: 12, maxHp: 428 },
    icon: 'bow',
    description: '[Marksman] Precision obsidian-laminated longbow engineered for long-range critical executions.',
    sellValue: 1650,
    stackable: false,
    defaultRarity: 'mythic'
  },
  nightveil_recurve: {
    id: 'nightveil_recurve',
    name: 'Nightveil Shadow Recurve',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    subClassRestriction: 'warden',
    requiredJobTier: 2,
    minLevel: 134,
    baseStats: { attack: 298, critChance: 21, speed: 20, maxHp: 521, defense: 45 },
    icon: 'bow',
    description: '[Shadow Warden] Whisper-quiet venomous recurve built for rapid Barrage and Eclipse combos.',
    sellValue: 1650,
    stackable: false,
    defaultRarity: 'mythic'
  },

  // ==================== WAVE 4: UPGRADED SLAYER HELMS ====================
  slayer_helm_imbued: {
    id: 'slayer_helm_imbued',
    name: 'Imbued Slayer Warhelm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 35,
    baseStats: { attack: 27, magic: 27, defense: 41, maxHp: 221, critChance: 8 },
    icon: 'helm',
    description: 'Starlight-imbued Slayer Helm! Grants +18% Damage and +12% Crit Chance against your active Slayer task.',
    sellValue: 580,
    stackable: false,
    defaultRarity: 'epic'
  },
  slayer_helm_obsidian: {
    id: 'slayer_helm_obsidian',
    name: 'Obsidian Sovereign Slayer Helm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 128,
    setId: 'caldera_sovereign',
    baseStats: { attack: 101, magic: 101, defense: 147, maxHp: 834, critChance: 15 },
    icon: 'helm',
    description: 'Apex Caldera Slayer Helm (counts toward Caldera Sovereign set)! Grants +22% Damage and +14% Crit Chance on Slayer tasks.',
    sellValue: 1150,
    stackable: false,
    defaultRarity: 'mythic'
  },

  // ==================== WAVE 4: TIER-5 OBSIDIAN SKILLING TOOLS & ESSENCES ====================
  obsidian_rod: {
    id: 'obsidian_rod',
    name: 'Obsidian Sovereign Rod',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    toolKind: 'fishing_pole',
    fishingToolStyle: 'harpoon',
    toolTier: 5,
    reqSkillLevel: 120,
    baseStats: { attack: 4 },
    icon: 'fishing_pole',
    description: 'Tier-5 volcanic harpoon-rod (Req Fishing Lv.120). Masterwork thermal gear for Caldera vents & apex waters.',
    sellValue: 520,
    stackable: false,
    defaultRarity: 'mythic'
  },
  obsidian_axe: {
    id: 'obsidian_axe',
    name: 'Obsidian Sovereign Hatchet',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    toolKind: 'axe',
    toolTier: 5,
    reqSkillLevel: 110,
    baseStats: { attack: 5 },
    icon: 'axe',
    description: 'Tier-5 caldera-forged hatchet (Req Woodcutting Lv.110). Cleaves Ashen Ironwood & Elderwood at peak speed.',
    sellValue: 520,
    stackable: false,
    defaultRarity: 'mythic'
  },
  obsidian_pickaxe: {
    id: 'obsidian_pickaxe',
    name: 'Obsidian Sovereign Pickaxe',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    toolKind: 'pickaxe',
    toolTier: 5,
    reqSkillLevel: 125,
    baseStats: { attack: 5 },
    icon: 'pickaxe',
    description: 'Tier-5 volcanic-crystal pickaxe (Req Mining Lv.125). Shatters Magma & Obsidian Heart veins effortlessly.',
    sellValue: 520,
    stackable: false,
    defaultRarity: 'mythic'
  },
  obsidian_shears: {
    id: 'obsidian_shears',
    name: 'Obsidian Shears',
    kind: 'tool',
    slot: 'weapon',
    minLevel: 1,
    toolKind: 'shears',
    toolTier: 5,
    reqSkillLevel: 110,
    baseStats: { attack: 5 },
    icon: 'tool',
    description: 'Tier-5 volcanic-crystal secateurs (Req Herblore Lv.110). Snips rare endgame herbs at peak speed with +32% bonus yield.',
    sellValue: 520,
    stackable: false,
    defaultRarity: 'mythic'
  },
  pure_rune_essence: {
    id: 'pure_rune_essence',
    name: 'Pure Rune Essence',
    kind: 'material',
    minLevel: 5,
    baseStats: {},
    icon: 'rune_essence',
    description: 'Refined leyline crystal chipped from Frostpeak monoliths. Counts as 2× Rune Essence or crafts high-tier Runes.',
    sellValue: 32,
    stackable: true,
    defaultRarity: 'rare'
  },
  caldera_rune_essence: {
    id: 'caldera_rune_essence',
    name: 'Caldera Volatile Essence',
    kind: 'material',
    minLevel: 9,
    baseStats: {},
    icon: 'rune_essence',
    description: 'Searing magmatic leyline essence mined in Obsidian Caldera. Fuels endgame Enchanting imbues.',
    sellValue: 68,
    stackable: true,
    defaultRarity: 'epic'
  },
  heartland_diary_cape: {
    id: 'heartland_diary_cape',
    name: 'Heartland Trailblazer Cloak',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 16,
    baseStats: { defense: 20, maxHp: 115, attack: 11, magic: 11, speed: 5 },
    icon: 'cape',
    description: 'Awarded for completing the Heartland Frontier Diary across Meadows, Briarwood, Catacombs & Ashen Citadel.',
    sellValue: 260,
    stackable: false,
    defaultRarity: 'epic'
  },
  // === Round 59: 10 Diverse Varying-Level & Difficulty-Scaled Gear Sets (31 pieces) ===
  // 1. Slime-Touched Vitality (Lv.3 · 2pc Micro-Set · Regen & Heal Sustain)
  slime_gel_ring: {
    id: 'slime_gel_ring',
    name: 'Emerald Gel Band',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 3,
    setId: 'slime_touched',
    baseStats: { maxHp: 22, defense: 3 },
    icon: 'ring',
    description: 'Cool emerald slime resin set into copper. Gently knits minor wounds over time.',
    sellValue: 48,
    defaultRarity: 'uncommon'
  },
  slime_spongy_boots: {
    id: 'slime_spongy_boots',
    name: 'Slime-Cushioned Boots',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 3,
    setId: 'slime_touched',
    baseStats: { defense: 5, maxHp: 26, speed: 3 },
    icon: 'boots',
    description: 'Springy moss-gel soles prized by Meadow adventurers for steady stamina.',
    sellValue: 55,
    defaultRarity: 'uncommon'
  },
  // 2. Boarhide Bruiser (Lv.4 · 3pc · Melee Scrapper & Toughness)
  boarhide_vest: {
    id: 'boarhide_vest',
    name: 'Boarhide Brigandine',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 5,
    setId: 'boarhide_bruiser',
    baseStats: { defense: 13, maxHp: 50, attack: 6 },
    icon: 'armor',
    description: 'Thick bristle-lined hide cured from Whispering Meadows wild boars.',
    sellValue: 168,
    defaultRarity: 'uncommon'
  },
  boarhide_bracers: {
    id: 'boarhide_bracers',
    name: 'Boarhide Wristguards',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 4,
    setId: 'boarhide_bruiser',
    baseStats: { attack: 6, defense: 4, maxHp: 18 },
    icon: 'gloves',
    description: 'Heavy strapped leather cuffs built for brawling through brush and bone.',
    sellValue: 105,
    defaultRarity: 'uncommon'
  },
  boar_tusk_amulet: {
    id: 'boar_tusk_amulet',
    name: 'Carved Boar-Tusk Charm',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 4,
    setId: 'boarhide_bruiser',
    baseStats: { attack: 5, maxHp: 24, critChance: 3 },
    icon: 'amulet',
    description: 'Twin ivory tusks bound on braided cord to steel a scrapper’s nerve.',
    sellValue: 70,
    defaultRarity: 'uncommon'
  },
  // 3. Runewoven Acolyte (Lv.5 · 3pc Crafted · Spell AoE, MP & CDR)
  oak_runecowl: {
    id: 'oak_runecowl',
    name: 'Runewoven Oak Cowl',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 5,
    setId: 'oak_acolyte',
    baseStats: { magic: 9, maxMp: 38, defense: 5 },
    icon: 'helm',
    description: 'Carved oak-bead hood stitched with shimmering starter rune essence.',
    sellValue: 88,
    defaultRarity: 'uncommon'
  },
  oak_rune_wraps: {
    id: 'oak_rune_wraps',
    name: 'Runewoven Casting Wraps',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 5,
    setId: 'oak_acolyte',
    baseStats: { magic: 8, maxMp: 32, critChance: 3 },
    icon: 'gloves',
    description: 'Essence-threaded linen wraps that widen and steady early spell arcs.',
    sellValue: 82,
    defaultRarity: 'uncommon'
  },
  oak_focus_charm: {
    id: 'oak_focus_charm',
    name: 'Heartwood Focus Pendant',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 5,
    setId: 'oak_acolyte',
    baseStats: { magic: 7, maxMp: 44, speed: 3 },
    icon: 'amulet',
    description: 'Polished oak core housing a resonant blue rune shard.',
    sellValue: 92,
    defaultRarity: 'rare'
  },
  // 4. Timberwolf Fang (Lv.7 · 3pc Contested · Attack Speed, Mobility & Crit Leech)
  wolf_pelt_cloak: {
    id: 'wolf_pelt_cloak',
    name: 'Timberwolf Pelt Mantle',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 12,
    setId: 'wolf_stalker',
    baseStats: { attack: 13, speed: 6, critChance: 4, defense: 10 },
    icon: 'cape',
    description: 'Silver-gray wolf pelt worn by swift Briarwood pack hunters.',
    sellValue: 255,
    defaultRarity: 'rare'
  },
  wolf_fang_gloves: {
    id: 'wolf_fang_gloves',
    name: 'Timberwolf Fang Grips',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 12,
    setId: 'wolf_stalker',
    baseStats: { attack: 14, critChance: 5, speed: 5 },
    icon: 'gloves',
    description: 'Spiked wolf-tooth gauntlets that draw vitality on critical strikes.',
    sellValue: 126,
    defaultRarity: 'rare'
  },
  wolf_stride_boots: {
    id: 'wolf_stride_boots',
    name: 'Timberwolf Stride Boots',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 12,
    setId: 'wolf_stalker',
    baseStats: { defense: 11, speed: 7, maxHp: 51, critChance: 3 },
    icon: 'boots',
    description: 'Fur-trimmed stalking boots built for relentless hit-and-run pace.',
    sellValue: 128,
    defaultRarity: 'rare'
  },
  // 5. Forged Bronze Bulwark (Lv.8 · 4pc Crafted Contested · Heavy Fortress Tank)
  bronze_bulwark_helm: {
    id: 'bronze_bulwark_helm',
    name: 'Bronze Bulwark Barbute',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 13,
    setId: 'bronze_bulwark',
    baseStats: { defense: 21, maxHp: 86, attack: 6 },
    icon: 'helm',
    description: 'Double-layered bronze helm hammered thick at Valenhold Forge.',
    sellValue: 168,
    defaultRarity: 'rare'
  },
  bronze_bulwark_plate: {
    id: 'bronze_bulwark_plate',
    name: 'Bronze Bulwark Cuirass',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 13,
    setId: 'bronze_bulwark',
    baseStats: { defense: 32, maxHp: 138, attack: 8 },
    icon: 'armor',
    description: 'Heavy iron-riveted bronze breastplate forged to outlast dungeon sieges.',
    sellValue: 265,
    defaultRarity: 'rare'
  },
  bronze_bulwark_greaves: {
    id: 'bronze_bulwark_greaves',
    name: 'Bronze Bulwark Greaves',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 13,
    setId: 'bronze_bulwark',
    baseStats: { defense: 20, maxHp: 80 },
    icon: 'boots',
    description: 'Weighted bronze shin-plates that anchor a defender’s stance.',
    sellValue: 165,
    defaultRarity: 'rare'
  },
  bronze_bulwark_shield: {
    id: 'bronze_bulwark_shield',
    name: 'Bronze Bulwark Tower Shield',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    requiredJobTier: 1,
    minLevel: 13,
    setId: 'bronze_bulwark',
    baseStats: { defense: 29, maxHp: 110, attack: 6 },
    icon: 'shield',
    description: 'Broad iron-rimmed bronze tower shield forged for stalwart Knights.',
    sellValue: 258,
    defaultRarity: 'rare'
  },
  // 6. Goblin Cutthroat (Lv.9 · 3pc Contested · Glass-Cannon Crit & Haste)
  cutthroat_bandana: {
    id: 'cutthroat_bandana',
    name: 'Cutthroat Crimson Cowl',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 22,
    setId: 'goblin_cutthroat',
    baseStats: { attack: 25, critChance: 8, speed: 6, defense: 9 },
    icon: 'helm',
    description: 'Tattered goblin raider mask trading armor plating for lethal speed.',
    sellValue: 165,
    defaultRarity: 'rare'
  },
  cutthroat_gloves: {
    id: 'cutthroat_gloves',
    name: 'Cutthroat Razor Mitts',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 22,
    setId: 'goblin_cutthroat',
    baseStats: { attack: 27, critChance: 9, speed: 5, defense: 7 },
    icon: 'gloves',
    description: 'Weighted fingerless gloves engineered for rapid-fire critical strikes.',
    sellValue: 168,
    defaultRarity: 'rare'
  },
  cutthroat_signet: {
    id: 'cutthroat_signet',
    name: 'Cutthroat Lucky Signet',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 22,
    setId: 'goblin_cutthroat',
    baseStats: { attack: 20, critChance: 8, speed: 6 },
    icon: 'ring',
    description: 'Stolen silver ring etched with goblin ambush marks.',
    sellValue: 162,
    defaultRarity: 'rare'
  },
  // 7. Hearthstone Chef (Lv.9 · 2pc Micro-Set · Skilling + Healer Support)
  chef_hearth_apron: {
    id: 'chef_hearth_apron',
    name: 'Hearthstone Chef Apron',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 9,
    setId: 'hearthstone_chef',
    baseStats: { defense: 11, maxHp: 64, maxMp: 35 },
    icon: 'armor',
    description: 'Reinforced kitchen apron stitched with warming hearth charms.',
    sellValue: 155,
    defaultRarity: 'rare'
  },
  chef_spice_amulet: {
    id: 'chef_spice_amulet',
    name: 'Hearthstone Spice Locket',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 9,
    setId: 'hearthstone_chef',
    baseStats: { maxHp: 42, maxMp: 45, speed: 5 },
    icon: 'amulet',
    description: 'Aromatic brass locket that boosts kitchen yields and restorative potency.',
    sellValue: 148,
    defaultRarity: 'rare'
  },
  // 8. Ashen Warband (Lv.12 · 4pc Challenge · Heavy AoE Cleave & Mitigation)
  ashen_warhelm: {
    id: 'ashen_warhelm',
    name: 'Ashen Warband Hornhelm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 44,
    setId: 'ashen_raider',
    baseStats: { attack: 48, defense: 54, maxHp: 265, critChance: 6 },
    icon: 'helm',
    description: 'Soot-blackened horned helm prized by Ashen Citadel shock troopers.',
    sellValue: 260,
    defaultRarity: 'rare'
  },
  ashen_warplate: {
    id: 'ashen_warplate',
    name: 'Ashen Warband Breastplate',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 44,
    setId: 'ashen_raider',
    baseStats: { defense: 85, maxHp: 421, attack: 41 },
    icon: 'armor',
    description: 'Cinder-scarred warplate hammered to shrug off heavy frontline blows.',
    sellValue: 310,
    defaultRarity: 'epic'
  },
  ashen_warboots: {
    id: 'ashen_warboots',
    name: 'Ashen Warband Stompers',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 44,
    setId: 'ashen_raider',
    baseStats: { defense: 51, maxHp: 231, attack: 34, speed: 4 },
    icon: 'boots',
    description: 'Cleated iron warboots that widen heavy sweep momentum.',
    sellValue: 255,
    defaultRarity: 'rare'
  },
  ashen_war_ring: {
    id: 'ashen_war_ring',
    name: 'Ashen Warband Signet',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 44,
    setId: 'ashen_raider',
    baseStats: { attack: 44, maxHp: 190, critChance: 8 },
    icon: 'ring',
    description: 'Charred iron band radiating brutal frontline momentum.',
    sellValue: 245,
    defaultRarity: 'rare'
  },
  // 9. Emberglass Pyromancy (Lv.14 · 3pc Challenge · Explosive Spell AoE & Burst)
  emberglass_diadem: {
    id: 'emberglass_diadem',
    name: 'Emberglass Crown',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 52,
    reqStats: { int: 88 },
    setId: 'emberglass_pyre',
    baseStats: { magic: 76, maxMp: 261, critChance: 9, defense: 31 },
    icon: 'helm',
    description: 'Volcanic glass circlet amplifying arcane blasts well beyond its level.',
    sellValue: 325,
    defaultRarity: 'epic'
  },
  emberglass_robe: {
    id: 'emberglass_robe',
    name: 'Emberglass Spellweave Robe',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 52,
    reqStats: { int: 90 },
    setId: 'emberglass_pyre',
    baseStats: { magic: 90, maxMp: 365, defense: 49, maxHp: 220, critChance: 8 },
    icon: 'armor',
    description: 'Fused cinder-silk mantle forged for devastating wide-area spellcraft.',
    sellValue: 375,
    defaultRarity: 'epic'
  },
  emberglass_signet: {
    id: 'emberglass_signet',
    name: 'Emberglass Focus Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 52,
    reqStats: { int: 90 },
    setId: 'emberglass_pyre',
    baseStats: { magic: 66, maxMp: 222, critChance: 10, speed: 5 },
    icon: 'ring',
    description: 'Glowing prism ring that channels high-crit ember cascades.',
    sellValue: 315,
    defaultRarity: 'epic'
  },
  // 10. Masterwork Mithril Sanctuary (Lv.32 · 4pc Masterwork · Era 2 Fortress Tank/Healer)
  sanctuary_helm: {
    id: 'sanctuary_helm',
    name: 'Masterwork Sanctuary Crown',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 32,
    setId: 'mithril_sanctuary',
    baseStats: { defense: 47, maxHp: 241, maxMp: 112, magic: 21, attack: 21 },
    icon: 'helm',
    description: 'Masterwork Mithril-Starlight helm forged for Era 2 Frontier & Crypt guardians.',
    sellValue: 540,
    defaultRarity: 'epic'
  },
  sanctuary_aegis_plate: {
    id: 'sanctuary_aegis_plate',
    name: 'Masterwork Sanctuary Aegis Plate',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 32,
    setId: 'mithril_sanctuary',
    baseStats: { defense: 67, maxHp: 362, maxMp: 138, attack: 24, magic: 24 },
    icon: 'armor',
    description: 'Quenched Mithril & Magma-veined masterpiece forged for unbreakable guardians.',
    sellValue: 640,
    defaultRarity: 'epic'
  },
  sanctuary_gauntlets: {
    id: 'sanctuary_gauntlets',
    name: 'Masterwork Sanctuary Gauntlets',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 32,
    setId: 'mithril_sanctuary',
    baseStats: { defense: 38, maxHp: 198, attack: 22, magic: 22, critChance: 6 },
    icon: 'gloves',
    description: 'Artisan-engraved mithril gauntlets channeling protective wards and healing light.',
    sellValue: 520,
    defaultRarity: 'epic'
  },
  sanctuary_mantle: {
    id: 'sanctuary_mantle',
    name: 'Masterwork Sanctuary Mantle',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 32,
    setId: 'mithril_sanctuary',
    baseStats: { defense: 41, maxHp: 215, maxMp: 118, speed: 6 },
    icon: 'cape',
    description: 'Radiant starlight-woven mantle crafted by master smiths and runecrafters.',
    sellValue: 535,
    defaultRarity: 'epic'
  },

  // === Era 1 Heartland Monster & Secret-Lair Craft/Cook Reagents ===
  slime_gel_vial: {
    id: 'slime_gel_vial',
    name: 'Emerald Slime Gel',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'slime_gel',
    description: 'Shimmering alchemical slime gel harvested from Meadows Slimes and the hidden Slime Crack. Used in Herblore, Chowders, and Runestaves.',
    sellValue: 18,
    stackable: true,
    defaultRarity: 'common'
  },
  wild_boar_haunch: {
    id: 'wild_boar_haunch',
    name: 'Wild Boar Haunch',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Prime wild cut from Heartland Boars and Mill Cellar Gnawers. Roast at a Brick Kitchen or Tavern Hearth for powerful combat feasts.',
    sellValue: 24,
    stackable: true,
    defaultRarity: 'common'
  },
  coarse_boar_hide: {
    id: 'coarse_boar_hide',
    name: 'Coarse Boar Hide',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'armor',
    description: 'Tough cured hide dropped by Wild Boars and Sunbrook Goblin Looters. Used at an Anvil to craft bronze grips and Boarhide armor.',
    sellValue: 26,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  spider_silk_spool: {
    id: 'spider_silk_spool',
    name: 'Briar Spider Silk',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'orb',
    description: 'Tensile forest silk spun by Briar Spiders, Timber Beetles, and the Broodspinner in Silk Hollow. Essential for bows, fly rods, and Ranger gear.',
    sellValue: 34,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  timberwolf_pelt: {
    id: 'timberwolf_pelt',
    name: 'Timberwolf Pelt',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'cape',
    description: 'Thick silver-grey pelt from Briarwood Timber Wolves. Tailored with spider silk into Timberwolf, Briarstalker, and Heartwood cloaks.',
    sellValue: 42,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  golem_core_shard: {
    id: 'golem_core_shard',
    name: 'Golem Core Shard',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'stone',
    description: 'Resonant stone fragment chipped from Quarry Moss Golems, Briar Brutes, and Crystal Slimes. Forges Tier 2 skilling tools and Heartwood Masterworks.',
    sellValue: 55,
    stackable: true,
    defaultRarity: 'rare'
  },
  blightwood_heartcore: {
    id: 'blightwood_heartcore',
    name: 'Elder Blightwood Heartcore',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'starlight_stone',
    description: 'Era 1 Boss Core pulsing with ancient forest vigor from Elder Blightwood, Blightwood Burrow, and the Crypt Warden. Forges Heartland Sovereign Masterworks at Orin’s Grand Smithy.',
    sellValue: 240,
    stackable: true,
    defaultRarity: 'epic'
  },

  // === Era 1 Cross-Skill Cooking Dishes (Skilling + Combat Buffs) ===
  angler_herb_skewer: {
    id: 'angler_herb_skewer',
    name: 'Herb-Seared Perch Skewer',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Fresh Mirrorlake perch skewered with fragrant Sunleaf herbs. Heals 115 HP & grants Gatherer’s Focus (+12% Gather Speed, +12% Double Harvest & +10% XP for 10m).',
    sellValue: 42,
    stackable: true,
    healHp: 115,
    foodBuff: {
      id: 'food_gatherers_focus',
      name: "Gatherer's Focus",
      durationMs: 600_000,
      gatherSpeedBonus: 0.12,
      doubleHarvestChance: 0.12,
      xpBonusPct: 0.1
    },
    defaultRarity: 'uncommon'
  },
  boar_roast_platter: {
    id: 'boar_roast_platter',
    name: 'Hearty Boar Roast',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Slow-roasted Wild Boar haunch basted with Sunleaf herbs at a Brick Kitchen. Heals 155 HP & grants Boar’s Might (+10 ATK/MAG, +8 DEF, +8 HP/2s for 10m).',
    sellValue: 64,
    stackable: true,
    healHp: 155,
    foodBuff: {
      id: 'food_boar_might',
      name: "Boar's Might",
      durationMs: 600_000,
      attackBonus: 10,
      magicBonus: 10,
      defenseBonus: 8,
      hpRegenPerTick: 8
    },
    defaultRarity: 'uncommon'
  },
  woodsmans_fish_chowder: {
    id: 'woodsmans_fish_chowder',
    name: "Woodsman's Gel & Trout Chowder",
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Rich birch-smoked trout chowder thickened with clarified slime gel and Moonpetal. Restores 165 HP & 70 MP + Trailblazer’s Stride (+15% Move Speed, +18% Gather Speed, +15% Double Harvest & +15% XP for 10m).',
    sellValue: 96,
    stackable: true,
    healHp: 165,
    healMp: 70,
    foodBuff: {
      id: 'food_trailblazer_stride',
      name: "Trailblazer's Stride",
      durationMs: 600_000,
      moveSpeedBonus: 0.15,
      gatherSpeedBonus: 0.18,
      doubleHarvestChance: 0.15,
      xpBonusPct: 0.15
    },
    defaultRarity: 'rare'
  },
  heartland_banquet: {
    id: 'heartland_banquet',
    name: 'Heartland Sovereign Banquet',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Multi-course Indoor Tavern feast pairing Golden Carp, Wild Boar Roast, and Moonpetal glaze. Restores 215 HP & 95 MP + Heartland Feast (+15 ATK/MAG, +12 DEF, +10% Crit, +12 HP/2s & +15% XP for 10m).',
    sellValue: 165,
    stackable: true,
    healHp: 215,
    healMp: 95,
    foodBuff: {
      id: 'food_heartland_feast',
      name: 'Heartland Feast',
      durationMs: 600_000,
      attackBonus: 15,
      magicBonus: 15,
      defenseBonus: 12,
      critBonus: 10,
      hpRegenPerTick: 12,
      xpBonusPct: 0.15
    },
    defaultRarity: 'epic'
  },

  // === Era 1 Herblore Skilling & Exploration Tonics (Stack with Food Buffs!) ===
  tonic_prospector: {
    id: 'tonic_prospector',
    name: "Prospector's Fortune Tonic",
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Alchemical Sunleaf & Slime Gel tonic that sharpens gathering instincts. Grants Prospector’s Eye (+15% Gather Speed & +18% Double Harvest for 10m; stacks with Food!).',
    sellValue: 58,
    stackable: true,
    foodBuff: {
      id: 'elixir_prospector_eye',
      name: "Prospector's Eye",
      durationMs: 600_000,
      gatherSpeedBonus: 0.15,
      doubleHarvestChance: 0.18
    },
    defaultRarity: 'uncommon'
  },
  elixir_venomguard: {
    id: 'elixir_venomguard',
    name: 'Briar Venomguard Draught',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Silken Moonpetal antivenom brewed for Briarwood and Secret Lair delves. Purges debuffs, heals 130 HP & grants Briar Ward (+14 DEF, +10% Crit & +14% Move Speed for 10m).',
    sellValue: 82,
    stackable: true,
    healHp: 130,
    cleanseDebuffs: true,
    foodBuff: {
      id: 'elixir_briar_ward',
      name: 'Briar Ward',
      durationMs: 600_000,
      defenseBonus: 14,
      critBonus: 10,
      moveSpeedBonus: 0.14
    },
    defaultRarity: 'rare'
  },

  // === Starfall & Early Era 1 Craftable Lv.2 Bronze Starter Weapons (Forged on Starfall Isle or Valenhold!) ===
  starfall_bronze_sword: {
    id: 'starfall_bronze_sword',
    name: 'Bronze Shortsword',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 1,
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    scrollSlots: 4,
    baseStats: { attack: 7, defense: 1, maxHp: 12 },
    icon: 'sword',
    description: 'Your first real forged bronze blade—balanced over Copper Bluff coals and miles ahead of a wooden stick.',
    sellValue: 78,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  starfall_oak_shortbow: {
    id: 'starfall_oak_shortbow',
    name: 'Cured Oak Shortbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 1,
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    scrollSlots: 4,
    baseStats: { attack: 7, critChance: 4, speed: 3 },
    icon: 'bow',
    description: 'Stave-carved Starfall oak bow braced with a bronze arrow-rest—crisp pull and clean range over a slingshot.',
    sellValue: 66,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  starfall_bronze_staff: {
    id: 'starfall_bronze_staff',
    name: 'Runed Oak Staff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 1,
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    scrollSlots: 4,
    baseStats: { magic: 8, maxMp: 18, critChance: 2 },
    icon: 'staff',
    description: 'Carved oak staff crowned with a hammered bronze focus clasp—channels steady arcane bolts far past a toy wand.',
    sellValue: 66,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  starfall_salvage_goblet: {
    id: 'starfall_salvage_goblet',
    name: 'Reef-Washed Silver Goblet',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'goblet',
    description:
      'A tarnished silver cabin goblet fished from the Dawnrunner wreckage. Sell it at Shopkeeper Maren’s Harbor Shop (or any town shop) for 35 Gold!',
    sellValue: 35,
    stackable: true,
    defaultRarity: 'uncommon'
  },

  // === Lv.3 Craftable Bronze Pioneer Armor Set & Lv.4 Buckler (Wear Once, Craft Extras to Sell!) ===
  bronze_traveler_helm: {
    id: 'bronze_traveler_helm',
    name: 'Bronze Pioneer Helm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 3,
    setId: 'bronze_pioneer',
    scrollSlots: 4,
    baseStats: { defense: 5, maxHp: 20 },
    icon: 'helm',
    description: 'Riveted starter bronze cap hammered for early Meadow runs—craft one to wear, forge extras for coin.',
    sellValue: 72,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  bronze_traveler_cuirass: {
    id: 'bronze_traveler_cuirass',
    name: 'Bronze Pioneer Brigandine',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 3,
    setId: 'bronze_pioneer',
    scrollSlots: 4,
    baseStats: { defense: 9, maxHp: 38, attack: 2, magic: 2 },
    icon: 'armor',
    description: 'Layered bronze-plate vest padded with oak-tanned backing; holds off slime acid and boar tusks alike.',
    sellValue: 115,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  bronze_traveler_boots: {
    id: 'bronze_traveler_boots',
    name: 'Bronze-Shod Boots',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 3,
    setId: 'bronze_pioneer',
    scrollSlots: 4,
    baseStats: { defense: 4, maxHp: 16, speed: 3 },
    icon: 'boots',
    description: 'Sturdy road boots capped with hammered bronze toes for muddy meadow trails.',
    sellValue: 70,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  bronze_traveler_buckler: {
    id: 'bronze_traveler_buckler',
    name: 'Reinforced Bronze Buckler',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    requiredJobTier: 0,
    minLevel: 4,
    scrollSlots: 4,
    baseStats: { defense: 7, maxHp: 24, attack: 2 },
    icon: 'shield',
    description: 'Oak-backed bronze buckler for apprentice Knights bracing against Whispering Meadows boars.',
    sellValue: 82,
    stackable: false,
    defaultRarity: 'uncommon'
  },

  // === Era 1 Craftable Lv.5 Beginner Power Weapons ===
  forged_bronze_broadsword: {
    id: 'forged_bronze_broadsword',
    name: 'Forged Bronze Broadsword',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 5,
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    scrollSlots: 5,
    baseStats: { attack: 13, defense: 3, maxHp: 24, critChance: 3 },
    icon: 'sword',
    description: 'Heavy double-fullered bronze broadsword wrapped in coarse boar hide — a major pre-1st-Job smithing leap.',
    sellValue: 138,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  silkstrung_oak_bow: {
    id: 'silkstrung_oak_bow',
    name: 'Silk-Strung Oak Bow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 5,
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    scrollSlots: 5,
    baseStats: { attack: 13, critChance: 6, speed: 5 },
    icon: 'bow',
    description: 'Supple Whisperwood oak bow strung with Briar Spider silk for snappy Briarwood-ready shots.',
    sellValue: 108,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  sunleaf_channeler_staff: {
    id: 'sunleaf_channeler_staff',
    name: 'Sunleaf Channeler Staff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 5,
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    scrollSlots: 5,
    baseStats: { magic: 14, maxMp: 34, critChance: 4 },
    icon: 'staff',
    description: 'Carved oak stave bound with rune essence and glowing slime gel for rising casters.',
    sellValue: 108,
    stackable: false,
    defaultRarity: 'uncommon'
  },

  // === Lv.8 Craftable Heartland Forged Mail Set (Bridges Meadows -> Briarwood & 1st Job!) ===
  heartland_ward_helm: {
    id: 'heartland_ward_helm',
    name: 'Heartland Forged Helm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 8,
    setId: 'heartland_forged',
    scrollSlots: 5,
    baseStats: { defense: 12, maxHp: 46, attack: 4, magic: 4 },
    icon: 'helm',
    description: 'Silk-lined bronze helm reinforced with tough boar leather for Briarwood skirmishes.',
    sellValue: 158,
    stackable: false,
    defaultRarity: 'rare'
  },
  heartland_ward_mail: {
    id: 'heartland_ward_mail',
    name: 'Heartland Forged Hauberk',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 8,
    setId: 'heartland_forged',
    scrollSlots: 5,
    baseStats: { defense: 19, maxHp: 78, attack: 5, magic: 5 },
    icon: 'armor',
    description: 'Interlocking bronze-and-hide hauberk stitched with spider silk; shrugs off wolf claws and brambles.',
    sellValue: 224,
    stackable: false,
    defaultRarity: 'rare'
  },
  heartland_ward_greaves: {
    id: 'heartland_ward_greaves',
    name: 'Heartland Forged Greaves',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 8,
    setId: 'heartland_forged',
    scrollSlots: 5,
    baseStats: { defense: 11, maxHp: 42, speed: 5, critChance: 2 },
    icon: 'boots',
    description: 'Fitted bronze shin-guards laced over boarhide boots for fast footing across Briarwood roots.',
    sellValue: 154,
    stackable: false,
    defaultRarity: 'rare'
  },

  // === Lv.11 Craftable 1st-Job Iron Class Weapons (Smithing Lv.12 — Profitable & Powerful!) ===
  tempered_iron_blade: {
    id: 'tempered_iron_blade',
    name: 'Tempered Iron Longsword',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 11,
    requiredJobTier: 1,
    scrollSlots: 5,
    baseStats: { attack: 23, defense: 5, maxHp: 42, critChance: 4 },
    icon: 'sword',
    description: 'Quenched Ironpeak longsword with boarhide grip — forged by 1st-Job Knights pushing deep into Briarwood and PQs.',
    sellValue: 235,
    stackable: false,
    defaultRarity: 'rare'
  },
  birchwood_hunter_bow: {
    id: 'birchwood_hunter_bow',
    name: 'Birchwood Hunter Bow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 11,
    requiredJobTier: 1,
    scrollSlots: 5,
    baseStats: { attack: 23, critChance: 7, speed: 6, maxHp: 28 },
    icon: 'bow',
    description: 'Laminated Silver Birch bow backed with iron tips and braided Briar Spider silk for 1st-Job Bowmen.',
    sellValue: 230,
    stackable: false,
    defaultRarity: 'rare'
  },
  ironbound_arcane_staff: {
    id: 'ironbound_arcane_staff',
    name: 'Ironbound Arcane Staff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 11,
    requiredJobTier: 1,
    scrollSlots: 5,
    baseStats: { magic: 26, maxMp: 54, critChance: 5, maxHp: 24 },
    icon: 'staff',
    description: 'Silver Birch stave banded with refined Ironpeak rings and etched essence channels for 1st-Job Wizards.',
    sellValue: 230,
    stackable: false,
    defaultRarity: 'rare'
  },

  // === Era 1 Pinnacle Boss-Core Masterworks (Heartland Sovereign 2-Piece Set) ===
  heartwood_greatsword: {
    id: 'heartwood_greatsword',
    name: 'Heartwood Vanguard Blade',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 16,
    requiredJobTier: 1,
    setId: 'heartland_champion',
    scrollSlots: 6,
    baseStats: { attack: 34, defense: 8, maxHp: 68, critChance: 6 },
    icon: 'sword',
    description: 'Era 1 Masterwork greatsword tempered with Ironpeak iron, Golem Shards, and an Elder Blightwood Heartcore.',
    sellValue: 760,
    stackable: false,
    defaultRarity: 'epic'
  },
  heartwood_warbow: {
    id: 'heartwood_warbow',
    name: 'Heartwood Sovereign Bow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 16,
    requiredJobTier: 1,
    setId: 'heartland_champion',
    scrollSlots: 6,
    baseStats: { attack: 34, critChance: 10, speed: 8, maxHp: 46 },
    icon: 'bow',
    description: 'Era 1 Masterwork recurve bow laminated from living Blightwood heartwood and Briar Spider silk.',
    sellValue: 740,
    stackable: false,
    defaultRarity: 'epic'
  },
  heartwood_runestaff: {
    id: 'heartwood_runestaff',
    name: 'Heartwood Sage Staff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 16,
    requiredJobTier: 1,
    setId: 'heartland_champion',
    scrollSlots: 6,
    baseStats: { magic: 36, maxMp: 65, critChance: 8, maxHp: 44 },
    icon: 'staff',
    description: 'Era 1 Masterwork staff channeling an Elder Blightwood Heartcore through etched Golem runes.',
    sellValue: 740,
    stackable: false,
    defaultRarity: 'epic'
  },
  heartwood_sovereign_mantle: {
    id: 'heartwood_sovereign_mantle',
    name: 'Heartwood Sovereign Mantle',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 18,
    setId: 'heartland_champion',
    scrollSlots: 5,
    baseStats: { defense: 18, maxHp: 95, attack: 8, magic: 8, speed: 6 },
    icon: 'cape',
    description: 'Era 1 Masterwork cloak stitched from Timberwolf pelts, spider silk, and an Elder Blightwood Heartcore.',
    sellValue: 780,
    stackable: false,
    defaultRarity: 'epic'
  },

  // === Era 2 & Era 3 Boss Cores & Generalized Boss-Core Masterworks ===
  archlich_phylactery_core: {
    id: 'archlich_phylactery_core',
    name: 'Archlich Phylactery Core',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'orb',
    description: 'Era 2 Boss Core reclaimed from the Abyssal Archlich and Crypt Warden. Forges Lv.36 Phylactery Masterworks at a Tier 3 Master Foundry.',
    sellValue: 420,
    stackable: true,
    defaultRarity: 'epic'
  },
  ashen_titan_core: {
    id: 'ashen_titan_core',
    name: 'Emberforged Titan Core',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'orb',
    description: 'Era 3 Boss Core blazing with molten cinder from the Emberforged Titan and Ashen Citadel elites. Forges Lv.56 Ashen Sovereign Masterworks at a Tier 3 Master Foundry.',
    sellValue: 680,
    stackable: true,
    defaultRarity: 'epic'
  },
  phylactery_greatsword: {
    id: 'phylactery_greatsword',
    name: 'Phylactery Cryptblade',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 36,
    requiredJobTier: 2,
    scrollSlots: 6,
    baseStats: { attack: 88, defense: 18, maxHp: 185, critChance: 9 },
    icon: 'sword',
    description: 'Era 2 Boss-Core Masterwork greatsword tempered from Mithril bars and an Archlich Phylactery Core.',
    sellValue: 640,
    stackable: false,
    defaultRarity: 'epic'
  },
  phylactery_warbow: {
    id: 'phylactery_warbow',
    name: 'Phylactery Soulbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 36,
    requiredJobTier: 2,
    scrollSlots: 6,
    baseStats: { attack: 88, critChance: 14, speed: 10, maxHp: 140 },
    icon: 'bow',
    description: 'Era 2 Boss-Core Masterwork longbow strung with Elderwood timber and an Archlich Phylactery Core.',
    sellValue: 640,
    stackable: false,
    defaultRarity: 'epic'
  },
  phylactery_runestaff: {
    id: 'phylactery_runestaff',
    name: 'Phylactery Spirestaff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 36,
    requiredJobTier: 2,
    scrollSlots: 6,
    baseStats: { magic: 92, maxMp: 145, critChance: 12, maxHp: 135 },
    icon: 'staff',
    description: 'Era 2 Boss-Core Masterwork arcane spire focusing an Archlich Phylactery Core through Mithril rings.',
    sellValue: 640,
    stackable: false,
    defaultRarity: 'epic'
  },
  ashen_sovereign_blade: {
    id: 'ashen_sovereign_blade',
    name: 'Ashen Sovereign Claymore',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 56,
    requiredJobTier: 2,
    scrollSlots: 7,
    baseStats: { attack: 148, defense: 30, maxHp: 320, critChance: 12 },
    icon: 'sword',
    description: 'Era 3 Boss-Core Masterwork claymore quenched in Emberforged Titan flame and Mithril steel.',
    sellValue: 960,
    stackable: false,
    defaultRarity: 'epic'
  },
  ashen_sovereign_bow: {
    id: 'ashen_sovereign_bow',
    name: 'Ashen Sovereign Warbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 56,
    requiredJobTier: 2,
    scrollSlots: 7,
    baseStats: { attack: 148, critChance: 17, speed: 12, maxHp: 240 },
    icon: 'bow',
    description: 'Era 3 Boss-Core Masterwork warbow bound with Elderwood, Mithril, and an Emberforged Titan Core.',
    sellValue: 960,
    stackable: false,
    defaultRarity: 'epic'
  },
  ashen_sovereign_staff: {
    id: 'ashen_sovereign_staff',
    name: 'Ashen Sovereign Scepter',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 56,
    requiredJobTier: 2,
    scrollSlots: 7,
    baseStats: { magic: 156, maxMp: 235, critChance: 15, maxHp: 230 },
    icon: 'staff',
    description: 'Era 3 Boss-Core Masterwork staff crowned by a blazing Emberforged Titan Core.',
    sellValue: 960,
    stackable: false,
    defaultRarity: 'epic'
  },

  // === Additional Heartland Achievement Diary Capes (Completing 9/9 Heartland Maps) ===
  meadows_diary_cape: {
    id: 'meadows_diary_cape',
    name: 'Meadows Trailblazer Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    baseStats: { defense: 6, maxHp: 45, speed: 7, critChance: 4 },
    icon: 'cape',
    description: 'Awarded for completing the Whispering Meadows Achievement Diary.',
    sellValue: 185,
    stackable: false,
    defaultRarity: 'rare'
  },
  sunbrook_diary_cape: {
    id: 'sunbrook_diary_cape',
    name: 'Sunbrook Harvester Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    baseStats: { defense: 7, maxHp: 50, attack: 6, magic: 6, speed: 5 },
    icon: 'cape',
    description: 'Awarded for completing the Sunbrook Crossing Achievement Diary.',
    sellValue: 200,
    stackable: false,
    defaultRarity: 'rare'
  },
  ironpeak_depths_diary_cape: {
    id: 'ironpeak_depths_diary_cape',
    name: 'Deep Shaft Prospector Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    baseStats: { defense: 10, maxHp: 70, attack: 8, magic: 8 },
    icon: 'cape',
    description: 'Awarded for completing the Ironpeak Deep Shafts Achievement Diary.',
    sellValue: 230,
    stackable: false,
    defaultRarity: 'epic'
  },
  blightwood_diary_cape: {
    id: 'blightwood_diary_cape',
    name: 'Blightwood Warden Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 1,
    baseStats: { defense: 11, maxHp: 85, attack: 10, magic: 10, critChance: 5 },
    icon: 'cape',
    description: 'Awarded for completing the Blightwood Glade Achievement Diary.',
    sellValue: 260,
    stackable: false,
    defaultRarity: 'epic'
  },
  frontier_bastion_diary_cape: {
    id: 'frontier_bastion_diary_cape',
    name: 'Frontier Bastion Standard Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 20,
    baseStats: { defense: 18, maxHp: 120, attack: 16, magic: 16, critChance: 5, speed: 5 },
    icon: 'cape',
    description: 'Heraldic garrison mantle awarded for completing the Frontier Bastion Achievement Diary.',
    sellValue: 380,
    stackable: false,
    defaultRarity: 'epic'
  },
  goblin_outpost_diary_cape: {
    id: 'goblin_outpost_diary_cape',
    name: 'Goblin Outpost Raider Mantle',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 22,
    baseStats: { defense: 19, maxHp: 125, attack: 18, magic: 16, critChance: 5, speed: 6 },
    icon: 'cape',
    description: 'Battle-stitched frontier scout cloak awarded for completing the Goblin Outpost Achievement Diary.',
    sellValue: 410,
    stackable: false,
    defaultRarity: 'epic'
  },
  timberlands_diary_cape: {
    id: 'timberlands_diary_cape',
    name: 'Ironfang Timberlands Ranger Cloak',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 24,
    baseStats: { defense: 20, maxHp: 135, attack: 18, magic: 18, critChance: 6, speed: 6 },
    icon: 'cape',
    description: 'Pine-dyed woodsman mantle awarded for completing the Ironfang Timberlands Achievement Diary.',
    sellValue: 440,
    stackable: false,
    defaultRarity: 'epic'
  },
  bonechill_barrows_diary_cape: {
    id: 'bonechill_barrows_diary_cape',
    name: 'Bonechill Barrows Vigil Shroud',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 31,
    baseStats: { defense: 24, maxHp: 155, attack: 21, magic: 23, critChance: 6, speed: 5 },
    icon: 'cape',
    description: 'Mist-woven vigil cloak blessed with barrow runes for completing the Bonechill Barrows Achievement Diary.',
    sellValue: 520,
    stackable: false,
    defaultRarity: 'epic'
  },
  ironfang_fortress_diary_cape: {
    id: 'ironfang_fortress_diary_cape',
    name: 'Ironfang Sovereign Siege Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 35,
    baseStats: { defense: 27, maxHp: 175, attack: 25, magic: 25, critChance: 7, speed: 6 },
    icon: 'cape',
    description: 'Cinder-trimmed fortress banner worn by conquerors who complete the Ironfang Fortress Achievement Diary.',
    sellValue: 610,
    stackable: false,
    defaultRarity: 'epic'
  },

  // === Era 2 Warfront PQ Exclusive Milestone Eyewear ===
  ironfang_scout_goggles: {
    id: 'ironfang_scout_goggles',
    name: 'Ironfang Scout Goggles',
    kind: 'equipment',
    slot: 'eyewear',
    minLevel: 26,
    scrollSlots: 5,
    baseStats: { attack: 12, magic: 12, defense: 10, maxHp: 95, critChance: 5, speed: 5 },
    icon: 'belfry_apprentice_monocle',
    description: 'Smoked-glass frontier goggles awarded exclusively for clearing the Ironfang Warfront PQ 3 times.',
    sellValue: 480,
    stackable: false,
    defaultRarity: 'rare'
  },
  warfront_tactician_visor: {
    id: 'warfront_tactician_visor',
    name: 'Warfront Tactician Visor',
    kind: 'equipment',
    slot: 'eyewear',
    minLevel: 30,
    scrollSlots: 7,
    baseStats: { attack: 20, magic: 20, defense: 15, maxHp: 155, maxMp: 65, critChance: 8, speed: 8 },
    icon: 'cracked_astrolabe_spectacles',
    description:
      'Mithril-rimmed siege visor awarded exclusively for 10 Ironfang Warfront PQ clears (repeatable every 10 clears).',
    sellValue: 960,
    stackable: false,
    defaultRarity: 'epic'
  },
  sovereign_ironfang_visor: {
    id: 'sovereign_ironfang_visor',
    name: 'Sovereign Ironfang Visor',
    kind: 'equipment',
    slot: 'eyewear',
    minLevel: 36,
    scrollSlots: 7,
    baseStats: { attack: 28, magic: 28, defense: 22, maxHp: 225, maxMp: 95, critChance: 11, speed: 11 },
    icon: 'gilded_astrolabe_spectacles',
    description:
      'Mythic Warfront veteran visor forged for commanders who complete 25 Ironfang Warfront PQ expeditions.',
    sellValue: 2100,
    stackable: false,
    defaultRarity: 'mythic'
  },

  // === Era 2 Warlord Boss Core & Masterwork Weapons ===
  warlord_ironfang_core: {
    id: 'warlord_ironfang_core',
    name: 'Warlord Ironfang Core',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'orb',
    description:
      'Era 2 World Boss Core seized from Warlord Krag in Ironfang Fortress or Overlord Vragh. Forges Lv.36–38 Warlord Masterworks at a Tier 3 Master Foundry.',
    sellValue: 440,
    stackable: true,
    defaultRarity: 'epic'
  },
  ironfang_warcleaver: {
    id: 'ironfang_warcleaver',
    name: 'Ironfang Sovereign Cleaver',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 36,
    requiredJobTier: 2,
    scrollSlots: 6,
    baseStats: { attack: 92, defense: 22, maxHp: 210, critChance: 10 },
    icon: 'sword',
    description: 'Era 2 Warlord Boss-Core greatsword quenched at Kora’s Field Foundry with Mithril and Warlord Krag’s Core.',
    sellValue: 680,
    stackable: false,
    defaultRarity: 'epic'
  },
  ironfang_siegebow: {
    id: 'ironfang_siegebow',
    name: 'Ironfang Siege Longbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 36,
    requiredJobTier: 2,
    scrollSlots: 6,
    baseStats: { attack: 90, critChance: 15, speed: 12, maxHp: 150 },
    icon: 'bow',
    description: 'Era 2 Warlord Boss-Core warbow laminated with Elderwood staves and reinforced Mithril limbs.',
    sellValue: 680,
    stackable: false,
    defaultRarity: 'epic'
  },
  ironfang_hexstaff: {
    id: 'ironfang_hexstaff',
    name: 'Ironfang Sovereign Rod',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 36,
    requiredJobTier: 2,
    scrollSlots: 6,
    baseStats: { magic: 96, maxMp: 160, critChance: 13, maxHp: 145 },
    icon: 'staff',
    description: 'Era 2 Warlord Boss-Core runestaff channeling Ironfang siege fire through Mithril rings.',
    sellValue: 680,
    stackable: false,
    defaultRarity: 'epic'
  },

  // === Era 2 Set #3: Frontier Artisan (Lv.24 · 3pc Skilling/Crafting) ===
  frontier_artisan_hood: {
    id: 'frontier_artisan_hood',
    name: 'Frontier Artisan Hood',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 24,
    setId: 'frontier_artisan',
    baseStats: { defense: 18, maxHp: 110, speed: 6 },
    icon: 'helm',
    description: 'Waxed canvas hood worn by Frontier Bastion timber-wrights and mine prospectors.',
    sellValue: 210,
    defaultRarity: 'rare'
  },
  frontier_artisan_coat: {
    id: 'frontier_artisan_coat',
    name: 'Frontier Timberland Coat',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 24,
    setId: 'frontier_artisan',
    baseStats: { defense: 28, maxHp: 165, maxMp: 60 },
    icon: 'armor',
    description: 'Sturdy pocketed greatcoat stitched for long gathering circuits in Ironfang Timberlands.',
    sellValue: 240,
    defaultRarity: 'rare'
  },
  frontier_prospector_ring: {
    id: 'frontier_prospector_ring',
    name: "Frontier Prospector's Ring",
    kind: 'equipment',
    slot: 'ring',
    minLevel: 24,
    setId: 'frontier_artisan',
    baseStats: { defense: 12, maxHp: 75, speed: 6, critChance: 4 },
    icon: 'ring',
    description: 'Iron-and-silver band etched with quarry compass marks for steady hands.',
    sellValue: 205,
    defaultRarity: 'rare'
  },

  // === Era 2 Set #4: Ironfang Vanguard (Lv.25 · 4pc Knight/Tank) ===
  ironfang_vanguard_helm: {
    id: 'ironfang_vanguard_helm',
    name: 'Ironfang Vanguard Greathelm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 25,
    setId: 'ironfang_vanguard',
    baseStats: { defense: 30, maxHp: 165, attack: 18 },
    icon: 'helm',
    description: 'Riveted iron vanguard helm salvaged from Ironfang shock-bruisers.',
    sellValue: 225,
    defaultRarity: 'rare'
  },
  ironfang_vanguard_plate: {
    id: 'ironfang_vanguard_plate',
    name: 'Ironfang Vanguard Cuirass',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 25,
    setId: 'ironfang_vanguard',
    baseStats: { defense: 46, maxHp: 245, attack: 20 },
    icon: 'armor',
    description: 'Layered steel breastplate engineered to hold the breach against goblin rams.',
    sellValue: 265,
    defaultRarity: 'rare'
  },
  ironfang_vanguard_greaves: {
    id: 'ironfang_vanguard_greaves',
    name: 'Ironfang Vanguard Sabatons',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 25,
    setId: 'ironfang_vanguard',
    baseStats: { defense: 26, maxHp: 145, attack: 14, speed: 4 },
    icon: 'boots',
    description: 'Cleated garrison boots built to keep footing on rocky frontier passes.',
    sellValue: 215,
    defaultRarity: 'rare'
  },
  ironfang_vanguard_bulwark: {
    id: 'ironfang_vanguard_bulwark',
    name: 'Ironfang Vanguard Bulwark',
    kind: 'equipment',
    slot: 'offhand',
    minLevel: 25,
    setId: 'ironfang_vanguard',
    baseStats: { defense: 42, maxHp: 190, attack: 16 },
    icon: 'shield',
    description: 'Spiked iron tower shield hammered for Frontier Bastion shieldwalls.',
    sellValue: 255,
    defaultRarity: 'rare'
  },

  // === Era 2 Set #5: Shamanic Hexweave (Lv.26 · 3pc Wizard) ===
  hexweave_hood: {
    id: 'hexweave_hood',
    name: 'Hexweave Cowl',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 26,
    reqStats: { int: 54 },
    setId: 'shamanic_hexweave',
    baseStats: { magic: 30, maxMp: 95, critChance: 7, defense: 14 },
    icon: 'helm',
    description: 'Rune-threaded hood woven with glowing Timberland herbs and shamanic beads.',
    sellValue: 235,
    defaultRarity: 'rare'
  },
  hexweave_mantle: {
    id: 'hexweave_mantle',
    name: 'Hexweave Ritual Mantle',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 26,
    reqStats: { int: 54 },
    setId: 'shamanic_hexweave',
    baseStats: { magic: 38, maxMp: 135, maxHp: 145, defense: 22 },
    icon: 'armor',
    description: 'Layered hex-cloth robes that amplify elemental surges across wide battlefields.',
    sellValue: 270,
    defaultRarity: 'rare'
  },
  hexweave_grasp: {
    id: 'hexweave_grasp',
    name: 'Hexweave Runic Wraps',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 26,
    reqStats: { int: 54 },
    setId: 'shamanic_hexweave',
    baseStats: { magic: 28, critChance: 8, speed: 6, maxMp: 75 },
    icon: 'gloves',
    description: 'Emberroot-dyed casting wraps prized by Era 2 battle mages.',
    sellValue: 225,
    defaultRarity: 'rare'
  },

  // === Era 2 Set #6: Timberland Stalker (Lv.27 · 4pc Ranger) ===
  timberland_stalker_cap: {
    id: 'timberland_stalker_cap',
    name: 'Timberland Stalker Hood',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 27,
    setId: 'timberland_stalker',
    baseStats: { attack: 28, critChance: 8, speed: 6, defense: 18 },
    icon: 'helm',
    description: 'Direwolf-trimmed scout hood sewn for silent tracking through deep timber.',
    sellValue: 240,
    defaultRarity: 'rare'
  },
  timberland_stalker_jerkin: {
    id: 'timberland_stalker_jerkin',
    name: 'Timberland Stalker Jerkin',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 27,
    setId: 'timberland_stalker',
    baseStats: { attack: 34, defense: 30, maxHp: 180, critChance: 7 },
    icon: 'armor',
    description: 'Supple grizzly-leather jerkin tailored for swift Frontier bowmen.',
    sellValue: 278,
    defaultRarity: 'rare'
  },
  timberland_stalker_treads: {
    id: 'timberland_stalker_treads',
    name: 'Timberland Stalker Treads',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 27,
    setId: 'timberland_stalker',
    baseStats: { attack: 24, speed: 8, critChance: 6, defense: 18 },
    icon: 'boots',
    description: 'Soft-soled frontier ranger boots allowing effortless kiting across forest mud.',
    sellValue: 235,
    defaultRarity: 'rare'
  },
  timberland_stalker_quiver: {
    id: 'timberland_stalker_quiver',
    name: 'Timberland Stalker Quiver',
    kind: 'equipment',
    slot: 'offhand',
    minLevel: 27,
    setId: 'timberland_stalker',
    baseStats: { attack: 32, critChance: 9, speed: 8 },
    icon: 'quiver',
    description: 'Willow-ribbed hunter quiver holding fletched shafts at rapid-draw angle.',
    sellValue: 255,
    defaultRarity: 'rare'
  },

  // === Era 2 Set #7: Warfront Siegebreaker (Lv.30 · 3pc PQ/Dungeon) ===
  siegebreaker_helm: {
    id: 'siegebreaker_helm',
    name: 'Warfront Siegebreaker Helm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 30,
    setId: 'warfront_siegebreaker',
    baseStats: { attack: 34, magic: 34, defense: 34, maxHp: 195, critChance: 7 },
    icon: 'helm',
    description: 'Reinforced Ironfang PQ trophy helm built to withstand mortar blasts.',
    sellValue: 320,
    defaultRarity: 'epic'
  },
  siegebreaker_cuirass: {
    id: 'siegebreaker_cuirass',
    name: 'Warfront Siegebreaker Cuirass',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 30,
    setId: 'warfront_siegebreaker',
    baseStats: { attack: 38, magic: 38, defense: 54, maxHp: 285 },
    icon: 'armor',
    description: 'Mithril-studded siege armor earned by conquering the 6-chamber Ironfang Warfront PQ.',
    sellValue: 380,
    defaultRarity: 'epic'
  },
  siegebreaker_gauntlets: {
    id: 'siegebreaker_gauntlets',
    name: 'Warfront Siegebreaker Gauntlets',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 30,
    setId: 'warfront_siegebreaker',
    baseStats: { attack: 32, magic: 32, defense: 26, critChance: 8, speed: 7 },
    icon: 'gloves',
    description: 'Heavy articulated gauntlets taken from Siege-Captain Grak’s foundry.',
    sellValue: 310,
    defaultRarity: 'epic'
  },

  // === Era 2 Set #8: Barrowbound Revenant (Lv.34 · 4pc Barrows & Catacombs) ===
  barrowbound_mask: {
    id: 'barrowbound_mask',
    name: 'Barrowbound Deathmask',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 34,
    setId: 'barrowbound_revenant',
    baseStats: { attack: 38, magic: 38, defense: 36, maxHp: 215, critChance: 8 },
    icon: 'helm',
    description: 'Silver-inlaid cairn mask chilled by Bonechill Barrows mist.',
    sellValue: 350,
    defaultRarity: 'epic'
  },
  barrowbound_shroud: {
    id: 'barrowbound_shroud',
    name: 'Barrowbound Revenant Shroud',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 34,
    setId: 'barrowbound_revenant',
    baseStats: { attack: 42, magic: 42, defense: 56, maxHp: 310, maxMp: 120 },
    icon: 'armor',
    description: 'Woven crypt-mail shroud that drinks life force from critical blows.',
    sellValue: 410,
    defaultRarity: 'epic'
  },
  barrowbound_greaves: {
    id: 'barrowbound_greaves',
    name: 'Barrowbound Greaves',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 34,
    setId: 'barrowbound_revenant',
    baseStats: { attack: 34, magic: 34, defense: 34, maxHp: 190, speed: 7 },
    icon: 'boots',
    description: 'Frost-hardened crypt greaves looted from Bonechill Barrows wights.',
    sellValue: 340,
    defaultRarity: 'epic'
  },
  barrowbound_band: {
    id: 'barrowbound_band',
    name: 'Barrowbound Soulband',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 34,
    setId: 'barrowbound_revenant',
    baseStats: { attack: 32, magic: 32, critChance: 9, speed: 7, maxHp: 120 },
    icon: 'ring',
    description: 'Ancient barrow signet resonating with restless necromantic embers.',
    sellValue: 345,
    defaultRarity: 'epic'
  },

  // === Era 2 Set #9: Warlord's Ironfang (Lv.38 · 4pc World Boss & Masterwork) ===
  warlord_ironfang_crown: {
    id: 'warlord_ironfang_crown',
    name: "Warlord's Ironfang Crown",
    kind: 'equipment',
    slot: 'helm',
    minLevel: 38,
    requiredJobTier: 2,
    scrollSlots: 6,
    setId: 'warlord_ironfang',
    baseStats: { attack: 46, magic: 46, defense: 46, maxHp: 265, critChance: 9 },
    icon: 'helm',
    description: 'Spiked Mithril war-crown torn from Warlord Krag in Ironfang Fortress.',
    sellValue: 520,
    defaultRarity: 'epic'
  },
  warlord_ironfang_warplate: {
    id: 'warlord_ironfang_warplate',
    name: "Warlord's Ironfang Warplate",
    kind: 'equipment',
    slot: 'armor',
    minLevel: 38,
    requiredJobTier: 2,
    scrollSlots: 6,
    setId: 'warlord_ironfang',
    baseStats: { attack: 50, magic: 50, defense: 72, maxHp: 390 },
    icon: 'armor',
    description: 'Apex Era 2 Mithril siege warplate tempered over a Warlord Ironfang Core.',
    sellValue: 610,
    defaultRarity: 'epic'
  },
  warlord_ironfang_mantle: {
    id: 'warlord_ironfang_mantle',
    name: "Warlord's Ironfang Mantle",
    kind: 'equipment',
    slot: 'cape',
    minLevel: 38,
    requiredJobTier: 2,
    scrollSlots: 6,
    setId: 'warlord_ironfang',
    baseStats: { attack: 38, magic: 38, defense: 38, maxHp: 215, speed: 9, critChance: 8 },
    icon: 'cape',
    description: 'Crimson-trimmed fortress standard cloak worn by Era 2 champions.',
    sellValue: 495,
    defaultRarity: 'epic'
  },
  warlord_ironfang_signet: {
    id: 'warlord_ironfang_signet',
    name: "Warlord's Ironfang Signet",
    kind: 'equipment',
    slot: 'ring',
    minLevel: 38,
    requiredJobTier: 2,
    scrollSlots: 5,
    setId: 'warlord_ironfang',
    baseStats: { attack: 40, magic: 40, critChance: 10, speed: 8, maxHp: 155 },
    icon: 'ring',
    description: 'Heavy iron-and-ruby warlord seal pulsing with Ironfang battle fury.',
    sellValue: 510,
    defaultRarity: 'epic'
  },

  // === Era 1 Skilling Overhaul — Mid-Era 1 Raw Materials, Crafts, Homestead Meals, Brews & Starloom Imbues ===
  pine_log: {
    id: 'pine_log',
    name: 'Heartland Pine Log',
    kind: 'material',
    minLevel: 6,
    baseStats: {},
    icon: 'log',
    description: 'Fragrant evergreen timber felled across Whispering Meadows, Sunbrook, and Whisperwood (Woodcutting Lv.6).',
    sellValue: 14,
    stackable: false,
    defaultRarity: 'common'
  },
  quarry_tin_ore: {
    id: 'quarry_tin_ore',
    name: 'Quarry Tin-Silver Ore',
    kind: 'material',
    minLevel: 6,
    baseStats: {},
    icon: 'ore',
    description: 'Silvery tin-flecked ore mined from Ironpeak & Sunbrook ledges (Mining Lv.6). Alloys with Copper or forges Tin-Riveted gear.',
    sellValue: 18,
    stackable: false,
    defaultRarity: 'common'
  },
  pine_longbow: {
    id: 'pine_longbow',
    name: 'Heartland Pine Longbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 0,
    isBeginnerWeapon: true,
    minLevel: 6,
    scrollSlots: 5,
    baseStats: { attack: 16, critChance: 7, speed: 6 },
    icon: 'bow',
    description: 'Springy Heartland Pine warbow strung with Silverflax twine (Fletching Lv.6).',
    sellValue: 138,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  tin_riveted_buckler: {
    id: 'tin_riveted_buckler',
    name: 'Tin-Riveted Bronze Buckler',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    requiredJobTier: 0,
    minLevel: 6,
    scrollSlots: 4,
    baseStats: { defense: 11, maxHp: 38, attack: 3 },
    icon: 'shield',
    description: 'Bronze shield reinforced with silvery Ironpeak tin-silver rivets (Smithing Lv.6).',
    sellValue: 125,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  // 8 New Era 1 Homestead Buff Meals (Cooking Lv.2–18)
  golden_wheat_flatbread: {
    id: 'golden_wheat_flatbread',
    name: 'Golden Wheat Flatbread',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Warm hearth-baked wheat flatbread. Heals 85 HP and grants +8% Gather Speed for 8 min.',
    sellValue: 18,
    stackable: true,
    healHp: 85,
    foodBuff: {
      id: 'wheat_flatbread_buff',
      name: 'Homestead Harvest',
      durationMs: 8 * 60 * 1000,
      gatherSpeedBonus: 0.08
    },
    defaultRarity: 'common'
  },
  pine_smoked_perch: {
    id: 'pine_smoked_perch',
    name: 'Pine-Smoked Perch',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Aromatic pine-smoked Silver Perch. Restores 110 HP and grants +6 ATK/MAG & +4% Crit for 8 min.',
    sellValue: 26,
    stackable: true,
    healHp: 110,
    foodBuff: {
      id: 'pine_perch_buff',
      name: 'Pine-Smoke Vigor',
      durationMs: 8 * 60 * 1000,
      attackBonus: 6,
      magicBonus: 6,
      critBonus: 4
    },
    defaultRarity: 'uncommon'
  },
  sunberry_hearth_galette: {
    id: 'sunberry_hearth_galette',
    name: 'Sunberry Hearth Galette',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Crisp Golden Wheat & Sunberry orchard pastry. Heals 115 HP and grants +12% Move Speed & +10% XP for 8 min.',
    sellValue: 34,
    stackable: true,
    healHp: 115,
    foodBuff: {
      id: 'sunberry_galette_buff',
      name: 'Orchard Stride',
      durationMs: 8 * 60 * 1000,
      moveSpeedBonus: 0.12,
      xpBonusPct: 0.1
    },
    defaultRarity: 'uncommon'
  },
  sweet_milk_berry_custard: {
    id: 'sweet_milk_berry_custard',
    name: 'Sweet Milk Berry Custard',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Velvety Ranch milk & egg custard glazed with Sunberries. Restores 120 HP & 75 MP + 12 MP/2s Regen & +10 MAG for 10 min.',
    sellValue: 44,
    stackable: true,
    healHp: 120,
    healMp: 75,
    foodBuff: {
      id: 'milk_custard_buff',
      name: 'Creamery Focus',
      durationMs: 10 * 60 * 1000,
      magicBonus: 10,
      mpRegenPerTick: 12
    },
    defaultRarity: 'uncommon'
  },
  hunters_boar_egg_skillet: {
    id: 'hunters_boar_egg_skillet',
    name: "Hunter's Boar & Egg Skillet",
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Sizzling wild boar & ranch egg iron skillet seasoned with Sunleaf. Restores 165 HP +12 ATK, +10 DEF & +10 HP/2s Regen for 10 min.',
    sellValue: 52,
    stackable: true,
    healHp: 165,
    foodBuff: {
      id: 'boar_egg_skillet_buff',
      name: 'Iron Skillet Grit',
      durationMs: 10 * 60 * 1000,
      attackBonus: 12,
      defenseBonus: 10,
      hpRegenPerTick: 10
    },
    defaultRarity: 'rare'
  },
  mirrorlake_trout_pie: {
    id: 'mirrorlake_trout_pie',
    name: 'Mirrorlake Trout Pie',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Flaky creamy Brook Trout pot-pie baked with Golden Wheat. Heals 155 HP & grants +14% Gather Speed & +14% Double Harvest for 10 min.',
    sellValue: 58,
    stackable: true,
    healHp: 155,
    foodBuff: {
      id: 'trout_pie_buff',
      name: "Barnaby's Catch",
      durationMs: 10 * 60 * 1000,
      gatherSpeedBonus: 0.14,
      doubleHarvestChance: 0.14
    },
    defaultRarity: 'rare'
  },
  shepherds_moonpetal_stew: {
    id: 'shepherds_moonpetal_stew',
    name: "Shepherd's Moonpetal Stew",
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Slow-simmered Tavern Kitchen stew infused with Moonpetal Leaf. Restores 185 HP & grants +12% XP & +10 DEF for 12 min.',
    sellValue: 68,
    stackable: true,
    healHp: 185,
    foodBuff: {
      id: 'moonpetal_stew_buff',
      name: 'Tavern Resolve',
      durationMs: 12 * 60 * 1000,
      xpBonusPct: 0.12,
      defenseBonus: 10
    },
    defaultRarity: 'rare'
  },
  valenhold_anchor_loaf: {
    id: 'valenhold_anchor_loaf',
    name: 'Valenhold Anchor Banquet Loaf',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Celebratory Era 1 Tavern Kitchen feast loaf honoring the First Guilds. Heals 225 HP & grants +14 ATK/MAG, +12 DEF, +6% Crit & +10 HP/2s Regen for 15 min.',
    sellValue: 92,
    stackable: true,
    healHp: 225,
    healMp: 70,
    foodBuff: {
      id: 'anchor_loaf_buff',
      name: 'First Guild Feast',
      durationMs: 15 * 60 * 1000,
      attackBonus: 14,
      magicBonus: 14,
      defenseBonus: 12,
      critBonus: 6,
      hpRegenPerTick: 10
    },
    defaultRarity: 'epic'
  },
  // 5 New Era 1 Herblore Utility Brews (Herblore Lv.3–14)
  swiftfoot_trail_brew: {
    id: 'swiftfoot_trail_brew',
    name: 'Swiftfoot Trail Brew',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Brisk Sunleaf & Sunberry infusion brewed for road runners. Grants +16% Move Speed for 8 min.',
    sellValue: 28,
    stackable: true,
    foodBuff: {
      id: 'swiftfoot_brew_buff',
      name: 'Swiftfoot Stride',
      durationMs: 8 * 60 * 1000,
      moveSpeedBonus: 0.16
    },
    defaultRarity: 'uncommon'
  },
  stonehide_draught: {
    id: 'stonehide_draught',
    name: 'Stonehide Draught',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Mineral-rich Tin-Silver & Sunleaf tonic that hardens armor. Grants +12 DEF & a 100 HP Ward Shield for 6 min.',
    sellValue: 38,
    stackable: true,
    foodBuff: {
      id: 'stonehide_draught_buff',
      name: 'Stonehide Ward',
      durationMs: 6 * 60 * 1000,
      defenseBonus: 12,
      shieldHp: 100
    },
    defaultRarity: 'uncommon'
  },
  aldous_scholar_tea: {
    id: 'aldous_scholar_tea',
    name: "Aldous's Scholar Tea",
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Fragrant Library tea steeped with Golden Wheat & Sunleaf. Grants +15% Combat & Skill XP for 10 min.',
    sellValue: 46,
    stackable: true,
    foodBuff: {
      id: 'scholar_tea_buff',
      name: 'Archivist Focus',
      durationMs: 10 * 60 * 1000,
      xpBonusPct: 0.15
    },
    defaultRarity: 'rare'
  },
  anointed_briar_ward_oil: {
    id: 'anointed_briar_ward_oil',
    name: 'Anointed Briar Ward-Oil',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Consecrated Sunleaf & Moonpetal oil forged to pierce Briarwood’s violet mist. Grants +14 ATK/MAG, +8% Crit & 120 HP Shield for 8 min.',
    sellValue: 62,
    stackable: true,
    foodBuff: {
      id: 'briar_ward_oil_buff',
      name: 'Anointed Briar Ward',
      durationMs: 8 * 60 * 1000,
      attackBonus: 14,
      magicBonus: 14,
      critBonus: 8,
      shieldHp: 120
    },
    defaultRarity: 'rare'
  },
  heartland_gather_draught: {
    id: 'heartland_gather_draught',
    name: "Heartland Gatherer's Draught",
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Clarified Moonpetal & Silverflax elixir prized by master woodcutters and miners. Grants +18% Gather Speed & +20% Double Harvest for 12 min.',
    sellValue: 74,
    stackable: true,
    foodBuff: {
      id: 'heartland_gather_buff',
      name: 'Heartland Harvest',
      durationMs: 12 * 60 * 1000,
      gatherSpeedBonus: 0.18,
      doubleHarvestChance: 0.2
    },
    defaultRarity: 'rare'
  },
  // 3 New Era 1 Enchanting Gear-Imbue Runes (Runecrafting Lv.4, 10, 16)
  hearth_spark_imbue_rune: {
    id: 'hearth_spark_imbue_rune',
    name: 'Hearthfire Imbue Rune',
    kind: 'material',
    minLevel: 4,
    baseStats: {},
    icon: 'rune',
    description: 'Socket into any equipment piece at Orin’s Forge (Enchanting Lv.4) for +4 ATK, +4 MAG & +25 Max HP.',
    sellValue: 42,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  wayfarer_gale_imbue_rune: {
    id: 'wayfarer_gale_imbue_rune',
    name: 'Gale Stride Imbue Rune',
    kind: 'material',
    minLevel: 10,
    baseStats: {},
    icon: 'rune',
    description: 'Socket into any equipment piece at Orin’s Forge (Enchanting Lv.10) for +6% Speed, +4% Crit & +30 Max HP.',
    sellValue: 78,
    stackable: true,
    defaultRarity: 'rare'
  },
  starloom_ward_imbue_rune: {
    id: 'starloom_ward_imbue_rune',
    name: 'Starloom Anchor Imbue Rune',
    kind: 'material',
    minLevel: 16,
    baseStats: {},
    icon: 'rune',
    description: 'Socket into any equipment piece at Orin’s Forge (Enchanting Lv.16) for +8 ATK, +8 MAG, +8 DEF & +55 Max HP.',
    sellValue: 135,
    stackable: true,
    defaultRarity: 'epic'
  },
  // === Era 2 Frontier & Crypts Skilling Parity (Lv.21–40) ===
  // 4 Era 2 Cooking Buff Meals (Lv.22, 26, 34, 36)
  ironfang_timber_skillet: {
    id: 'ironfang_timber_skillet',
    name: 'Ironfang Timber Skillet',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Hearty Frontier camp skillet seared over birch coals. Heals 180 HP + Bastion Ration (+12 ATK, +12 DEF, +10 HP/2s Regen for 10 min).',
    sellValue: 74,
    stackable: true,
    healHp: 180,
    foodBuff: {
      id: 'ironfang_skillet_buff',
      name: 'Bastion Ration',
      durationMs: 10 * 60 * 1000,
      attackBonus: 12,
      defenseBonus: 12,
      hpRegenPerTick: 10
    },
    defaultRarity: 'uncommon'
  },
  bastion_honey_flatbread: {
    id: 'bastion_honey_flatbread',
    name: 'Bastion Honeyed Flatbread',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Warm frontier flatbread brushed with wildflower honeycomb. Restores 165 HP & 75 MP + Honeyed Stride (+14% Move Speed, +16% Gather Speed, +12% XP for 10 min).',
    sellValue: 96,
    stackable: true,
    healHp: 165,
    healMp: 75,
    foodBuff: {
      id: 'bastion_honey_buff',
      name: 'Honeyed Stride',
      durationMs: 10 * 60 * 1000,
      moveSpeedBonus: 0.14,
      gatherSpeedBonus: 0.16,
      xpBonusPct: 0.12
    },
    defaultRarity: 'rare'
  },
  catacomb_herb_broth: {
    id: 'catacomb_herb_broth',
    name: 'Catacomb Ember-Herb Broth',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Steaming Emberroot & Moonpetal kettle broth brewed to ward off crypt chill. Restores 215 HP & 95 MP + Crypt Ward (+18 MAG, +16 DEF, +16 MP/2s Regen for 12 min).',
    sellValue: 132,
    stackable: true,
    healHp: 215,
    healMp: 95,
    foodBuff: {
      id: 'catacomb_broth_buff',
      name: 'Crypt Ward',
      durationMs: 12 * 60 * 1000,
      magicBonus: 18,
      defenseBonus: 16,
      mpRegenPerTick: 16
    },
    defaultRarity: 'rare'
  },
  frontier_garrison_roast: {
    id: 'frontier_garrison_roast',
    name: 'Frontier Garrison War-Roast',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Grand Iron Mug roast platter served before Ironfang Fortress raids. Restores 255 HP & 80 MP + Garrison Valor (+18 ATK/MAG, +16 DEF, +8% Crit & +14 HP/2s Regen for 14 min).',
    sellValue: 158,
    stackable: true,
    healHp: 255,
    healMp: 80,
    foodBuff: {
      id: 'garrison_roast_buff',
      name: 'Garrison Valor',
      durationMs: 14 * 60 * 1000,
      attackBonus: 18,
      magicBonus: 18,
      defenseBonus: 16,
      critBonus: 8,
      hpRegenPerTick: 14
    },
    defaultRarity: 'epic'
  },
  // 4 Era 2 Herblore Brews (Lv.24, 28, 35, 38)
  frontier_march_tonic: {
    id: 'frontier_march_tonic',
    name: 'Frontier March Tonic',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Brisk Moonpetal & Sweetroot scout infusion. Grants +18% Move Speed & +16% Gather Speed for 10 min.',
    sellValue: 82,
    stackable: true,
    foodBuff: {
      id: 'frontier_march_buff',
      name: 'Frontier March',
      durationMs: 10 * 60 * 1000,
      moveSpeedBonus: 0.18,
      gatherSpeedBonus: 0.16
    },
    defaultRarity: 'uncommon'
  },
  ironfang_battle_draught: {
    id: 'ironfang_battle_draught',
    name: 'Ironfang Battle Draught',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Fiery Emberroot & Honeycomb combat decoction. Grants +16 ATK/MAG & +10% Crit for 10 min.',
    sellValue: 108,
    stackable: true,
    foodBuff: {
      id: 'ironfang_battle_buff',
      name: 'Ironfang Fury',
      durationMs: 10 * 60 * 1000,
      attackBonus: 16,
      magicBonus: 16,
      critBonus: 10
    },
    defaultRarity: 'rare'
  },
  barrow_purifier_elixir: {
    id: 'barrow_purifier_elixir',
    name: 'Barrow Purifier Elixir',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Consecrated Emberroot & Moonpetal ward draught. Heals 165 HP and grants +18 DEF, 160 HP Shield & +12 HP/2s Regen for 10 min.',
    sellValue: 144,
    stackable: true,
    healHp: 165,
    foodBuff: {
      id: 'barrow_purifier_buff',
      name: 'Barrow Purity Ward',
      durationMs: 10 * 60 * 1000,
      defenseBonus: 18,
      shieldHp: 160,
      hpRegenPerTick: 12
    },
    defaultRarity: 'rare'
  },
  crypt_sage_infusion: {
    id: 'crypt_sage_infusion',
    name: 'Crypt Sage Infusion',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Luminous scholar phial distilled for Sunken Catacombs delves. Restores 125 MP and grants +20 MAG, +18% Combat & Skill XP & +16 MP/2s Regen for 12 min.',
    sellValue: 165,
    stackable: true,
    healMp: 125,
    foodBuff: {
      id: 'crypt_sage_buff',
      name: 'Crypt Sage Focus',
      durationMs: 12 * 60 * 1000,
      magicBonus: 20,
      xpBonusPct: 0.18,
      mpRegenPerTick: 16
    },
    defaultRarity: 'epic'
  },
  // 4 Era 2 Crafting Leather / Silk / Gem Armor Pieces (Lv.22, 29, 33, 37)
  frontier_tracker_boots: {
    id: 'frontier_tracker_boots',
    name: 'Frontier Tracker Boots',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 22,
    baseStats: { defense: 18, maxHp: 105, speed: 9, critChance: 5 },
    icon: 'boots',
    description: 'Wolf-pelt lined Frontier patrol boots built for swift skirmishes across the Ironfang Timberlands.',
    sellValue: 215,
    stackable: false,
    defaultRarity: 'rare'
  },
  barrow_silk_gloves: {
    id: 'barrow_silk_gloves',
    name: 'Barrow-Silk Channeling Gloves',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 29,
    baseStats: { attack: 16, magic: 20, defense: 15, maxMp: 85, critChance: 6 },
    icon: 'gloves',
    description: 'Finely woven silk-and-flax war gloves threaded with ruby dust for crisp spell and blade control.',
    sellValue: 275,
    stackable: false,
    defaultRarity: 'rare'
  },
  ironfang_raider_cloak: {
    id: 'ironfang_raider_cloak',
    name: 'Ironfang Raider Cloak',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 33,
    baseStats: { attack: 22, magic: 18, defense: 22, maxHp: 155, speed: 6, critChance: 5 },
    icon: 'cape',
    description: 'Reinforced direwolf-hide mantle prized by Frontier Bastion outriders and dungeon delvers.',
    sellValue: 330,
    stackable: false,
    defaultRarity: 'rare'
  },
  catacomb_ruby_circlet: {
    id: 'catacomb_ruby_circlet',
    name: 'Catacomb Ruby Circlet',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 37,
    baseStats: { attack: 20, magic: 26, defense: 24, maxHp: 165, maxMp: 110, critChance: 7 },
    icon: 'helm',
    description: 'Mithril-filigree circlet inset with a cut ruby to steady focus in the darkest depths of the Sunken Catacombs.',
    sellValue: 395,
    stackable: false,
    defaultRarity: 'epic'
  },
  // 3 Era 2 Runecrafting Gear-Imbue Runes (Lv.26, 32, 37)
  ironfang_fury_imbue_rune: {
    id: 'ironfang_fury_imbue_rune',
    name: 'Ironfang Fury Imbue Rune',
    kind: 'material',
    minLevel: 26,
    baseStats: {},
    icon: 'rune',
    description: 'Socket into any equipment piece at a Forge (Enchanting Lv.26) for +10 ATK, +10 MAG, +5% Crit & +45 Max HP.',
    sellValue: 185,
    stackable: true,
    defaultRarity: 'rare'
  },
  bastion_bulwark_imbue_rune: {
    id: 'bastion_bulwark_imbue_rune',
    name: 'Bastion Bulwark Imbue Rune',
    kind: 'material',
    minLevel: 32,
    baseStats: {},
    icon: 'rune',
    description: 'Socket into any equipment piece at a Forge (Enchanting Lv.32) for +14 DEF, +90 Max HP & +4% Speed.',
    sellValue: 235,
    stackable: true,
    defaultRarity: 'rare'
  },
  catacomb_soul_imbue_rune: {
    id: 'catacomb_soul_imbue_rune',
    name: 'Catacomb Soul Imbue Rune',
    kind: 'material',
    minLevel: 37,
    baseStats: {},
    icon: 'rune',
    description: 'Socket into any equipment piece at a Forge (Enchanting Lv.37) for +12 ATK, +12 MAG, +6% Crit, +65 Max MP & +55 Max HP.',
    sellValue: 290,
    stackable: true,
    defaultRarity: 'epic'
  },
  // === Era 3 Ashen Borderlands: 7 New Gear Sets, Raid Weapons, Raid Boss Core, Diary Capes & Raid Consumables ===
  ashen_citadel_raid_core: {
    id: 'ashen_citadel_raid_core',
    name: 'Heart of the Ignis Sovereign',
    kind: 'material',
    minLevel: 55,
    baseStats: {},
    icon: 'ore',
    description: 'Incandescent 8-Player Raid Masterwork Core ripped from Ignis-Forged Sovereign Malakor. Forges Emberforged Sovereign Regalia & Sovereign Raid Weapons at a Tier 3 Master Foundry.',
    sellValue: 1200,
    stackable: true,
    defaultRarity: 'epic'
  },
  // Set 1: Ashwatch Vanguard Sentinel (Lv.42, 3pc)
  vanguard_sentinel_helm: {
    id: 'vanguard_sentinel_helm',
    name: 'Ashwatch Sentinel Visor',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 42,
    baseStats: { attack: 16, defense: 28, maxHp: 175 },
    icon: 'helm',
    description: 'Steel-crested Ashwatch helm forged for Vanguard patrols holding the ruined aqueducts.',
    sellValue: 380,
    stackable: false,
    setId: 'vanguard_sentinel',
    defaultRarity: 'rare'
  },
  vanguard_sentinel_plate: {
    id: 'vanguard_sentinel_plate',
    name: 'Ashwatch Sentinel Breastplate',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 42,
    baseStats: { attack: 18, defense: 38, maxHp: 240 },
    icon: 'armor',
    description: 'Riveted Vanguard breastplate lined with volcanic wool to turn orc axes and cinder blasts.',
    sellValue: 440,
    stackable: false,
    setId: 'vanguard_sentinel',
    defaultRarity: 'rare'
  },
  vanguard_sentinel_greaves: {
    id: 'vanguard_sentinel_greaves',
    name: 'Ashwatch Sentinel Greaves',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 42,
    baseStats: { defense: 24, maxHp: 145, speed: 6 },
    icon: 'boots',
    description: 'Ash-proofed steel-shod boots favored by Marshal Kaelen’s forward line.',
    sellValue: 350,
    stackable: false,
    setId: 'vanguard_sentinel',
    defaultRarity: 'rare'
  },
  // Set 2: Cinderstep Stalker (Lv.45, 3pc)
  cinderstep_hood: {
    id: 'cinderstep_hood',
    name: 'Cinderstep Stalker Hood',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 45,
    baseStats: { attack: 24, defense: 20, maxHp: 145, critChance: 6, speed: 5 },
    icon: 'helm',
    description: 'Ash-dyed ranger cowl stitched for silent ambushes across Cinder Flats.',
    sellValue: 420,
    stackable: false,
    setId: 'cinderstep_stalker',
    defaultRarity: 'rare'
  },
  cinderstep_jerkin: {
    id: 'cinderstep_jerkin',
    name: 'Cinderstep Stalker Jerkin',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 45,
    baseStats: { attack: 28, defense: 26, maxHp: 195, critChance: 7, speed: 6 },
    icon: 'armor',
    description: 'Supple ember-treated leather coat built for rapid volleys and swift evasions.',
    sellValue: 485,
    stackable: false,
    setId: 'cinderstep_stalker',
    defaultRarity: 'rare'
  },
  cinderstep_boots: {
    id: 'cinderstep_boots',
    name: 'Cinderstep Prowler Boots',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 45,
    baseStats: { attack: 18, defense: 18, maxHp: 135, speed: 10, critChance: 5 },
    icon: 'boots',
    description: 'Heat-soled stalker boots that sprint cleanly across scorched ash plains.',
    sellValue: 410,
    stackable: false,
    setId: 'cinderstep_stalker',
    defaultRarity: 'rare'
  },
  // Set 3: First-Foundry Artificer (Lv.48, 3pc Skilling/Crafting)
  foundry_artificer_visor: {
    id: 'foundry_artificer_visor',
    name: 'Foundry Artificer Goggles',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 48,
    baseStats: { attack: 22, magic: 26, defense: 22, maxHp: 165, maxMp: 95, critChance: 5 },
    icon: 'helm',
    description: 'Brass-rimmed First-Foundry inspection visor tuned to spot Mithril and Starlight veins.',
    sellValue: 470,
    stackable: false,
    setId: 'foundry_artificer',
    defaultRarity: 'rare'
  },
  foundry_artificer_apron: {
    id: 'foundry_artificer_apron',
    name: 'Foundry Artificer Coat',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 48,
    baseStats: { attack: 24, magic: 28, defense: 30, maxHp: 215, maxMp: 110 },
    icon: 'armor',
    description: 'Ember-fleece artisan coat worn by master smiths and engineers along Foundry Viaduct.',
    sellValue: 530,
    stackable: false,
    setId: 'foundry_artificer',
    defaultRarity: 'rare'
  },
  foundry_artificer_gloves: {
    id: 'foundry_artificer_gloves',
    name: 'Foundry Artificer Tongs-Gloves',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 48,
    baseStats: { attack: 22, magic: 24, defense: 20, maxHp: 145, critChance: 6 },
    icon: 'gloves',
    description: 'Insulated mithril-threaded gauntlets granting steady hands at forge and battlefront alike.',
    sellValue: 455,
    stackable: false,
    setId: 'foundry_artificer',
    defaultRarity: 'rare'
  },
  // Set 4: Slag-Iron Juggernaut (Lv.51, 3pc)
  slag_juggernaut_helm: {
    id: 'slag_juggernaut_helm',
    name: 'Slag-Iron Juggernaut Greathelm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 51,
    baseStats: { attack: 26, defense: 38, maxHp: 240, critChance: 5 },
    icon: 'helm',
    description: 'Heavy basalt-cast greathelm forged to weather mortar barrages in Slag Siege Trenches.',
    sellValue: 540,
    stackable: false,
    setId: 'slag_juggernaut',
    defaultRarity: 'rare'
  },
  slag_juggernaut_cuirass: {
    id: 'slag_juggernaut_cuirass',
    name: 'Slag-Iron Juggernaut Cuirass',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 51,
    baseStats: { attack: 30, defense: 48, maxHp: 320, critChance: 5 },
    icon: 'armor',
    description: 'Slab-forged siege plate glowing faintly with tempered volcanic veins.',
    sellValue: 620,
    stackable: false,
    setId: 'slag_juggernaut',
    defaultRarity: 'epic'
  },
  slag_juggernaut_gauntlets: {
    id: 'slag_juggernaut_gauntlets',
    name: 'Slag-Iron Crush Gauntlets',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 51,
    baseStats: { attack: 28, defense: 30, maxHp: 195, critChance: 6 },
    icon: 'gloves',
    description: 'Spiked foundry crushers designed to shatter obsidian tower-shields.',
    sellValue: 510,
    stackable: false,
    setId: 'slag_juggernaut',
    defaultRarity: 'rare'
  },
  // Set 5: Choir Emberweaver Regalia (Lv.53, 3pc)
  choir_emberweaver_crown: {
    id: 'choir_emberweaver_crown',
    name: 'Choir Emberweaver Circlet',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 53,
    baseStats: { magic: 36, defense: 24, maxHp: 185, maxMp: 140, critChance: 7 },
    icon: 'helm',
    description: 'Violet-ember Choir diadem channeling resonant leyline surges.',
    sellValue: 590,
    stackable: false,
    setId: 'choir_emberweaver',
    defaultRarity: 'epic'
  },
  choir_emberweaver_vestments: {
    id: 'choir_emberweaver_vestments',
    name: 'Choir Emberweaver Vestments',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 53,
    baseStats: { magic: 44, defense: 30, maxHp: 235, maxMp: 185, critChance: 8 },
    icon: 'armor',
    description: 'Ashen-silk caster robes inlaid with Choir ritual sigils.',
    sellValue: 670,
    stackable: false,
    setId: 'choir_emberweaver',
    defaultRarity: 'epic'
  },
  choir_emberweaver_ring: {
    id: 'choir_emberweaver_ring',
    name: 'Choir Emberweaver Signet',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 53,
    baseStats: { magic: 32, defense: 18, maxMp: 130, critChance: 7, speed: 5 },
    icon: 'ring',
    description: 'Humming ember-cut band worn by high spellcasters of the Ashen Choir.',
    sellValue: 560,
    stackable: false,
    setId: 'choir_emberweaver',
    defaultRarity: 'rare'
  },
  // Set 6: Citadel Siege-Lord (Lv.56, 3pc)
  citadel_siegelord_helm: {
    id: 'citadel_siegelord_helm',
    name: 'Citadel Siege-Lord Barbute',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 56,
    baseStats: { attack: 34, magic: 34, defense: 40, maxHp: 280, maxMp: 110, critChance: 7 },
    icon: 'helm',
    description: 'Obsidian-trimmed siege helm forged for captains breaching Ashen Citadel’s inner keep.',
    sellValue: 720,
    stackable: false,
    setId: 'citadel_siegelord',
    defaultRarity: 'epic'
  },
  citadel_siegelord_plate: {
    id: 'citadel_siegelord_plate',
    name: 'Citadel Siege-Lord Warplate',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 56,
    baseStats: { attack: 38, magic: 38, defense: 50, maxHp: 355, maxMp: 130, critChance: 7 },
    icon: 'armor',
    description: 'Heavy obsidian-and-mithril command armor balanced for every Era 3 class.',
    sellValue: 810,
    stackable: false,
    setId: 'citadel_siegelord',
    defaultRarity: 'epic'
  },
  citadel_siegelord_amulet: {
    id: 'citadel_siegelord_amulet',
    name: 'Citadel Siege-Lord Medallion',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 56,
    baseStats: { attack: 34, magic: 34, defense: 28, maxHp: 235, maxMp: 120, critChance: 8 },
    icon: 'amulet',
    description: 'Vanguard command medallion blessed against the Third Anchor’s volcanic shockwaves.',
    sellValue: 695,
    stackable: false,
    setId: 'citadel_siegelord',
    defaultRarity: 'epic'
  },
  // Set 7: Emberforged Sovereign (Lv.58, 4pc — 8-Player Guild Raid Apex Masterwork!)
  emberforged_sovereign_crown: {
    id: 'emberforged_sovereign_crown',
    name: 'Emberforged Sovereign Crown',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 58,
    baseStats: { attack: 42, magic: 42, defense: 44, maxHp: 330, maxMp: 150, critChance: 9 },
    icon: 'helm',
    description: 'Raid Masterwork diadem hammered from Ignis Sovereign Malakor’s shattered crest.',
    sellValue: 1050,
    stackable: false,
    setId: 'emberforged_sovereign',
    defaultRarity: 'epic'
  },
  emberforged_sovereign_plate: {
    id: 'emberforged_sovereign_plate',
    name: 'Emberforged Sovereign Warplate',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 58,
    baseStats: { attack: 48, magic: 48, defense: 58, maxHp: 425, maxMp: 175, critChance: 9 },
    icon: 'armor',
    description: 'Pinnacle Era 3 Raid cuirass pulsing with harnessed First-Foundry fire.',
    sellValue: 1240,
    stackable: false,
    setId: 'emberforged_sovereign',
    defaultRarity: 'epic'
  },
  emberforged_sovereign_mantle: {
    id: 'emberforged_sovereign_mantle',
    name: 'Emberforged Sovereign Mantle',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 58,
    baseStats: { attack: 40, magic: 40, defense: 40, maxHp: 310, maxMp: 140, critChance: 8, speed: 8 },
    icon: 'cape',
    description: 'Cinder-woven raid cloak trailing sparks of victory over Ashen Citadel.',
    sellValue: 1100,
    stackable: false,
    setId: 'emberforged_sovereign',
    defaultRarity: 'epic'
  },
  emberforged_sovereign_signet: {
    id: 'emberforged_sovereign_signet',
    name: 'Emberforged Sovereign Signet',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 58,
    baseStats: { attack: 42, magic: 42, defense: 32, maxHp: 280, maxMp: 155, critChance: 10, speed: 7 },
    icon: 'ring',
    description: 'Masterwork raid signet forged with the Heart of the Ignis Sovereign.',
    sellValue: 1080,
    stackable: false,
    setId: 'emberforged_sovereign',
    defaultRarity: 'epic'
  },
  // 3 Signature 8-Player Raid Weapons (Lv.58)
  sovereign_ashblade: {
    id: 'sovereign_ashblade',
    name: 'Sovereign Ashblade',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 2,
    minLevel: 58,
    baseStats: { attack: 96, defense: 26, maxHp: 260, critChance: 12 },
    icon: 'sword',
    description: '8-Player Ashen Citadel Raid greatsword tempered in Ignis Sovereign magma.',
    sellValue: 1380,
    stackable: false,
    defaultRarity: 'epic'
  },
  sovereign_cinderstaff: {
    id: 'sovereign_cinderstaff',
    name: 'Sovereign Cinder-Conduit Staff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 2,
    minLevel: 58,
    baseStats: { magic: 104, defense: 18, maxMp: 245, critChance: 13 },
    icon: 'staff',
    description: '8-Player Ashen Citadel Raid focus channeler crowned with an obsidian anchor shard.',
    sellValue: 1380,
    stackable: false,
    defaultRarity: 'epic'
  },
  sovereign_basalt_bow: {
    id: 'sovereign_basalt_bow',
    name: 'Sovereign Basalt Recurve',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 2,
    minLevel: 58,
    baseStats: { attack: 94, speed: 14, maxHp: 185, critChance: 16 },
    icon: 'bow',
    description: '8-Player Ashen Citadel Raid warbow strung with ember-forged starlight sinew.',
    sellValue: 1380,
    stackable: false,
    defaultRarity: 'epic'
  },
  // 5 New Era 3 Zone Diary Epic Capes (completing 6/6 Era 3 Zone Diaries alongside citadel_diary_cape!)
  ashen_ruins_diary_cape: {
    id: 'ashen_ruins_diary_cape',
    name: 'Ashen Ruins Vanguard Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 42,
    baseStats: { attack: 26, magic: 26, defense: 28, maxHp: 215, critChance: 6, speed: 5 },
    icon: 'cape',
    description: 'Awarded for completing the Ashen Ruins Zone Diary. Honors Marshal Kaelen’s vanguard line.',
    sellValue: 640,
    stackable: false,
    defaultRarity: 'epic'
  },
  vanguard_camp_diary_cape: {
    id: 'vanguard_camp_diary_cape',
    name: 'Ashwatch Garrison Standard Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 44,
    baseStats: { attack: 28, magic: 28, defense: 30, maxHp: 235, maxMp: 95, speed: 7 },
    icon: 'cape',
    description: 'Awarded for completing the Ashwatch Vanguard Camp Zone Diary. Emblazoned with the First Foundry crest.',
    sellValue: 690,
    stackable: false,
    defaultRarity: 'epic'
  },
  cinder_flats_diary_cape: {
    id: 'cinder_flats_diary_cape',
    name: 'Cinder Flats Thermal Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 46,
    baseStats: { attack: 30, magic: 30, defense: 30, maxHp: 250, critChance: 7, speed: 6 },
    icon: 'cape',
    description: 'Awarded for completing the Cinder Flats Zone Diary. Woven from volcanic wool and mineral-spring reeds.',
    sellValue: 740,
    stackable: false,
    defaultRarity: 'epic'
  },
  foundry_approach_diary_cape: {
    id: 'foundry_approach_diary_cape',
    name: 'Foundry Viaduct Master Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 49,
    baseStats: { attack: 33, magic: 33, defense: 34, maxHp: 275, maxMp: 110, critChance: 7 },
    icon: 'cape',
    description: 'Awarded for completing the Foundry Viaduct Zone Diary. Sparks softly like a quenched mithril ingot.',
    sellValue: 810,
    stackable: false,
    defaultRarity: 'epic'
  },
  slag_trenches_diary_cape: {
    id: 'slag_trenches_diary_cape',
    name: 'Slag Siegebreaker Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 52,
    baseStats: { attack: 36, magic: 36, defense: 38, maxHp: 305, critChance: 8, speed: 6 },
    icon: 'cape',
    description: 'Awarded for completing the Slag Siege Trenches Zone Diary. Singed by Choir mortar fire and unbroken.',
    sellValue: 890,
    stackable: false,
    defaultRarity: 'epic'
  },
  // Era 3 Raid Meals, Herblore Brews & Gear-Imbue Runes (Lv.44–57)
  ashwatch_war_stew: {
    id: 'ashwatch_war_stew',
    name: 'Ashwatch Garrison War-Stew',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Spiced Prime Cut & Emberroot ration kettle from Ashwatch Canteen. Heals 290 HP & 95 MP + Ashwatch Grit (+22 ATK/MAG, +20 DEF, +16 HP/2s Regen for 14 min).',
    sellValue: 185,
    stackable: true,
    healHp: 290,
    healMp: 95,
    foodBuff: {
      id: 'ashwatch_stew_buff',
      name: 'Ashwatch Grit',
      durationMs: 14 * 60 * 1000,
      attackBonus: 22,
      magicBonus: 22,
      defenseBonus: 20,
      hpRegenPerTick: 16
    },
    defaultRarity: 'rare'
  },
  cinder_spring_chowder: {
    id: 'cinder_spring_chowder',
    name: 'Cinder Hot-Spring Chowder',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Mineral-steamed Moonfin & Honeycomb chowder. Restores 280 HP & 140 MP + Thermal Bounty (+20% Gather Speed, +18% Double Harvest, +16% XP for 15 min).',
    sellValue: 215,
    stackable: true,
    healHp: 280,
    healMp: 140,
    foodBuff: {
      id: 'cinder_chowder_buff',
      name: 'Thermal Bounty',
      durationMs: 15 * 60 * 1000,
      gatherSpeedBonus: 0.2,
      doubleHarvestChance: 0.18,
      xpBonusPct: 0.16
    },
    defaultRarity: 'epic'
  },
  sovereign_raid_feast: {
    id: 'sovereign_raid_feast',
    name: 'Sovereign Raid Banquet Platter',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Grand 8-Player Raid feast prepared at Ashwatch Canteen. Restores 360 HP & 160 MP + Sovereign Raid Feast (+28 ATK/MAG, +24 DEF, +12% Crit, +18 HP/2s Regen for 18 min).',
    sellValue: 295,
    stackable: true,
    healHp: 360,
    healMp: 160,
    foodBuff: {
      id: 'sovereign_feast_buff',
      name: 'Sovereign Raid Feast',
      durationMs: 18 * 60 * 1000,
      attackBonus: 28,
      magicBonus: 28,
      defenseBonus: 24,
      critBonus: 12,
      hpRegenPerTick: 18
    },
    defaultRarity: 'epic'
  },
  ashwatch_ward_flask: {
    id: 'ashwatch_ward_flask',
    name: 'Ashwatch Thermal Ward Flask',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Cinder-tempered defensive tonic. Restores 210 HP and grants +24 DEF, 220 HP Shield & +14 HP/2s Regen for 12 min.',
    sellValue: 190,
    stackable: true,
    healHp: 210,
    foodBuff: {
      id: 'ashwatch_ward_buff',
      name: 'Thermal Ward',
      durationMs: 12 * 60 * 1000,
      defenseBonus: 24,
      shieldHp: 220,
      hpRegenPerTick: 14
    },
    defaultRarity: 'rare'
  },
  foundry_haste_serum: {
    id: 'foundry_haste_serum',
    name: 'Foundry Overclock Serum',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Alchemical stimulant used by Ashwatch raiders. Grants +22% Move Speed, +12% Crit & +20% Gather Speed for 12 min.',
    sellValue: 225,
    stackable: true,
    foodBuff: {
      id: 'foundry_haste_buff',
      name: 'Foundry Overclock',
      durationMs: 12 * 60 * 1000,
      moveSpeedBonus: 0.22,
      critBonus: 12,
      gatherSpeedBonus: 0.2
    },
    defaultRarity: 'rare'
  },
  citadel_raid_elixir: {
    id: 'citadel_raid_elixir',
    name: 'Ashen Citadel Raid Elixir',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description: 'Pinnacle Era 3 Guild Raid battle flask. Grants +28 ATK/MAG, +20 DEF, +14% Crit & 260 HP Shield for 15 min!',
    sellValue: 285,
    stackable: true,
    foodBuff: {
      id: 'citadel_raid_elixir_buff',
      name: 'Citadel Raid Might',
      durationMs: 15 * 60 * 1000,
      attackBonus: 28,
      magicBonus: 28,
      defenseBonus: 20,
      critBonus: 14,
      shieldHp: 260
    },
    defaultRarity: 'epic'
  },
  cinderforge_imbue_rune: {
    id: 'cinderforge_imbue_rune',
    name: 'Cinderforge Imbue Rune',
    kind: 'material',
    minLevel: 46,
    baseStats: {},
    icon: 'rune',
    description: 'Socket into any equipment piece at a Forge (Enchanting Lv.46) for +16 ATK, +16 MAG, +7% Crit & +80 Max HP.',
    sellValue: 380,
    stackable: true,
    defaultRarity: 'epic'
  },
  obsidian_raid_imbue_rune: {
    id: 'obsidian_raid_imbue_rune',
    name: 'Obsidian Sovereign Imbue Rune',
    kind: 'material',
    minLevel: 55,
    baseStats: {},
    icon: 'rune',
    description: 'Socket into any equipment piece at a Forge (Enchanting Lv.55) for +20 ATK, +20 MAG, +16 DEF, +8% Crit & +110 Max HP.',
    sellValue: 520,
    stackable: true,
    defaultRarity: 'epic'
  },
  // === Era 6 Starlight Shoals Weapons & Starlight Sovereign Set (Lv.104–114) ===
  astral_tideblade: {
    id: 'astral_tideblade',
    name: 'Astral Tideblade',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 2,
    minLevel: 106,
    reqStats: { str: 84 },
    baseStats: { attack: 218, defense: 50, maxHp: 460, critChance: 16 },
    icon: 'sword',
    description: 'Moonstone-tempered greatsword forged for 2nd Job Knights braving Starlight Shoals.',
    sellValue: 860,
    stackable: false,
    defaultRarity: 'epic'
  },
  astral_tidestaff: {
    id: 'astral_tidestaff',
    name: 'Astral Tidestaff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 2,
    minLevel: 106,
    reqStats: { int: 84 },
    baseStats: { magic: 224, maxMp: 380, maxHp: 390, critChance: 17 },
    icon: 'staff',
    description: 'Starlit reef focus channeling lunar tides for 2nd Job Wizards across Era 6.',
    sellValue: 860,
    stackable: false,
    defaultRarity: 'epic'
  },
  astral_tidebow: {
    id: 'astral_tidebow',
    name: 'Astral Tidebow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 2,
    minLevel: 106,
    reqStats: { dex: 84 },
    baseStats: { attack: 214, speed: 24, maxHp: 410, critChance: 19 },
    icon: 'bow',
    description: 'Elderwood & moonstone warbow prized by 2nd Job Bowmen hunting Starlight Shoals.',
    sellValue: 860,
    stackable: false,
    defaultRarity: 'epic'
  },
  starlight_sovereign_helm: {
    id: 'starlight_sovereign_helm',
    name: 'Starlight Sovereign Crown',
    kind: 'equipment',
    slot: 'helm',
    requiredJobTier: 2,
    minLevel: 104,
    setId: 'starlight_sovereign',
    baseStats: { defense: 118, maxHp: 640, attack: 42, magic: 42, critChance: 9 },
    icon: 'helm',
    description: 'Era 6 moonstone crest worn by Astral Mariners and Reef Sovereigns.',
    sellValue: 790,
    stackable: false,
    defaultRarity: 'epic'
  },
  starlight_sovereign_plate: {
    id: 'starlight_sovereign_plate',
    name: 'Starlight Sovereign Cuirass',
    kind: 'equipment',
    slot: 'armor',
    requiredJobTier: 2,
    minLevel: 108,
    setId: 'starlight_sovereign',
    baseStats: { defense: 156, maxHp: 880, attack: 57, magic: 57, critChance: 10 },
    icon: 'armor',
    description: 'Starlight-alloy breastplate bridging Era 5 Frostguard Regalia into Era 7 Obsidian Caldera.',
    sellValue: 880,
    stackable: false,
    defaultRarity: 'epic'
  },
  starlight_sovereign_cloak: {
    id: 'starlight_sovereign_cloak',
    name: 'Starlight Sovereign Mantle',
    kind: 'equipment',
    slot: 'cape',
    requiredJobTier: 2,
    minLevel: 112,
    setId: 'starlight_sovereign',
    baseStats: { defense: 104, maxHp: 560, attack: 48, magic: 48, speed: 12, critChance: 9 },
    icon: 'cape',
    description: 'Woven starlit cape shimmering with Astral Tide-Serpent scales.',
    sellValue: 840,
    stackable: false,
    defaultRarity: 'epic'
  },
  starlight_sovereign_ring: {
    id: 'starlight_sovereign_ring',
    name: 'Starlight Sovereign Signet',
    kind: 'equipment',
    slot: 'ring',
    requiredJobTier: 2,
    minLevel: 114,
    setId: 'starlight_sovereign',
    baseStats: { attack: 54, magic: 54, critChance: 12, speed: 10, maxHp: 380 },
    icon: 'ring',
    description: 'Luminous moonstone signet completing the Era 6 Starlight Sovereign set.',
    sellValue: 920,
    stackable: false,
    defaultRarity: 'epic'
  },

  // === Wave 1 OSRS Quest Items (Dedicated Quest Pouch — never clogs backpack) ===
  quest_item_dyed_scrap: {
    id: 'quest_item_dyed_scrap',
    name: 'Torn Green Hood Scrap',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'material',
    description: 'A flour-dusted shred of coarse green goblin cloth pulled from the torn wheat sacks inside the Old Millhouse.',
    sellValue: 0,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  quest_item_grain_ledger: {
    id: 'quest_item_grain_ledger',
    name: "Hilda's Royal Grain Ledger",
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll',
    description: 'Baker Hilda’s leather-bound flour accounts, pried from beneath a loose floorboard in the Old Millhouse.',
    sellValue: 0,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  quest_item_cipher_page: {
    id: 'quest_item_cipher_page',
    name: "Torn Founder's Cipher",
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll',
    description: 'An ancient gilded parchment page recovered from Valenhold Grand Library’s eastern archive stacks.',
    sellValue: 0,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  quest_item_founders_signet: {
    id: 'quest_item_founders_signet',
    name: "Valenhold Founder's Signet",
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'ring',
    description: 'A heavy brass crest ring buried beneath a carved hollow stump across the Whisperwood stream.',
    sellValue: 0,
    stackable: true,
    defaultRarity: 'rare'
  },
  quest_item_bell_clapper: {
    id: 'quest_item_bell_clapper',
    name: 'Tempered Bell Clapper',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'material',
    description: 'A freshly cast resonant bronze clapper poured in Orin’s Foundry mold for Mirrorlake Pier’s fog-bell.',
    sellValue: 0,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  quest_item_sunleaf_oil: {
    id: 'quest_item_sunleaf_oil',
    name: 'Consecrated Sunleaf Oil',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'potion',
    description: 'Luminous emerald-gold herbal oil blessed in Valenhold Sanctuary’s marble mortar.',
    sellValue: 0,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  quest_item_silver_stake: {
    id: 'quest_item_silver_stake',
    name: 'Silvered Briar Stake',
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'sword',
    description: 'A silver-bound ashwood stake anointed in Sunleaf Oil by Orin the Forgemaster. Pierces Lord Malrik’s shadow ward.',
    sellValue: 0,
    stackable: true,
    defaultRarity: 'rare'
  },
  quest_item_wraith_signet: {
    id: 'quest_item_wraith_signet',
    name: "Malrik's Shattered Signet",
    kind: 'quest',
    minLevel: 1,
    baseStats: {},
    icon: 'ring',
    description: 'A cracked obsidian signet recovered from the Briarwood Ruined Chapel reliquary after banishing Lord Malrik.',
    sellValue: 0,
    stackable: true,
    defaultRarity: 'rare'
  },

  // === Wave 1 OSRS Unique Quest Rewards ===
  bakers_hearth_mitts: {
    id: 'bakers_hearth_mitts',
    name: "Baker's Hearth Mitts",
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 1,
    baseStats: { defense: 5, maxHp: 22 },
    icon: 'gloves',
    description: "Quilted flour-dusted oven mitts gifted by Baker Hilda. Cuts your Cooking burn chance by 10% whenever worn or carried!",
    sellValue: 65,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  archivist_spectacles: {
    id: 'archivist_spectacles',
    name: "Archivist's Reading Spectacles",
    kind: 'equipment',
    slot: 'helm',
    minLevel: 1,
    baseStats: { magic: 7, maxMp: 30, defense: 3 },
    icon: 'helm',
    description: 'Brass-rimmed scholar spectacles presented by Archivist Aldous for solving the Founder’s Cipher.',
    sellValue: 85,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  bellkeepers_charm: {
    id: 'bellkeepers_charm',
    name: "Bellkeeper's Brass Lure",
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 1,
    baseStats: { attack: 4, magic: 4, maxHp: 24, speed: 2, critChance: 2 },
    icon: 'amulet',
    description: 'A tiny resonant chime carved from Mirrorlake’s fog-bell bronze by Net-Mender Finn.',
    sellValue: 110,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  wraithbane_pendant: {
    id: 'wraithbane_pendant',
    name: 'Wraithbane Sanctuary Pendant',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 6,
    baseStats: { attack: 9, magic: 9, defense: 7, maxHp: 45, critChance: 3 },
    icon: 'amulet',
    description: 'Consecrated silver-and-sunleaf talisman forged to commemorate banishing Lord Malrik from Briarwood Chapel.',
    sellValue: 185,
    stackable: false,
    defaultRarity: 'rare'
  },

  // ==================== WAVE 1 SKILLING OVERHAUL: FLETCHING, CRAFTING, GEMS, ARROWS & SPELL RUNES ====================
  feather: {
    id: 'feather',
    name: 'Fletching Feathers',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'feather',
    description: 'Trimmed goose and falcon fletching plumes used to stabilize crafted arrows at a Fletching Bench.',
    sellValue: 1,
    stackable: true
  },
  arrow_shaft: {
    id: 'arrow_shaft',
    name: 'Carved Arrow Shafts',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'arrow_shaft',
    description: 'Straightened timber shafts whittled from logs at a Fletching Bench. Combine with feathers and arrowheads.',
    sellValue: 2,
    stackable: true
  },
  bronze_arrowhead: {
    id: 'bronze_arrowhead',
    name: 'Bronze Arrowheads',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'bronze_arrowhead',
    description: 'Forged bronze broadhead points hammered at an anvil for Fletching Bronze Arrows.',
    sellValue: 2,
    stackable: true
  },
  iron_arrowhead: {
    id: 'iron_arrowhead',
    name: 'Iron Arrowheads',
    kind: 'material',
    minLevel: 12,
    baseStats: {},
    icon: 'iron_arrowhead',
    description: 'Tempered iron bodkin points forged for Fletching Iron Arrows.',
    sellValue: 4,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  mithril_arrowhead: {
    id: 'mithril_arrowhead',
    name: 'Mithril Arrowheads',
    kind: 'material',
    minLevel: 30,
    baseStats: {},
    icon: 'mithril_arrowhead',
    description: 'Featherweight blue-steel arrowheads forged for Fletching Mithril Arrows.',
    sellValue: 9,
    stackable: true,
    defaultRarity: 'rare'
  },
  starlight_arrowhead: {
    id: 'starlight_arrowhead',
    name: 'Starlight Arrowheads',
    kind: 'material',
    minLevel: 65,
    baseStats: {},
    icon: 'starlight_arrowhead',
    description: 'Luminous starlight-alloy broadheads forged for high-tier Marksman arrows.',
    sellValue: 18,
    stackable: true,
    defaultRarity: 'epic'
  },
  obsidian_arrowhead: {
    id: 'obsidian_arrowhead',
    name: 'Obsidian Arrowheads',
    kind: 'material',
    minLevel: 120,
    baseStats: {},
    icon: 'obsidian_arrowhead',
    description: 'Razor-edged volcanic glass arrowheads forged for endgame Caldera arrows.',
    sellValue: 34,
    stackable: true,
    defaultRarity: 'epic'
  },

  // Equippable Bowman Arrows (slot: 'ammo')
  bronze_arrow: {
    id: 'bronze_arrow',
    name: 'Bronze Arrows',
    kind: 'equipment',
    slot: 'ammo',
    classRestriction: 'ranger',
    ammoTier: 1,
    minLevel: 1,
    baseStats: { attack: 3 },
    icon: 'bronze_arrow',
    description: 'Balanced bronze-tipped arrows equipped in your Ammo slot. Consumed on bow shots unless conserved by a Quiver.',
    sellValue: 2,
    stackable: true,
    defaultRarity: 'common'
  },
  iron_arrow: {
    id: 'iron_arrow',
    name: 'Iron Arrows',
    kind: 'equipment',
    slot: 'ammo',
    classRestriction: 'ranger',
    ammoTier: 2,
    minLevel: 12,
    baseStats: { attack: 7, critChance: 1 },
    icon: 'iron_arrow',
    description: 'Armour-piercing iron arrows that sharpen Bowman accuracy and punch.',
    sellValue: 5,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  mithril_arrow: {
    id: 'mithril_arrow',
    name: 'Mithril Arrows',
    kind: 'equipment',
    slot: 'ammo',
    classRestriction: 'ranger',
    ammoTier: 3,
    minLevel: 30,
    baseStats: { attack: 14, critChance: 2, speed: 2 },
    icon: 'mithril_arrow',
    description: 'Swift mithril-tipped war arrows prized by veteran marksmen.',
    sellValue: 12,
    stackable: true,
    defaultRarity: 'rare'
  },
  starlight_arrow: {
    id: 'starlight_arrow',
    name: 'Starlight Arrows',
    kind: 'equipment',
    slot: 'ammo',
    classRestriction: 'ranger',
    ammoTier: 4,
    minLevel: 65,
    baseStats: { attack: 26, critChance: 4, speed: 4 },
    icon: 'starlight_arrow',
    description: 'Radiant starlight arrows that streak cleanly across boss arenas.',
    sellValue: 24,
    stackable: true,
    defaultRarity: 'epic'
  },
  obsidian_arrow: {
    id: 'obsidian_arrow',
    name: 'Obsidian Arrows',
    kind: 'equipment',
    slot: 'ammo',
    classRestriction: 'ranger',
    ammoTier: 5,
    minLevel: 120,
    baseStats: { attack: 42, critChance: 6, speed: 6 },
    icon: 'obsidian_arrow',
    description: 'Volcanic obsidian-barbed arrows engineered for 2nd-Job Sniper & Warden volleys.',
    sellValue: 44,
    stackable: true,
    defaultRarity: 'epic'
  },

  // Fletched Carved Staff Blanks (Woodcutting + Fletching -> Enchanting Imbued Staves)
  carved_oak_staff_blank: {
    id: 'carved_oak_staff_blank',
    name: 'Carved Oak Staff Blank',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'carved_oak_staff_blank',
    description: 'Smoothly turned oak stave shaft carved at a Fletching Bench. Ready for Enchanting attunement.',
    sellValue: 14,
    stackable: true
  },
  carved_birch_staff_blank: {
    id: 'carved_birch_staff_blank',
    name: 'Carved Birch Staff Blank',
    kind: 'material',
    minLevel: 12,
    baseStats: {},
    icon: 'carved_birch_staff_blank',
    description: 'Silvery birchwood stave core carved at a Fletching Bench for mid-tier Enchanting staves.',
    sellValue: 32,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  carved_ashwood_staff_blank: {
    id: 'carved_ashwood_staff_blank',
    name: 'Carved Ashwood Staff Blank',
    kind: 'material',
    minLevel: 30,
    baseStats: {},
    icon: 'carved_ashwood_staff_blank',
    description: 'Heat-cured ashwood staff core ready to hold high-tier arcane crystals at an Arcane Altar.',
    sellValue: 72,
    stackable: true,
    defaultRarity: 'rare'
  },
  carved_starlight_staff_blank: {
    id: 'carved_starlight_staff_blank',
    name: 'Carved Starlight Staff Blank',
    kind: 'material',
    minLevel: 65,
    baseStats: {},
    icon: 'carved_starlight_staff_blank',
    description: 'Luminous elder-heartwood conduit carved at a Fletching Bench for apex Enchanted staves.',
    sellValue: 150,
    stackable: true,
    defaultRarity: 'epic'
  },

  // Cross-Class Fletching Gear (Knights & Universal)
  hardwood_tower_shield: {
    id: 'hardwood_tower_shield',
    name: 'Hardwood Tower Shield',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    requiredJobTier: 1,
    minLevel: 14,
    baseStats: { defense: 18, maxHp: 95, attack: 6 },
    icon: 'hardwood_tower_shield',
    description: 'Iron-banded birchwood tower shield shaped at a Fletching Bench for stalwart Knights.',
    sellValue: 145,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  ashwood_bulwark_shield: {
    id: 'ashwood_bulwark_shield',
    name: 'Ashwood Bulwark Shield',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    requiredJobTier: 1,
    minLevel: 48,
    baseStats: { defense: 58, maxHp: 310, attack: 18 },
    icon: 'ashwood_bulwark_shield',
    description: 'Mithril-rimmed ashwood kite bulwark crafted via Fletching to absorb crushing blows.',
    sellValue: 390,
    stackable: false,
    defaultRarity: 'rare'
  },
  carved_oak_war_grip: {
    id: 'carved_oak_war_grip',
    name: 'Carved Oak War-Grips',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 8,
    baseStats: { attack: 6, magic: 6, critChance: 3, speed: 3 },
    icon: 'carved_oak_war_grip',
    description: 'Ergonomic fletched grip wraps that steady swords, staves, and bowstrings for every class.',
    sellValue: 92,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  heartwood_master_grip: {
    id: 'heartwood_master_grip',
    name: 'Heartwood Master Grips',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 36,
    baseStats: { attack: 22, magic: 22, defense: 12, critChance: 6, speed: 5 },
    icon: 'heartwood_master_grip',
    description: 'Silk-bound heartwood combat wraps crafted via Fletching for Knights, Bowmen, and Wizards alike.',
    sellValue: 280,
    stackable: false,
    defaultRarity: 'rare'
  },

  // Cross-Class Smithing Gear (Bowman & Wizard metal gear!)
  bronze_archer_bracers: {
    id: 'bronze_archer_bracers',
    name: 'Forged Bronze Archer Bracers',
    kind: 'equipment',
    slot: 'gloves',
    classRestriction: 'ranger',
    minLevel: 6,
    baseStats: { attack: 7, defense: 6, critChance: 3, speed: 2 },
    icon: 'bronze_archer_bracers',
    description: 'Beveled bronze bowstring guards forged at an anvil to protect Bowman draw-arms.',
    sellValue: 82,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  mithril_ranger_sabatons: {
    id: 'mithril_ranger_sabatons',
    name: 'Mithril Ranger Sabatons',
    kind: 'equipment',
    slot: 'boots',
    classRestriction: 'ranger',
    minLevel: 32,
    baseStats: { attack: 18, defense: 22, critChance: 4, speed: 6 },
    icon: 'mithril_ranger_sabatons',
    description: 'Featherweight forged mithril-shod boots built for swift kiting and sure footing.',
    sellValue: 265,
    stackable: false,
    defaultRarity: 'rare'
  },
  iron_runecirclet: {
    id: 'iron_runecirclet',
    name: 'Iron Runecirclet',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'wizard',
    minLevel: 14,
    reqStats: { int: 26 },
    baseStats: { magic: 15, defense: 11, maxMp: 55, critChance: 3 },
    icon: 'iron_runecirclet',
    description: 'Hammered iron brow-band inlaid with copper channels to amplify Wizard spellcasting.',
    sellValue: 135,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  starlight_spellcrown: {
    id: 'starlight_spellcrown',
    name: 'Starlight Forged Spellcrown',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'wizard',
    minLevel: 68,
    reqStats: { int: 108 },
    baseStats: { magic: 68, defense: 44, maxMp: 245, critChance: 8 },
    icon: 'starlight_spellcrown',
    description: 'Anvil-forged starlight diadem radiating arcane precision for master Wizards.',
    sellValue: 540,
    stackable: false,
    defaultRarity: 'epic'
  },

  // Mining Uncut Gems & Crafting Cut Gems
  uncut_sapphire: {
    id: 'uncut_sapphire',
    name: 'Uncut Sapphire',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'uncut_sapphire',
    description: 'A rough azure gemstone pried from ore veins. Cut at a Crafting Bench to craft Mana Rings & Necklaces.',
    sellValue: 14,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  uncut_emerald: {
    id: 'uncut_emerald',
    name: 'Uncut Emerald',
    kind: 'material',
    minLevel: 12,
    baseStats: {},
    icon: 'uncut_emerald',
    description: 'A raw forest-green crystal discovered while Mining. Cut at a Crafting Bench for Hawkeye & Artisan Jewelry.',
    sellValue: 26,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  uncut_ruby: {
    id: 'uncut_ruby',
    name: 'Uncut Ruby',
    kind: 'material',
    minLevel: 25,
    baseStats: {},
    icon: 'uncut_ruby',
    description: 'A deep crimson stone unearthed in rich veins. Cut via Crafting for Vanguard Rings & Valor Amulets.',
    sellValue: 48,
    stackable: true,
    defaultRarity: 'rare'
  },
  uncut_diamond: {
    id: 'uncut_diamond',
    name: 'Uncut Diamond',
    kind: 'material',
    minLevel: 45,
    baseStats: {},
    icon: 'uncut_diamond',
    description: 'A crystalline rough diamond mined from deep strata. Cut via Crafting for Bulwark & Sovereign Jewelry.',
    sellValue: 88,
    stackable: true,
    defaultRarity: 'rare'
  },
  uncut_starlight_opal: {
    id: 'uncut_starlight_opal',
    name: 'Uncut Starlight Opal',
    kind: 'material',
    minLevel: 75,
    baseStats: {},
    icon: 'uncut_starlight_opal',
    description: 'An iridescent astral gemstone gleaming inside Starlight ore. Cut via Crafting for pinnacle jewelry.',
    sellValue: 165,
    stackable: true,
    defaultRarity: 'epic'
  },
  uncut_obsidian_heart: {
    id: 'uncut_obsidian_heart',
    name: 'Uncut Obsidian Heart',
    kind: 'material',
    minLevel: 120,
    baseStats: {},
    icon: 'uncut_obsidian_heart',
    description: 'A molten-veined obsidian gemstone from Caldera seams. Cut via Crafting for mythic-grade jewelry.',
    sellValue: 290,
    stackable: true,
    defaultRarity: 'epic'
  },

  cut_sapphire: {
    id: 'cut_sapphire',
    name: 'Cut Sapphire',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'cut_sapphire',
    description: 'Brilliantly faceted sapphire ready to set into Mana Rings and Channeling Amulets.',
    sellValue: 24,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  cut_emerald: {
    id: 'cut_emerald',
    name: 'Cut Emerald',
    kind: 'material',
    minLevel: 12,
    baseStats: {},
    icon: 'cut_emerald',
    description: 'Crisply faceted emerald ready for Hawkeye Rings and Artisan Necklaces.',
    sellValue: 44,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  cut_ruby: {
    id: 'cut_ruby',
    name: 'Cut Ruby',
    kind: 'material',
    minLevel: 25,
    baseStats: {},
    icon: 'cut_ruby',
    description: 'Fiery faceted ruby ready for Vanguard Rings and Valor Amulets.',
    sellValue: 82,
    stackable: true,
    defaultRarity: 'rare'
  },
  cut_diamond: {
    id: 'cut_diamond',
    name: 'Cut Diamond',
    kind: 'material',
    minLevel: 45,
    baseStats: {},
    icon: 'cut_diamond',
    description: 'Flawlessly faceted diamond ready for Bulwark Rings and Sovereign Amulets.',
    sellValue: 145,
    stackable: true,
    defaultRarity: 'rare'
  },
  cut_starlight_opal: {
    id: 'cut_starlight_opal',
    name: 'Cut Starlight Opal',
    kind: 'material',
    minLevel: 75,
    baseStats: {},
    icon: 'cut_starlight_opal',
    description: 'Luminous star-cut opal radiating cosmic resonance for Starlight Rings & Necklaces.',
    sellValue: 265,
    stackable: true,
    defaultRarity: 'epic'
  },
  cut_obsidian_heart: {
    id: 'cut_obsidian_heart',
    name: 'Cut Obsidian Heart',
    kind: 'material',
    minLevel: 120,
    baseStats: {},
    icon: 'cut_obsidian_heart',
    description: 'Precision-cut volcanic heartstone ready to forge endgame Obsidian Rings & Amulets.',
    sellValue: 440,
    stackable: true,
    defaultRarity: 'epic'
  },

  // Crafted Rings & Necklaces (Usable by ALL classes — tailored across Wizard / Bowman / Knight / Universal builds!)
  sapphire_mana_ring: {
    id: 'sapphire_mana_ring',
    name: 'Sapphire Mana Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 5,
    baseStats: { magic: 6, maxMp: 32, critChance: 2 },
    icon: 'sapphire_mana_ring',
    description: 'Bronze band set with a Cut Sapphire. Boosted further by your Crafting Milestone bonus.',
    sellValue: 75,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  sapphire_channel_amulet: {
    id: 'sapphire_channel_amulet',
    name: 'Sapphire Channel Necklace',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 5,
    baseStats: { magic: 8, maxMp: 44, defense: 4, critChance: 2 },
    icon: 'sapphire_channel_amulet',
    description: 'Polished sapphire pendant prized by spellcasters and hybrid heroes.',
    sellValue: 92,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  emerald_hawkeye_ring: {
    id: 'emerald_hawkeye_ring',
    name: 'Emerald Hawkeye Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 14,
    baseStats: { attack: 11, critChance: 4, speed: 4 },
    icon: 'emerald_hawkeye_ring',
    description: 'Iron signet crowned with a Cut Emerald for razor-sharp critical strikes and tempo.',
    sellValue: 135,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  emerald_artisan_necklace: {
    id: 'emerald_artisan_necklace',
    name: 'Emerald Artisan Necklace',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 14,
    baseStats: { attack: 9, magic: 9, maxHp: 58, speed: 4, critChance: 3 },
    icon: 'emerald_artisan_necklace',
    description: 'Versatile emerald pendant crafted for every adventurer — balanced power, vitality, and haste.',
    sellValue: 158,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  ruby_vanguard_ring: {
    id: 'ruby_vanguard_ring',
    name: 'Ruby Vanguard Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 26,
    baseStats: { attack: 18, defense: 14, maxHp: 115, critChance: 4 },
    icon: 'ruby_vanguard_ring',
    description: 'Heavy iron-and-ruby band granting frontline durability and striking power.',
    sellValue: 235,
    stackable: false,
    defaultRarity: 'rare'
  },
  ruby_valor_amulet: {
    id: 'ruby_valor_amulet',
    name: 'Ruby Valor Necklace',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 26,
    baseStats: { attack: 21, magic: 16, defense: 16, maxHp: 135, critChance: 5 },
    icon: 'ruby_valor_amulet',
    description: 'Crimson ruby talisman forged for relentless dungeon clears and boss fights.',
    sellValue: 270,
    stackable: false,
    defaultRarity: 'rare'
  },
  diamond_bulwark_ring: {
    id: 'diamond_bulwark_ring',
    name: 'Diamond Bulwark Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 46,
    baseStats: { attack: 32, magic: 32, defense: 28, maxHp: 215, critChance: 6 },
    icon: 'diamond_bulwark_ring',
    description: 'Mithril-set diamond signet prized by Knights, Bowmen, and Wizards alike.',
    sellValue: 410,
    stackable: false,
    defaultRarity: 'rare'
  },
  diamond_sovereign_amulet: {
    id: 'diamond_sovereign_amulet',
    name: 'Diamond Sovereign Necklace',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 46,
    baseStats: { attack: 38, magic: 38, defense: 32, maxHp: 255, maxMp: 140, critChance: 7 },
    icon: 'diamond_sovereign_amulet',
    description: 'Radiant diamond-cut necklace crafted from Mithril and flawless crystal.',
    sellValue: 465,
    stackable: false,
    defaultRarity: 'epic'
  },
  starlight_opal_ring: {
    id: 'starlight_opal_ring',
    name: 'Starlight Opal Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 76,
    baseStats: { attack: 58, magic: 58, defense: 36, maxMp: 220, critChance: 9, speed: 7 },
    icon: 'starlight_opal_ring',
    description: 'Astral starlight band shimmering with opal fire — elite Crafting jewelry for every class.',
    sellValue: 740,
    stackable: false,
    defaultRarity: 'epic'
  },
  starlight_opal_necklace: {
    id: 'starlight_opal_necklace',
    name: 'Starlight Opal Necklace',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 76,
    baseStats: { attack: 66, magic: 66, defense: 44, maxHp: 410, maxMp: 265, critChance: 10, speed: 6 },
    icon: 'starlight_opal_necklace',
    description: 'Masterwork Starlight Opal pendant coveted across Frostpeak and the Astral Rifts.',
    sellValue: 840,
    stackable: false,
    defaultRarity: 'epic'
  },
  obsidian_heart_ring: {
    id: 'obsidian_heart_ring',
    name: 'Obsidian Heart Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 122,
    baseStats: { attack: 96, magic: 96, defense: 62, maxHp: 560, critChance: 13, speed: 9 },
    icon: 'obsidian_heart_ring',
    description: 'Endgame Caldera ring cradling a blazing Cut Obsidian Heart.',
    sellValue: 1260,
    stackable: false,
    defaultRarity: 'epic'
  },
  obsidian_heart_amulet: {
    id: 'obsidian_heart_amulet',
    name: 'Obsidian Heart Necklace',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 122,
    baseStats: { attack: 108, magic: 108, defense: 72, maxHp: 680, maxMp: 390, critChance: 14, speed: 9 },
    icon: 'obsidian_heart_amulet',
    description: 'Apex Jeweler’s masterpiece pulsing with Caldera heartfire for every 2nd-Job hero.',
    sellValue: 1420,
    stackable: false,
    defaultRarity: 'mythic'
  },

  // Universal Crafted Leather Boots, Gloves & Silk Cloak (gives Knights & all classes direct armor pieces from Crafting!)
  boarhide_warboots: {
    id: 'boarhide_warboots',
    name: 'Boarhide Warboots',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 8,
    baseStats: { defense: 9, maxHp: 46, speed: 3 },
    icon: 'boarhide_warboots',
    description: 'Double-stitched boarhide boots crafted at a Crafting Bench for sure footing in battle.',
    sellValue: 88,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  wolfhide_gauntlets: {
    id: 'wolfhide_gauntlets',
    name: 'Wolfhide Battle Gloves',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 16,
    baseStats: { attack: 12, magic: 12, defense: 12, maxHp: 72, critChance: 4 },
    icon: 'wolfhide_gauntlets',
    description: 'Supple wolf-pelt lined gauntlets sewn via Crafting for universal combat grip and warmth.',
    sellValue: 152,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  starlight_silk_cloak: {
    id: 'starlight_silk_cloak',
    name: 'Starlight Silk Mantle',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 70,
    baseStats: { attack: 48, magic: 48, defense: 42, maxHp: 330, maxMp: 185, speed: 6 },
    icon: 'starlight_silk_cloak',
    description: 'Luminous woven cloak tailored via high-tier Crafting to drape any hero in astral wardlight.',
    sellValue: 640,
    stackable: false,
    defaultRarity: 'epic'
  },

  // Enchanting Arcane Sigils (Attuned at Arcane Altars for staves, scrolls, wards & enchanting mastery)
  spark_rune: {
    id: 'spark_rune',
    name: 'Spark Rune',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    isSpellRune: true,
    icon: 'spark_rune',
    description: 'Crackling arcane sigil attuned via Enchanting. Prized for novice ward work & staff imbues.',
    sellValue: 2,
    stackable: true,
    defaultRarity: 'common'
  },
  frost_rune: {
    id: 'frost_rune',
    name: 'Frost Rune',
    kind: 'material',
    minLevel: 12,
    baseStats: {},
    isSpellRune: true,
    icon: 'frost_rune',
    description: 'Rime-etched arcane sigil attuned via Enchanting. Infuses winter wards & frost staves.',
    sellValue: 3,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  astral_rune: {
    id: 'astral_rune',
    name: 'Astral Rune',
    kind: 'material',
    minLevel: 30,
    baseStats: {},
    isSpellRune: true,
    icon: 'astral_rune',
    description: 'Violet cosmic sigil attuned via Enchanting. Anchors mana barriers & mid-tier imbues.',
    sellValue: 7,
    stackable: true,
    defaultRarity: 'rare'
  },
  solar_rune: {
    id: 'solar_rune',
    name: 'Solar Rune',
    kind: 'material',
    minLevel: 65,
    baseStats: {},
    isSpellRune: true,
    icon: 'solar_rune',
    description: 'Sunfire arcane sigil attuned via Enchanting. Fuels radiant scrolls & flame imbues.',
    sellValue: 14,
    stackable: true,
    defaultRarity: 'epic'
  },
  starlight_rune: {
    id: 'starlight_rune',
    name: 'Starlight Rune',
    kind: 'material',
    minLevel: 110,
    baseStats: {},
    isSpellRune: true,
    icon: 'starlight_rune',
    description: 'Pinnacle astral sigil attuned via Enchanting. Marks grandmaster leyline craft.',
    sellValue: 26,
    stackable: true,
    defaultRarity: 'epic'
  },

  // Additional Enchanted Upgrade Scrolls & Cross-Class Imbues
  scroll_60_mag: {
    id: 'scroll_60_mag',
    name: '60% Spellweave Scroll',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    scrollSpec: {
      successRate: 0.6,
      stats: { magic: 4, maxMp: 18 },
      targetSlots: ['weapon', 'offhand', 'helm', 'ring', 'amulet']
    },
    icon: 'scroll_60_mag',
    description: '60% chance to add +4 Magic & +18 Max MP to a weapon, offhand, helm, ring, or necklace (uses 1 slot).',
    sellValue: 48,
    stackable: true,
    defaultRarity: 'rare'
  },
  scroll_60_def: {
    id: 'scroll_60_def',
    name: '60% Bulwark Ward Scroll',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    scrollSpec: {
      successRate: 0.6,
      stats: { defense: 4, maxHp: 28 },
      targetSlots: ['armor', 'helm', 'boots', 'gloves', 'offhand', 'cape']
    },
    icon: 'scroll_60_def',
    description: '60% chance to add +4 Defense & +28 Max HP to armor, shield, boots, gloves, or cape (uses 1 slot).',
    sellValue: 48,
    stackable: true,
    defaultRarity: 'rare'
  },
  runic_ward_shield: {
    id: 'runic_ward_shield',
    name: 'Runic Ward Shield',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    requiredJobTier: 1,
    minLevel: 24,
    baseStats: { defense: 30, maxHp: 165, maxMp: 45, attack: 10 },
    icon: 'runic_ward_shield',
    description: 'Knight shield consecrated at an Arcane Altar with shimmering arcane ward glyphs.',
    sellValue: 240,
    stackable: false,
    defaultRarity: 'rare'
  },
  windrune_quiver_charm: {
    id: 'windrune_quiver_charm',
    name: 'Windrune Marksman Signet',
    kind: 'equipment',
    slot: 'ring',
    classRestriction: 'ranger',
    minLevel: 24,
    baseStats: { attack: 20, critChance: 6, speed: 6 },
    icon: 'windrune_quiver_charm',
    description: 'Gale-inscribed ring enchanted at an Arcane Altar to accelerate Bowman draw speed and crits.',
    sellValue: 240,
    stackable: false,
    defaultRarity: 'rare'
  },

  // === Wave 2 Skilling Overhaul: Wayfaring, Farming & Non-Violent Ranching ===
  wayfarer_mark: {
    id: 'wayfarer_mark',
    name: "Wayfarer's Mark",
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'wayfarer_mark',
    description: 'Emerald trail token earned along Wayfaring circuits and regional shortcuts. Crafted into Stride Boots & Windstride Tonics.',
    sellValue: 28,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  wayfarer_stride_boots: {
    id: 'wayfarer_stride_boots',
    name: "Wayfarer's Stride Boots",
    kind: 'equipment',
    slot: 'boots',
    minLevel: 14,
    baseStats: { defense: 14, maxHp: 75, speed: 8, critChance: 4 },
    icon: 'wayfarer_stride_boots',
    description: 'Wool-lined trail boots embossed with Wayfarer Marks. Light, nimble footing usable by every class.',
    sellValue: 185,
    stackable: false,
    defaultRarity: 'rare'
  },
  wayfarer_windstride_tonic: {
    id: 'wayfarer_windstride_tonic',
    name: 'Windstride Trail Tonic',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'wayfarer_windstride_tonic',
    description: 'Honeyed trail tonic brewed with Wayfarer Marks. Grants Windstride (+18% Move Speed, +16% Gather Speed, +10% XP for 8m).',
    sellValue: 72,
    stackable: true,
    foodBuff: {
      id: 'buff_windstride_tonic',
      name: 'Windstride',
      durationMs: 480_000,
      moveSpeedBonus: 0.18,
      gatherSpeedBonus: 0.16,
      xpBonusPct: 0.1
    },
    defaultRarity: 'uncommon'
  },

  // Farming Seeds (8 tiers)
  wheat_seed: {
    id: 'wheat_seed',
    name: 'Golden Wheat Seeds',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'wheat_seed',
    description: 'Hardy grain seeds (Farming Lv.1). Plant in any Farm Plot to harvest Golden Wheat for Cooking & Ranching feed.',
    sellValue: 4,
    stackable: true,
    defaultRarity: 'common'
  },
  sunberry_seed: {
    id: 'sunberry_seed',
    name: 'Sunberry Seeds',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'sunberry_seed',
    description: 'Sweet orchard berry pips (Farming Lv.5). Grows plump Sunberry Clusters prized by Valenhold bakers.',
    sellValue: 9,
    stackable: true,
    defaultRarity: 'common'
  },
  flax_seed: {
    id: 'flax_seed',
    name: 'Silverflax Seeds',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'flax_seed',
    description: 'Fibrous blossom seeds (Farming Lv.12). Harvests Spun Flax for Fletching bowstrings and Crafting cloaks.',
    sellValue: 14,
    stackable: true,
    defaultRarity: 'common'
  },
  sunleaf_seed: {
    id: 'sunleaf_seed',
    name: 'Sunleaf Herb Seeds',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'sunleaf_seed',
    description: 'Aromatic alchemical seeds (Farming Lv.18). Yields bundles of fresh Sunleaf Herbs for Herblore brewing.',
    sellValue: 22,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  sweetroot_seed: {
    id: 'sweetroot_seed',
    name: 'Sweetroot Seeds',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'sweetroot_seed',
    description: 'Hearty root-crop seeds (Farming Lv.28). Grows Sweetroot Tubers for Ranch Stews and premium livestock feed.',
    sellValue: 32,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  moonpetal_seed: {
    id: 'moonpetal_seed',
    name: 'Moonpetal Seeds',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'moonpetal_seed',
    description: 'Luminous nocturnal seeds (Farming Lv.42). Cultivate Moonpetal Leaves in bulk for mid-tier Herblore elixirs.',
    sellValue: 48,
    stackable: true,
    defaultRarity: 'rare'
  },
  emberroot_seed: {
    id: 'emberroot_seed',
    name: 'Emberroot Seeds',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'emberroot_seed',
    description: 'Warm volcanic rhizome seeds (Farming Lv.64). Yields rich Emberroot harvests for high-tier potions.',
    sellValue: 74,
    stackable: true,
    defaultRarity: 'rare'
  },
  starlight_lotus_seed: {
    id: 'starlight_lotus_seed',
    name: 'Starlight Lotus Seeds',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'starlight_lotus_seed',
    description: 'Radiant mythic lotus seeds (Farming Lv.90). Blooms into Starlight Lotuses for Sovereign Feasts & Master Elixirs.',
    sellValue: 135,
    stackable: true,
    defaultRarity: 'epic'
  },

  // Farming Harvests
  golden_wheat: {
    id: 'golden_wheat',
    name: 'Golden Wheat Sheaf',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'golden_wheat',
    description: 'Sun-ripened Valenhold wheat. Bake into Omelettes & Tarts or feed to your Ranch animals to speed up produce!',
    sellValue: 10,
    stackable: true,
    defaultRarity: 'common'
  },
  sunberry_cluster: {
    id: 'sunberry_cluster',
    name: 'Sunberry Cluster',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'sunberry_cluster',
    description: 'Juicy ruby-gold berries harvested from Farm Plots. Bakes into energizing Sunberry Tarts.',
    sellValue: 18,
    stackable: true,
    defaultRarity: 'common'
  },
  spun_flax: {
    id: 'spun_flax',
    name: 'Spun Flax Fiber',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'spun_flax',
    description: 'Strong woven flax fiber from Farm Plots. Used in Fletching master bowstrings & Crafting tailored cloaks.',
    sellValue: 26,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  sweetroot_tuber: {
    id: 'sweetroot_tuber',
    name: 'Sweetroot Tuber',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'sweetroot_tuber',
    description: 'Savory hearth tuber loved by both chefs and livestock. Fuels Hearty Ranch Stews & Honey-Glazed Roasts.',
    sellValue: 36,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  starlight_lotus: {
    id: 'starlight_lotus',
    name: 'Starlight Lotus',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'starlight_lotus',
    description: 'Crystalline azure-gold blossom grown by Master Farmers. Essential for Starlight Feast Platters.',
    sellValue: 145,
    stackable: true,
    defaultRarity: 'epic'
  },

  // Cozy Non-Violent Ranching Feed & Produce
  ranch_feed: {
    id: 'ranch_feed',
    name: 'Wholesome Ranch Feed',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'ranch_feed',
    description: 'Nutritious grain & clover mix for Ranch pastures. Feeding your animals speeds produce by 30% & builds Happy Streak.',
    sellValue: 5,
    stackable: true,
    defaultRarity: 'common'
  },
  ranch_egg: {
    id: 'ranch_egg',
    name: 'Farmfresh Egg',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'ranch_egg',
    description: 'Warm speckled egg gathered from happy Meadow Hens. Whisk into Hearth Omelettes at any Kitchen.',
    sellValue: 12,
    stackable: true,
    defaultRarity: 'common'
  },
  plume_feather: {
    id: 'plume_feather',
    name: 'Plume Feather',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'plume_feather',
    description: 'Naturally molted flight feather from Meadow Hens & Sky Geese. Fletches bulk precision arrow bundles!',
    sellValue: 15,
    stackable: true,
    defaultRarity: 'common'
  },
  soft_wool: {
    id: 'soft_wool',
    name: 'Soft Pasture Wool',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'soft_wool',
    description: 'Fluffy cream fleece sheared gently from Woolly Sheep. Tailored into Shepherd Cloaks & Wayfarer Boots.',
    sellValue: 22,
    stackable: true,
    defaultRarity: 'common'
  },
  fresh_milk: {
    id: 'fresh_milk',
    name: 'Fresh Valley Milk',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fresh_milk',
    description: 'Creamy milk pail produced by contented Valley Cows. Key ingredient in Sunberry Tarts & Hearty Ranch Stews.',
    sellValue: 24,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  savory_ranch_provisions: {
    id: 'savory_ranch_provisions',
    name: 'Savory Ranch Provisions',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'savory_ranch_provisions',
    description: 'Hearty homestead meat & cheese parcel produced by your thriving Valley Ranch — zero harm to your tamed herd!',
    sellValue: 38,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  golden_honeycomb: {
    id: 'golden_honeycomb',
    name: 'Wildflower Honeycomb',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'golden_honeycomb',
    description: 'Fragrant amber comb tended by Wildflower Bees. Sweetens Windstride Tonics & Honey-Glazed Roasts.',
    sellValue: 44,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  prime_ranch_cut: {
    id: 'prime_ranch_cut',
    name: 'Prime Ranch Cut',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'prime_ranch_cut',
    description: 'Choice ranch-cured homestead roast supplied by high-tier pastures (no livestock ever harmed). Fuels Honey-Glazed Roasts.',
    sellValue: 68,
    stackable: true,
    defaultRarity: 'rare'
  },
  ember_fleece: {
    id: 'ember_fleece',
    name: 'Ember Ram Fleece',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'ember_fleece',
    description: 'Warm crimson-gold wool sheared from Ember Rams. Woven via Crafting into the Emberfleece Mantle.',
    sellValue: 82,
    stackable: true,
    defaultRarity: 'rare'
  },
  starlight_fleece: {
    id: 'starlight_fleece',
    name: 'Starlight Alpaca Fleece',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'starlight_fleece',
    description: 'Shimmering celadon-silver fleece brushed from Starlight Alpacas. Tailored into the Starlight Alpaca Cloak.',
    sellValue: 130,
    stackable: true,
    defaultRarity: 'epic'
  },
  royal_ranch_feast_box: {
    id: 'royal_ranch_feast_box',
    name: 'Royal Ranch Feast Box',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'royal_ranch_feast_box',
    description: 'Lavish homestead hamper of prime ranch provisions, aged cheeses & truffles produced by Starlight Pastures.',
    sellValue: 150,
    stackable: true,
    defaultRarity: 'epic'
  },

  // Cross-Class Fleece Cloaks (Crafting)
  shepherd_wool_cloak: {
    id: 'shepherd_wool_cloak',
    name: "Shepherd's Wool Cloak",
    kind: 'equipment',
    slot: 'cape',
    minLevel: 12,
    baseStats: { defense: 11, maxHp: 65, maxMp: 25, speed: 3 },
    icon: 'shepherd_wool_cloak',
    description: 'Warm hand-loomed pasture wool & flax cloak tailored for every class.',
    sellValue: 155,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  emberfleece_mantle: {
    id: 'emberfleece_mantle',
    name: 'Emberfleece Mantle',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 46,
    baseStats: { attack: 34, magic: 34, defense: 32, maxHp: 220, critChance: 5 },
    icon: 'emberfleece_mantle',
    description: 'Radiant hearth-warm cloak woven from Ember Ram Fleece and Mithril thread. Fits Knights, Wizards & Bowmen alike.',
    sellValue: 440,
    stackable: false,
    defaultRarity: 'rare'
  },
  starlight_alpaca_cloak: {
    id: 'starlight_alpaca_cloak',
    name: 'Starlight Alpaca Cloak',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 88,
    baseStats: { attack: 64, magic: 64, defense: 58, maxHp: 440, maxMp: 210, critChance: 8 },
    icon: 'starlight_alpaca_cloak',
    description: 'Luminous masterwork mantle woven from Starlight Alpaca Fleece and Starlight Lotus silk.',
    sellValue: 960,
    stackable: false,
    defaultRarity: 'epic'
  },

  // Gourmet Farm & Ranch Cooking Meals
  hearth_omelette: {
    id: 'hearth_omelette',
    name: 'Hearthside Omelette',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'hearth_omelette',
    description: 'Fluffy ranch-egg & wheat skillet omelette. Restores 95 HP & grants Hearth Warmth (+6 DEF, +5 HP/2s for 6m).',
    sellValue: 34,
    stackable: true,
    healHp: 95,
    foodBuff: {
      id: 'food_hearth_warmth',
      name: 'Hearth Warmth',
      durationMs: 360_000,
      defenseBonus: 6,
      hpRegenPerTick: 5
    },
    defaultRarity: 'common'
  },
  sunberry_tart: {
    id: 'sunberry_tart',
    name: 'Sunberry Cream Tart',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'sunberry_tart',
    description: 'Golden-crust orchard berry tart glazed with Valley Milk. Restores 140 HP & 55 MP + Orchard Sprint (+10% Move Speed, +10% XP for 8m).',
    sellValue: 58,
    stackable: true,
    healHp: 140,
    healMp: 55,
    foodBuff: {
      id: 'food_orchard_sprint',
      name: 'Orchard Sprint',
      durationMs: 480_000,
      moveSpeedBonus: 0.1,
      xpBonusPct: 0.1
    },
    defaultRarity: 'uncommon'
  },
  hearty_ranch_stew: {
    id: 'hearty_ranch_stew',
    name: 'Hearty Ranch Stew',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'hearty_ranch_stew',
    description: 'Slow-simmered savory ranch provisions with sweetroot & cream. Restores 215 HP + Rancher’s Vigor (+14 ATK/MAG, +14 DEF, +12 HP/2s for 10m).',
    sellValue: 112,
    stackable: true,
    healHp: 215,
    foodBuff: {
      id: 'food_ranchers_vigor',
      name: "Rancher's Vigor",
      durationMs: 600_000,
      attackBonus: 14,
      magicBonus: 14,
      defenseBonus: 14,
      hpRegenPerTick: 12
    },
    defaultRarity: 'rare'
  },
  honey_glazed_roast: {
    id: 'honey_glazed_roast',
    name: 'Honey-Glazed Ranch Roast',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'honey_glazed_roast',
    description: 'Prime ranch roast lacquered in Wildflower Honeycomb. Restores 295 HP & 80 MP + Golden Feast (+22 ATK/MAG, +16 DEF, +8% Crit for 12m).',
    sellValue: 195,
    stackable: true,
    healHp: 295,
    healMp: 80,
    foodBuff: {
      id: 'food_golden_feast',
      name: 'Golden Feast',
      durationMs: 720_000,
      attackBonus: 22,
      magicBonus: 22,
      defenseBonus: 16,
      critBonus: 8
    },
    defaultRarity: 'rare'
  },
  starlight_feast_platter: {
    id: 'starlight_feast_platter',
    name: 'Starlight Harvest Platter',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'starlight_feast_platter',
    description: 'Pinnacle Farm & Ranch banquet infused with Starlight Lotus. Restores 410 HP & 210 MP + Starlight Abundance (+32 ATK/MAG, +24 DEF, +12% Crit, +15% Move Speed, +18 HP/2s for 15m).',
    sellValue: 360,
    stackable: true,
    healHp: 410,
    healMp: 210,
    foodBuff: {
      id: 'food_starlight_abundance',
      name: 'Starlight Abundance',
      durationMs: 900_000,
      attackBonus: 32,
      magicBonus: 32,
      defenseBonus: 24,
      critBonus: 12,
      moveSpeedBonus: 0.15,
      hpRegenPerTick: 18
    },
    defaultRarity: 'epic'
  },
  // ==================== INT-GATED MAGE ROBES, HATS & REGALIA (Lv.3–Lv.30) ====================
  starthread_novice_hat: {
    id: 'starthread_novice_hat',
    name: 'Starthread Novice Hat',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'wizard',
    minLevel: 3,
    reqStats: { int: 8 },
    setId: 'starthread_novice',
    baseStats: { magic: 5, maxMp: 26, defense: 4, critChance: 2 },
    icon: 'starthread_novice_hat',
    description: 'Pointed indigo-linen apprentice hat stitched with starthread and a brass star clasp. Requires 8 INT.',
    sellValue: 55,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  starthread_novice_robe: {
    id: 'starthread_novice_robe',
    name: 'Starthread Novice Robe',
    kind: 'equipment',
    slot: 'armor',
    classRestriction: 'wizard',
    minLevel: 3,
    reqStats: { int: 8 },
    setId: 'starthread_novice',
    baseStats: { magic: 7, maxMp: 38, defense: 6, maxHp: 46 },
    icon: 'starthread_novice_robe',
    description: 'Floating cobalt-indigo linen vestments woven for young arcane casters. Requires 8 INT.',
    sellValue: 72,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  starthread_novice_slippers: {
    id: 'starthread_novice_slippers',
    name: 'Starthread Novice Slippers',
    kind: 'equipment',
    slot: 'boots',
    classRestriction: 'wizard',
    minLevel: 3,
    reqStats: { int: 8 },
    setId: 'starthread_novice',
    baseStats: { magic: 4, maxMp: 21, defense: 4, speed: 3 },
    icon: 'starthread_novice_slippers',
    description: 'Featherlight indigo caster slippers that hum softly above cobblestone roads. Requires 8 INT.',
    sellValue: 48,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  oak_rune_vestment: {
    id: 'oak_rune_vestment',
    name: 'Runewoven Oak Vestment',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 5,
    reqStats: { int: 12 },
    setId: 'oak_acolyte',
    baseStats: { magic: 11, maxMp: 52, defense: 9, maxHp: 56 },
    icon: 'oak_rune_vestment',
    description: 'Moss-trimmed floating grove vestments inlaid with glowing oak-bark runes. Completes the Runewoven Acolyte set. Requires 12 INT.',
    sellValue: 96,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  leysilk_scholar_hat: {
    id: 'leysilk_scholar_hat',
    name: 'Leysilk Scholar Hat',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'wizard',
    minLevel: 8,
    reqStats: { int: 18 },
    setId: 'leysilk_scholar',
    baseStats: { magic: 10, maxMp: 48, defense: 8, maxHp: 30, critChance: 3 },
    icon: 'leysilk_scholar_hat',
    description: 'Curved teal-sapphire spider-silk wizard hat banded with a ley-silver focus crystal. Requires 18 INT.',
    sellValue: 118,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  leysilk_scholar_robe: {
    id: 'leysilk_scholar_robe',
    name: 'Leysilk Scholar Robe',
    kind: 'equipment',
    slot: 'armor',
    classRestriction: 'wizard',
    minLevel: 8,
    reqStats: { int: 18 },
    setId: 'leysilk_scholar',
    baseStats: { magic: 13, maxMp: 65, defense: 13, maxHp: 66, critChance: 2 },
    icon: 'leysilk_scholar_robe',
    description: 'Shimmering Briar-silk vestments channeling ley-currents through silver embroidery. Requires 18 INT.',
    sellValue: 148,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  leysilk_scholar_gloves: {
    id: 'leysilk_scholar_gloves',
    name: 'Leysilk Casting Gloves',
    kind: 'equipment',
    slot: 'gloves',
    classRestriction: 'wizard',
    minLevel: 8,
    reqStats: { int: 18 },
    setId: 'leysilk_scholar',
    baseStats: { magic: 9, maxMp: 38, critChance: 3, speed: 3 },
    icon: 'leysilk_scholar_gloves',
    description: 'Fine teal silk casting gloves that quicken somatic incantations. Requires 18 INT.',
    sellValue: 102,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  leysilk_scholar_slippers: {
    id: 'leysilk_scholar_slippers',
    name: 'Leysilk Scholar Slippers',
    kind: 'equipment',
    slot: 'boots',
    classRestriction: 'wizard',
    minLevel: 8,
    reqStats: { int: 18 },
    setId: 'leysilk_scholar',
    baseStats: { magic: 8, maxMp: 34, defense: 7, speed: 5 },
    icon: 'leysilk_scholar_slippers',
    description: 'Silver-buckled spider-silk slippers woven for brisk battlefield repositioning. Requires 18 INT.',
    sellValue: 98,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  astral_weaver_hat: {
    id: 'astral_weaver_hat',
    name: 'Astral Weaver Hat',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 13,
    reqStats: { int: 28 },
    setId: 'astral_weaver',
    baseStats: { magic: 16, maxMp: 68, defense: 13, maxHp: 45, critChance: 4 },
    icon: 'astral_weaver_hat',
    description: 'Tall midnight-amethyst 1st-Job Wizard spire hat pinned with a gleaming golden crescent. Requires 28 INT.',
    sellValue: 195,
    stackable: false,
    defaultRarity: 'rare'
  },
  astral_weaver_robe: {
    id: 'astral_weaver_robe',
    name: 'Astral Weaver Robes',
    kind: 'equipment',
    slot: 'armor',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 13,
    reqStats: { int: 28 },
    setId: 'astral_weaver',
    baseStats: { magic: 20, maxMp: 94, defense: 21, maxHp: 100, critChance: 4 },
    icon: 'astral_weaver_robe',
    description: 'Royal amethyst arch-robes threaded with starlight gold that drift effortlessly on astral currents. Requires 28 INT.',
    sellValue: 235,
    stackable: false,
    defaultRarity: 'rare'
  },
  astral_weaver_wraps: {
    id: 'astral_weaver_wraps',
    name: 'Astral Weaver Wraps',
    kind: 'equipment',
    slot: 'gloves',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 13,
    reqStats: { int: 28 },
    setId: 'astral_weaver',
    baseStats: { magic: 14, maxMp: 54, critChance: 4, speed: 4 },
    icon: 'astral_weaver_wraps',
    description: 'Constellation-stitched velvet handwraps amplifying spell speed and arcane ward stability. Requires 28 INT.',
    sellValue: 172,
    stackable: false,
    defaultRarity: 'rare'
  },
  astral_weaver_boots: {
    id: 'astral_weaver_boots',
    name: 'Astral Weaver Treads',
    kind: 'equipment',
    slot: 'boots',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 13,
    reqStats: { int: 28 },
    setId: 'astral_weaver',
    baseStats: { magic: 12, maxMp: 44, defense: 12, speed: 6 },
    icon: 'astral_weaver_boots',
    description: 'Gold-piped amethyst caster boots infused with astral levitation sigils. Requires 28 INT.',
    sellValue: 168,
    stackable: false,
    defaultRarity: 'rare'
  },
  starlight_arcana_hat: {
    id: 'starlight_arcana_hat',
    name: 'Starlight Arcana Hat',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 16,
    reqStats: { int: 34 },
    setId: 'starlight_arcana',
    baseStats: { magic: 22, maxMp: 88, defense: 18, maxHp: 80, critChance: 5 },
    icon: 'starlight_arcana_hat',
    description: 'Celestial sapphire archmage hat crowned with a radiant starlight diamond crest. Requires 34 INT.',
    sellValue: 265,
    stackable: false,
    defaultRarity: 'rare'
  },
  starlight_arcana_robe: {
    id: 'starlight_arcana_robe',
    name: 'Starlight Arcana Robe',
    kind: 'equipment',
    slot: 'armor',
    classRestriction: 'wizard',
    requiredJobTier: 1,
    minLevel: 16,
    reqStats: { int: 34 },
    setId: 'starlight_arcana',
    baseStats: { magic: 26, maxMp: 118, defense: 26, maxHp: 130, critChance: 5 },
    icon: 'starlight_arcana_robe',
    description: 'Luminous celestial-blue starlight vestments radiating cold astral motes beneath the hem. Requires 34 INT.',
    sellValue: 310,
    stackable: false,
    defaultRarity: 'rare'
  },
  archmage_spire_hat: {
    id: 'archmage_spire_hat',
    name: 'Archmage Spire Hat',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'wizard',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { int: 66 },
    setId: 'archmage_spire',
    baseStats: { magic: 28, maxMp: 118, defense: 22, maxHp: 95, critChance: 6 },
    icon: 'archmage_spire_hat',
    description: 'Regal 2nd-Job Pyrefrost spire hat adorned with twin solar-gold and glacier-cyan focus gems. Requires 66 INT.',
    sellValue: 410,
    stackable: false,
    defaultRarity: 'epic'
  },
  archmage_spire_robe: {
    id: 'archmage_spire_robe',
    name: 'Archmage Spire Robe',
    kind: 'equipment',
    slot: 'armor',
    classRestriction: 'wizard',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { int: 66 },
    setId: 'archmage_spire',
    baseStats: { magic: 36, maxMp: 165, defense: 32, maxHp: 150, critChance: 6 },
    icon: 'archmage_spire_robe',
    description: 'Imperial twilight-crimson grand vestments woven for 2nd-Job Pyromancers and Cryomancers. Requires 66 INT.',
    sellValue: 485,
    stackable: false,
    defaultRarity: 'epic'
  },
  archmage_spire_gloves: {
    id: 'archmage_spire_gloves',
    name: 'Archmage Spire Cuffs',
    kind: 'equipment',
    slot: 'gloves',
    classRestriction: 'wizard',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { int: 66 },
    setId: 'archmage_spire',
    baseStats: { magic: 26, maxMp: 92, defense: 14, maxHp: 65, critChance: 6, speed: 6 },
    icon: 'archmage_spire_gloves',
    description: 'Runeforged sovereign casting cuffs channeling blazing fire and glacial frost effortlessly. Requires 66 INT.',
    sellValue: 365,
    stackable: false,
    defaultRarity: 'epic'
  },
  archmage_spire_boots: {
    id: 'archmage_spire_boots',
    name: 'Archmage Spire Slippers',
    kind: 'equipment',
    slot: 'boots',
    classRestriction: 'wizard',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { int: 66 },
    setId: 'archmage_spire',
    baseStats: { magic: 24, maxMp: 85, defense: 16, maxHp: 70, speed: 6 },
    icon: 'archmage_spire_boots',
    description: 'Gilded imperial levitation slippers trailing twin ember and frost glints. Requires 66 INT.',
    sellValue: 355,
    stackable: false,
    defaultRarity: 'epic'
  },
  // ==================== DEX-GATED RANGER LEATHER & BRIGANDINE SETS (Lv.3–Lv.48) ====================
  meadowscout_hood: {
    id: 'meadowscout_hood',
    name: 'Meadowscout Hide Hood',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'ranger',
    minLevel: 3,
    reqStats: { dex: 8 },
    setId: 'meadowscout',
    baseStats: { attack: 5, defense: 5, maxHp: 22, critChance: 2, speed: 1 },
    icon: 'meadowscout_hood',
    description: 'Supple forest-dyed boarhide hood cut to keep an archer’s sightlines crisp. Requires 8 DEX.',
    sellValue: 55,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  meadowscout_jerkin: {
    id: 'meadowscout_jerkin',
    name: 'Meadowscout Hide Jerkin',
    kind: 'equipment',
    slot: 'armor',
    classRestriction: 'ranger',
    minLevel: 3,
    reqStats: { dex: 8 },
    setId: 'meadowscout',
    baseStats: { attack: 6, defense: 8, maxHp: 34, critChance: 1, speed: 2 },
    icon: 'meadowscout_jerkin',
    description: 'Stitched boarhide and linen scout jerkin strapped with a quiver bandolier. Requires 8 DEX.',
    sellValue: 72,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  meadowscout_treads: {
    id: 'meadowscout_treads',
    name: 'Meadowscout Soft Treads',
    kind: 'equipment',
    slot: 'boots',
    classRestriction: 'ranger',
    minLevel: 3,
    reqStats: { dex: 8 },
    setId: 'meadowscout',
    baseStats: { attack: 4, defense: 5, maxHp: 16, speed: 3 },
    icon: 'meadowscout_treads',
    description: 'Quiet soft-soled tracking boots favored by Heartland rangers. Requires 8 DEX.',
    sellValue: 48,
    stackable: false,
    defaultRarity: 'uncommon'
  },
  thornwood_ranger_hood: {
    id: 'thornwood_ranger_hood',
    name: 'Thornwood Ranger Hood',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'ranger',
    requiredJobTier: 1,
    minLevel: 13,
    reqStats: { dex: 28 },
    setId: 'thornwood_ranger',
    baseStats: { attack: 15, defense: 16, maxHp: 64, critChance: 5, speed: 4 },
    icon: 'thornwood_ranger_hood',
    description: 'Wolf-lined deep-emerald 1st-Job scout cowl reinforced with iron cheek clasps. Requires 28 DEX.',
    sellValue: 195,
    stackable: false,
    defaultRarity: 'rare'
  },
  thornwood_ranger_brigandine: {
    id: 'thornwood_ranger_brigandine',
    name: 'Thornwood Brigandine',
    kind: 'equipment',
    slot: 'armor',
    classRestriction: 'ranger',
    requiredJobTier: 1,
    minLevel: 13,
    reqStats: { dex: 28 },
    setId: 'thornwood_ranger',
    baseStats: { attack: 19, defense: 24, maxHp: 96, critChance: 4, speed: 4 },
    icon: 'thornwood_ranger_brigandine',
    description: 'Layered timberwolf leather studded with riveted iron plates for nimble skirmishing. Requires 28 DEX.',
    sellValue: 235,
    stackable: false,
    defaultRarity: 'rare'
  },
  thornwood_ranger_bracers: {
    id: 'thornwood_ranger_bracers',
    name: 'Thornwood Draw Bracers',
    kind: 'equipment',
    slot: 'gloves',
    classRestriction: 'ranger',
    requiredJobTier: 1,
    minLevel: 13,
    reqStats: { dex: 28 },
    setId: 'thornwood_ranger',
    baseStats: { attack: 14, defense: 10, maxHp: 40, critChance: 4, speed: 5 },
    icon: 'thornwood_ranger_bracers',
    description: 'Spider-silk-lined bowstring bracers that steady rapid volleys. Requires 28 DEX.',
    sellValue: 172,
    stackable: false,
    defaultRarity: 'rare'
  },
  thornwood_ranger_boots: {
    id: 'thornwood_ranger_boots',
    name: 'Thornwood Stalker Boots',
    kind: 'equipment',
    slot: 'boots',
    classRestriction: 'ranger',
    requiredJobTier: 1,
    minLevel: 13,
    reqStats: { dex: 28 },
    setId: 'thornwood_ranger',
    baseStats: { attack: 12, defense: 12, maxHp: 40, critChance: 3, speed: 5 },
    icon: 'thornwood_ranger_boots',
    description: 'Iron-cleated wolfhide hunting boots built for silent sprints through briar thickets. Requires 28 DEX.',
    sellValue: 168,
    stackable: false,
    defaultRarity: 'rare'
  },
  windrider_marksman_hood: {
    id: 'windrider_marksman_hood',
    name: 'Windrider Marksman Hood',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'ranger',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { dex: 66 },
    setId: 'windrider_marksman',
    baseStats: { attack: 28, defense: 24, maxHp: 135, critChance: 7, speed: 5 },
    icon: 'windrider_marksman_hood',
    description: '2nd-Job slate-teal hunter cowl trimmed with mithril sighting lenses and gale plumes. Requires 66 DEX.',
    sellValue: 410,
    stackable: false,
    defaultRarity: 'epic'
  },
  windrider_marksman_brigandine: {
    id: 'windrider_marksman_brigandine',
    name: 'Windrider Brigandine',
    kind: 'equipment',
    slot: 'armor',
    classRestriction: 'ranger',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { dex: 66 },
    setId: 'windrider_marksman',
    baseStats: { attack: 36, defense: 38, maxHp: 210, critChance: 7, speed: 6 },
    icon: 'windrider_marksman_brigandine',
    description: 'Mithril-scaled ember-fleece hunter brigandine engineered for Marksmen and Shadowblades. Requires 66 DEX.',
    sellValue: 485,
    stackable: false,
    defaultRarity: 'epic'
  },
  windrider_marksman_bracers: {
    id: 'windrider_marksman_bracers',
    name: 'Windrider Gale Bracers',
    kind: 'equipment',
    slot: 'gloves',
    classRestriction: 'ranger',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { dex: 66 },
    setId: 'windrider_marksman',
    baseStats: { attack: 26, defense: 20, maxHp: 105, critChance: 8, speed: 7 },
    icon: 'windrider_marksman_bracers',
    description: 'Feather-light mithril-ribbed archery cuffs that sharpen draw speed and lethal accuracy. Requires 66 DEX.',
    sellValue: 365,
    stackable: false,
    defaultRarity: 'epic'
  },
  windrider_marksman_boots: {
    id: 'windrider_marksman_boots',
    name: 'Windrider Stride Boots',
    kind: 'equipment',
    slot: 'boots',
    classRestriction: 'ranger',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { dex: 66 },
    setId: 'windrider_marksman',
    baseStats: { attack: 24, defense: 24, maxHp: 120, critChance: 6, speed: 10 },
    icon: 'windrider_marksman_boots',
    description: 'Sleek storm-teal leather greaves stitched with wind-crest spurs for unmatched kiting. Requires 66 DEX.',
    sellValue: 355,
    stackable: false,
    defaultRarity: 'epic'
  },
  cinderstalker_hood: {
    id: 'cinderstalker_hood',
    name: 'Cinderstalker Hood',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'ranger',
    requiredJobTier: 2,
    minLevel: 48,
    reqStats: { dex: 85 },
    setId: 'cinderstalker',
    baseStats: { attack: 52, defense: 36, maxHp: 180, critChance: 9, speed: 7 },
    icon: 'cinderstalker_hood',
    description: 'Ash-charred ember-fleece hood with blazing copper goggles for Ashen Borderlands skirmishers. Requires 85 DEX.',
    sellValue: 540,
    stackable: false,
    defaultRarity: 'epic'
  },
  cinderstalker_vest: {
    id: 'cinderstalker_vest',
    name: 'Cinderstalker Leather Vest',
    kind: 'equipment',
    slot: 'armor',
    classRestriction: 'ranger',
    requiredJobTier: 2,
    minLevel: 48,
    reqStats: { dex: 85 },
    setId: 'cinderstalker',
    baseStats: { attack: 64, defense: 52, maxHp: 260, critChance: 9, speed: 8 },
    icon: 'cinderstalker_vest',
    description: 'Scorch-treated ranger brigandine reinforced with mithril buckles and glowing ember seams. Requires 85 DEX.',
    sellValue: 640,
    stackable: false,
    defaultRarity: 'epic'
  },
  cinderstalker_treads: {
    id: 'cinderstalker_treads',
    name: 'Cinderstalker Treads',
    kind: 'equipment',
    slot: 'boots',
    classRestriction: 'ranger',
    requiredJobTier: 2,
    minLevel: 48,
    reqStats: { dex: 85 },
    setId: 'cinderstalker',
    baseStats: { attack: 48, defense: 40, maxHp: 180, critChance: 8, speed: 11 },
    icon: 'cinderstalker_treads',
    description: 'Cinder-soled stalking boots built to sprint effortlessly over burning ruins. Requires 85 DEX.',
    sellValue: 510,
    stackable: false,
    defaultRarity: 'epic'
  },
  // ==================== STR-GATED KNIGHT 2ND-JOB WARPLATE SET (Lv.30) ====================
  valiant_bastion_helm: {
    id: 'valiant_bastion_helm',
    name: 'Valiant Bastion Greathelm',
    kind: 'equipment',
    slot: 'helm',
    classRestriction: 'knight',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { str: 66 },
    setId: 'valiant_bastion',
    baseStats: { attack: 24, defense: 36, maxHp: 195, critChance: 4 },
    icon: 'valiant_bastion_helm',
    description: 'Crested 2nd-Job mithril-and-gold greathelm forged for Paladins and Berserkers. Requires 66 STR.',
    sellValue: 410,
    stackable: false,
    defaultRarity: 'epic'
  },
  valiant_bastion_plate: {
    id: 'valiant_bastion_plate',
    name: 'Valiant Bastion Warplate',
    kind: 'equipment',
    slot: 'armor',
    classRestriction: 'knight',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { str: 66 },
    setId: 'valiant_bastion',
    baseStats: { attack: 32, defense: 56, maxHp: 315, critChance: 4 },
    icon: 'valiant_bastion_plate',
    description: 'Heavy cobalt-steel and gilded mithril warplate built to break Era 2 warfronts. Requires 66 STR.',
    sellValue: 485,
    stackable: false,
    defaultRarity: 'epic'
  },
  valiant_bastion_gauntlets: {
    id: 'valiant_bastion_gauntlets',
    name: 'Valiant Bastion Gauntlets',
    kind: 'equipment',
    slot: 'gloves',
    classRestriction: 'knight',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { str: 66 },
    setId: 'valiant_bastion',
    baseStats: { attack: 24, defense: 28, maxHp: 165, critChance: 5, speed: 4 },
    icon: 'valiant_bastion_gauntlets',
    description: 'Articulated mithril war-gauntlets weighted for crushing cleaves and steadfast guard. Requires 66 STR.',
    sellValue: 365,
    stackable: false,
    defaultRarity: 'epic'
  },
  valiant_bastion_greaves: {
    id: 'valiant_bastion_greaves',
    name: 'Valiant Bastion Greaves',
    kind: 'equipment',
    slot: 'boots',
    classRestriction: 'knight',
    requiredJobTier: 2,
    minLevel: 30,
    reqStats: { str: 66 },
    setId: 'valiant_bastion',
    baseStats: { attack: 22, defense: 32, maxHp: 175, speed: 4 },
    icon: 'valiant_bastion_greaves',
    description: 'Gilded mithril sabatons anchored for immovable frontline charges. Requires 66 STR.',
    sellValue: 355,
    stackable: false,
    defaultRarity: 'epic'
  },

  // ============================================================================
  // ERA 4 SUNSCORCHED DESERT PARITY GEAR, 8-PLAYER SUNSPIRE VAULT RAID #2 & SKILLING (LV.61–80)
  // ============================================================================
  sunspire_vault_raid_core: {
    id: 'sunspire_vault_raid_core',
    name: 'Heart of the Sunspire Archon',
    kind: 'material',
    minLevel: 75,
    baseStats: {},
    icon: 'ore',
    description:
      'Radiant 8-Player Raid Masterwork Core claimed from Sunspire Archon Solarius. Forges Lv.78 Sunspire Archon Regalia & Sunspire Masterwork Weapons at the Tier 3 Desert Sunforge.',
    sellValue: 1650,
    stackable: true,
    defaultRarity: 'epic'
  },
  // Set 1: Oasis Nomad (Lv.62, 3pc)
  oasis_nomad_tunic: {
    id: 'oasis_nomad_tunic',
    name: 'Oasis Nomad Silk Tunic',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 62,
    baseStats: { attack: 48, magic: 48, defense: 78, maxHp: 465, maxMp: 160, critChance: 7 },
    icon: 'armor',
    description: 'Sun-bleached turquoise desert mail tailored in Sunspire Oasis for desert trailblazers.',
    sellValue: 820,
    stackable: false,
    setId: 'oasis_nomad',
    defaultRarity: 'rare'
  },
  oasis_nomad_turban: {
    id: 'oasis_nomad_turban',
    name: 'Oasis Nomad Crestwrap',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 62,
    baseStats: { attack: 34, magic: 34, defense: 52, maxHp: 285, maxMp: 110, critChance: 6 },
    icon: 'helm',
    description: 'Woven oasis headwrap with golden Starloom clasp that shields against sandstorms.',
    sellValue: 740,
    stackable: false,
    setId: 'oasis_nomad',
    defaultRarity: 'rare'
  },
  oasis_nomad_sandals: {
    id: 'oasis_nomad_sandals',
    name: 'Oasis Nomad Dune-Treads',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 62,
    baseStats: { attack: 26, magic: 26, defense: 46, maxHp: 245, speed: 9, critChance: 6 },
    icon: 'boots',
    description: 'Light leather-and-brass treads engineered for effortless dune sprints.',
    sellValue: 710,
    stackable: false,
    setId: 'oasis_nomad',
    defaultRarity: 'rare'
  },
  // Set 2: Caravan Outrider (Lv.66, 3pc)
  caravan_outrider_coat: {
    id: 'caravan_outrider_coat',
    name: 'Caravan Outrider Mantle-Coat',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 66,
    baseStats: { attack: 54, magic: 54, defense: 84, maxHp: 510, speed: 8, critChance: 8 },
    icon: 'armor',
    description: 'Saffron-dyed spice-road riding coat worn by elite Dune Caravan guards.',
    sellValue: 910,
    stackable: false,
    setId: 'caravan_outrider',
    defaultRarity: 'rare'
  },
  caravan_outrider_gloves: {
    id: 'caravan_outrider_gloves',
    name: 'Caravan Outrider Bracers',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 66,
    baseStats: { attack: 38, magic: 38, defense: 44, maxHp: 240, speed: 10, critChance: 8 },
    icon: 'gloves',
    description: 'Reinforced desert leather grips that steady sword, staff, and bow on shifting sands.',
    sellValue: 820,
    stackable: false,
    setId: 'caravan_outrider',
    defaultRarity: 'rare'
  },
  caravan_outrider_ring: {
    id: 'caravan_outrider_ring',
    name: 'Caravan Guild Signet',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 66,
    baseStats: { attack: 40, magic: 40, defense: 30, maxHp: 260, critChance: 9, speed: 7 },
    icon: 'ring',
    description: 'Amber-set merchant seal granted by Caravan Master Rashid to road defenders.',
    sellValue: 860,
    stackable: false,
    setId: 'caravan_outrider',
    defaultRarity: 'rare'
  },
  // Set 3: Gilded Scarab Carapace (Lv.68, 3pc)
  scarab_carapace_plate: {
    id: 'scarab_carapace_plate',
    name: 'Gilded Scarab Carapace',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 68,
    baseStats: { attack: 50, magic: 50, defense: 104, maxHp: 590, maxMp: 140, critChance: 7 },
    icon: 'armor',
    description: 'Iridescent chitin-and-gold armor harvested from the Scarab Vault Broodmother.',
    sellValue: 980,
    stackable: false,
    setId: 'scarab_carapace',
    defaultRarity: 'epic'
  },
  scarab_carapace_helm: {
    id: 'scarab_carapace_helm',
    name: 'Gilded Scarab Cresthelm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 68,
    baseStats: { attack: 38, magic: 38, defense: 74, maxHp: 350, critChance: 7 },
    icon: 'helm',
    description: 'Horned golden scarab visor prized by desert frontline tanks.',
    sellValue: 890,
    stackable: false,
    setId: 'scarab_carapace',
    defaultRarity: 'epic'
  },
  scarab_carapace_greaves: {
    id: 'scarab_carapace_greaves',
    name: 'Gilded Scarab Greaves',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 68,
    baseStats: { attack: 32, magic: 32, defense: 66, maxHp: 310, speed: 8 },
    icon: 'boots',
    description: 'Articulated golden chitin greaves anchored against desert shockwaves.',
    sellValue: 860,
    stackable: false,
    setId: 'scarab_carapace',
    defaultRarity: 'epic'
  },
  // Set 4: Mirage Cistern Weaver (Lv.72, 3pc)
  mirage_weaver_robe: {
    id: 'mirage_weaver_robe',
    name: 'Mirage Cistern Shroud',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 72,
    baseStats: { attack: 62, magic: 68, defense: 90, maxHp: 560, maxMp: 280, critChance: 9 },
    icon: 'armor',
    description: 'Shimmering oasis-silk vestments woven in the hidden Mirage Cistern.',
    sellValue: 1120,
    stackable: false,
    setId: 'mirage_weaver',
    defaultRarity: 'epic'
  },
  mirage_weaver_veil: {
    id: 'mirage_weaver_veil',
    name: 'Mirage Prism Diadem',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 72,
    baseStats: { attack: 46, magic: 52, defense: 62, maxHp: 340, maxMp: 210, critChance: 9 },
    icon: 'helm',
    description: 'Crystalline turquoise circlet refracting heat haze into sharp spell precision.',
    sellValue: 1020,
    stackable: false,
    setId: 'mirage_weaver',
    defaultRarity: 'epic'
  },
  mirage_weaver_wrists: {
    id: 'mirage_weaver_wrists',
    name: 'Mirage Prism Cuffs',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 72,
    baseStats: { attack: 44, magic: 48, defense: 50, maxHp: 280, maxMp: 165, critChance: 9, speed: 9 },
    icon: 'gloves',
    description: 'Runed mirage silk wristbands accelerating arcane and ranged cadence.',
    sellValue: 960,
    stackable: false,
    setId: 'mirage_weaver',
    defaultRarity: 'epic'
  },
  // Set 5: Starloom Obelisk Warden (Lv.74, 3pc)
  obelisk_warden_cuirass: {
    id: 'obelisk_warden_cuirass',
    name: 'Starloom Obelisk Cuirass',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 74,
    baseStats: { attack: 68, magic: 68, defense: 112, maxHp: 645, maxMp: 220, critChance: 9 },
    icon: 'armor',
    description: 'Sandstone-gilded cuirass etched with active Anchor #4 Starloom glyphs.',
    sellValue: 1220,
    stackable: false,
    setId: 'obelisk_warden',
    defaultRarity: 'epic'
  },
  obelisk_warden_crown: {
    id: 'obelisk_warden_crown',
    name: 'Starloom Obelisk Circlet',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 74,
    baseStats: { attack: 50, magic: 50, defense: 76, maxHp: 390, maxMp: 170, critChance: 9 },
    icon: 'helm',
    description: 'Azure-and-gold Starloom helm recovered from the Sunken Obelisk Basin.',
    sellValue: 1140,
    stackable: false,
    setId: 'obelisk_warden',
    defaultRarity: 'epic'
  },
  obelisk_warden_amulet: {
    id: 'obelisk_warden_amulet',
    name: 'Starloom Anchor Pendant',
    kind: 'equipment',
    slot: 'amulet',
    minLevel: 74,
    baseStats: { attack: 52, magic: 52, defense: 48, maxHp: 360, maxMp: 190, critChance: 10 },
    icon: 'amulet',
    description: 'Humming prism pendant attuned to Anchor #4 beneath the Sunken Obelisk Basin.',
    sellValue: 1150,
    stackable: false,
    setId: 'obelisk_warden',
    defaultRarity: 'epic'
  },
  // Set 6: Sandstorm Stalker (Lv.76, 3pc)
  sandstorm_stalker_jerkin: {
    id: 'sandstorm_stalker_jerkin',
    name: 'Sandstorm Stalker Brigandine',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 76,
    baseStats: { attack: 74, magic: 72, defense: 106, maxHp: 640, speed: 12, critChance: 11 },
    icon: 'armor',
    description: 'Wind-cut desert scale brigandine forged for rapid Sunspire skirmishes.',
    sellValue: 1320,
    stackable: false,
    setId: 'sandstorm_stalker',
    defaultRarity: 'epic'
  },
  sandstorm_stalker_hood: {
    id: 'sandstorm_stalker_hood',
    name: 'Sandstorm Stalker Cowl',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 76,
    baseStats: { attack: 54, magic: 52, defense: 72, maxHp: 380, speed: 10, critChance: 11 },
    icon: 'helm',
    description: 'Goggled crimson-sand hood engineered to track prey through blinding dust storms.',
    sellValue: 1210,
    stackable: false,
    setId: 'sandstorm_stalker',
    defaultRarity: 'epic'
  },
  sandstorm_stalker_boots: {
    id: 'sandstorm_stalker_boots',
    name: 'Sandstorm Gale-Runners',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 76,
    baseStats: { attack: 48, magic: 46, defense: 66, maxHp: 345, speed: 13, critChance: 10 },
    icon: 'boots',
    description: 'Featherlight desert storm boots prized by Starlight Marksmen and Pathfinders.',
    sellValue: 1180,
    stackable: false,
    setId: 'sandstorm_stalker',
    defaultRarity: 'epic'
  },
  // Set 7: Sunspire Templar (Lv.77, 3pc)
  sunspire_templar_plate: {
    id: 'sunspire_templar_plate',
    name: 'Sunspire Templar Aegis-Plate',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 77,
    baseStats: { attack: 74, magic: 74, defense: 124, maxHp: 720, maxMp: 210, critChance: 10 },
    icon: 'armor',
    description: 'Consecrated solar-gold bastion armor forged for Lv.70+ 3rd Job raid vanguards.',
    sellValue: 1420,
    stackable: false,
    setId: 'sunspire_templar',
    defaultRarity: 'epic'
  },
  sunspire_templar_gauntlets: {
    id: 'sunspire_templar_gauntlets',
    name: 'Sunspire Templar Vambraces',
    kind: 'equipment',
    slot: 'gloves',
    minLevel: 77,
    baseStats: { attack: 54, magic: 54, defense: 78, maxHp: 390, critChance: 10 },
    icon: 'gloves',
    description: 'Heavy gilded gauntlets consecrated beneath the Sunspire pyramid braziers.',
    sellValue: 1280,
    stackable: false,
    setId: 'sunspire_templar',
    defaultRarity: 'epic'
  },
  sunspire_templar_signet: {
    id: 'sunspire_templar_signet',
    name: 'Sunspire Templar Seal',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 77,
    baseStats: { attack: 56, magic: 56, defense: 58, maxHp: 380, maxMp: 185, critChance: 11 },
    icon: 'ring',
    description: 'Radiant solar band empowering frontline raid defenses.',
    sellValue: 1320,
    stackable: false,
    setId: 'sunspire_templar',
    defaultRarity: 'epic'
  },
  // Set 8: Sunspire Archon (Lv.78 8-Player Guild Raid #2 Flagship Set, 4pc)
  sunspire_archon_crown: {
    id: 'sunspire_archon_crown',
    name: 'Sunspire Archon Crown',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 78,
    baseStats: { attack: 64, magic: 64, defense: 86, maxHp: 490, maxMp: 235, critChance: 12 },
    icon: 'helm',
    description: 'Pinnacle Era 4 8-Player Raid solar diadem claimed from Sunspire Archon Solarius.',
    sellValue: 1750,
    stackable: false,
    setId: 'sunspire_archon',
    defaultRarity: 'epic'
  },
  sunspire_archon_plate: {
    id: 'sunspire_archon_plate',
    name: 'Sunspire Archon Warplate',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 78,
    baseStats: { attack: 82, magic: 82, defense: 132, maxHp: 780, maxMp: 260, critChance: 11 },
    icon: 'armor',
    description: 'Masterwork solar-gold raid cuirass forged with the Heart of the Sunspire Archon.',
    sellValue: 1880,
    stackable: false,
    setId: 'sunspire_archon',
    defaultRarity: 'epic'
  },
  sunspire_archon_mantle: {
    id: 'sunspire_archon_mantle',
    name: 'Sunspire Archon Mantle',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 78,
    baseStats: { attack: 60, magic: 60, defense: 68, maxHp: 460, maxMp: 210, critChance: 11, speed: 10 },
    icon: 'cape',
    description: 'Gilded solar-silk raid cape trailing golden starlight embers of Sunspire Vault.',
    sellValue: 1640,
    stackable: false,
    setId: 'sunspire_archon',
    defaultRarity: 'epic'
  },
  sunspire_archon_signet: {
    id: 'sunspire_archon_signet',
    name: 'Sunspire Archon Signet',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 78,
    baseStats: { attack: 62, magic: 62, defense: 54, maxHp: 420, maxMp: 225, critChance: 12, speed: 9 },
    icon: 'ring',
    description: 'Masterwork 8-player raid signet sealed with a shard of Anchor #4.',
    sellValue: 1620,
    stackable: false,
    setId: 'sunspire_archon',
    defaultRarity: 'epic'
  },
  // 3 Signature Lv.78 8-Player Sunspire Vault Raid Masterwork Weapons (3rd Job Tier 3!)
  sunspire_solarblade: {
    id: 'sunspire_solarblade',
    name: 'Sunspire Solarblade',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    requiredJobTier: 3,
    minLevel: 78,
    baseStats: { attack: 188, defense: 48, maxHp: 430, critChance: 16 },
    icon: 'sword',
    description: '8-Player Sunspire Vault Raid Masterwork greatsword forged for awakened 3rd Job Knights.',
    sellValue: 2150,
    stackable: false,
    defaultRarity: 'epic'
  },
  sunspire_prismstaff: {
    id: 'sunspire_prismstaff',
    name: 'Sunspire Prism-Archon Staff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    requiredJobTier: 3,
    minLevel: 78,
    baseStats: { magic: 202, defense: 32, maxMp: 440, critChance: 17, speed: 7 },
    icon: 'staff',
    description: '8-Player Sunspire Vault Raid Masterwork staff focusing solar starlight for awakened Archmages.',
    sellValue: 2150,
    stackable: false,
    defaultRarity: 'epic'
  },
  sunspire_miragebow: {
    id: 'sunspire_miragebow',
    name: 'Sunspire Mirage Recurve',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    requiredJobTier: 3,
    minLevel: 78,
    baseStats: { attack: 184, speed: 16, maxHp: 310, critChance: 20 },
    icon: 'bow',
    description: '8-Player Sunspire Vault Raid Masterwork warbow crafted for awakened Marksmen & Pathfinders.',
    sellValue: 2150,
    stackable: false,
    defaultRarity: 'epic'
  },
  // 5 New Era 4 Zone Diary Epic Capes (completing 6/6 Era 4 Diaries alongside dunes_diary_cape!)
  oasis_haven_diary_cape: {
    id: 'oasis_haven_diary_cape',
    name: 'Sunspire Oasis Sanctuary Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 62,
    baseStats: { attack: 42, magic: 42, defense: 48, maxHp: 340, maxMp: 150, speed: 8 },
    icon: 'cape',
    description: 'Awarded for completing the Sunspire Oasis Zone Diary. Woven in cool turquoise oasis silk.',
    sellValue: 960,
    stackable: false,
    defaultRarity: 'epic'
  },
  caravan_road_diary_cape: {
    id: 'caravan_road_diary_cape',
    name: 'Caravan Outrider Banner Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 66,
    baseStats: { attack: 46, magic: 46, defense: 50, maxHp: 365, critChance: 8, speed: 9 },
    icon: 'cape',
    description: 'Awarded for completing the Dune Caravan Road Zone Diary. Bears the golden spice-guild emblem.',
    sellValue: 1040,
    stackable: false,
    defaultRarity: 'epic'
  },
  mirage_canyon_diary_cape: {
    id: 'mirage_canyon_diary_cape',
    name: 'Mirage Canyon Prism Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 71,
    baseStats: { attack: 50, magic: 50, defense: 54, maxHp: 390, maxMp: 175, critChance: 9 },
    icon: 'cape',
    description: 'Awarded for completing the Mirage Canyon Zone Diary. Shimmers like desert heat at noon.',
    sellValue: 1160,
    stackable: false,
    defaultRarity: 'epic'
  },
  obelisk_basin_diary_cape: {
    id: 'obelisk_basin_diary_cape',
    name: 'Sunken Obelisk Starloom Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 74,
    baseStats: { attack: 54, magic: 54, defense: 58, maxHp: 420, maxMp: 195, critChance: 10 },
    icon: 'cape',
    description: 'Awarded for completing the Sunken Obelisk Basin Zone Diary. Stitched with Anchor #4 runes.',
    sellValue: 1280,
    stackable: false,
    defaultRarity: 'epic'
  },
  sunspire_approaches_diary_cape: {
    id: 'sunspire_approaches_diary_cape',
    name: 'Sunspire Zenith Sovereign Cape',
    kind: 'equipment',
    slot: 'cape',
    minLevel: 77,
    baseStats: { attack: 58, magic: 58, defense: 62, maxHp: 455, maxMp: 205, critChance: 11, speed: 9 },
    icon: 'cape',
    description: 'Awarded for completing the Sunspire Approaches Zone Diary. Crowned with gilded pyramid filigree.',
    sellValue: 1440,
    stackable: false,
    defaultRarity: 'epic'
  },
  // Era 4 Desert Meals, Herblore Elixirs & Gear-Imbue Runes (Lv.64–76)
  oasis_spiced_tagine: {
    id: 'oasis_spiced_tagine',
    name: 'Oasis Saffron & Koi Tagine',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description:
      'Fragrant Desert Saffron & Oasis Koi stew from the Oasis Spice Hall. Heals 420 HP & 180 MP + Oasis Resilience (+34 ATK/MAG, +30 DEF, +22 HP/2s Regen for 15 min).',
    sellValue: 260,
    stackable: true,
    healHp: 420,
    healMp: 180,
    foodBuff: {
      id: 'oasis_tagine_buff',
      name: 'Oasis Resilience',
      durationMs: 15 * 60 * 1000,
      attackBonus: 34,
      magicBonus: 34,
      defenseBonus: 30,
      hpRegenPerTick: 22
    },
    defaultRarity: 'rare'
  },
  sunspire_raid_feast: {
    id: 'sunspire_raid_feast',
    name: 'Sunspire Archon Banquet Platter',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description:
      'Pinnacle Era 4 8-Player Raid feast crafted at the Oasis Spice Hall. Heals 520 HP & 240 MP + Sunspire Feast (+42 ATK/MAG, +36 DEF, +14% Crit, +26 HP/2s Regen for 20 min).',
    sellValue: 390,
    stackable: true,
    healHp: 520,
    healMp: 240,
    foodBuff: {
      id: 'sunspire_feast_buff',
      name: 'Sunspire Raid Feast',
      durationMs: 20 * 60 * 1000,
      attackBonus: 42,
      magicBonus: 42,
      defenseBonus: 36,
      critBonus: 14,
      hpRegenPerTick: 26
    },
    defaultRarity: 'epic'
  },
  oasis_mirage_tonic: {
    id: 'oasis_mirage_tonic',
    name: 'Oasis Mirage Velocity Tonic',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description:
      'Cooling desert apothecary draught brewed with Desert Saffron. Grants +24% Move Speed, +14% Crit & +24% Gather Speed for 14 min.',
    sellValue: 290,
    stackable: true,
    foodBuff: {
      id: 'oasis_mirage_tonic_buff',
      name: 'Mirage Velocity',
      durationMs: 14 * 60 * 1000,
      moveSpeedBonus: 0.24,
      critBonus: 14,
      gatherSpeedBonus: 0.24
    },
    defaultRarity: 'rare'
  },
  sunspire_raid_elixir: {
    id: 'sunspire_raid_elixir',
    name: 'Sunspire Zenith Raid Elixir',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'elixir',
    description:
      'Pinnacle Era 4 8-Player Raid battle draught. Grants +40 ATK/MAG, +30 DEF, +16% Crit & 360 HP Shield for 16 min!',
    sellValue: 380,
    stackable: true,
    foodBuff: {
      id: 'sunspire_raid_elixir_buff',
      name: 'Sunspire Zenith Might',
      durationMs: 16 * 60 * 1000,
      attackBonus: 40,
      magicBonus: 40,
      defenseBonus: 30,
      critBonus: 16,
      shieldHp: 360
    },
    defaultRarity: 'epic'
  },
  sunspire_raid_imbue_rune: {
    id: 'sunspire_raid_imbue_rune',
    name: 'Sunspire Solar Imbue Rune',
    kind: 'material',
    minLevel: 74,
    baseStats: {},
    icon: 'rune',
    description:
      'Socket into any equipment piece at a Forge (Enchanting Lv.74) for +28 ATK, +28 MAG, +22 DEF, +10% Crit & +150 Max HP.',
    sellValue: 740,
    stackable: true,
    defaultRarity: 'epic'
  }
};

/** Returns the primary core stat governing a class's gear requirements (Knight=STR, Wizard=INT, Ranger=DEX). */
export function getClassPrimaryStat(classId: ClassId): CoreStatKey {
  if (classId === 'wizard') return 'int';
  if (classId === 'ranger') return 'dex';
  return 'str';
}

/**
 * Unified, strictly monotonic primary-stat requirement curve shared equally across Knight (STR),
 * Wizard (INT), and Ranger (DEX) so all three classes scale together cleanly alongside +5 AP/level.
 */
export function computeClassGearStatReq(minLevel: number): number {
  const lv = Math.max(1, Math.floor(minLevel || 1));
  if (lv <= 1) return 4;
  if (lv <= 30) return Math.round(4 + (lv - 1) * 2.0);
  if (lv <= 70) return Math.round(62 + (lv - 30) * 1.25);
  return Math.round(112 + (lv - 70) * 0.75);
}

const ARCHETYPE_SET_PRIMARY_STAT: Partial<Record<SetBonusId, CoreStatKey>> = {
  // Knight / Melee STR sets
  boarhide_bruiser: 'str',
  bronze_bulwark: 'str',
  ironfang_vanguard: 'str',
  valiant_bastion: 'str',
  ashen_raider: 'str',
  // Wizard / Caster INT sets
  starthread_novice: 'int',
  oak_acolyte: 'int',
  leysilk_scholar: 'int',
  astral_weaver: 'int',
  starlight_arcana: 'int',
  shamanic_hexweave: 'int',
  archmage_spire: 'int',
  emberglass_pyre: 'int',
  // Ranger / Agile DEX sets
  meadowscout: 'dex',
  briarstalker: 'dex',
  wolf_stalker: 'dex',
  thornwood_ranger: 'dex',
  goblin_cutthroat: 'dex',
  timberland_stalker: 'dex',
  windrider_marksman: 'dex',
  cinderstalker: 'dex'
};

const STARTER_ARCHETYPE_PRIMARY_STAT: Record<string, CoreStatKey> = {
  squire_hauberk: 'str',
  initiate_robe: 'int',
  scout_jerkin: 'dex'
};

// Enforce unified primary-stat gating on 100% of class-restricted equipment AND pure-archetype sets
// so Knight (STR), Wizard (INT), and Ranger (DEX) gear all scale monotonically on the exact same curve.
for (const tpl of Object.values(ITEM_TEMPLATES)) {
  if (tpl.kind !== 'equipment') continue;
  const primaryStat: CoreStatKey | null = tpl.classRestriction
    ? getClassPrimaryStat(tpl.classRestriction)
    : tpl.setId
      ? (ARCHETYPE_SET_PRIMARY_STAT[tpl.setId] ?? null)
      : (STARTER_ARCHETYPE_PRIMARY_STAT[tpl.id] ?? null);
  if (!primaryStat) continue;
  const baseline = computeClassGearStatReq(tpl.minLevel);
  const existing = tpl.reqStats?.[primaryStat] ?? 0;
  tpl.reqStats = {
    ...(tpl.reqStats ?? {}),
    [primaryStat]: Math.max(baseline, existing)
  };
}

export const PQ_SHOP_STOCK: Array<{ templateId: string; tokenCost: number; note: string }> = [
  { templateId: 'pq_ribbon_cap', tokenCost: 6, note: 'Epic PQ Helm (+★ Aspect)' },
  { templateId: 'pq_guardian_ring', tokenCost: 8, note: 'Epic PQ Ring (+★ Aspect)' },
  { templateId: 'pq_wing_cloak', tokenCost: 10, note: 'Epic PQ Cape (+★ Aspect)' },
  { templateId: 'frostguard_helm', tokenCost: 14, note: 'Lv.84 Frostguard Set Helm' },
  { templateId: 'glacial_aegis', tokenCost: 16, note: 'Lv.92 Epic Offhand Aegis' },
  { templateId: 'caldera_magma_greaves', tokenCost: 22, note: 'Lv.124 Caldera Set Greaves' },
  { templateId: 'subclass_respec_scroll', tokenCost: 12, note: 'Switch 2nd Job specialization' },
  { templateId: 'scroll_10_legend', tokenCost: 5, note: '10% Masterwork Scroll (+6 ATK/MAG)' },
  { templateId: 'safe_charm', tokenCost: 3, note: 'Prevents Forge/Dark Scroll loss' }
];

export const SCROLL_TEMPLATE_IDS = [
  'scroll_100_atk',
  'scroll_60_atk',
  'scroll_60_mag',
  'scroll_60_def',
  'scroll_10_legend',
  'scroll_60_armor',
  'scroll_30_dark'
] as const;

export const MERCHANT_STOCK: Array<{ templateId: string; price: number; minLevel?: number }> = [
  { templateId: 'health_potion', price: 25 },
  { templateId: 'mana_potion', price: 25 },
  { templateId: 'greater_health_potion', price: 95, minLevel: 20 },
  { templateId: 'greater_mana_potion', price: 95, minLevel: 20 },
  { templateId: 'supreme_health_potion', price: 220, minLevel: 40 },
  { templateId: 'supreme_mana_potion', price: 220, minLevel: 40 },
  { templateId: 'cleanse_draught', price: 105 },
  { templateId: 'town_return_scroll', price: 35 },
  { templateId: 'wheat_seed', price: 12 },
  { templateId: 'sunberry_seed', price: 24 },
  { templateId: 'flax_seed', price: 38 },
  { templateId: 'ranch_feed', price: 15 },
  { templateId: 'feather', price: 2 },
  { templateId: 'bronze_arrow', price: 4 },
  { templateId: 'iron_arrow', price: 10, minLevel: 12 },
  { templateId: 'spark_rune', price: 4 },
  { templateId: 'frost_rune', price: 7, minLevel: 12 },
  { templateId: 'astral_rune', price: 14, minLevel: 30 },
  { templateId: 'small_cast_net', price: 35 },
  { templateId: 'wooden_fishing_pole', price: 30 },
  { templateId: 'iron_hatchet', price: 30 },
  { templateId: 'bronze_pickaxe', price: 30 },
  { templateId: 'bronze_shears', price: 30 },
  { templateId: 'starlight_stone', price: 75 },
  { templateId: 'safe_charm', price: 260 },
  { templateId: 'scroll_100_atk', price: 65 },
  { templateId: 'scroll_60_atk', price: 140 },
  { templateId: 'scroll_60_mag', price: 140 },
  { templateId: 'scroll_60_def', price: 140 },
  { templateId: 'scroll_60_armor', price: 130 },
  { templateId: 'scroll_30_dark', price: 220 },
  { templateId: 'scroll_10_legend', price: 260 },
  { templateId: 'ap_reset_scroll', price: 120 },
  { templateId: 'sp_reset_scroll', price: 120 },
  { templateId: 'subclass_respec_scroll', price: 1500 },
  { templateId: 'squire_hauberk', price: 65 },
  { templateId: 'initiate_robe', price: 65 },
  { templateId: 'scout_jerkin', price: 65 },
  { templateId: 'iron_coif', price: 95 },
  { templateId: 'strider_boots', price: 100 },
  { templateId: 'traveler_cloak', price: 110 },
  { templateId: 'leather_bracers', price: 95 },
  { templateId: 'bronze_talisman', price: 115 }
];

export function rollRarity(rng: () => number = Math.random, minRarity: Rarity = 'common', luckBoost = 0): Rarity {
  const minIdx = RARITY_ORDER.indexOf(minRarity);
  const candidates = RARITY_ORDER.slice(minIdx).map((r, idx) => {
    const meta = RARITY_TABLE[r];
    // Luck boost (e.g. from bosses/PQ) modestly shifts higher rarities upward while keeping Epic/Mythic rare
    const adjustedWeight =
      idx === 0
        ? Math.max(12, meta.weight * (1 - luckBoost * 0.25))
        : meta.weight * (1 + luckBoost * (idx * 0.65 + 0.35));
    return { rarity: r, weight: adjustedWeight };
  });

  const total = candidates.reduce((sum, c) => sum + c.weight, 0);
  let roll = rng() * total;
  for (const c of candidates) {
    roll -= c.weight;
    if (roll <= 0) return c.rarity;
  }
  return candidates[candidates.length - 1].rarity;
}

const AFFIX_POOL: Array<keyof StatBlock> = ['attack', 'defense', 'magic', 'maxHp', 'maxMp', 'critChance', 'speed'];

/**
 * Returns the minimum JobTier required to equip an item:
 * - Skilling tools (fishing poles, axes, pickaxes) and Lv.1–9 Beginner weapons (Wooden Stick, Toy Wand, Slingshot) -> 0 (Beginner)
 * - Real combat weapons (swords, staves, bows) and class offhand shields -> 1 (1st Job, Lv.10)
 * - Shared armor/accessories -> 0 unless explicitly marked with requiredJobTier
 */
export function getItemRequiredJobTier(
  item: Pick<ItemInstance, 'templateId' | 'kind' | 'slot' | 'classRestriction' | 'requiredJobTier'>
): JobTier {
  const tpl = ITEM_TEMPLATES[item.templateId];
  if (tpl?.isBeginnerWeapon) return 0;
  if (item.kind !== 'equipment') return 0;
  if (typeof item.requiredJobTier === 'number') return item.requiredJobTier;
  if (typeof tpl?.requiredJobTier === 'number') return tpl.requiredJobTier;
  const slot = item.slot ?? tpl?.slot;
  if (slot === 'weapon') return 1;
  if (slot === 'offhand' && (item.classRestriction ?? tpl?.classRestriction)) return 1;
  return 0;
}

export function createItemInstance(
  templateId: string,
  options: {
    id: string;
    rarity?: Rarity;
    quantity?: number;
    upgradeLevel?: number;
    legendaryAspect?: LegendaryAspectId;
    rng?: () => number;
  }
): ItemInstance {
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl) {
    throw new Error(`Unknown item template: ${templateId}`);
  }

  const rng = options.rng ?? Math.random;
  const isStackableAmmo = tpl.slot === 'ammo' && Boolean(tpl.stackable);
  const rarity: Rarity =
    tpl.kind === 'equipment' && !isStackableAmmo
      ? (options.rarity ?? 'common')
      : (options.rarity ??
        tpl.defaultRarity ??
        (templateId === 'safe_charm' ? 'rare' : templateId === 'starlight_stone' ? 'uncommon' : 'common'));
  const meta = RARITY_TABLE[rarity];

  const scaledBase: StatBlock = {};
  if (tpl.kind === 'equipment') {
    for (const [k, v] of Object.entries(tpl.baseStats)) {
      if (typeof v === 'number') {
        const key = k as keyof StatBlock;
        if (isStackableAmmo) {
          scaledBase[key] = v;
        } else {
          const statMult = key === 'critChance' || key === 'speed' ? Math.min(1.25, meta.statMultiplier) : meta.statMultiplier;
          scaledBase[key] = Math.max(1, Math.round(v * statMult));
        }
      }
    }
  }

  const bonusStats: StatBlock = {};
  if (tpl.kind === 'equipment' && !isStackableAmmo && meta.bonusAffixCount > 0) {
    for (let i = 0; i < meta.bonusAffixCount; i++) {
      const stat = AFFIX_POOL[Math.floor(rng() * AFFIX_POOL.length)];
      const magnitude =
        stat === 'maxHp' || stat === 'maxMp'
          ? Math.round((6 + tpl.minLevel * 2.4) * (0.75 + rng() * 0.55))
          : stat === 'critChance' || stat === 'speed'
            ? Math.max(1, Math.round(1 + rng() * 2))
            : Math.max(1, Math.round((1 + tpl.minLevel * 0.65) * (0.75 + rng() * 0.55)));
      bonusStats[stat] = (bonusStats[stat] ?? 0) + magnitude;
    }
  }

  const legendaryAspect: LegendaryAspectId | undefined =
    tpl.kind === 'equipment' && !isStackableAmmo
      ? (options.legendaryAspect ?? (rarity === 'epic' || rarity === 'mythic' ? rollLegendaryAspect(rng) : undefined))
      : undefined;

  const reqJobTier = getItemRequiredJobTier({
    templateId: tpl.id,
    kind: tpl.kind,
    slot: tpl.slot,
    classRestriction: tpl.classRestriction,
    requiredJobTier: tpl.requiredJobTier
  });

  return {
    id: options.id,
    templateId: tpl.id,
    name: tpl.name,
    kind: tpl.kind,
    slot: tpl.slot,
    classRestriction: tpl.classRestriction,
    requiredJobTier: reqJobTier > 0 ? reqJobTier : undefined,
    minLevel: tpl.minLevel,
    reqStats: tpl.reqStats ? { ...tpl.reqStats } : undefined,
    setId: tpl.setId,
    legendaryAspect,
    rarity,
    upgradeLevel: options.upgradeLevel ?? 0,
    scrollSlotsRemaining: tpl.kind === 'equipment' ? getDefaultScrollSlots(tpl) : undefined,
    scrollSuccesses: tpl.kind === 'equipment' ? 0 : undefined,
    scrollStats: tpl.kind === 'equipment' ? {} : undefined,
    baseStats: scaledBase,
    bonusStats,
    quantity: options.quantity ?? 1,
    icon: tpl.icon,
    description: tpl.description,
    sellValue: Math.round(tpl.sellValue * (tpl.kind === 'equipment' ? meta.statMultiplier : 1))
  };
}

export interface RuneImbueDef {
  templateId: string;
  name: string;
  reqRunecraftingLevel: number;
  color: string;
  stats: StatBlock;
  summary: string;
}

export const FORGE_IMBUE_GOLD_COST = 120;
export const FORGE_REFORGE_GOLD_COST = 180;
export const MAX_SHARED_BANK_SIZE = 30;
export const MAX_SHOP_BUYBACK_ITEMS = 10;

export const SHARED_VAULT_TRANSFER_FEE_BY_RARITY: Record<Rarity, number> = {
  common: 25,
  uncommon: 50,
  rare: 100,
  epic: 250,
  mythic: 500
};

export function getSharedVaultTransferFee(
  item: Pick<ItemInstance, 'rarity' | 'upgradeLevel'>,
  quantity = 1
): number {
  const base = SHARED_VAULT_TRANSFER_FEE_BY_RARITY[item.rarity] ?? 25;
  const upgradeExtra = Math.max(0, item.upgradeLevel || 0) * 25;
  const stackExtra = quantity > 1 ? Math.min(250, (quantity - 1) * 5) : 0;
  return base + upgradeExtra + stackExtra;
}

export interface EquipmentSalvageYield {
  stones: number;
  essence: number;
  gold: number;
  smithingXp: number;
}

export function getEquipmentSalvageYield(
  item: Pick<ItemInstance, 'rarity' | 'upgradeLevel' | 'sellValue'>
): EquipmentSalvageYield | null {
  if (item.rarity !== 'rare' && item.rarity !== 'epic' && item.rarity !== 'mythic') {
    return null;
  }
  const upg = Math.max(0, item.upgradeLevel || 0);
  if (item.rarity === 'mythic') {
    return {
      stones: 4 + Math.floor(upg / 2),
      essence: 10 + upg,
      gold: Math.max(75, Math.round(item.sellValue * 0.45)),
      smithingXp: 80
    };
  }
  if (item.rarity === 'epic') {
    return {
      stones: 2 + Math.floor(upg / 2),
      essence: 5 + Math.floor(upg / 2),
      gold: Math.max(35, Math.round(item.sellValue * 0.4)),
      smithingXp: 45
    };
  }
  return {
    stones: 1 + Math.floor(upg / 3),
    essence: 2 + Math.floor(upg / 3),
    gold: Math.max(15, Math.round(item.sellValue * 0.35)),
    smithingXp: 25
  };
}

export const RUNE_IMBUE_DEFS: Record<string, RuneImbueDef> = {
  ember_surge_rune: {
    templateId: 'ember_surge_rune',
    name: 'Ember Imbue',
    reqRunecraftingLevel: 3,
    color: '#fb923c',
    stats: { attack: 6, magic: 6, critChance: 3 },
    summary: '+6 ATK, +6 MAG, +3% Crit'
  },
  aegis_ward_rune: {
    templateId: 'aegis_ward_rune',
    name: 'Aegis Imbue',
    reqRunecraftingLevel: 5,
    color: '#38bdf8',
    stats: { defense: 10, maxHp: 45 },
    summary: '+10 DEF, +45 HP'
  },
  astral_overcharge_rune: {
    templateId: 'astral_overcharge_rune',
    name: 'Astral Imbue',
    reqRunecraftingLevel: 8,
    color: '#c084fc',
    stats: { attack: 9, magic: 9, critChance: 5, maxMp: 30 },
    summary: '+9 ATK, +9 MAG, +5% Crit, +30 MP'
  },
  frostbite_ward_rune: {
    templateId: 'frostbite_ward_rune',
    name: 'Frostbite Imbue',
    reqRunecraftingLevel: 9,
    color: '#67e8f9',
    stats: { defense: 16, maxHp: 85, speed: 4 },
    summary: '+16 DEF, +85 HP, +4% Speed'
  },
  obsidian_wrath_rune: {
    templateId: 'obsidian_wrath_rune',
    name: 'Obsidian Wrath Imbue',
    reqRunecraftingLevel: 11,
    color: '#f97316',
    stats: { attack: 14, magic: 14, critChance: 7, maxHp: 60 },
    summary: '+14 ATK, +14 MAG, +7% Crit, +60 HP'
  },
  hearth_spark_imbue_rune: {
    templateId: 'hearth_spark_imbue_rune',
    name: 'Hearthfire Imbue',
    reqRunecraftingLevel: 4,
    color: '#f59e0b',
    stats: { attack: 4, magic: 4, maxHp: 25 },
    summary: '+4 ATK, +4 MAG, +25 HP'
  },
  wayfarer_gale_imbue_rune: {
    templateId: 'wayfarer_gale_imbue_rune',
    name: 'Gale Stride Imbue',
    reqRunecraftingLevel: 10,
    color: '#34d399',
    stats: { speed: 6, critChance: 4, maxHp: 30 },
    summary: '+6% Speed, +4% Crit, +30 HP'
  },
  starloom_ward_imbue_rune: {
    templateId: 'starloom_ward_imbue_rune',
    name: 'Starloom Anchor Imbue',
    reqRunecraftingLevel: 16,
    color: '#a855f7',
    stats: { attack: 8, magic: 8, defense: 8, maxHp: 55 },
    summary: '+8 ATK, +8 MAG, +8 DEF, +55 HP'
  },
  ironfang_fury_imbue_rune: {
    templateId: 'ironfang_fury_imbue_rune',
    name: 'Ironfang Fury Imbue',
    reqRunecraftingLevel: 26,
    color: '#f97316',
    stats: { attack: 10, magic: 10, critChance: 5, maxHp: 45 },
    summary: '+10 ATK, +10 MAG, +5% Crit, +45 HP'
  },
  bastion_bulwark_imbue_rune: {
    templateId: 'bastion_bulwark_imbue_rune',
    name: 'Bastion Bulwark Imbue',
    reqRunecraftingLevel: 32,
    color: '#38bdf8',
    stats: { defense: 14, maxHp: 90, speed: 4 },
    summary: '+14 DEF, +90 HP, +4% Speed'
  },
  catacomb_soul_imbue_rune: {
    templateId: 'catacomb_soul_imbue_rune',
    name: 'Catacomb Soul Imbue',
    reqRunecraftingLevel: 37,
    color: '#a855f7',
    stats: { attack: 12, magic: 12, critChance: 6, maxMp: 65, maxHp: 55 },
    summary: '+12 ATK, +12 MAG, +6% Crit, +65 MP, +55 HP'
  },
  cinderforge_imbue_rune: {
    templateId: 'cinderforge_imbue_rune',
    name: 'Cinderforge Imbue',
    reqRunecraftingLevel: 46,
    color: '#fb923c',
    stats: { attack: 16, magic: 16, critChance: 7, maxHp: 80 },
    summary: '+16 ATK, +16 MAG, +7% Crit, +80 HP'
  },
  obsidian_raid_imbue_rune: {
    templateId: 'obsidian_raid_imbue_rune',
    name: 'Obsidian Sovereign Imbue',
    reqRunecraftingLevel: 55,
    color: '#f43f5e',
    stats: { attack: 20, magic: 20, defense: 16, critChance: 8, maxHp: 110 },
    summary: '+20 ATK, +20 MAG, +16 DEF, +8% Crit, +110 HP'
  },
  sunspire_raid_imbue_rune: {
    templateId: 'sunspire_raid_imbue_rune',
    name: 'Sunspire Zenith Imbue',
    reqRunecraftingLevel: 75,
    color: '#fbbf24',
    stats: { attack: 28, magic: 28, defense: 22, critChance: 10, maxHp: 160, maxMp: 95 },
    summary: '+28 ATK, +28 MAG, +22 DEF, +10% Crit, +160 HP, +95 MP'
  }
};

export function rollReforgedBonusStats(item: ItemInstance, rng: () => number = Math.random): StatBlock {
  const meta = RARITY_TABLE[item.rarity];
  const bonusCount = item.rarity === 'mythic' ? 4 : item.rarity === 'epic' ? 3 : 2;
  const pool: Array<keyof StatBlock> =
    item.classRestriction === 'wizard'
      ? ['magic', 'maxMp', 'critChance', 'defense', 'maxHp', 'speed']
      : item.classRestriction === 'ranger'
        ? ['attack', 'critChance', 'speed', 'maxHp', 'defense']
        : ['attack', 'defense', 'maxHp', 'critChance', 'speed'];
  const rolled: StatBlock = {};
  const tierScale = Math.max(1, Math.round((item.minLevel + 6) / 6));
  const used = new Set<keyof StatBlock>();
  for (let i = 0; i < bonusCount; i++) {
    const avail = pool.filter((k) => !used.has(k));
    const pick = avail.length > 0 ? avail[Math.floor(rng() * avail.length)] : pool[i % pool.length];
    used.add(pick);
    const val =
      pick === 'maxHp'
        ? Math.round((14 + rng() * 14) * tierScale * meta.statMultiplier)
        : pick === 'maxMp'
          ? Math.round((10 + rng() * 10) * tierScale * meta.statMultiplier)
          : pick === 'critChance' || pick === 'speed'
            ? Math.max(1, Math.round((1 + rng() * 3) * meta.statMultiplier))
            : Math.max(2, Math.round((2 + rng() * 4) * tierScale * meta.statMultiplier));
    rolled[pick] = (rolled[pick] ?? 0) + val;
  }
  return rolled;
}

/**
 * Computes effective stats for an item taking enhancement level (+0..+10), scroll bonuses, and socketed rune imbues into account.
 * Each enhancement level grants +8% to base stats and a balanced flat bonus to primary stats.
 */
export function getEffectiveItemStats(item: ItemInstance): StatBlock {
  const result: StatBlock = {};
  const mult = 1 + item.upgradeLevel * 0.08;
  for (const [k, v] of Object.entries(item.baseStats)) {
    if (typeof v === 'number') {
      const key = k as keyof StatBlock;
      const flat =
        key === 'critChance' || key === 'speed'
          ? Math.floor(item.upgradeLevel / 4)
          : Math.ceil(item.upgradeLevel / 2);
      result[key] = Math.round(v * mult) + flat;
    }
  }
  for (const [k, v] of Object.entries(item.bonusStats)) {
    if (typeof v === 'number') {
      const key = k as keyof StatBlock;
      result[key] = (result[key] ?? 0) + v;
    }
  }
  if (item.scrollStats) {
    for (const [k, v] of Object.entries(item.scrollStats)) {
      if (typeof v === 'number') {
        const key = k as keyof StatBlock;
        result[key] = (result[key] ?? 0) + v;
      }
    }
  }
  if (item.imbuedRune?.stats) {
    for (const [k, v] of Object.entries(item.imbuedRune.stats)) {
      if (typeof v === 'number') {
        const key = k as keyof StatBlock;
        result[key] = (result[key] ?? 0) + v;
      }
    }
  }
  return result;
}
