import { MAX_CHARACTER_LEVEL, MAX_SKILL_LEVEL } from './combat.js';
import { ALL_SKILL_KEYS, computePlayerTotalLevel } from './hiscores.js';
import { SET_BONUS_DEFS, type SetBonusDef } from './items.js';
import { getSkillEra, SKILL_PROGRESSION_ERAS, type SkillProgressionEraDef } from './skilling.js';
import type { GearDifficultyTier, GearSourcePillar, PlayerState } from './types.js';

export const GEAR_TIER_STEP = 10;
export const MAX_TOTAL_LEVEL = ALL_SKILL_KEYS.length * MAX_SKILL_LEVEL; // 12 skills × 200 = 2,400

export type { GearDifficultyTier, GearSourcePillar };

export interface GearDifficultyMeta {
  id: GearDifficultyTier;
  label: string;
  shortLabel: string;
  color: string;
  powerMultiplier: number;
  effectiveLevelBonus: number;
  summary: string;
}

export const GEAR_DIFFICULTY_META: Record<GearDifficultyTier, GearDifficultyMeta> = {
  accessible: {
    id: 'accessible',
    label: 'Standard Drop / Craft',
    shortLabel: 'Standard',
    color: '#94a3b8',
    powerMultiplier: 1.0,
    effectiveLevelBonus: 0,
    summary: 'Open-world monster drops & early station crafts at natural level power'
  },
  contested: {
    id: 'contested',
    label: 'Hard-Earned / Multi-Material',
    shortLabel: 'Hard-Earned',
    color: '#38bdf8',
    powerMultiplier: 1.1,
    effectiveLevelBonus: 2,
    summary: 'Tougher hunting loops or multi-bar crafting — punches ~2 levels above req'
  },
  challenge: {
    id: 'challenge',
    label: 'PQ / Dungeon / Boss',
    shortLabel: 'Boss / PQ',
    color: '#c084fc',
    powerMultiplier: 1.2,
    effectiveLevelBonus: 4,
    summary: 'Party Quests, Boss hunts & Runeforge challenges — punches ~4 levels above req'
  },
  masterwork: {
    id: 'masterwork',
    label: 'Masterwork / Raid Pinnacle',
    shortLabel: 'Masterwork',
    color: '#fbbf24',
    powerMultiplier: 1.32,
    effectiveLevelBonus: 6,
    summary: 'Hardest artisan Masterworks & Endgame Raids — punches ~6 levels above req'
  }
};

export interface GearSourcePillarMeta {
  id: GearSourcePillar;
  label: string;
  shortLabel: string;
  color: string;
  summary: string;
}

export const GEAR_SOURCE_PILLAR_META: Record<GearSourcePillar, GearSourcePillarMeta> = {
  monsters: {
    id: 'monsters',
    label: 'Monster Drops & Elites',
    shortLabel: 'Monsters',
    color: '#f87171',
    summary: 'Open-world monster-family sets, Elite rares & unique build passives'
  },
  pq_dungeon: {
    id: 'pq_dungeon',
    label: 'Party Quests & Dungeons',
    shortLabel: 'PQs & Dungeons',
    color: '#38bdf8',
    summary: 'Co-op/solo Party Quest clears, Token Shop pieces & regional dungeon sets'
  },
  boss_raid: {
    id: 'boss_raid',
    label: 'Regional Bosses & Raids',
    shortLabel: 'Bosses & Raids',
    color: '#c084fc',
    summary: 'Regional World Bosses, multi-party Raids & rare Boss Cores/Trophies'
  },
  crafting: {
    id: 'crafting',
    label: 'Skilling & Masterwork Crafting',
    shortLabel: 'Crafting',
    color: '#fbbf24',
    summary: 'Smithing, Fletching, Runecrafting & Boss-Core Masterwork sets + Skilling outfits'
  }
};

