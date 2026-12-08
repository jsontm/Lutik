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
    id: 'ironpeak',
    name: 'Ironpeak Quarry',
    shortName: 'Ironpeak',
    subtitle: 'Safe Mining Crags & Master Smithing Anvil',
    levelLabel: 'Safe • Mining',
    kind: 'skilling',
    accentColor: '#fb923c',
    mapX: 24,
    mapY: 16,
    activities: ['Mining (Copper → Starlight)', 'Furnace & Anvil Smithing', 'Master Miner Torin']
  },
  {
    id: 'whisperwood',
    name: 'Whisperwood Grove',
    shortName: 'Whisperwood',
    subtitle: 'Safe Timber Clearing & Forestry Camp',
    levelLabel: 'Safe • Woodcut',
    kind: 'skilling',
    accentColor: '#6ee787',
    mapX: 74,
    mapY: 16,
    activities: ['Woodcutting (Oak → Elderwood)', 'Forester Rowan', 'Campfire Cooking']
  },
  {
    id: 'mirrorlake',
    name: 'Mirrorlake Shores',
    shortName: 'Mirrorlake',
    subtitle: 'Peaceful Fishing Piers & Lakeside Hearth',
    levelLabel: 'Safe • Fishing',
    kind: 'skilling',
    accentColor: '#38bdf8',
    mapX: 18,
    mapY: 50,
    activities: ['Fishing (Shallow → Deep)', 'Old Barnaby the Angler', 'Lakeside Campfire']
  },
  {
    id: 'valenhold',
    name: 'Valenhold Haven',
    shortName: 'Valenhold',
    subtitle: 'Central Sanctuary Capital • Forge, Bank, Slayer & PQ',
    levelLabel: 'Safe Capital',
    kind: 'town',
    accentColor: '#facc15',
    mapX: 50,
    mapY: 50,
    activities: ['Starlight Forge', '60-Slot Bank Vault', 'Vex Slayer Master', 'Party Quests & Rifts']
  },
  {
    id: 'meadows',
    name: 'Whispering Meadows',
    shortName: 'Meadows',
    subtitle: 'Open Hunting Grounds — Slimes, Boars, Spiders & Wolves',
    levelLabel: 'Combat Lv.1–4',
    kind: 'combat',
    accentColor: '#86efac',
    mapX: 82,
    mapY: 50,
    activities: ['Emerald Slimes & Wild Boars', 'Briar Spiders & Timber Wolves', 'Goblin Scouts']
  },
  {
    id: 'starlight_cove',
    name: 'Starlight Cove',
    shortName: 'Starlight Cove',
    subtitle: 'Sealed Lunar Lagoon & 0%-Burn Consecrated Hearth',
    levelLabel: 'Safe • Quest',
    kind: 'skilling',
    accentColor: '#c084fc',
    mapX: 22,
    mapY: 84,
    activities: ['Moonfin & Starlight Salmon', '0% Burn Consecrated Hearth'],
    requiresQuestUnlock: 'zone_starlight_cove'
  },
  {
    id: 'ruins',
    name: 'Ashen Ruins',
    shortName: 'Ashen Ruins',
    subtitle: 'High-Danger Ancient Ruins — Skeletons, Imps & Golems',
    levelLabel: 'Combat Lv.5–8',
    kind: 'combat',
    accentColor: '#f87171',
    mapX: 74,
    mapY: 84,
    activities: ['Crypt Skeletons & Bone Archers', 'Ember Imps & Iron Golems', 'High-Rarity Drops']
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
  ['meadows', 'ruins']
];

export const HOME_TELEPORT_COOLDOWN_MS = 90_000;
export const WAYSTONE_TRAVEL_COOLDOWN_MS = 12_000;
export const WAYSTONE_WILD_TRAVEL_COST_GOLD = 25;
