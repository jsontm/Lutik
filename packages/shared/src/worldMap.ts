import type { QuestUnlockId } from './types.js';
import { getParentOverworldZone } from './zoneMetadata.js';

export interface WorldMapRegionBorderExit {
  targetRegionId: string;
  targetZoneId: string;
  fromZoneId: string;
  label: string;
  /** Direction arrow hint (e.g. '↑', '←', '↓', '↘', '→', '↗') */
  arrow: string;
  /** Percentage coordinates (0..100) on this region's Layer 2 canvas */
  x: number;
  y: number;
  isSea?: boolean;
}

export interface WorldMapRegionDef {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  levelLabel: string;
  eraLabel: string;
  accentColor: string;
  /** Percentage coordinates (0..100) on the Layer 1 Continent Atlas */
  continentX: number;
  continentY: number;
  /** Ordered zone IDs belonging to this Region */
  zoneIds: string[];
  /**
   * Optional uniform square % crop window into the Continent parchment map
   * (preserves exact 1312:720 aspect ratio). Omitted when a bespoke region painting is used.
   */
  cropBox?: { x0: number; y0: number; span: number };
  /** True when this region has dedicated hand-painted parchment artwork */
  hasCustomArtwork?: boolean;
  /** Clickable border signposts leading into neighboring Regions on Layer 2 */
  borderExits: WorldMapRegionBorderExit[];
}

export interface WorldMapZoneDef {
  id: string;
  name: string;
  shortName: string;
  subtitle: string;
  levelLabel: string;
  era?: number;
  kind: 'town' | 'skilling' | 'combat';
  accentColor: string;
  /** Parent Region ID for the 3-layer hierarchical atlas */
  regionId: string;
  /** Percentage coordinates (0..100) on the Continent parchment map */
  mapX: number;
  mapY: number;
  /** Percentage coordinates (0..100) on this zone's Layer 2 Regional Parchment Map */
  regionX: number;
  regionY: number;
  activities: string[];
  requiresQuestUnlock?: QuestUnlockId;
}

export interface ZoneSubAreaDef {
  id: string;
  zoneId: string;
  name: string;
  /** Tile coordinates inside OVERWORLD_BLUEPRINTS[zoneId].map */
  x: number;
  y: number;
  /** Approximate tile radius for resolving a player's nearest named sub-area */
  radius: number;
  /** Optional short badge/tag shown in search results */
  tag?: string;
}

