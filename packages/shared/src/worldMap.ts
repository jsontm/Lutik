import type { QuestUnlockId } from './types.js';

export interface WorldMapZoneDef {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  levelLabel: string;
  kind: 'town' | 'skilling' | 'combat';
  accentColor: string;
  /** Percentage coordinates (0..100) on the interactive World Map canvas */
  mapX: number;
  mapY: number;
  activities: string[];
  requiresQuestUnlock?: QuestUnlockId;
}

export const WORLD_MAP_ZONES: WorldMapZoneDef[] = [
  // Row 1 (y = 12): Alpine & Volcanic Endgame (Lv.22–40)
  {
    id: 'frostpeak_summit',
    name: 'Frostpeak Summit',
    shortName: 'Frostpeak',
    subtitle: 'Frozen Alpine Crags — Frost Yetis, Berserkers & Glacier Wyrms',
    levelLabel: 'Lv.22–25',
    kind: 'combat',
    accentColor: '#7dd3fc',
    mapX: 14,
    mapY: 12,
    activities: ['Frost Yetis & Berserkers', 'Glacier Wyrms & Frostbloom Herbs', 'East Pass to Glacier Ridge']
  },
  {
    id: 'glacier_ridge',
    name: 'Glacier Ridge',
    shortName: 'Glacier Ridge',
    subtitle: 'High Frozen Pass — Rime Knights & Glacier Wyrms',
    levelLabel: 'Lv.26–29',
    kind: 'combat',
    accentColor: '#38bdf8',
    mapX: 38,
    mapY: 12,
    activities: ['Rime Knights (Lv.26+ Gear)', 'Glacier Wyrms & Frostbloom', 'East Pass to Obsidian Caldera']
  },
  {
    id: 'obsidian_caldera',
    name: 'Obsidian Caldera',
    shortName: 'Caldera',
    subtitle: '2nd Job Volcanic Rim — Magma Hounds, Ash Sentinels & Pyro Acolytes',
    levelLabel: 'Lv.30–34',
    kind: 'combat',
    accentColor: '#f97316',
    mapX: 62,
    mapY: 12,
    activities: ['Lv.30+ 2nd Job Gear Drops', 'Ignis World Boss Arena', 'Starlight Ore & Emberroot']
  },
  {
    id: 'caldera_core',
    name: 'Caldera Core',
    shortName: 'Caldera Core',
    subtitle: 'Volcanic Apex Lair — Ash Sentinels & Infernal Behemoths',
    levelLabel: 'Lv.35–40',
    kind: 'combat',
    accentColor: '#ef4444',
    mapX: 86,
    mapY: 12,
    activities: ['Infernal Behemoth Bosses', 'Apex Lv.30+ Mythic Drops', 'Core Starlight Ore Vein']
  },

  // Row 2 (y = 31): Northern Safe Skilling Zones
  {
    id: 'ironpeak',
    name: 'Ironpeak Quarry',
    shortName: 'Ironpeak',
    subtitle: 'Safe Mining Crags, Rune Essence & Master Smithing Anvil',
    levelLabel: 'Safe • Mining',
    kind: 'skilling',
    accentColor: '#fb923c',
    mapX: 14,
    mapY: 31,
    activities: ['Mining (Copper → Starlight)', 'Rune Essence Monoliths', 'North Pass to Frostpeak']
  },
  {
    id: 'whisperwood',
    name: 'Whisperwood Grove',
    shortName: 'Whisperwood',
    subtitle: 'Safe Timber Clearing, Moonpetal Herbs & Forestry Camp',
    levelLabel: 'Safe • Woodcut',
    kind: 'skilling',
    accentColor: '#6ee787',
    mapX: 38,
    mapY: 31,
    activities: ['Woodcutting (Oak → Elderwood)', 'Moonpetal & Emberroot Herbs', 'Campfire Cooking']
  },

  // Row 3 (y = 50): Central Heartland & Early Forest Trail (Lv.1–4)
  {
    id: 'mirrorlake',
    name: 'Mirrorlake Shores',
    shortName: 'Mirrorlake',
    subtitle: 'Peaceful Fishing Piers & Lakeside Hearth',
    levelLabel: 'Safe • Fishing',
    kind: 'skilling',
    accentColor: '#38bdf8',
    mapX: 14,
    mapY: 50,
    activities: ['Fishing (Shallow → Deep)', 'Old Barnaby the Angler', 'Lakeside Campfire']
  },
  {
    id: 'valenhold',
    name: 'Valenhold Haven',
    shortName: 'Valenhold',
    subtitle: 'Central Sanctuary Capital • Arcane Tower, Fortress, Archery Tower, Forge & Bank',
    levelLabel: 'Safe Capital',
    kind: 'town',
    accentColor: '#facc15',
    mapX: 38,
    mapY: 50,
    activities: ['Class Master Halls (Arcane Tower, Fortress & Archery Tower)', 'Starlight Forge, Royal Bank & Grand Exchange', 'Mira Royal Stylist & Vex Slayer']
  },
  {
    id: 'meadows',
    name: 'Whispering Meadows',
    shortName: 'Meadows',
    subtitle: 'Calm Starter Grasslands — Emerald Slimes & Wild Boars',
    levelLabel: 'Lv.1–2',
    kind: 'combat',
    accentColor: '#86efac',
    mapX: 62,
    mapY: 50,
    activities: ['Emerald Slimes & Wild Boars', 'Relaxed Starter Density', 'East Road to Briarwood Thicket']
  },
  {
    id: 'briarwood_thicket',
    name: 'Briarwood Thicket',
    shortName: 'Briarwood',
    subtitle: 'Thorny Woodland — Timber Wolves, Briar Spiders & Briar Brutes',
    levelLabel: 'Lv.3–4',
    kind: 'combat',
    accentColor: '#4ade80',
    mapX: 86,
    mapY: 50,
    activities: ['Timber Wolves & Briar Spiders', 'Briar Brutes & Moonpetal Herbs', 'South Trail to Goblin Outpost']
  },

  // Row 4 (y = 69): Undead Dungeons, Goblin Stockade & Starlight Cove (Lv.5–12)
  {
    id: 'starlight_cove',
    name: 'Starlight Cove',
    shortName: 'Starlight Cove',
    subtitle: 'Sealed Lunar Lagoon & 0%-Burn Consecrated Hearth',
    levelLabel: 'Safe • Quest',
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
    subtitle: '1st Job Battlegrounds — Ashen Orc Marauders & Ember Imps',
    levelLabel: 'Lv.10–12',
    kind: 'combat',
    accentColor: '#f87171',
    mapX: 38,
    mapY: 69,
    activities: ['Ashen Orc Marauders & Ember Imps', 'Emberroot Herbs & Rune Monolith', 'South Gate to Ashen Citadel']
  },
  {
    id: 'sunken_catacombs',
    name: 'Sunken Catacombs',
    shortName: 'Catacombs',
    subtitle: 'Subterranean Skeleton Dungeon — Swordsmen, Crypt Guards & Bone Archers',
    levelLabel: 'Lv.7–9',
    kind: 'combat',
    accentColor: '#cbd5e1',
    mapX: 62,
    mapY: 69,
    activities: ['Skeleton Swordsmen & Crypt Skeletons', 'Bone Archers & Rune Monolith', 'West Passage to Ashen Ruins']
  },
  {
    id: 'goblin_outpost',
    name: 'Goblin Outpost',
    shortName: 'Goblin Camp',
    subtitle: 'Raider Stockade — Goblin Footmen & Goblin Raiders',
    levelLabel: 'Lv.5–6',
    kind: 'combat',
    accentColor: '#a3e635',
    mapX: 86,
    mapY: 69,
    activities: ['Goblin Footmen & Goblin Raiders', 'Raider Campfire Hearth', 'West Descent to Catacombs']
  },

  // Row 5 (y = 88): Deep Sanctum & Desert Frontier (Lv.13–21)
  {
    id: 'ashen_citadel',
    name: 'Ashen Citadel',
    shortName: 'Citadel',
    subtitle: 'Cursed Sanctum Keep — Crypt Dreadblades & Ashen Golems',
    levelLabel: 'Lv.13–14',
    kind: 'combat',
    accentColor: '#c084fc',
    mapX: 38,
    mapY: 88,
    activities: ['Crypt Dreadblades & Ashen Golems', 'High-Rarity Midgame Gear', 'East Gate to Sunscorched Dunes']
  },
  {
    id: 'sunscorched_dunes',
    name: 'Sunscorched Dunes',
    shortName: 'Dunes',
    subtitle: 'Golden Desert Oasis — Dune Scorpions, Sunblade Marauders & Sand Djinns',
    levelLabel: 'Lv.15–18',
    kind: 'combat',
    accentColor: '#f59e0b',
    mapX: 62,
    mapY: 88,
    activities: ['Dune Scorpions & Sand Djinns', 'Oasis Koi & Nomad Sage Zahra', 'East Pass to Mirage Canyon']
  },
  {
    id: 'mirage_canyon',
    name: 'Mirage Canyon',
    shortName: 'Mirage Canyon',
    subtitle: 'Red-Sand Badlands — Mirage Stalkers & Sand Djinns',
    levelLabel: 'Lv.19–21',
    kind: 'combat',
    accentColor: '#fbbf24',
    mapX: 86,
    mapY: 88,
    activities: ['Mirage Stalkers & Desert Saffron', 'Lv.19–21 Desert Weapons', 'Deep Desert Oasis Spring']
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
