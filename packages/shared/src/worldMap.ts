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
  {
    id: 'frostpeak_summit',
    name: 'Frostpeak Summit',
    shortName: 'Frostpeak',
    subtitle: 'Frozen Alpine Crags — Frost Yetis, Glacier Wyrms & Rime Knights',
    levelLabel: 'Combat Lv.22–30',
    kind: 'combat',
    accentColor: '#7dd3fc',
    mapX: 46,
    mapY: 11,
    activities: ['Frost Yetis & Glacier Wyrms', 'Rime Knights (Lv.22+ Epic Gear)', 'Frostbloom Herbs & Runic Altar']
  },
  {
    id: 'ironpeak',
    name: 'Ironpeak Quarry',
    shortName: 'Ironpeak',
    subtitle: 'Safe Mining Crags, Rune Essence & Master Smithing Anvil',
    levelLabel: 'Safe • Mining',
    kind: 'skilling',
    accentColor: '#fb923c',
    mapX: 18,
    mapY: 24,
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
    mapX: 74,
    mapY: 33,
    activities: ['Woodcutting (Oak → Elderwood)', 'Moonpetal & Emberroot Herbs', 'Campfire Cooking']
  },
  {
    id: 'mirrorlake',
    name: 'Mirrorlake Shores',
    shortName: 'Mirrorlake',
    subtitle: 'Peaceful Fishing Piers & Lakeside Hearth',
    levelLabel: 'Safe • Fishing',
    kind: 'skilling',
    accentColor: '#38bdf8',
    mapX: 14,
    mapY: 54,
    activities: ['Fishing (Shallow → Deep)', 'Old Barnaby the Angler', 'Lakeside Campfire']
  },
  {
    id: 'valenhold',
    name: 'Valenhold Haven',
    shortName: 'Valenhold',
    subtitle: 'Central Sanctuary Capital • Hall of Arms, Forge, Bank & Slayer',
    levelLabel: 'Safe Capital',
    kind: 'town',
    accentColor: '#facc15',
    mapX: 46,
    mapY: 52,
    activities: ['Hall of Arms (Lv.10 / Lv.30 Job Trials)', 'Starlight Forge, Bank & Grand Exchange', 'Alchemy, Runic Altar & Vex Slayer']
  },
  {
    id: 'meadows',
    name: 'Whispering Meadows',
    shortName: 'Meadows',
    subtitle: 'Beginner Hunting Grounds — Slimes, Boars, Spiders & Wolves',
    levelLabel: 'Combat Lv.1–9',
    kind: 'combat',
    accentColor: '#86efac',
    mapX: 83,
    mapY: 57,
    activities: ['Emerald Slimes & Wild Boars', 'Briar Spiders & Timber Wolves', 'Sunleaf Herb Patches']
  },
  {
    id: 'starlight_cove',
    name: 'Starlight Cove',
    shortName: 'Starlight Cove',
    subtitle: 'Sealed Lunar Lagoon & 0%-Burn Consecrated Hearth',
    levelLabel: 'Safe • Quest',
    kind: 'skilling',
    accentColor: '#c084fc',
    mapX: 18,
    mapY: 86,
    activities: ['Moonfin & Starlight Salmon', '0% Burn Consecrated Hearth'],
    requiresQuestUnlock: 'zone_starlight_cove'
  },
  {
    id: 'ruins',
    name: 'Ashen Ruins',
    shortName: 'Ashen Ruins',
    subtitle: '1st Job Battlegrounds — Crypt Skeletons, Dread Knights & Golems',
    levelLabel: 'Combat Lv.10–15',
    kind: 'combat',
    accentColor: '#f87171',
    mapX: 54,
    mapY: 86,
    activities: ['Crypt Skeletons & Bone Archers', 'Ember Imps & Ashen Golems', 'East Canyon to Sunscorched Dunes']
  },
  {
    id: 'sunscorched_dunes',
    name: 'Sunscorched Dunes',
    shortName: 'Dunes',
    subtitle: 'Golden Desert Oasis — Dune Scorpions, Sand Djinns & Mirage Stalkers',
    levelLabel: 'Combat Lv.15–22',
    kind: 'combat',
    accentColor: '#f59e0b',
    mapX: 86,
    mapY: 84,
    activities: ['Dune Scorpions & Sand Djinns', 'Lv.15 Desert Weapons & Oasis Koi', 'Nomad Sage Zahra (Story Quest)']
  },
  {
    id: 'obsidian_caldera',
    name: 'Obsidian Caldera',
    shortName: 'Caldera',
    subtitle: '2nd Job Volcanic Endgame — Magma Hounds, Ash Sentinels & Infernal Behemoths',
    levelLabel: 'Combat Lv.30–40',
    kind: 'combat',
    accentColor: '#ef4444',
    mapX: 82,
    mapY: 11,
    activities: ['Lv.30+ 2nd Job Mythic Gear Drops', 'Infernal Behemoths & Ignis World Boss', 'Starlight Ore & Emberroot Herbs']
  }
];

export const WORLD_MAP_ZONE_MAP: Record<string, WorldMapZoneDef> = Object.fromEntries(
  WORLD_MAP_ZONES.map((z) => [z.id, z])
);

export const WORLD_MAP_EDGES: Array<[string, string]> = [
  ['valenhold', 'ironpeak'],
  ['valenhold', 'whisperwood'],
  ['valenhold', 'mirrorlake'],
  ['valenhold', 'meadows'],
  ['valenhold', 'ruins'],
  ['mirrorlake', 'starlight_cove'],
  ['mirrorlake', 'whisperwood'],
  ['meadows', 'ruins'],
  ['ruins', 'sunscorched_dunes'],
  ['ironpeak', 'frostpeak_summit'],
  ['sunscorched_dunes', 'frostpeak_summit'],
  ['frostpeak_summit', 'obsidian_caldera']
];

export const HOME_TELEPORT_COOLDOWN_MS = 90_000;
export const WAYSTONE_TRAVEL_COOLDOWN_MS = 12_000;
export const WAYSTONE_WILD_TRAVEL_COST_GOLD = 25;
