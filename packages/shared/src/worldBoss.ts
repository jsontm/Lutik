export interface WorldBossScheduleEntry {
  templateId: string;
  name: string;
  title: string;
  zoneId: string;
  zoneName: string;
  spawnX: number;
  spawnY: number;
  level: number;
  accentColor: string;
  rewardGold: number;
  rewardXp: number;
}

export const WORLD_BOSS_INITIAL_DELAY_MS = 15 * 60_000; // first world boss spawns 15 minutes after server start
export const WORLD_BOSS_INTERVAL_MS = 30 * 60_000; // spawns every 30 minutes
export const WORLD_BOSS_WARNING_MS = 60_000; // 60s realm-wide countdown before spawn
export const WORLD_BOSS_DURATION_MS = 6 * 60_000; // despawns after 6 minutes if undefeated
export const WORLD_BOSS_MOUNT_DROP_CHANCE = 0.08; // 8% Mythic Glacier Frost Stag for any contributor
export const WORLD_BOSS_TOP3_MOUNT_DROP_CHANCE = 0.16; // 16% for top 3 damage contributors

export const WORLD_BOSS_ROTATION: WorldBossScheduleEntry[] = [
  {
    templateId: 'wb_blightwood_elder',
    name: 'Elder Blightwood',
    title: 'Ancient Treant Sovereign',
    zoneId: 'meadows',
    zoneName: 'Whispering Meadows',
    spawnX: 20,
    spawnY: 10,
    level: 5,
    accentColor: '#4ade80',
    rewardGold: 180,
    rewardXp: 260
  },
  {
    templateId: 'wb_ember_titan',
    name: 'Emberforged Titan',
    title: 'Colossus of the Ashen Rift',
    zoneId: 'ruins',
    zoneName: 'Ashen Ruins',
    spawnX: 12,
    spawnY: 10,
    level: 8,
    accentColor: '#fb923c',
    rewardGold: 280,
    rewardXp: 420
  },
  {
    templateId: 'wb_dune_colossus',
    name: 'Colossus of the Dunes',
    title: 'Sunfire Mirage Guardian',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunscorched Dunes',
    spawnX: 20,
    spawnY: 9,
    level: 18,
    accentColor: '#facc15',
    rewardGold: 390,
    rewardXp: 1200
  },
  {
    templateId: 'wb_glacier_leviathan',
    name: 'Glacier Leviathan',
    title: 'Frostcrown Apex Wyrm',
    zoneId: 'frostpeak_summit',
    zoneName: 'Frostpeak Summit',
    spawnX: 14,
    spawnY: 10,
    level: 28,
    accentColor: '#7dd3fc',
    rewardGold: 520,
    rewardXp: 1900
  },
  {
    templateId: 'wb_caldera_wyrm',
    name: 'Ignis, Caldera Sovereign',
    title: 'Molten Heart Dragonlord',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera',
    spawnX: 16,
    spawnY: 10,
    level: 38,
    accentColor: '#ef4444',
    rewardGold: 780,
    rewardXp: 2800
  }
];

export const WORLD_BOSS_BY_TEMPLATE: Record<string, WorldBossScheduleEntry> = Object.fromEntries(
  WORLD_BOSS_ROTATION.map((entry) => [entry.templateId, entry])
);
