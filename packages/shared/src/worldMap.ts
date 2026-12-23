import type { QuestUnlockId } from './types.js';

export interface WorldMapZoneDef {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  levelLabel: string;
  era?: number;
  kind: 'town' | 'skilling' | 'combat';
  accentColor: string;
  /** Percentage coordinates (0..100) on the interactive World Map canvas */
  mapX: number;
  mapY: number;
  activities: string[];
  requiresQuestUnlock?: QuestUnlockId;
}

export const WORLD_MAP_ZONES: WorldMapZoneDef[] = [
  // Row 1 (y = 12): Era 5 Alpine Reaches (Lv.81–100) & Era 7 Volcanic Caldera (Lv.121–140)
  {
    id: 'frostpeak_summit',
    name: 'Frostpeak Summit',
    shortName: 'Frostpeak',
    subtitle: 'Era 5 Alpine Crags — Frost Yetis, Berserkers & Glacier Wyrms',
    levelLabel: 'Lv.81–90',
    era: 5,
    kind: 'combat',
    accentColor: '#7dd3fc',
    mapX: 14,
    mapY: 12,
    activities: ['Era 5 • Frost Yetis & Berserkers', 'Glacier Wyrms & Frostbloom Herbs', 'East Pass to Glacier Ridge (Lv.91–100)']
  },
  {
    id: 'glacier_ridge',
    name: 'Glacier Ridge',
    shortName: 'Glacier Ridge',
    subtitle: 'Era 5 High Frozen Pass — Rime Knights & Glacier Wyrms',
    levelLabel: 'Lv.91–100',
    era: 5,
    kind: 'combat',
    accentColor: '#38bdf8',
    mapX: 38,
    mapY: 12,
    activities: ['Era 5 • Rime Knights (Lv.90+ Gear)', 'Glacier Wyrms & Frostbloom', 'East Pass to Obsidian Caldera (Lv.121–132)']
  },
  {
    id: 'obsidian_caldera',
    name: 'Obsidian Caldera',
    shortName: 'Caldera',
    subtitle: 'Era 7 Volcanic Rim — Magma Hounds, Ash Sentinels & Pyro Acolytes',
    levelLabel: 'Lv.121–132',
    era: 7,
    kind: 'combat',
    accentColor: '#f97316',
    mapX: 62,
    mapY: 12,
    activities: ['Era 7 • Lv.120+ Caldera Sovereign Gear', 'Ignis World Boss Arena (Lv.140)', 'Starlight Ore & Emberroot']
  },
  {
    id: 'caldera_core',
    name: 'Caldera Core',
    shortName: 'Caldera Core',
    subtitle: 'Era 7 Volcanic Apex Lair — Ash Sentinels & Infernal Behemoths',
    levelLabel: 'Lv.133–140',
    era: 7,
    kind: 'combat',
    accentColor: '#ef4444',
    mapX: 86,
    mapY: 12,
    activities: ['Era 7 • Infernal Behemoth Bosses (Lv.138)', 'Apex Caldera Mythic Drops', 'Core Starlight Ore Vein']
  },

  // Row 2 (y = 31): Northern Safe Skilling Hubs
  {
    id: 'ironpeak',
    name: 'Ironpeak Quarry',
    shortName: 'Ironpeak',
    subtitle: 'Safe Mining Crags, Blast Smelter & Rune Essence',
    levelLabel: 'Safe • Mining',
    era: 2,
    kind: 'skilling',
    accentColor: '#fb923c',
    mapX: 14,
    mapY: 31,
    activities: ['Mining (Copper → Obsidian)', 'Blast Smelter & Rune Monoliths', 'North Pass to Frostpeak (Lv.81–90)']
  },
  {
    id: 'whisperwood',
    name: 'Whisperwood Grove',
    shortName: 'Whisperwood',
    subtitle: 'Safe Timber Clearing, Moonpetal Herbs & Forestry Camp',
    levelLabel: 'Safe • Woodcut',
    era: 2,
    kind: 'skilling',
    accentColor: '#6ee787',
    mapX: 38,
    mapY: 31,
    activities: ['Woodcutting (Oak → Elderwood)', 'Moonpetal & Emberroot Herbs', 'Campfire Cooking']
  },

  // Row 3 (y = 50): Era 1 Heartland Valleys (Lv.1–20)
  {
    id: 'mirrorlake',
    name: 'Mirrorlake Shores',
    shortName: 'Mirrorlake',
    subtitle: 'Era 1 Peaceful Fishing Piers & Brick Cooking Kitchen',
    levelLabel: 'Safe • Fishing',
    era: 1,
    kind: 'skilling',
    accentColor: '#38bdf8',
    mapX: 14,
    mapY: 50,
    activities: ['Fishing (Shallow → Deep Schools)', 'Old Barnaby the Angler', 'Tier 2 Brick Cooking Station']
  },
  {
    id: 'valenhold',
    name: 'Valenhold Haven',
    shortName: 'Valenhold',
    subtitle: 'Era 1 Central Capital • Class Halls, Grand Forge, Bank & Library',
    levelLabel: 'Safe Capital',
    era: 1,
    kind: 'town',
    accentColor: '#facc15',
    mapX: 38,
    mapY: 50,
    activities: ['1st Job (Lv.10) & 2nd Job (Lv.30) Class Halls', 'Grand Forge, Royal Bank & Grand Library', 'Grand Exchange, Pets & Vex Slayer']
  },
  {
    id: 'meadows',
    name: 'Whispering Meadows',
    shortName: 'Meadows',
    subtitle: 'Era 1 Heartland Grasslands — Emerald Slimes & Wild Boars',
    levelLabel: 'Lv.1–8',
    era: 1,
    kind: 'combat',
    accentColor: '#86efac',
    mapX: 62,
    mapY: 50,
    activities: ['Era 1 • Emerald Slimes (Lv.1) & Wild Boars (Lv.5)', 'Elder Blightwood World Boss (Lv.18)', 'East Road to Briarwood Thicket (Lv.9–18)']
  },
  {
    id: 'briarwood_thicket',
    name: 'Briarwood Thicket',
    shortName: 'Briarwood',
    subtitle: 'Era 1 Deep Woodland — Briar Spiders, Timber Wolves & Moss Trolls',
    levelLabel: 'Lv.9–18',
    era: 1,
    kind: 'combat',
    accentColor: '#4ade80',
    mapX: 86,
    mapY: 50,
    activities: ['Era 1 • Spiders (Lv.9), Wolves (Lv.12) & Trolls (Lv.16)', '1st Job (Lv.10) Proving Grounds', 'South Trail to Goblin Outpost (Lv.21–30)']
  },

  // Row 4 (y = 69): Era 2 Frontier & Crypts (Lv.21–40), Era 3 Ashen (Lv.41–60) & Era 6 Starlight
  {
    id: 'starlight_cove',
    name: 'Starlight Cove',
    shortName: 'Starlight Cove',
    subtitle: 'Era 6 Lunar Sanctuary • Deep Waters & 0%-Burn Consecrated Hearth',
    levelLabel: 'Safe • Era 6',
    era: 6,
    kind: 'skilling',
    accentColor: '#c084fc',
    mapX: 14,
    mapY: 69,
    activities: ['Moonfin & Starlight Salmon', '0% Burn Consecrated Hearth'],
    requiresQuestUnlock: 'zone_starlight_cove'
  },
  {
    id: 'ruins',
    name: 'Ashen Ruins',
    shortName: 'Ashen Ruins',
    subtitle: 'Era 3 Warfront Battlegrounds — Ashen Orc Marauders & Ember Imps',
    levelLabel: 'Lv.41–50',
    era: 3,
    kind: 'combat',
    accentColor: '#f87171',
    mapX: 38,
    mapY: 69,
    activities: ['Era 3 • Orc Marauders (Lv.42) & Ember Imps (Lv.47)', 'Emberforged Titan World Boss (Lv.56)', 'South Gate to Ashen Citadel (Lv.51–60)']
  },
  {
    id: 'sunken_catacombs',
    name: 'Sunken Catacombs',
    shortName: 'Catacombs',
    subtitle: 'Era 2 Undead Crypts — Skeleton Swordsmen, Crypt Guards & Bone Archers',
    levelLabel: 'Lv.31–40',
    era: 2,
    kind: 'combat',
    accentColor: '#cbd5e1',
    mapX: 62,
    mapY: 69,
    activities: ['Era 2 • 2nd Job (Lv.30+) Undead Crypts', 'Skeletons (Lv.32–35) & Bone Archers (Lv.38)', 'West Passage to Ashen Ruins (Lv.41–50)']
  },
  {
    id: 'goblin_outpost',
    name: 'Goblin Outpost',
    shortName: 'Goblin Camp',
    subtitle: 'Era 2 Raider Stockade — Goblin Footmen & Goblin Raiders',
    levelLabel: 'Lv.21–30',
    era: 2,
    kind: 'combat',
    accentColor: '#a3e635',
    mapX: 86,
    mapY: 69,
    activities: ['Era 2 • Goblin Cutthroats (Lv.22) & Scouts (Lv.28)', 'Raider Campfire Hearth', 'West Descent to Sunken Catacombs (Lv.31–40)']
  },

  // Row 5 (y = 88): Era 3 Citadel (Lv.51–60) & Era 4 Sunscorched Desert (Lv.61–80)
  {
    id: 'ashen_citadel',
    name: 'Ashen Citadel',
    shortName: 'Citadel',
    subtitle: 'Era 3 Cursed Sanctum Keep — Crypt Dreadblades & Iron Golems',
    levelLabel: 'Lv.51–60',
    era: 3,
    kind: 'combat',
    accentColor: '#c084fc',
    mapX: 38,
    mapY: 88,
    activities: ['Era 3 • Dread Knights (Lv.52) & Iron Golems (Lv.58)', 'Ashen Warband & Citadel Gear Sets', 'East Gate to Sunscorched Dunes (Lv.61–70)']
  },
  {
    id: 'sunscorched_dunes',
    name: 'Sunscorched Dunes',
    shortName: 'Dunes',
    subtitle: 'Era 4 Golden Desert Oasis — Dune Scorpions, Raiders & Sand Djinns',
    levelLabel: 'Lv.61–70',
    era: 4,
    kind: 'combat',
    accentColor: '#f59e0b',
    mapX: 62,
    mapY: 88,
    activities: ['Era 4 • Scorpions (Lv.62), Raiders (Lv.66) & Djinns (Lv.70)', 'Oasis Koi & Nomad Sage Zahra', 'East Pass to Mirage Canyon (Lv.71–80)']
  },
  {
    id: 'mirage_canyon',
    name: 'Mirage Canyon',
    shortName: 'Mirage Canyon',
    subtitle: 'Era 4 Red-Sand Badlands — Mirage Stalkers & Sand Djinns',
    levelLabel: 'Lv.71–80',
    era: 4,
    kind: 'combat',
    accentColor: '#fbbf24',
    mapX: 86,
    mapY: 88,
    activities: ['Era 4 • Mirage Stalkers (Lv.76) & Desert Saffron', 'Sunsteel Desert Weapons & Armor', 'Deep Desert Oasis Spring']
  }
];