export interface GearTierBandDef {
  /** 0 = Lv.1–9 Reference Band, 1..20 = Every-10-Levels Power Reference Bands (Lv.10..Lv.200) */
  tier: number;
  reqLevel: number;
  /** Human-readable varying-level range hosted by this band (e.g. "Lv.1–9", "Lv.10–19", "Lv.200") */
  levelRangeLabel: string;
  era: number;
  eraSlot: 'starter' | 'mid' | 'pinnacle';
  name: string;
  regionName: string;
  materialTheme: string;
  accentColor: string;
  status: 'playable' | 'planned';
  /** Reference Standard-difficulty budget for this power band (harder sets scale 1.10x–1.32x higher!) */
  statBudget: {
    weaponPower: number;
    armorDefense: number;
    armorHp: number;
  };
  /** Example sources across all 4 pillars inside this power band (many sets live in each band!) */
  sources: Record<GearSourcePillar, string>;
}

interface RawTierSpec {
  reqLevel: number;
  era: number;
  eraSlot: 'starter' | 'mid' | 'pinnacle';
  name: string;
  materialTheme: string;
  status: 'playable' | 'planned';
  sources: Record<GearSourcePillar, string>;
}

const RAW_GEAR_TIER_SPECS: readonly RawTierSpec[] = [
  {
    reqLevel: 1,
    era: 1,
    eraSlot: 'starter',
    name: 'Heartland Initiate',
    materialTheme: 'Timber & Copper',
    status: 'playable',
    sources: {
      monsters: 'Whispering Meadows & Briarwood starter drops',
      pq_dungeon: 'Moonlit Crypt PQ entry ring & tokens',
      boss_raid: 'Elder Blightwood & Crypt Warden drops',
      crafting: 'Copper & Oak starter gear at Orin’s Forge'
    }
  },
  {
    reqLevel: 10,
    era: 1,
    eraSlot: 'mid',
    name: 'Valenhold Vanguard (1st Job)',
    materialTheme: 'Bronze & Briarhide',
    status: 'playable',
    sources: {
      monsters: 'Briarwood Thicket Wolves, Spiders & Trolls',
      pq_dungeon: 'Moonlit Crypt & Runic Vault PQ sets',
      boss_raid: 'Crypt Warden & Elder Blightwood trophies',
      crafting: 'Bronze Forged weapons, Oak Quivers & Tomes'
    }
  },
  {
    reqLevel: 20,
    era: 1,
    eraSlot: 'pinnacle',
    name: 'Heartland Champion',
    materialTheme: 'Tempered Bronze & Silverleaf',
    status: 'playable',
    sources: {
      monsters: 'Deep Briarwood & Goblin border rares',
      pq_dungeon: 'Runic Vault PQ Champion rewards',
      boss_raid: 'Era 1 Boss Cores & Briarwood Sovereign drops',
      crafting: 'Masterwork Bronze & Mithril Sanctuary gear'
    }
  },
  {
    reqLevel: 30,
    era: 2,
    eraSlot: 'mid',
    name: 'Frontier Warband (2nd Job)',
    materialTheme: 'Iron & Birch',
    status: 'playable',
    sources: {
      monsters: 'Goblin Outpost & Sunken Catacombs drops',
      pq_dungeon: 'Sunken Sanctum PQ & Tier 2 Rifts',
      boss_raid: 'Abyssal Archlich & Goblin Warlord drops',
      crafting: 'Iron & Mithril Forged 2nd-Job sets'
    }
  },
  {
    reqLevel: 40,
    era: 2,
    eraSlot: 'pinnacle',
    name: 'Catacomb Ironclad',
    materialTheme: 'Quenched Iron & Coreplate',
    status: 'playable',
    sources: {
      monsters: 'Deep Sunken Catacombs & Ashen Gate elites',
      pq_dungeon: 'Sunken Sanctum PQ pinnacle drops',
      boss_raid: 'Abyssal Archlich Cores & Crypt Relics',
      crafting: 'Warlord Iron-Core Masterwork gear'
    }
  },
  {
    reqLevel: 50,
    era: 3,
    eraSlot: 'mid',
    name: 'Ashen Warband',
    materialTheme: 'Steel & Ashwood',
    status: 'playable',
    sources: {
      monsters: 'Ashen Ruins Orc Marauders & Ember Imps',
      pq_dungeon: 'Ashen Warfront Rifts & Trials',
      boss_raid: 'Emberforged Titan World Boss drops',
      crafting: 'Ashen Warplate, Emberglass & Citadel arms'
    }
  },
  {
    reqLevel: 60,
    era: 3,
    eraSlot: 'pinnacle',
    name: 'Ashen Citadel Sovereign',
    materialTheme: 'Core-Forged Steel & Emberglass',
    status: 'playable',
    sources: {
      monsters: 'Ashen Citadel Dread Knights & Iron Golems',
      pq_dungeon: 'Citadel Sanctum Rifts & Vanguard trials',
      boss_raid: 'Emberforged Titan & Citadel Sovereign Cores',
      crafting: 'Citadel Masterwork arms & bulwarks'
    }
  },
  {
    reqLevel: 70,
    era: 4,
    eraSlot: 'mid',
    name: 'Sunscorched Nomad',
    materialTheme: 'Sunsteel & Willow',
    status: 'playable',
    sources: {
      monsters: 'Sunscorched Dunes Scorpions, Raiders & Djinns',
      pq_dungeon: 'Sunlit Temple PQ set & tokens',
      boss_raid: 'Sun Pharaoh Archon & Dune Colossus drops',
      crafting: 'Sunsteel Longswords, Staves & Desert Bows'
    }
  },
  {
    reqLevel: 80,
    era: 4,
    eraSlot: 'pinnacle',
    name: 'Mirage Sovereign',
    materialTheme: 'Silversteel & Sun-Glass',
    status: 'playable',
    sources: {
      monsters: 'Mirage Canyon Stalkers & Solar Elites',
      pq_dungeon: 'Sunlit Temple PQ Mythic vault drops',
      boss_raid: 'Colossus of the Dunes & Solar Cores',
      crafting: 'Sunsteel Grimoires, Quivers & Nomad Masterworks'
    }
  },
  {
    reqLevel: 90,
    era: 5,
    eraSlot: 'mid',
    name: 'Frostgate Warden',
    materialTheme: 'Mithril & Maple',
    status: 'playable',
    sources: {
      monsters: 'Frostpeak Summit Yetis, Berserkers & Wyrms',
      pq_dungeon: 'Glacier Citadel PQ set & tokens',
      boss_raid: 'Glacier Sovereign & Alpine Boss drops',
      crafting: 'Frostguard Regalia, Glacier Blades & Staves'
    }
  },
  {
    reqLevel: 100,
    era: 5,
    eraSlot: 'pinnacle',
    name: 'Glacier Leviathan',
    materialTheme: 'Rime-Mithril & Yew',
    status: 'playable',
    sources: {
      monsters: 'Glacier Ridge Rime Knights & Wyrms',
      pq_dungeon: 'Glacier Citadel PQ Mythic drops',
      boss_raid: 'Glacier Leviathan World Boss & Frost Cores',
      crafting: 'Glacial Aegis & Leviathan-Infused Masterworks'
    }
  },
  {
    reqLevel: 110,
    era: 6,
    eraSlot: 'mid',
    name: 'Astral Mariner',
    materialTheme: 'Starlight Ore & Elderwood',
    status: 'playable',
    sources: {
      monsters: 'Starlight Shoals Tidal Stalkers & Abyssal Tidecallers',
      pq_dungeon: 'Tier IX Starlight Shoals Arcane Rift',
      boss_raid: 'Astral Tide-Serpent World Boss drops',
      crafting: 'Starlight Alloy & Elderwood Tide-Weapons at the Forge'
    }
  },
  {
    reqLevel: 120,
    era: 6,
    eraSlot: 'pinnacle',
    name: 'Starlight Sovereign',
    materialTheme: 'Moonstone Starlight',
    status: 'playable',
    sources: {
      monsters: 'Starlight Shoals Astral Leviathan Guards & Elites',
      pq_dungeon: 'Tier IX Starlight Shoals Mythic Rift Vaults',
      boss_raid: 'Astral Tide-Serpent (Lv.118) World Boss & Sovereign drops',
      crafting: 'Starlight Sovereign Helm, Cuirass, Cloak & Signet Smithing'
    }
  },
  {
    reqLevel: 130,
    era: 7,
    eraSlot: 'mid',
    name: 'Caldera Sovereign',
    materialTheme: 'Volcanic Obsidian & Cinderbark',
    status: 'playable',
    sources: {
      monsters: 'Obsidian Caldera Magma Hounds & Ash Sentinels',
      pq_dungeon: 'Obsidian Crucible PQ set & tokens',
      boss_raid: 'Obsidian Overlord & Pyro Acolyte drops',
      crafting: 'Caldera Sunblades, Emberstaves & Obsidian Plate'
    }
  },
  {
    reqLevel: 140,
    era: 7,
    eraSlot: 'pinnacle',
    name: 'Obsidian Wyrmlord',
    materialTheme: 'Magma-Quenched Obsidian',
    status: 'playable',
    sources: {
      monsters: 'Caldera Core Infernal Behemoths & Elites',
      pq_dungeon: 'Obsidian Crucible Mythic Vault drops',
      boss_raid: 'Ignis, Caldera Sovereign & Apex Mythic Arms',
      crafting: 'Wyrmheart Obsidian Masterwork sets'
    }
  },
  {
    reqLevel: 150,
    era: 8,
    eraSlot: 'mid',
    name: 'Riftmetal Diver',
    materialTheme: 'Riftmetal & Voidwood',
    status: 'planned',
    sources: {
      monsters: 'Coral Ruins & Abyssal Veins rares',
      pq_dungeon: 'Abyssal Breach PQ set',
      boss_raid: 'Trench Stalker World Boss drops',
      crafting: 'Riftmetal Armor & Voidwood Staves/Bows'
    }
  },
  {
    reqLevel: 160,
    era: 8,
    eraSlot: 'pinnacle',
    name: 'Abyssal Titan',
    materialTheme: 'Deep Riftmetal',
    status: 'planned',
    sources: {
      monsters: 'Leviathan Depths Apex Elites',
      pq_dungeon: 'Trench Gauntlet Dungeon set',
      boss_raid: 'Abyssal Titan Raid & Trench Cores',
      crafting: 'Titan-Core Riftmetal Masterworks'
    }
  },
  {
    reqLevel: 170,
    era: 9,
    eraSlot: 'mid',
    name: 'Aetherium Skyguard',
    materialTheme: 'Aetherium & Worldtree',
    status: 'planned',
    sources: {
      monsters: 'Cloud Bastion & Sunforge Peaks rares',
      pq_dungeon: 'Skybridge PQ set',
      boss_raid: 'Skyguard Archon World Boss drops',
      crafting: 'Aetherium Blades & Worldtree Regalia'
    }
  },
  {
    reqLevel: 180,
    era: 9,
    eraSlot: 'pinnacle',
    name: 'Celestial Dragonlord',
    materialTheme: 'Sunforged Aetherium',
    status: 'planned',
    sources: {
      monsters: 'Dragon Aerie Apex Elites',
      pq_dungeon: 'Aerie Trial Dungeon pinnacle drops',
      boss_raid: 'Celestial Dragon Raid & Dragonfire Cores',
      crafting: 'Dragon-Infused Aetherium Masterworks'
    }
  },
  {
    reqLevel: 190,
    era: 10,
    eraSlot: 'mid',
    name: 'Ascendant Pinnacle',
    materialTheme: 'Eternium & Astral Silk',
    status: 'planned',
    sources: {
      monsters: 'Outer Citadel & Pinnacle Keep rares',
      pq_dungeon: 'Grand Sanctum PQ set',
      boss_raid: 'Citadel Sentinel World Boss drops',
      crafting: 'Astral Forge Eternium arms & armor'
    }
  },
  {
    reqLevel: 200,
    era: 10,
    eraSlot: 'pinnacle',
    name: 'Eternium Mythic',
    materialTheme: 'Mythic Eternium & Ascendant Cores',
    status: 'planned',
    sources: {
      monsters: 'Ascendant Throne Mythic Elites',
      pq_dungeon: 'Pinnacle Gauntlet Mythic set',
      boss_raid: 'Eternium Endgame Raid & Sovereign Cores',
      crafting: 'Lv.200 Mythic Masterworks & Mastery Capes'
    }
  }
];