export const WORLD_MAP_REGIONS: WorldMapRegionDef[] = [
  {
    id: 'heartland_valleys',
    name: 'Heartland Valleys',
    shortName: 'Heartland',
    subtitle: '9 Interconnected Era 1 Maps — Valenhold, Safe Camps, Meadows, Sunbrook, Deep Shafts, Briarwood & Blightwood',
    levelLabel: 'Safe • Lv.1–18',
    eraLabel: 'Era 1',
    accentColor: '#facc15',
    continentX: 49,
    continentY: 47,
    zoneIds: [
      'valenhold',
      'mirrorlake',
      'ironpeak',
      'ironpeak_depths',
      'whisperwood',
      'meadows',
      'sunbrook_crossing',
      'briarwood_thicket',
      'blightwood_glade'
    ],
    hasCustomArtwork: true,
    borderExits: [
      {
        targetRegionId: 'frostpeak_reaches',
        targetZoneId: 'frostpeak_summit',
        fromZoneId: 'ironpeak',
        label: 'Frostpeak Reaches',
        arrow: '↑',
        x: 37,
        y: 6.5
      },
      {
        targetRegionId: 'starlight_sea',
        targetZoneId: 'starlight_cove',
        fromZoneId: 'mirrorlake',
        label: 'Starlight Sea',
        arrow: '←',
        x: 11.5,
        y: 78,
        isSea: true
      },
      {
        targetRegionId: 'ashen_borderlands',
        targetZoneId: 'ruins',
        fromZoneId: 'valenhold',
        label: 'Ashen Borderlands',
        arrow: '↓',
        x: 32.5,
        y: 91
      },
      {
        targetRegionId: 'frontier_crypts',
        targetZoneId: 'goblin_outpost',
        fromZoneId: 'briarwood_thicket',
        label: 'Frontier & Crypts',
        arrow: '↘',
        x: 87.5,
        y: 89.5
      }
    ]
  },
  {
    id: 'frontier_crypts',
    name: 'Frontier & Crypts',
    shortName: 'Frontier',
    subtitle: '6 Interconnected Era 2 Zones — Frontier Bastion Hub, Timberlands, Goblin Outpost, Bonechill Barrows, Sunken Catacombs & Ironfang Fortress',
    levelLabel: 'Safe • Lv.21–40',
    eraLabel: 'Era 2',
    accentColor: '#a3e635',
    continentX: 66,
    continentY: 67,
    zoneIds: [
      'goblin_outpost',
      'frontier_outpost',
      'ironfang_timberlands',
      'bonechill_barrows',
      'ironfang_fortress',
      'sunken_catacombs'
    ],
    cropBox: { x0: 45, y0: 48, span: 42 },
    borderExits: [
      {
        targetRegionId: 'heartland_valleys',
        targetZoneId: 'briarwood_thicket',
        fromZoneId: 'goblin_outpost',
        label: 'Heartland Valleys',
        arrow: '↑',
        x: 54,
        y: 12
      },
      {
        targetRegionId: 'ashen_borderlands',
        targetZoneId: 'ruins',
        fromZoneId: 'sunken_catacombs',
        label: 'Ashen Borderlands',
        arrow: '←',
        x: 11,
        y: 52
      }
    ]
  },
  {
    id: 'ashen_borderlands',
    name: 'Ashen Borderlands',
    shortName: 'Ashen Lands',
    subtitle: 'Scorched Warfront Ruins, Emberforged Titan & Cursed Citadel',
    levelLabel: 'Lv.41–60',
    eraLabel: 'Era 3',
    accentColor: '#f87171',
    continentX: 42,
    continentY: 80,
    zoneIds: ['ruins', 'ashen_citadel'],
    cropBox: { x0: 20, y0: 54, span: 44 },
    borderExits: [
      {
        targetRegionId: 'heartland_valleys',
        targetZoneId: 'valenhold',
        fromZoneId: 'ruins',
        label: 'Heartland Valleys',
        arrow: '↑',
        x: 64,
        y: 12
      },
      {
        targetRegionId: 'frontier_crypts',
        targetZoneId: 'sunken_catacombs',
        fromZoneId: 'ruins',
        label: 'Frontier & Crypts',
        arrow: '→',
        x: 87,
        y: 37
      },
      {
        targetRegionId: 'sunscorched_desert',
        targetZoneId: 'sunscorched_dunes',
        fromZoneId: 'ashen_citadel',
        label: 'Sunscorched Desert',
        arrow: '→',
        x: 87,
        y: 72
      }
    ]
  },
  {
    id: 'sunscorched_desert',
    name: 'Sunscorched Desert',
    shortName: 'Desert',
    subtitle: 'Golden Oasis Dunes, Ancient Pyramid & Red-Sand Mirage Canyon',
    levelLabel: 'Lv.61–80',
    eraLabel: 'Era 4',
    accentColor: '#f59e0b',
    continentX: 80,
    continentY: 81,
    zoneIds: ['sunscorched_dunes', 'mirage_canyon'],
    cropBox: { x0: 55, y0: 57, span: 43 },
    borderExits: [
      {
        targetRegionId: 'ashen_borderlands',
        targetZoneId: 'ashen_citadel',
        fromZoneId: 'sunscorched_dunes',
        label: 'Ashen Borderlands',
        arrow: '←',
        x: 11,
        y: 56
      }
    ]
  },
  {
    id: 'frostpeak_reaches',
    name: 'Frostpeak Reaches',
    shortName: 'Frostpeak',
    subtitle: 'Snowy Alpine Crags, Frost Yetis & Glacier Dragon Ridge',
    levelLabel: 'Lv.81–100',
    eraLabel: 'Era 5',
    accentColor: '#7dd3fc',
    continentX: 33,
    continentY: 18,
    zoneIds: ['frostpeak_summit', 'glacier_ridge'],
    cropBox: { x0: 8, y0: 1, span: 48 },
    borderExits: [
      {
        targetRegionId: 'heartland_valleys',
        targetZoneId: 'ironpeak',
        fromZoneId: 'frostpeak_summit',
        label: 'Heartland Valleys',
        arrow: '↓',
        x: 39,
        y: 82
      },
      {
        targetRegionId: 'obsidian_caldera',
        targetZoneId: 'obsidian_caldera',
        fromZoneId: 'glacier_ridge',
        label: 'Obsidian Caldera',
        arrow: '→',
        x: 90,
        y: 44
      }
    ]
  },
  {
    id: 'starlight_sea',
    name: 'Starlight Sea',
    shortName: 'Starlight Sea',
    subtitle: 'Crescent Lunar Sanctuary & Starlight Shoals Combat Reef (Lv.101–120)',
    levelLabel: 'Safe • Lv.101–120',
    eraLabel: 'Era 6',
    accentColor: '#c084fc',
    continentX: 19,
    continentY: 71,
    zoneIds: ['starlight_cove', 'starlight_shoals'],
    cropBox: { x0: 3, y0: 46, span: 46 },
    borderExits: [
      {
        targetRegionId: 'heartland_valleys',
        targetZoneId: 'mirrorlake',
        fromZoneId: 'starlight_cove',
        label: 'Heartland Valleys',
        arrow: '↗',
        x: 61,
        y: 18,
        isSea: true
      }
    ]
  },
  {
    id: 'obsidian_caldera',
    name: 'Obsidian Caldera',
    shortName: 'Caldera',
    subtitle: 'Volcanic Rim, Ignis World Boss Arena & Infernal Core',
    levelLabel: 'Lv.121–140',
    eraLabel: 'Era 7',
    accentColor: '#f97316',
    continentX: 73,
    continentY: 21,
    zoneIds: ['obsidian_caldera', 'caldera_core'],
    cropBox: { x0: 50, y0: 2, span: 46 },
    borderExits: [
      {
        targetRegionId: 'frostpeak_reaches',
        targetZoneId: 'glacier_ridge',
        fromZoneId: 'obsidian_caldera',
        label: 'Frostpeak Reaches',
        arrow: '←',
        x: 11,
        y: 38
      }
    ]
  }
];

export const WORLD_MAP_REGION_MAP: Record<string, WorldMapRegionDef> = Object.fromEntries(
  WORLD_MAP_REGIONS.map((r) => [r.id, r])
);

export const WORLD_MAP_CONTINENT_NAME = 'Lutik';

export const WORLD_MAP_REGION_EDGES: Array<[string, string]> = [
  ['heartland_valleys', 'frostpeak_reaches'],
  ['frostpeak_reaches', 'obsidian_caldera'],
  ['heartland_valleys', 'starlight_sea'],
  ['heartland_valleys', 'frontier_crypts'],
  ['heartland_valleys', 'ashen_borderlands'],
  ['frontier_crypts', 'ashen_borderlands'],
  ['ashen_borderlands', 'sunscorched_desert']
];

/**
 * Seamless touching territory polygons for each Continent Region in native
 * lutik-world-map.webp coordinates (1312×720, framed inside x:18..1294, y:18..702).
 * Adjacent regions share exact frontier vertices so the whole continent is cleanly partitioned.
 */