export const WORLD_MAP_ZONE_MAP: Record<string, WorldMapZoneDef> = Object.fromEntries(
  WORLD_MAP_ZONES.map((z) => [z.id, z])
);

export const WORLD_MAP_EDGES: Array<[string, string]> = [
  // Valenhold Haven Capital Roads
  ['valenhold', 'ironpeak'],
  ['valenhold', 'whisperwood'],
  ['valenhold', 'mirrorlake'],
  ['valenhold', 'meadows'],
  ['valenhold', 'ruins'],
  // Western Fishing & Secret Cove Spur
  ['mirrorlake', 'starlight_cove'],
  // Early-to-Mid Combat Loop (Lv.1–12)
  ['meadows', 'briarwood_thicket'],
  ['briarwood_thicket', 'goblin_outpost'],
  ['goblin_outpost', 'sunken_catacombs'],
  ['sunken_catacombs', 'ruins'],
  // Southern Midgame & Desert Frontier Chain (Lv.13–21)
  ['ruins', 'ashen_citadel'],
  ['ashen_citadel', 'sunscorched_dunes'],
  ['sunscorched_dunes', 'mirage_canyon'],
  // Northern Alpine & Volcanic Endgame Chain (Lv.22–40)
  ['ironpeak', 'frostpeak_summit'],
  ['frostpeak_summit', 'glacier_ridge'],
  ['glacier_ridge', 'obsidian_caldera'],
  ['obsidian_caldera', 'caldera_core']
];

export const HOME_TELEPORT_COOLDOWN_MS = 90_000;
export const WAYSTONE_TRAVEL_COOLDOWN_MS = 12_000;
export const WAYSTONE_WILD_TRAVEL_COST_GOLD = 25;