function computeTierStatBudget(reqLevel: number, eraSlot: 'starter' | 'mid' | 'pinnacle'): {
  weaponPower: number;
  armorDefense: number;
  armorHp: number;
} {
  if (reqLevel <= 1) {
    return { weaponPower: 6, armorDefense: 4, armorHp: 20 };
  }
  const pinnacleMult = eraSlot === 'pinnacle' ? 1.025 : 1.0;
  const weaponPower = Math.round((8 + reqLevel * 1.45 + Math.pow(reqLevel, 1.18) * 0.42) * pinnacleMult);
  const armorDefense = Math.round((4 + reqLevel * 0.85 + Math.pow(reqLevel, 1.14) * 0.24) * pinnacleMult);
  const armorHp = Math.round((25 + reqLevel * 5.2 + Math.pow(reqLevel, 1.24) * 1.4) * pinnacleMult);
  return { weaponPower, armorDefense, armorHp };
}

/**
 * Computes a target stat budget for ANY organic equip level (1..200) scaled by how difficult
 * the set or item is to craft or earn (Standard 1.00x -> Hard-Earned 1.10x -> Boss/PQ 1.20x -> Masterwork 1.32x).
 */
export function computeDifficultyScaledBudget(
  reqLevel: number,
  difficulty: GearDifficultyTier = 'accessible'
): {
  reqLevel: number;
  effectiveLevel: number;
  powerMultiplier: number;
  weaponPower: number;
  armorDefense: number;
  armorHp: number;
} {
  const lv = Math.max(1, Math.min(MAX_CHARACTER_LEVEL, Math.floor(reqLevel) || 1));
  const meta = GEAR_DIFFICULTY_META[difficulty] ?? GEAR_DIFFICULTY_META.accessible;
  const base = computeTierStatBudget(lv, lv % 20 === 0 ? 'pinnacle' : lv < 10 ? 'starter' : 'mid');
  return {
    reqLevel: lv,
    effectiveLevel: Math.min(MAX_CHARACTER_LEVEL, lv + meta.effectiveLevelBonus),
    powerMultiplier: meta.powerMultiplier,
    weaponPower: Math.round(base.weaponPower * meta.powerMultiplier),
    armorDefense: Math.round(base.armorDefense * meta.powerMultiplier),
    armorHp: Math.round(base.armorHp * meta.powerMultiplier)
  };
}