export const WORLD_MAP_REGION_POLYGONS: Record<string, Array<[number, number]>> = {
  frostpeak_reaches: [
    [18, 18],
    [750, 18],
    [752, 112],
    [696, 224],
    [576, 198],
    [488, 206],
    [370, 208],
    [195, 212],
    [18, 240]
  ],
  obsidian_caldera: [
    [750, 18],
    [1294, 18],
    [1294, 246],
    [1105, 240],
    [955, 248],
    [825, 234],
    [696, 224],
    [752, 112]
  ],
  heartland_valleys: [
    [18, 240],
    [195, 212],
    [370, 208],
    [488, 206],
    [576, 198],
    [696, 224],
    [825, 234],
    [955, 248],
    [1105, 240],
    [1294, 246],
    [1294, 464],
    [1195, 466],
    [1084, 472],
    [976, 442],
    [918, 408],
    [848, 392],
    [802, 424],
    [748, 444],
    [668, 456],
    [582, 464],
    [482, 476],
    [406, 502],
    [344, 466],
    [275, 444],
    [160, 436],
    [18, 434]
  ],
  starlight_sea: [
    [18, 434],
    [160, 436],
    [275, 444],
    [344, 466],
    [406, 502],
    [398, 576],
    [382, 702],
    [18, 702]
  ],
  ashen_borderlands: [
    [406, 502],
    [482, 476],
    [582, 464],
    [668, 456],
    [678, 534],
    [748, 588],
    [760, 702],
    [382, 702],
    [398, 576]
  ],
  frontier_crypts: [
    [668, 456],
    [748, 444],
    [802, 424],
    [848, 392],
    [918, 408],
    [976, 442],
    [1084, 472],
    [952, 524],
    [845, 558],
    [748, 588],
    [678, 534]
  ],
  sunscorched_desert: [
    [748, 588],
    [845, 558],
    [952, 524],
    [1084, 472],
    [1195, 466],
    [1294, 464],
    [1294, 702],
    [760, 702]
  ]
};

