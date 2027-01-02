import type { MountId } from './types.js';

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
  signatureMountId: MountId;
  signatureDropIds: string[];
}

export const WORLD_BOSS_INITIAL_DELAY_MS = 15 * 60_000; // first world boss spawns 15 minutes after server start
export const WORLD_BOSS_INTERVAL_MS = 30 * 60_000; // spawns every 30 minutes
export const WORLD_BOSS_WARNING_MS = 60_000; // 60s realm-wide countdown before spawn
export const WORLD_BOSS_DURATION_MS = 6 * 60_000; // despawns after 6 minutes if undefeated
export const WORLD_BOSS_MOUNT_DROP_CHANCE = 0.08; // 8% signature mount for any contributor
export const WORLD_BOSS_TOP3_MOUNT_DROP_CHANCE = 0.16; // 16% for top 3 damage contributors

export const WORLD_BOSS_ROTATION: WorldBossScheduleEntry[] = [
  {
    templateId: 'wb_blightwood_elder',
    name: 'Elder Blightwood',
    title: 'Ancient Treant Sovereign',
    zoneId: 'meadows',
    zoneName: 'West Meadows & Old Mill',
    spawnX: 39,
    spawnY: 28,
    level: 18,
    accentColor: '#4ade80',
    rewardGold: 420,
    rewardXp: 3600,
    signatureMountId: 'reef_turtle',
    signatureDropIds: ['briarstalker_jerkin', 'emerald_band', 'signet_of_lutik']
  },
  {
    templateId: 'wb_goblin_warlord',
    name: 'Warlord Krag, Ironfang Sovereign',
    title: 'Ironfang Siege Overlord',
    zoneId: 'ironfang_fortress',
    zoneName: 'Ironfang Fortress',
    spawnX: 19,
    spawnY: 13,
    level: 36,
    accentColor: '#fb7185',
    rewardGold: 680,
    rewardXp: 8800,
    signatureMountId: 'arena_charger',
    signatureDropIds: [
      'warlord_ironfang_core',
      'warlord_ironfang_crown',
      'warlord_ironfang_warplate',
      'warlord_ironfang_mantle',
      'warlord_ironfang_signet'
    ]
  },
  {
    templateId: 'wb_ember_titan',
    name: 'Emberforged Titan',
    title: 'Colossus of the Ashen Rift',
    zoneId: 'ruins',
    zoneName: 'Ashen Ruins',
    spawnX: 12,
    spawnY: 10,
    level: 56,
    accentColor: '#fb923c',
    rewardGold: 950,
    rewardXp: 14500,
    signatureMountId: 'iron_ram',
    signatureDropIds: [
      'ashen_titan_core',
      'ashen_titan_crown',
      'ashen_titan_warplate',
      'ashen_titan_mantle',
      'ashen_titan_signet',
      'citadel_signet'
    ]
  },
  {
    templateId: 'wb_dune_colossus',
    name: 'Colossus of the Dunes',
    title: 'Sunfire Mirage Guardian',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunscorched Dunes',
    spawnX: 20,
    spawnY: 9,
    level: 78,
    accentColor: '#facc15',
    rewardGold: 1450,
    rewardXp: 24000,
    signatureMountId: 'sand_strider',
    signatureDropIds: ['sunfire_band', 'dune_sunhelm', 'sunsteel_grimoire', 'sunsteel_quiver']
  },
  {
    templateId: 'wb_glacier_leviathan',
    name: 'Glacier Leviathan',
    title: 'Frostcrown Apex Wyrm',
    zoneId: 'frostpeak_summit',
    zoneName: 'Frostpeak Summit',
    spawnX: 14,
    spawnY: 10,
    level: 98,
    accentColor: '#7dd3fc',
    rewardGold: 2100,
    rewardXp: 36000,
    signatureMountId: 'frost_stag',
    signatureDropIds: ['frostguard_cuirass', 'frostguard_helm', 'glacial_aegis', 'frostheart_amulet']
  },
  {
    templateId: 'wb_starlight_serpent',
    name: 'Astral Tide-Serpent',
    title: 'Starlight Shoals Sovereign',
    zoneId: 'starlight_shoals',
    zoneName: 'Starlight Shoals',
    spawnX: 26,
    spawnY: 18,
    level: 118,
    accentColor: '#c084fc',
    rewardGold: 2750,
    rewardXp: 46000,
    signatureMountId: 'rift_drake',
    signatureDropIds: [
      'astral_tideblade',
      'astral_tidestaff',
      'astral_tidebow',
      'starlight_sovereign_plate',
      'starlight_sovereign_ring'
    ]
  },
  {
    templateId: 'wb_caldera_wyrm',
    name: 'Ignis, Caldera Sovereign',
    title: 'Molten Heart Dragonlord',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera',
    spawnX: 16,
    spawnY: 10,
    level: 140,
    accentColor: '#ef4444',
    rewardGold: 3400,
    rewardXp: 58000,
    signatureMountId: 'magma_drake',
    signatureDropIds: [
      'dawnbreaker_hammer',
      'bloodreaver_greataxe',
      'cinderheart_scepter',
      'permafrost_orb_staff',
      'deadeye_siegebow',
      'nightveil_recurve',
      'caldera_magma_band'
    ]
  }
];

export const WORLD_BOSS_BY_TEMPLATE: Record<string, WorldBossScheduleEntry> = Object.fromEntries(
  WORLD_BOSS_ROTATION.map((entry) => [entry.templateId, entry])
);