export const GEAR_TIER_BANDS: readonly GearTierBandDef[] = RAW_GEAR_TIER_SPECS.map((spec, idx) => {
  const eraDef = SKILL_PROGRESSION_ERAS[spec.era - 1] ?? SKILL_PROGRESSION_ERAS[0];
  const levelRangeLabel =
    spec.reqLevel <= 1
      ? 'Lv.1–9'
      : spec.reqLevel >= MAX_CHARACTER_LEVEL
        ? `Lv.${MAX_CHARACTER_LEVEL}`
        : `Lv.${spec.reqLevel}–${spec.reqLevel + GEAR_TIER_STEP - 1}`;
  return {
    tier: idx,
    reqLevel: spec.reqLevel,
    levelRangeLabel,
    era: spec.era,
    eraSlot: spec.eraSlot,
    name: spec.name,
    regionName: eraDef.regionName,
    materialTheme: spec.materialTheme,
    accentColor: eraDef.color,
    status: spec.status,
    statBudget: computeTierStatBudget(spec.reqLevel, spec.eraSlot),
    sources: spec.sources
  };
});

const DIFFICULTY_SORT_ORDER: Record<GearDifficultyTier, number> = {
  accessible: 0,
  contested: 1,
  challenge: 2,
  masterwork: 3
};