export const WORLD_MAP_ZONES: WorldMapZoneDef[] = [
  // North Alpine Reaches (Era 5, Lv.81–100) & Northeast Volcanic Caldera (Era 7, Lv.121–140)
  {
    id: 'frostpeak_summit',
    name: 'Frostpeak Summit',
    shortName: 'Frostpeak',
    subtitle: 'Era 5 Alpine Crags — Frost Yetis, Berserkers & Glacier Wyrms',
    levelLabel: 'Lv.81–90',
    era: 5,
    kind: 'combat',
    accentColor: '#7dd3fc',
    regionId: 'frostpeak_reaches',
    mapX: 21,
    mapY: 20,
    regionX: 27.1,
    regionY: 39.6,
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
    regionId: 'frostpeak_reaches',
    mapX: 44,
    mapY: 18,
    regionX: 75.0,
    regionY: 35.4,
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
    regionId: 'obsidian_caldera',
    mapX: 67,
    mapY: 24,
    regionX: 37.0,
    regionY: 47.8,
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
    regionId: 'obsidian_caldera',
    mapX: 78,
    mapY: 17,
    regionX: 60.9,
    regionY: 32.6,
    activities: ['Era 7 • Infernal Behemoth Bosses (Lv.138)', 'Apex Caldera Mythic Drops', 'Core Starlight Ore Vein']
  },

  // Northern Foothills, Deep Caverns, Timberlands & River Valleys (Heartland Valleys — Era 1)
  {
    id: 'ironpeak',
    name: 'Ironpeak Quarry',
    shortName: 'Ironpeak',
    subtitle: 'Safe Mining Crags, Blast Smelter, Forge & Deep Shaft Entrance',
    levelLabel: 'Safe • Mining',
    era: 1,
    kind: 'skilling',
    accentColor: '#fb923c',
    regionId: 'heartland_valleys',
    mapX: 27,
    mapY: 36,
    regionX: 21.5,
    regionY: 20.5,
    activities: ['Safe Mining (Copper → Obsidian)', 'Blast Smelter & Quarry Forge', 'East Mine Tunnel to Deep Shafts (Lv.10–15)']
  },
  {
    id: 'ironpeak_depths',
    name: 'Ironpeak Deep Shafts',
    shortName: 'Deep Shafts',
    subtitle: 'Era 1 Wild Subterranean Cavern — Rich Mithril/Iron Vaults, Crystal Pool & Rune Shafts',
    levelLabel: 'Lv.10–15',
    era: 1,
    kind: 'combat',
    accentColor: '#f59e0b',
    regionId: 'heartland_valleys',
    mapX: 37,
    mapY: 35,
    regionX: 37.5,
    regionY: 34,
    activities: ['Wild Mithril, Deep Iron & Starlight Crystal', 'Crystal Pool Spear Fishing & 2 Rune Monoliths', 'Cavern Spiders, Wolves & Moss Trolls (Lv.10–15)']
  },
  {
    id: 'whisperwood',
    name: 'Whisperwood Grove',
    shortName: 'Whisperwood',
    subtitle: 'Safe Sunlit Timberlands, Woodland Stream, Rowan’s Camp & Tier 2 Hearth',
    levelLabel: 'Safe • Woodcut',
    era: 1,
    kind: 'skilling',
    accentColor: '#6ee787',
    regionId: 'heartland_valleys',
    mapX: 47,
    mapY: 33,
    regionX: 52,
    regionY: 20.5,
    activities: ['Safe Woodcutting (Oak → Ancient Elderwood)', 'Stream Fly Fishing & Sunleaf/Moonpetal/Emberroot', 'East Trail to Sunbrook & West Trail to Deep Shafts']
  },
  {
    id: 'sunbrook_crossing',
    name: 'Sunbrook Crossing',
    shortName: 'Sunbrook',
    subtitle: 'Era 1 Winding River Valley & Orchards — Multi-Skill Fishing, Ore Bluffs & Timber',
    levelLabel: 'Lv.4–10',
    era: 1,
    kind: 'combat',
    accentColor: '#34d399',
    regionId: 'heartland_valleys',
    mapX: 59,
    mapY: 35,
    regionX: 76.5,
    regionY: 26.5,
    activities: ['S-Curving Sunbrook River (Fly & Rod Pools)', 'Northern Copper/Iron Bluff & Orchard Birch/Willow', 'Slimes, Wild Boars & Briar Spiders (Lv.4–10)']
  },

  // Central Heartland Valleys (Era 1, Lv.1–18)
  {
    id: 'mirrorlake',
    name: 'Mirrorlake Shores',
    shortName: 'Mirrorlake',
    subtitle: 'Era 1 Expansive Crescent Lake, 4 Fishing Piers & Tier 2 Brick Kitchen',
    levelLabel: 'Safe • Fishing',
    era: 1,
    kind: 'skilling',
    accentColor: '#38bdf8',
    regionId: 'heartland_valleys',
    mapX: 30,
    mapY: 53,
    regionX: 21.5,
    regionY: 59,
    activities: ['7 Fishing Spots (Net, Rod, Fly, Spear & Harpoon)', 'Old Barnaby & Tier 2 Lakeside Brick Kitchen', 'Shoreline Willow, Sunleaf & Moonpetal Herbs']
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
    regionId: 'heartland_valleys',
    mapX: 50,
    mapY: 49,
    regionX: 44,
    regionY: 56.5,
    activities: ['1st Job (Lv.10) & 2nd Job (Lv.30) Class Halls', 'Grand Forge, Royal Bank & Grand Library', 'Grand Exchange, Pets & Vex Slayer']
  },
  {
    id: 'meadows',
    name: 'Whispering Meadows',
    shortName: 'Meadows',
    subtitle: 'Era 1 Sprawling Heartland Valley — Slime Shallows, Old Mill & Boar Wallows',
    levelLabel: 'Lv.1–8',
    era: 1,
    kind: 'combat',
    accentColor: '#86efac',
    regionId: 'heartland_valleys',
    mapX: 64,
    mapY: 44,
    regionX: 70.5,
    regionY: 57.5,
    activities: ['Slime Shallows & Clover Glade (Lv.1)', 'Tuskroot Boar Wallows (Lv.5) & Brook Fishing', 'Roads to Sunbrook (N), Briarwood (E) & Blightwood (SE)']
  },
  {
    id: 'briarwood_thicket',
    name: 'Briarwood Thicket',
    shortName: 'Briarwood',
    subtitle: 'Era 1 Deep Woodland — Spider Hollow, Wolf Ridge, Moss Trolls & Wild Resources',
    levelLabel: 'Lv.9–16',
    era: 1,
    kind: 'combat',
    accentColor: '#4ade80',
    regionId: 'heartland_valleys',
    mapX: 77,
    mapY: 51,
    regionX: 89.5,
    regionY: 61.5,
    activities: ['Spiders (Lv.9), Wolves (Lv.12) & Trolls (Lv.16)', 'Wild Elderwoods, Spring Spear Pool & Ridge Mithril', 'South Roads to Blightwood (SW) & Goblin Outpost (SE)']
  },
  {
    id: 'blightwood_glade',
    name: 'Blightwood Glade',
    shortName: 'Blightwood',
    subtitle: 'Era 1 Ancient Ruin Hollow — Standing Stone Ring, Deep Moat & High-Value Timber/Runes',
    levelLabel: 'Lv.13–18',
    era: 1,
    kind: 'combat',
    accentColor: '#a78bfa',
    regionId: 'heartland_valleys',
    mapX: 66,
    mapY: 56,
    regionX: 65.5,
    regionY: 84,
    activities: ['Gnarled Elderwoods, 2 Rune Monoliths & Emberroot', 'Ancient Moat Harpoon Deep (Lv.5 Fishing)', 'Outer Wolf Ring & Sanctum Moss Trolls (Lv.13–18)']
  },

  // Western Archipelago (Era 6) & Southern Frontier / Crypts / Ashen Warfront (Eras 2–3)
  {
    id: 'starlight_cove',
    name: 'Starlight Cove',
    shortName: 'Starlight Cove',
    subtitle: 'Era 6 Lunar Sanctuary • Deep Waters & 0%-Burn Consecrated Hearth',
    levelLabel: 'Safe • Era 6',
    era: 6,
    kind: 'skilling',
    accentColor: '#c084fc',
    regionId: 'starlight_sea',
    mapX: 19,
    mapY: 71,
    regionX: 34.8,
    regionY: 54.3,
    activities: ['Moonfin & Starlight Salmon', '0% Burn Consecrated Hearth', 'West Pier to Starlight Shoals (Lv.101–120)'],
    requiresQuestUnlock: 'zone_starlight_cove'
  },
  {
    id: 'starlight_shoals',
    name: 'Starlight Shoals',
    shortName: 'Shoals',
    subtitle: 'Era 6 Astral Reef — Tidal Stalkers, Abyssal Tidecallers & Astral Leviathan Guards',
    levelLabel: 'Lv.101–120',
    era: 6,
    kind: 'combat',
    accentColor: '#a855f7',
    regionId: 'starlight_sea',
    mapX: 10,
    mapY: 82,
    regionX: 15.2,
    regionY: 78.3,
    activities: ['Era 6 • Stalkers (Lv.104), Tidecallers (Lv.110) & Guards (Lv.116)', 'Astral Tide-Serpent World Boss (Lv.118)', 'Starlight Sovereign Gear & Starlight Ore'],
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
    regionId: 'ashen_borderlands',
    mapX: 46,
    mapY: 75,
    regionX: 59.1,
    regionY: 47.7,
    activities: ['Era 3 • Orc Marauders (Lv.42) & Ember Imps (Lv.47)', 'Emberforged Titan World Boss (Lv.56)', 'South Gate to Ashen Citadel (Lv.51–60)']
  },
  {
    id: 'sunken_catacombs',
    name: 'Sunken Catacombs',
    shortName: 'Catacombs',
    subtitle: 'Era 2 Undead Crypts — Skeletons, Wraiths, Necromancers & Bone Archers',
    levelLabel: 'Lv.31–40',
    era: 2,
    kind: 'combat',
    accentColor: '#cbd5e1',
    regionId: 'frontier_crypts',
    mapX: 56,
    mapY: 70,
    regionX: 25.0,
    regionY: 42.0,
    activities: ['Era 2 • 2nd Job (Lv.30+) Undead Crypts', 'Sealed Bone Reliquary Lair (Lv.35–40)', 'West Passage to Ashen Ruins (Lv.41–50)']
  },
  {
    id: 'goblin_outpost',
    name: 'Goblin Outpost',
    shortName: 'Goblin Camp',
    subtitle: 'Era 2 Raider Stockade — Goblin Footmen, Bruisers, Shamans & War-Tunnel Lair',
    levelLabel: 'Lv.21–30',
    era: 2,
    kind: 'combat',
    accentColor: '#a3e635',
    regionId: 'frontier_crypts',
    mapX: 74,
    mapY: 63,
    regionX: 50.0,
    regionY: 32.0,
    activities: ['Era 2 • Hub Bounty Board & Captain Dren', 'Goblin War-Tunnel Lair (Lv.24–28)', 'East Gate to Frontier Bastion (Safe Hub)']
  },
  {
    id: 'frontier_outpost',
    name: 'Frontier Bastion',
    shortName: 'Bastion',
    subtitle: 'Era 2 Safe Garrison Hub — Royal Vault, Field Foundry, Iron Mug Tavern & PQ Command',
    levelLabel: 'Safe • Era 2',
    era: 2,
    kind: 'town',
    accentColor: '#facc15',
    regionId: 'frontier_crypts',
    mapX: 84,
    mapY: 60,
    regionX: 76.0,
    regionY: 32.0,
    activities: ['Safe Hub • Vaultkeeper Holt & Tier 3 Field Foundry', 'The Iron Mug Mess Hall (Shop + Tier 2 Kitchen)', 'Ironfang Warfront 6-Zone PQ (Lv.26–36)']
  },
  {
    id: 'ironfang_timberlands',
    name: 'Ironfang Timberlands',
    shortName: 'Timberlands',
    subtitle: 'Era 2 Frontier Wilds — Direwolves, Grizzlies, Sappers, Mithril Bluffs & Trout River',
    levelLabel: 'Lv.22–30',
    era: 2,
    kind: 'combat',
    accentColor: '#4ade80',
    regionId: 'frontier_crypts',
    mapX: 91,
    mapY: 69,
    regionX: 78.0,
    regionY: 62.0,
    activities: ['Era 2 • Willow/Elderwood, Mithril & Spear Fishing', 'Collapsed Ironfang Drift Lair (Lv.27–32)', 'West Road to Ironfang Fortress (Lv.33–40)']
  },
  {
    id: 'bonechill_barrows',
    name: 'Bonechill Barrows',
    shortName: 'Barrows',
    subtitle: 'Era 2 Misty Tombs — Barrow Ghouls, Crypt Wraiths, Necromancers & Gargoyles',
    levelLabel: 'Lv.31–38',
    era: 2,
    kind: 'combat',
    accentColor: '#94a3b8',
    regionId: 'frontier_crypts',
    mapX: 62,
    mapY: 79,
    regionX: 46.0,
    regionY: 58.0,
    activities: ['Era 2 • Gravewarden Orla & Barrow Rune Monolith', 'Mithril Cairns & Emberroot Patches', 'South Gate to Ironfang Fortress (Lv.33–40)']
  },
  {
    id: 'ironfang_fortress',
    name: 'Ironfang Fortress',
    shortName: 'Fortress',
    subtitle: 'Era 2 Apex Siege Keep — Siegebreakers, Warhounds, Legionnaires & Warlord Krag World Boss',
    levelLabel: 'Lv.33–40',
    era: 2,
    kind: 'combat',
    accentColor: '#fb7185',
    regionId: 'frontier_crypts',
    mapX: 82,
    mapY: 71,
    regionX: 54.0,
    regionY: 82.0,
    activities: ['Era 2 World Boss • Warlord Krag (Lv.36)', 'Warlord Ironfang Core & Apex Mithril Veins', 'Elites: Warhounds, Legionnaires & Reavers (Lv.35–39)']
  },

  // Far South Citadel (Era 3) & Sunscorched Desert Cape (Era 4, Lv.61–80)
  {
    id: 'ashen_citadel',
    name: 'Ashen Citadel',
    shortName: 'Citadel',
    subtitle: 'Era 3 Cursed Sanctum Keep — Crypt Dreadblades & Iron Golems',
    levelLabel: 'Lv.51–60',
    era: 3,
    kind: 'combat',
    accentColor: '#c084fc',
    regionId: 'ashen_borderlands',
    mapX: 36,
    mapY: 84,
    regionX: 36.4,
    regionY: 68.2,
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
    regionId: 'sunscorched_desert',
    mapX: 72,
    mapY: 76,
    regionX: 39.5,
    regionY: 44.2,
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
    regionId: 'sunscorched_desert',
    mapX: 86,
    mapY: 85,
    regionX: 72.1,
    regionY: 65.1,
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
  // Heartland Valleys Multi-Map Exploration & Skilling Loops (Era 1, Lv.1–18)
  ['ironpeak', 'ironpeak_depths'],
  ['ironpeak_depths', 'whisperwood'],
  ['whisperwood', 'sunbrook_crossing'],
  ['meadows', 'sunbrook_crossing'],
  ['sunbrook_crossing', 'briarwood_thicket'],
  ['meadows', 'briarwood_thicket'],
  ['meadows', 'blightwood_glade'],
  ['briarwood_thicket', 'blightwood_glade'],
  // Western Fishing & Secret Cove Spur (Era 6)
  ['mirrorlake', 'starlight_cove'],
  ['starlight_cove', 'starlight_shoals'],
  // Frontier & Crypts Multi-Map Network (Era 2, Lv.21–40)
  ['briarwood_thicket', 'goblin_outpost'],
  ['goblin_outpost', 'frontier_outpost'],
  ['goblin_outpost', 'bonechill_barrows'],
  ['goblin_outpost', 'sunken_catacombs'],
  ['frontier_outpost', 'ironfang_timberlands'],
  ['ironfang_timberlands', 'ironfang_fortress'],
  ['bonechill_barrows', 'sunken_catacombs'],
  ['bonechill_barrows', 'ironfang_fortress'],
  ['sunken_catacombs', 'ruins'],
  // Southern Midgame & Desert Frontier Chain (Eras 3–4, Lv.41–80)
  ['ruins', 'ashen_citadel'],
  ['ashen_citadel', 'sunscorched_dunes'],
  ['sunscorched_dunes', 'mirage_canyon'],
  // Northern Alpine & Volcanic Endgame Chain (Eras 5–7, Lv.81–140)
  ['ironpeak', 'frostpeak_summit'],
  ['frostpeak_summit', 'glacier_ridge'],
  ['glacier_ridge', 'obsidian_caldera'],
  ['obsidian_caldera', 'caldera_core']
];

/** Named landmarks / sub-areas inside each overworld zone for Layer 3 Zone Maps & Atlas Search */
export const ZONE_SUB_AREAS: ZoneSubAreaDef[] = [
  // Valenhold Haven (44x32)
  { id: 'val_plaza', zoneId: 'valenhold', name: 'Grand Plaza', x: 22, y: 16, radius: 5, tag: 'Town' },
  { id: 'val_bank', zoneId: 'valenhold', name: 'Royal Bank', x: 9, y: 12, radius: 5, tag: 'Bank' },
  { id: 'val_forge', zoneId: 'valenhold', name: 'Grand Forge', x: 14, y: 6, radius: 5, tag: 'Smithing' },
  { id: 'val_hall', zoneId: 'valenhold', name: "Adventurers' Hall", x: 21, y: 5, radius: 5, tag: 'Dungeons' },
  { id: 'val_sanctuary', zoneId: 'valenhold', name: 'Sanctuary Garden', x: 30, y: 7, radius: 5, tag: 'Herblore' },
  { id: 'val_arcane', zoneId: 'valenhold', name: 'Arcane Spire', x: 38, y: 6, radius: 5, tag: 'Mage & Slayer' },
  { id: 'val_pets', zoneId: 'valenhold', name: 'Pet Sanctuary', x: 6, y: 21, radius: 5, tag: 'Pets & Mounts' },
  { id: 'val_harbor', zoneId: 'valenhold', name: 'Harbor Cove', x: 7, y: 27, radius: 5, tag: 'Fishing' },
  { id: 'val_exchange', zoneId: 'valenhold', name: 'Market Square', x: 26, y: 24, radius: 5, tag: 'Exchange' },
  { id: 'val_library', zoneId: 'valenhold', name: 'Grand Library', x: 29, y: 29, radius: 4, tag: 'Bestiary' },
  { id: 'val_fortress', zoneId: 'valenhold', name: "Knight's Fortress", x: 36, y: 21, radius: 5, tag: 'Knight Hall' },
  { id: 'val_archery', zoneId: 'valenhold', name: 'Archery Tower', x: 39, y: 27, radius: 4, tag: 'Ranger Hall' },

  // Whispering Meadows (68x46)
  { id: 'mea_quarry', zoneId: 'meadows', name: 'Hidden Copper Quarry', x: 6, y: 4, radius: 6, tag: 'Lv.1 Copper Quarry' },
  { id: 'mea_clover', zoneId: 'meadows', name: 'Clover Glade', x: 16, y: 11, radius: 12, tag: 'Lv.1 Slimes' },
  { id: 'mea_slime_pond', zoneId: 'meadows', name: 'Slime Pond', x: 14, y: 35, radius: 11, tag: 'Fishing & Slimes' },
  { id: 'mea_crossroads', zoneId: 'meadows', name: 'Old Mill Crossroads', x: 29, y: 22, radius: 9, tag: 'Campfire' },
  { id: 'mea_brook', zoneId: 'meadows', name: 'Sunlit Brook', x: 39, y: 23, radius: 7, tag: 'Bridges & Rod Pool' },
  { id: 'mea_acorn', zoneId: 'meadows', name: 'Acorn Ridge', x: 54, y: 11, radius: 12, tag: 'Lv.5 Boars' },
  { id: 'mea_orchard', zoneId: 'meadows', name: 'Tuskroot Orchard', x: 54, y: 34, radius: 12, tag: 'Lv.5–8 Boars' },

  // Mirrorlake Shores (32x22)
  { id: 'mir_spear', zoneId: 'mirrorlake', name: 'West Spear Point', x: 5, y: 11, radius: 6, tag: 'Spear & Net Shoal' },
  { id: 'mir_deep', zoneId: 'mirrorlake', name: 'Harpoon Deep Pier', x: 13, y: 7, radius: 6, tag: 'Fly & Deep Fishing' },
  { id: 'mir_lilypad', zoneId: 'mirrorlake', name: 'Lilypad Cove', x: 9, y: 16, radius: 5, tag: 'Starlight Crossing' },
  { id: 'mir_piers', zoneId: 'mirrorlake', name: 'Barnaby’s Piers', x: 24, y: 9, radius: 6, tag: 'Old Barnaby & Rods' },
  { id: 'mir_kitchen', zoneId: 'mirrorlake', name: 'Lakeside Hearth', x: 27, y: 15, radius: 5, tag: 'Tier 2 Cooking' },

  // Whisperwood Grove (54x32)
  { id: 'whi_oak', zoneId: 'whisperwood', name: 'West Oak Glade', x: 11, y: 16, radius: 9, tag: 'Oak & Birch' },
  { id: 'whi_camp', zoneId: 'whisperwood', name: 'Rowan’s Forestry Camp', x: 26, y: 15, radius: 7, tag: 'Forester Rowan & Hearth' },
  { id: 'whi_stream', zoneId: 'whisperwood', name: 'Silver Stream Bridges', x: 34, y: 14, radius: 6, tag: 'Fly Eddy & Willows' },
  { id: 'whi_elder', zoneId: 'whisperwood', name: 'East Elderwood Ridge', x: 46, y: 16, radius: 9, tag: 'Ancient Elderwood' },

  // Ironpeak Quarry (38x18)
  { id: 'iro_copper', zoneId: 'ironpeak', name: 'Copper Terraces', x: 7, y: 14, radius: 6, tag: 'Lv.1 Mining' },
  { id: 'iro_forge', zoneId: 'ironpeak', name: 'Quarry Forge', x: 12, y: 10, radius: 5, tag: 'Miner Torin' },
  { id: 'iro_smelter', zoneId: 'ironpeak', name: 'Blast Smelter', x: 23, y: 10, radius: 6, tag: 'Smelting' },
  { id: 'iro_deep', zoneId: 'ironpeak', name: 'East Shaft Mouth', x: 33, y: 11, radius: 6, tag: 'To Deep Shafts' },

  // Ironpeak Deep Shafts (44x30)
  { id: 'dep_haulage', zoneId: 'ironpeak_depths', name: 'West Haulage Gallery', x: 8, y: 10, radius: 9, tag: 'Deep Iron & Spiders' },
  { id: 'dep_crystal', zoneId: 'ironpeak_depths', name: 'Crystal Pool Chamber', x: 21, y: 14, radius: 8, tag: 'Spear Pool & Runes' },
  { id: 'dep_vault', zoneId: 'ironpeak_depths', name: 'Deep Vein Vault', x: 36, y: 13, radius: 9, tag: 'Mithril, Starlight & Trolls' },

  // Sunbrook Crossing (54x34)
  { id: 'sun_farmstead', zoneId: 'sunbrook_crossing', name: 'West Orchard Farmstead', x: 11, y: 16, radius: 9, tag: 'Birch, Boars & Slimes' },
  { id: 'sun_bridges', zoneId: 'sunbrook_crossing', name: 'Sunbrook River Bridges', x: 24, y: 15, radius: 8, tag: 'Fly Eddy & Campfire' },
  { id: 'sun_bluff', zoneId: 'sunbrook_crossing', name: 'Copper & Iron Bluff', x: 37, y: 5, radius: 8, tag: 'Wild Ore Terrace' },
  { id: 'sun_ridge', zoneId: 'sunbrook_crossing', name: 'East Briar Ridge', x: 45, y: 17, radius: 9, tag: 'Lv.9 Spiders & Boars' },

  // Briarwood Thicket (56x38)
  { id: 'bri_spiders', zoneId: 'briarwood_thicket', name: 'Spider Hollow', x: 13, y: 9, radius: 10, tag: 'Lv.9 Briar Spiders' },
  { id: 'bri_spring', zoneId: 'briarwood_thicket', name: 'Shaded Woodland Spring', x: 18, y: 16, radius: 7, tag: 'Spear Pool & Willows' },
  { id: 'bri_wolves', zoneId: 'briarwood_thicket', name: 'Timber Wolf Ridge', x: 42, y: 10, radius: 10, tag: 'Lv.12 Wolves & Mithril' },
  { id: 'bri_trolls', zoneId: 'briarwood_thicket', name: 'Moss Troll Stronghold', x: 37, y: 29, radius: 10, tag: 'Lv.16 Trolls & Elderwood' },

  // Blightwood Glade (38x28)
  { id: 'bli_outer', zoneId: 'blightwood_glade', name: 'Outer Wolf Ring', x: 18, y: 5, radius: 9, tag: 'Lv.12 Wolves & Elderwood' },
  { id: 'bli_sanctum', zoneId: 'blightwood_glade', name: 'Ancient Stone Sanctum', x: 18, y: 14, radius: 7, tag: 'Lv.16 Trolls & Runes' },
  { id: 'bli_moat', zoneId: 'blightwood_glade', name: 'Deep Moat', x: 16, y: 19, radius: 6, tag: 'Harpoon Fishing & Herbs' },

  // Frontier & Crypts (Era 2, 6 Overworld Zones)
  { id: 'gob_camp', zoneId: 'goblin_outpost', name: 'Raider Campfire', x: 14, y: 9, radius: 6, tag: 'Stockade Center' },
  { id: 'gob_palisade', zoneId: 'goblin_outpost', name: 'East Watchpost', x: 22, y: 12, radius: 6, tag: 'Lv.21–30 Goblins' },
  { id: 'fro_bastion_plaza', zoneId: 'frontier_outpost', name: 'Bastion Plaza', x: 17, y: 13, radius: 7, tag: 'Safe Hub & Fountain' },
  { id: 'fro_bastion_hall', zoneId: 'frontier_outpost', name: 'Command Hall & Vault', x: 8, y: 7, radius: 5, tag: 'Bank & Command' },
  { id: 'fro_bastion_foundry', zoneId: 'frontier_outpost', name: 'Field Foundry', x: 17, y: 7, radius: 5, tag: 'Tier 3 Smithing' },
  { id: 'fro_bastion_tavern', zoneId: 'frontier_outpost', name: 'The Iron Mug', x: 26, y: 7, radius: 5, tag: 'Shop & Kitchen' },
  { id: 'tim_camp', zoneId: 'ironfang_timberlands', name: "Halen's Logging Watch", x: 17, y: 5, radius: 7, tag: 'Tracker Halen' },
  { id: 'tim_river', zoneId: 'ironfang_timberlands', name: 'Ironfang Rapid River', x: 29, y: 13, radius: 7, tag: 'Fishing & Mithril Bluff' },
  { id: 'tim_clearing', zoneId: 'ironfang_timberlands', name: 'Direwolf Clearing', x: 12, y: 18, radius: 8, tag: 'Lv.24–27 Beasts' },
  { id: 'bar_cairns', zoneId: 'bonechill_barrows', name: 'Bonechill Cairns', x: 17, y: 11, radius: 8, tag: 'Lv.31–38 Undead' },
  { id: 'bar_monolith', zoneId: 'bonechill_barrows', name: 'Barrow Monolith', x: 30, y: 12, radius: 6, tag: 'Rune Essence & Mithril' },
  { id: 'for_ramparts', zoneId: 'ironfang_fortress', name: 'North Siege Gate', x: 18, y: 4, radius: 6, tag: 'Siege-Breaker Garrik' },
  { id: 'for_arena', zoneId: 'ironfang_fortress', name: "Warlord's Siege Yard", x: 19, y: 13, radius: 8, tag: 'Lv.36 World Boss Arena' },
  { id: 'cat_crypt', zoneId: 'sunken_catacombs', name: 'Hall of Bones', x: 14, y: 9, radius: 7, tag: 'Lv.31–40 Undead' },
  { id: 'cat_monolith', zoneId: 'sunken_catacombs', name: 'Crypt Monolith', x: 13, y: 16, radius: 5, tag: 'Rune Essence' },

  // Ashen Borderlands
  { id: 'rui_square', zoneId: 'ruins', name: 'Scorched Crossroads', x: 12, y: 9, radius: 7, tag: 'Emberforged Titan' },
  { id: 'rui_monolith', zoneId: 'ruins', name: 'Ashen Monolith', x: 21, y: 15, radius: 5, tag: 'Rune Essence' },
  { id: 'cit_keep', zoneId: 'ashen_citadel', name: 'Cursed Sanctum', x: 14, y: 10, radius: 8, tag: 'Lv.51–60 Keep' },

  // Sunscorched Desert
  { id: 'dun_oasis', zoneId: 'sunscorched_dunes', name: 'Nomad Oasis', x: 13, y: 10, radius: 6, tag: 'Sage Zahra' },
  { id: 'dun_altar', zoneId: 'sunscorched_dunes', name: 'Sunfire Altar', x: 11, y: 6, radius: 5, tag: 'Enchanting' },
  { id: 'mir_canyon', zoneId: 'mirage_canyon', name: 'Red-Sand Gorge', x: 14, y: 10, radius: 8, tag: 'Lv.71–80 Stalkers' },

  // Frostpeak Reaches
  { id: 'fro_watch', zoneId: 'frostpeak_summit', name: 'Alpine Watch', x: 14, y: 5, radius: 6, tag: 'Frostwarden Eirik' },
  { id: 'fro_basin', zoneId: 'frostpeak_summit', name: 'Yeti Crags', x: 14, y: 13, radius: 7, tag: 'Lv.81–90 Frost' },
  { id: 'gla_pass', zoneId: 'glacier_ridge', name: 'Wyrm Glacier Pass', x: 14, y: 10, radius: 8, tag: 'Lv.91–100 Pass' },

  // Starlight Sea
  { id: 'sta_hearth', zoneId: 'starlight_cove', name: 'Consecrated Hearth', x: 11, y: 6, radius: 5, tag: '0% Burn Kitchen' },
  { id: 'sta_reef', zoneId: 'starlight_cove', name: 'Moonlit Reef', x: 18, y: 7, radius: 6, tag: 'Starlight Salmon' },
  { id: 'sho_reef', zoneId: 'starlight_shoals', name: 'Moonstone Reef', x: 13, y: 10, radius: 8, tag: 'Lv.101–120 Reef' },
  { id: 'sho_pier', zoneId: 'starlight_shoals', name: 'Astral Landing', x: 23, y: 9, radius: 5, tag: 'To Starlight Cove' },

  // Obsidian Caldera
  { id: 'cal_rim', zoneId: 'obsidian_caldera', name: 'Volcanic Watch', x: 8, y: 9, radius: 7, tag: 'Thermal Vent & Ore' },
  { id: 'cal_arena', zoneId: 'obsidian_caldera', name: 'Ignis Crater', x: 18, y: 11, radius: 7, tag: 'Lv.140 World Boss' },
  { id: 'cor_heart', zoneId: 'caldera_core', name: 'Infernal Heart', x: 14, y: 10, radius: 8, tag: 'Lv.133–140 Apex' }
];

export function getRegionForZoneId(zoneId: string | null | undefined): WorldMapRegionDef {
  const normalized = getParentOverworldZone(zoneId);
  const z = WORLD_MAP_ZONE_MAP[normalized];
  if (z && WORLD_MAP_REGION_MAP[z.regionId]) {
    return WORLD_MAP_REGION_MAP[z.regionId];
  }
  return WORLD_MAP_REGION_MAP.heartland_valleys;
}

export function getSubAreasForZone(zoneId: string): ZoneSubAreaDef[] {
  const normalized = getParentOverworldZone(zoneId);
  return ZONE_SUB_AREAS.filter((sa) => sa.zoneId === normalized);
}

/**
 * Resolves the nearest named sub-area inside an overworld zone for a given `(x, y)` tile position.
 * Returns null if the zone has no registered sub-areas or coordinates are unavailable.
 */
export function getZoneSubAreaName(
  zoneId: string,
  x: number | undefined,
  y: number | undefined
): string | null {
  if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) {
    return null;
  }
  const areas = getSubAreasForZone(zoneId);
  if (areas.length === 0) return null;
  let best: ZoneSubAreaDef | null = null;
  let bestDist = Infinity;
  for (const area of areas) {
    const d = Math.hypot(x - area.x, y - area.y);
    if (d <= area.radius && d < bestDist) {
      best = area;
      bestDist = d;
    }
  }
  if (best) return best.name;
  // Soft fallback to nearest sub-area if within 1.6x its radius so every meadow spot gets a rich callout
  for (const area of areas) {
    const d = Math.hypot(x - area.x, y - area.y);
    if (d <= area.radius * 1.6 && d < bestDist) {
      best = area;
      bestDist = d;
    }
  }
  return best?.name ?? null;
}

export const HOME_TELEPORT_COOLDOWN_MS = 90_000;
export const WAYSTONE_TRAVEL_COOLDOWN_MS = 12_000;
export const WAYSTONE_WILD_TRAVEL_COST_GOLD = 25;