/**
 * Returns every live gear set in Lutik sorted by varying equip level, then difficulty prestige.
 * As new sets are added to SET_BONUS_DEFS, they automatically appear in-game with zero extra UI wiring.
 */
export function getAllGearSetsSorted(): SetBonusDef[] {
  return Object.values(SET_BONUS_DEFS).sort((a, b) => {
    if (a.reqLevel !== b.reqLevel) return a.reqLevel - b.reqLevel;
    if (a.category !== b.category) return a.category === 'combat' ? -1 : 1;
    const da = DIFFICULTY_SORT_ORDER[a.difficulty] ?? 0;
    const db = DIFFICULTY_SORT_ORDER[b.difficulty] ?? 0;
    if (da !== db) return da - db;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Returns all live gear sets whose varying equip level falls inside a given 10-level Reference Band.
 */
export function getGearSetsForBand(bandTier: number): SetBonusDef[] {
  return getAllGearSetsSorted().filter((setDef) => getGearTierBandForLevel(setDef.reqLevel).tier === bandTier);
}

/**
 * Returns the 10-level Gear Power Reference Band corresponding to any character or item level (1..200).
 * Lv.1-9 -> Band 0, Lv.10-19 -> Band 1, ..., Lv.200 -> Band 20.
 */
export function getGearTierBandForLevel(level: number): GearTierBandDef {
  const lv = Math.max(1, Math.min(MAX_CHARACTER_LEVEL, Math.floor(level) || 1));
  if (lv < GEAR_TIER_STEP) return GEAR_TIER_BANDS[0];
  const tierIdx = Math.min(GEAR_TIER_BANDS.length - 1, Math.floor(lv / GEAR_TIER_STEP));
  return GEAR_TIER_BANDS[tierIdx] ?? GEAR_TIER_BANDS[0];
}

/**
 * Returns the next upcoming 10-level Gear Power Reference Band above the given level (or null at Lv.200).
 */
export function getNextGearTierBand(level: number): GearTierBandDef | null {
  const cur = getGearTierBandForLevel(level);
  return GEAR_TIER_BANDS[cur.tier + 1] ?? null;
}

export interface CharacterProgressionSummary {
  combatLevel: number;
  maxCombatLevel: number;
  totalLevel: number;
  maxTotalLevel: number;
  era: SkillProgressionEraDef;
  currentGearTier: GearTierBandDef;
  nextGearTier: GearTierBandDef | null;
}

export function getCharacterProgressionSummary(
  player: Pick<PlayerState, 'level' | 'skills'>
): CharacterProgressionSummary {
  const combatLevel = Math.max(1, Math.min(MAX_CHARACTER_LEVEL, Math.floor(player.level) || 1));
  const { totalLevel } = computePlayerTotalLevel(player);
  return {
    combatLevel,
    maxCombatLevel: MAX_CHARACTER_LEVEL,
    totalLevel,
    maxTotalLevel: MAX_TOTAL_LEVEL,
    era: getSkillEra(combatLevel),
    currentGearTier: getGearTierBandForLevel(combatLevel),
    nextGearTier: getNextGearTierBand(combatLevel)
  };
}
