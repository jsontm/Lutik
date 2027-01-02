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
    subtitle: '13 Interconnected Era 1 Maps — Mirrorlake, Valenhold, Meadows, Quarry, Sunbrook, Briarwood, Blightwood & Ironpeak',
    levelLabel: 'Safe • Lv.1–20',
    eraLabel: 'Era 1',
    accentColor: '#facc15',
    continentX: 49,
    continentY: 47,
    zoneIds: [
      'valenhold',
      'mirrorlake',
      'whisperwood',
      'highland_watch',
      'ironpeak',
      'ironpeak_depths',
      'meadows',
      'meadows_quarry',
      'sunbrook_crossing',
      'briarwood_thicket',
      'briarwood_chapel_grounds',
      'blightwood_outskirts',
      'blightwood_glade'
    ],
    hasCustomArtwork: true,
    borderExits: [
      {
        targetRegionId: 'frostpeak_reaches',
        targetZoneId: 'frostpeak_summit',
        fromZoneId: 'ironpeak',
        label: 'Mountain Lift → Frostpeak',
        arrow: '↑',
        x: 51.5,
        y: 9.0
      },
      {
        targetRegionId: 'starlight_sea',
        targetZoneId: 'starlight_cove',
        fromZoneId: 'mirrorlake',
        label: 'Charter Boat → Starlight Sea',
        arrow: '↙',
        x: 16.5,
        y: 77.5,
        isSea: true
      },
      {
        targetRegionId: 'frontier_crypts',
        targetZoneId: 'goblin_outpost',
        fromZoneId: 'briarwood_chapel_grounds',
        label: 'Frontier Gate → Era 2',
        arrow: '↓',
        x: 73.5,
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
    hasCustomArtwork: true,
    borderExits: [
      {
        targetRegionId: 'heartland_valleys',
        targetZoneId: 'briarwood_chapel_grounds',
        fromZoneId: 'goblin_outpost',
        label: 'Frontier Gate → Heartland',
        arrow: '↑',
        x: 59.5,
        y: 7.5
      },
      {
        targetRegionId: 'ashen_borderlands',
        targetZoneId: 'ruins',
        fromZoneId: 'sunken_catacombs',
        label: 'Ashen Borderlands',
        arrow: '←',
        x: 9.5,
        y: 57.5
      }
    ]
  },
  {
    id: 'ashen_borderlands',
    name: 'Ashen Borderlands',
    shortName: 'Ashen Lands',
    subtitle: '6 Interconnected Era 3 Zones — Ashwatch Vanguard Camp, Ashen Ruins, Cinder Flats, Foundry Viaduct, Slag Trenches & Ashen Citadel Raid',
    levelLabel: 'Safe • Lv.41–60',
    eraLabel: 'Era 3',
    accentColor: '#f87171',
    continentX: 42,
    continentY: 80,
    zoneIds: [
      'ruins',
      'vanguard_camp',
      'cinder_flats',
      'foundry_approach',
      'slag_trenches',
      'ashen_citadel'
    ],
    hasCustomArtwork: true,
    borderExits: [
      {
        targetRegionId: 'frontier_crypts',
        targetZoneId: 'sunken_catacombs',
        fromZoneId: 'ruins',
        label: 'Frontier & Crypts',
        arrow: '↑',
        x: 16,
        y: 12
      },
      {
        targetRegionId: 'sunscorched_desert',
        targetZoneId: 'sunscorched_dunes',
        fromZoneId: 'ashen_citadel',
        label: 'Sunscorched Desert',
        arrow: '→',
        x: 91,
        y: 72
      }
    ]
  },
  {
    id: 'sunscorched_desert',
    name: 'Sunscorched Desert',
    shortName: 'Desert',
    subtitle: '6 Interconnected Era 4 Zones — Sunspire Oasis Hub, Sunscorched Dunes, Dune Caravan Road, Mirage Canyon, Sunken Obelisk Basin & Sunspire Approaches Raid',
    levelLabel: 'Safe • Lv.61–80',
    eraLabel: 'Era 4',
    accentColor: '#f59e0b',
    continentX: 80,
    continentY: 81,
    zoneIds: [
      'sunscorched_dunes',
      'oasis_haven',
      'dune_caravan_road',
      'mirage_canyon',
      'sunken_obelisk_basin',
      'sunspire_approaches'
    ],
    hasCustomArtwork: true,
    borderExits: [
      {
        targetRegionId: 'ashen_borderlands',
        targetZoneId: 'ashen_citadel',
        fromZoneId: 'sunscorched_dunes',
        label: 'Ashen Borderlands',
        arrow: '←',
        x: 9,
        y: 68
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
        label: 'Mountain Lift → Heartland',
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
        label: 'Charter Boat → Mirrorlake',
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

  // Northern Foothills, Timberlands & Highland Watch (Heartland Valleys — Era 1)
  {
    id: 'ironpeak',
    name: 'Ironpeak Foothills',
    shortName: 'Ironpeak',
    subtitle: 'Mining Crags, Blast Smelter, Forge, Rune Monoliths & Mountain Lift Station',
    levelLabel: 'Safe • Mining',
    era: 1,
    kind: 'skilling',
    accentColor: '#fb923c',
    regionId: 'heartland_valleys',
    mapX: 24,
    mapY: 34,
    regionX: 40.5,
    regionY: 14.0,
    activities: ['Mining (Copper → Obsidian) & Rune Monoliths', 'Blast Smelter, Quarry Forge & Gemcutter', 'Mountain Lift → Frostpeak & East Tunnel → Deep Mines']
  },
  {
    id: 'ironpeak_depths',
    name: 'Ironpeak Deep Mines',
    shortName: 'Deep Mines',
    subtitle: 'Era 1 Subterranean Cavern — Mithril/Iron Vaults, Crystal Pool & Return Loop',
    levelLabel: 'Lv.10–15',
    era: 1,
    kind: 'combat',
    accentColor: '#f59e0b',
    regionId: 'heartland_valleys',
    mapX: 35,
    mapY: 33,
    regionX: 52.5,
    regionY: 24.5,
    activities: ['Deep Mithril, Iron & Starlight Crystal Vaults', 'Crystal Pool Spear Fishing & 2 Rune Monoliths', 'South Cavern Trail Loops Back to Whisperwood Edge']
  },
  {
    id: 'highland_watch',
    name: 'Highland Watch & Timberline',
    shortName: 'Highland Watch',
    subtitle: 'Era 1 Alpine Switchback Pass — Watchpost Cottage, Cascade Creek & Iron Ridge',
    levelLabel: 'Lv.5–12',
    era: 1,
    kind: 'combat',
    accentColor: '#84cc16',
    regionId: 'heartland_valleys',
    mapX: 29,
    mapY: 41,
    regionX: 34.5,
    regionY: 31.0,
    activities: ['Alpine Birch, Oak & Willow Timberline', 'Cascade Creek & Ridge Iron Veins', 'Wild Boars, Beetles, Swoopers & Wolves (Lv.5–12)']
  },
  {
    id: 'whisperwood',
    name: 'Whisperwood Edge',
    shortName: 'Whisperwood',
    subtitle: 'Safe Sunlit Timberlands, Silver Stream, Rowan’s Camp & Tier 2 Hearth',
    levelLabel: 'Safe • Woodcut',
    era: 1,
    kind: 'skilling',
    accentColor: '#6ee787',
    regionId: 'heartland_valleys',
    mapX: 46,
    mapY: 34,
    regionX: 28.0,
    regionY: 46.5,
    activities: ['Safe Woodcutting (Oak → Ancient Elderwood)', 'Silver Stream Fly Fishing & Forest Herbs', 'North Pass → Highland Watch & East → Sunbrook']
  },
  {
    id: 'sunbrook_crossing',
    name: 'Sunbrook Village & Crossing',
    shortName: 'Sunbrook',
    subtitle: 'Era 1 River Hamlet & Orchards — Waterfall Bridges, Ore Bluff & Raider Hut',
    levelLabel: 'Lv.4–10',
    era: 1,
    kind: 'combat',
    accentColor: '#34d399',
    regionId: 'heartland_valleys',
    mapX: 60,
    mapY: 36,
    regionX: 53.5,
    regionY: 53.5,
    activities: ['Sunbrook Hamlet, Waterfall & 3 Timber Bridges', 'North Copper/Iron Bluff & Goblin Raider Hut', 'Links West Meadows, Bronze Quarry, Whisperwood & Briarwood']
  },

  // Central Harbor, Capital & Meadows Cluster (Heartland Valleys — Era 1)
  {
    id: 'mirrorlake',
    name: 'Mirrorlake Harbor',
    shortName: 'Mirrorlake',
    subtitle: 'Coastal Harbor & Caravel Pier — Warden Halden, Barnaby’s Boathouse & Charter Boat',
    levelLabel: 'Safe • Harbor',
    era: 1,
    kind: 'skilling',
    accentColor: '#38bdf8',
    regionId: 'heartland_valleys',
    mapX: 25,
    mapY: 51,
    regionX: 17.5,
    regionY: 65.5,
    activities: ['Starfall Caravel Landing & Warden Halden', '5 Fishing Piers & Barnaby’s Boathouse', 'South Charter Boat Pier → Starlight Cove']
  },
  {
    id: 'valenhold',
    name: 'Valenhold Haven',
    shortName: 'Valenhold',
    subtitle: 'Era 1 Walled Stone Capital • Indoor Workshops, Bank, Homestead & Class Halls',
    levelLabel: 'Safe Capital',
    era: 1,
    kind: 'town',
    accentColor: '#facc15',
    regionId: 'heartland_valleys',
    mapX: 43,
    mapY: 49,
    regionX: 29.5,
    regionY: 66.5,
    activities: ['Indoor Smithy, Kitchen, Apothecary & Jeweler', 'SW Homestead Farming & Ranching Quarter', '3 Gates: West (Harbor), North (Woods), East (Meadows)']
  },
  {
    id: 'meadows',
    name: 'West Meadows & Old Mill',
    shortName: 'West Meadows',
    subtitle: 'Era 1 Rolling Farmlands — Old Millhouse, Agility Park, Slime Lagoon & Brook',
    levelLabel: 'Lv.1–8',
    era: 1,
    kind: 'combat',
    accentColor: '#86efac',
    regionId: 'heartland_valleys',
    mapX: 54,
    mapY: 47,
    regionX: 41.0,
    regionY: 61.5,
    activities: ['Slime Lagoon & Old Millhouse (Lv.1–5)', 'Heartland Agility Park (Lv.1 Wayfaring)', 'South Road → Bronze Quarry & East → Sunbrook']
  },
  {
    id: 'meadows_quarry',
    name: 'Meadows Bronze Quarry',
    shortName: 'Bronze Quarry',
    subtitle: 'Era 1 Open-Pit Copper, Iron & Hidden Mithril Terraces + Ore-Washing Sluice',
    levelLabel: 'Lv.2–5 • Mine',
    era: 1,
    kind: 'skilling',
    accentColor: '#d97706',
    regionId: 'heartland_valleys',
    mapX: 55,
    mapY: 55,
    regionX: 45.0,
    regionY: 86.5,
    activities: ['Dedicated Era 1 Copper & Iron Terraces', 'Foreman’s Shack & Hidden Mithril Pocket', 'Loops North to Meadows & East to Sunbrook']
  },

  // Eastern Briarwood & Blightwood Clusters (Heartland Valleys — Era 1)
  {
    id: 'briarwood_thicket',
    name: "Briarwood Gate & King's Road",
    shortName: 'Briarwood Gate',
    subtitle: 'Era 1 Deep Woodland — Ranger Kaelen’s Camp, Woodland Spring & Canopy Clearing',
    levelLabel: 'Lv.9–14',
    era: 1,
    kind: 'combat',
    accentColor: '#4ade80',
    regionId: 'heartland_valleys',
    mapX: 70,
    mapY: 45,
    regionX: 64.5,
    regionY: 48.0,
    activities: ['Ranger Kaelen’s Camp & Shaded Woodland Spring', 'Briar Spiders (Lv.9) & Timber Wolves (Lv.12)', 'East King’s Road → Briarwood Chapel & Hollow']
  },
  {
    id: 'briarwood_chapel_grounds',
    name: 'Briarwood Chapel & Hollow',
    shortName: 'Chapel & Hollow',
    subtitle: 'Era 1 Haunted Sanctum Grounds — Ruined Chapel, Spider Hollow & Guarded Frontier Gate',
    levelLabel: 'Lv.11–16',
    era: 1,
    kind: 'combat',
    accentColor: '#22c55e',
    regionId: 'heartland_valleys',
    mapX: 74,
    mapY: 53,
    regionX: 73.5,
    regionY: 61.0,
    activities: ['Briarwood Ruined Chapel & Spider Hollow Lair', 'South Guarded Frontier Gate → Era 2 Goblin Outpost', 'East Fen Trail → Blightwood Outskirts']
  },
  {
    id: 'blightwood_outskirts',
    name: 'Blightwood Outskirts',
    shortName: 'Blight Outskirts',
    subtitle: 'Era 1 Twilight Fen Border — Warden Sylvi’s Ward Camp, Violet Fen Pools & Wolves',
    levelLabel: 'Lv.13–17',
    era: 1,
    kind: 'combat',
    accentColor: '#c084fc',
    regionId: 'heartland_valleys',
    mapX: 82,
    mapY: 48,
    regionX: 83.5,
    regionY: 49.0,
    activities: ['Warden Sylvi’s Lantern Ward-Ring Camp', 'Fen Fishing, Twilight Elderwoods & Emberroot', 'Wolves, Moss Trolls & Spore Wardens (Lv.13–17)']
  },
  {
    id: 'blightwood_glade',
    name: 'Blightwood Heart',
    shortName: 'Blightwood Heart',
    subtitle: 'Era 1 Finale Ruin Hollow — Grand Fen Moat, Ancient Stone Sanctum & Root Cavern',
    levelLabel: 'Lv.15–20',
    era: 1,
    kind: 'combat',
    accentColor: '#a78bfa',
    regionId: 'heartland_valleys',
    mapX: 91,
    mapY: 51,
    regionX: 92.0,
    regionY: 64.0,
    activities: ['Grand Fen Moat, 3 Bridges & Ancient Sanctum Island', 'Elderwood, Rare Ashen Timber & 2 Rune Monoliths', 'Blighted Root Cavern & Elderwood Sentinels (Lv.15–20)']
  },

  // Western Archipelago (Era 6) & Southern Frontier / Crypts / Ashen Warfront (Eras 2–3)
  {
    id: 'starlight_cove',
    name: 'Starlight Cove',
    shortName: 'Starlight Cove',
    subtitle: 'Era 6 Lunar Sanctuary • Deep Waters & 0%-Burn Starlight Kitchen',
    levelLabel: 'Safe • Era 6',
    era: 6,
    kind: 'skilling',
    accentColor: '#c084fc',
    regionId: 'starlight_sea',
    mapX: 19,
    mapY: 71,
    regionX: 34.8,
    regionY: 54.3,
    activities: ['Moonfin & Starlight Salmon', '0% Burn Starlight Master Kitchen', 'West Pier to Starlight Shoals (Lv.101–120)'],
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
    subtitle: 'Era 3 Warfront Battlegrounds — Ashen Raiders, Orc Marauders, Cinder Hounds & Ember Imps',
    levelLabel: 'Lv.41–50',
    era: 3,
    kind: 'combat',
    accentColor: '#f87171',
    regionId: 'ashen_borderlands',
    mapX: 46,
    mapY: 75,
    regionX: 18,
    regionY: 36,
    activities: ['Era 3 • Marshal Kaelen & Shattered Citadel Warboard', 'Cinder Vault Lair (Lv.44–49) & Enchanting Unlock', 'North Gate to Ashwatch Camp • West to Cinder Flats']
  },
  {
    id: 'vanguard_camp',
    name: 'Ashwatch Vanguard Camp',
    shortName: 'Ashwatch',
    subtitle: 'Era 3 Safe Military Base — Command Vault, Crucible Foundry, Canteen & 8-Player Raid Staging',
    levelLabel: 'Safe • Era 3',
    era: 3,
    kind: 'town',
    accentColor: '#facc15',
    regionId: 'ashen_borderlands',
    mapX: 43,
    mapY: 66,
    regionX: 44,
    regionY: 24,
    activities: ['Safe Hub • Command Vault, Tier 3 Foundry & Canteen Kitchen', 'Ashwatch Rampart Wayfaring Circuit (Lv.42) & Farm/Ranch', 'Raid Herald Valen • Ashen Citadel 8-Player Guild Raid (Lv.55–60)']
  },
  {
    id: 'cinder_flats',
    name: 'Cinder Flats',
    shortName: 'Cinder Flats',
    subtitle: 'Era 3 Ash Plains — Ash Stalkers, Slag Golems, Pyromancers & Mineral Hot Springs',
    levelLabel: 'Lv.44–49',
    era: 3,
    kind: 'combat',
    accentColor: '#fb923c',
    regionId: 'ashen_borderlands',
    mapX: 35,
    mapY: 73,
    regionX: 28,
    regionY: 72,
    activities: ['Era 3 • Mineral Hot-Spring Harpoon Fishing & Emberroot', 'Cinder Ashbed Farm Plot (Lv.46) & Highland Ranch Paddock', 'Crucible Engineer Dain • East Road to Foundry Viaduct']
  },
  {
    id: 'foundry_approach',
    name: 'Foundry Viaduct',
    shortName: 'Foundry Viaduct',
    subtitle: 'Era 3 Basalt Magma Viaduct — Foundry Automatons, Smelter Cultists & Basalt Wyrmlings',
    levelLabel: 'Lv.48–53',
    era: 3,
    kind: 'combat',
    accentColor: '#f97316',
    regionId: 'ashen_borderlands',
    mapX: 45,
    mapY: 85,
    regionX: 51,
    regionY: 56,
    activities: ['Era 3 • Mithril & Starlight Ore Veins + Gorge Wayfaring Leap', 'Subterranean Slag Kiln Lair (Lv.50–55)', 'Links Ashwatch Camp, Cinder Flats, Trenches & Citadel']
  },
  {
    id: 'slag_trenches',
    name: 'Slag Siege Trenches',
    shortName: 'Slag Trenches',
    subtitle: 'Era 3 Choir Siege Front — Choir Emberblades, Siege Bombardiers & Trench Colossi',
    levelLabel: 'Lv.51–56',
    era: 3,
    kind: 'combat',
    accentColor: '#e879f9',
    regionId: 'ashen_borderlands',
    mapX: 54,
    mapY: 81,
    regionX: 77,
    regionY: 29,
    activities: ['Era 3 • Trench Warden Varek & Choir Ritual Braziers', 'Mithril, Starlight Veins & Rune Monoliths', 'South Siege Breach into Ashen Citadel (Lv.52–60)']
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
    regionX: 24.0,
    regionY: 44.5,
    activities: ['Era 2 • 2nd Job (Lv.30+) Undead Crypts', 'Sealed Bone Reliquary Lair (Lv.35–40)', 'West Passage to Ashen Ruins (Lv.41–50)']
  },
  {
    id: 'goblin_outpost',
    name: 'Goblin Outpost',
    shortName: 'Goblin Camp',
    subtitle: 'Era 2 Raider Stockade — Goblin Footmen, Bruisers, Shamans, War-Tunnel Lair & Era 2 Slayer Initiation',
    levelLabel: 'Lv.21–30',
    era: 2,
    kind: 'combat',
    accentColor: '#a3e635',
    regionId: 'frontier_crypts',
    mapX: 74,
    mapY: 63,
    regionX: 44.5,
    regionY: 26.5,
    activities: ['Era 2 • Hub Bounty Board, Captain Dren & Slayer Initiation (Lv.20+)', 'Goblin War-Tunnel Lair (Lv.24–28)', 'East Gate to Frontier Bastion (Safe Hub)']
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
    regionY: 30.5,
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
    regionX: 82.0,
    regionY: 66.5,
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
    regionX: 43.0,
    regionY: 59.0,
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
    regionX: 57.5,
    regionY: 80.5,
    activities: ['Era 2 World Boss • Warlord Krag (Lv.36)', 'Warlord Ironfang Core & Apex Mithril Veins', 'Elites: Warhounds, Legionnaires & Reavers (Lv.35–39)']
  },

  // Far South Citadel (Era 3) & Sunscorched Desert Cape (Era 4, Lv.61–80)
  {
    id: 'ashen_citadel',
    name: 'Ashen Citadel',
    shortName: 'Citadel',
    subtitle: 'Era 3 Cursed Sanctum Keep — Dread Knights, Inquisitors, Ashen Golems & 8-Player Raid Gate',
    levelLabel: 'Lv.51–60',
    era: 3,
    kind: 'combat',
    accentColor: '#c084fc',
    regionId: 'ashen_borderlands',
    mapX: 36,
    mapY: 84,
    regionX: 79,
    regionY: 71,
    activities: ['Era 3 • 8-Player Ashen Citadel Guild Raid (Lv.55–60)', 'Ash Reliquary Lair (Lv.55–60) & Emberforged Titan Arena', 'East Gate to Sunscorched Dunes (Lv.61–70)']
  },
  {
    id: 'sunscorched_dunes',
    name: 'Sunscorched Dunes',
    shortName: 'Dunes',
    subtitle: 'Era 4 Golden Desert Oasis — Dune Hyenas, Scorpions, Scarabs, Raiders & Scarab Vault Lair',
    levelLabel: 'Lv.61–67',
    era: 4,
    kind: 'combat',
    accentColor: '#f59e0b',
    regionId: 'sunscorched_desert',
    mapX: 66,
    mapY: 87,
    regionX: 30,
    regionY: 68,
    activities: ['Era 4 • Dune Hyenas (Lv.61), Scorpions (Lv.62) & Sun Scarabs (Lv.63)', 'Scarab Vault Lair (Lv.63–66) & Nomad Sage Zahra', 'North Road to Sunspire Oasis • East to Mirage Canyon']
  },
  {
    id: 'oasis_haven',
    name: 'Sunspire Oasis',
    shortName: 'Oasis',
    subtitle: 'Era 4 Safe Caravan Hub — Caravanserai Vault, Tier 3 Sunforge, Spice Hall & 8-Player Raid Staging',
    levelLabel: 'Safe • Era 4',
    era: 4,
    kind: 'town',
    accentColor: '#facc15',
    regionId: 'sunscorched_desert',
    mapX: 72,
    mapY: 78,
    regionX: 21,
    regionY: 27,
    activities: ['Safe Hub • Caravanserai Vault, Tier 3 Sunforge & Spice Hall', 'Sunspire Oasis Palm Wayfaring Circuit (Lv.62) & Farm/Ranch', 'Sun-Herald Tariq • Sunspire Vault 8-Player Guild Raid (Lv.75–80)']
  },
  {
    id: 'dune_caravan_road',
    name: 'Dune Caravan Road',
    shortName: 'Caravan Road',
    subtitle: 'Era 4 Trade Aqueduct — Caravan Brigands, Sandstone Automatons & Dune Flameweavers',
    levelLabel: 'Lv.65–70',
    era: 4,
    kind: 'combat',
    accentColor: '#fb923c',
    regionId: 'sunscorched_desert',
    mapX: 80,
    mapY: 80,
    regionX: 52,
    regionY: 28,
    activities: ['Era 4 • Brigands (Lv.65), Automatons (Lv.67) & Flameweavers (Lv.69)', 'Caravan Master Rashid & Aqueduct Span Wayfaring (Lv.68)', 'Links Sunspire Oasis, Mirage Canyon & Sunken Obelisk Basin']
  },
  {
    id: 'mirage_canyon',
    name: 'Mirage Canyon',
    shortName: 'Mirage Canyon',
    subtitle: 'Era 4 Red-Sand Badlands — Canyon Wyverns, Mirage Sirens, Stalkers & Mirage Cistern Lair',
    levelLabel: 'Lv.71–76',
    era: 4,
    kind: 'combat',
    accentColor: '#fbbf24',
    regionId: 'sunscorched_desert',
    mapX: 75,
    mapY: 90,
    regionX: 55,
    regionY: 69,
    activities: ['Era 4 • Wyverns (Lv.72), Mirage Sirens (Lv.73) & Stalkers (Lv.76)', 'Mirage Cistern Lair (Lv.73–75) & Mirage Surveyor Leila', 'East Pass to Sunspire Approaches (Lv.76–80)']
  },
  {
    id: 'sunken_obelisk_basin',
    name: 'Sunken Obelisk Basin',
    shortName: 'Obelisk Basin',
    subtitle: 'Era 4 Buried Solar Ruins — Obelisk Sentinels, Solar Acolytes, Sandstorm Elementals & Sunspire Crypt',
    levelLabel: 'Lv.73–78',
    era: 4,
    kind: 'combat',
    accentColor: '#eab308',
    regionId: 'sunscorched_desert',
    mapX: 90,
    mapY: 80,
    regionX: 79,
    regionY: 28,
    activities: ['Era 4 • Obelisk Sentinels (Lv.74), Acolytes (Lv.75) & Elementals (Lv.77)', 'Sunspire Crypt Lair (Lv.76–78) & Obelisk Scholar Farid', 'South Causeway to Sunspire Approaches (Lv.76–80)']
  },
  {
    id: 'sunspire_approaches',
    name: 'Sunspire Approaches',
    shortName: 'Sunspire',
    subtitle: 'Era 4 Pyramid Causeway — Anubis Guards, Pyromancers, Dune Colossus & 8-Player Sunspire Vault Raid',
    levelLabel: 'Lv.76–80',
    era: 4,
    kind: 'combat',
    accentColor: '#f97316',
    regionId: 'sunscorched_desert',
    mapX: 91,
    mapY: 89,
    regionX: 83,
    regionY: 70,
    activities: ['Era 4 • 8-Player Sunspire Vault Guild Raid (Lv.75–80)', 'Anubis Guards (Lv.78), Sunspire Pyromancers (Lv.79) & Raid Gate', 'Pyramid Warden Kadir • Tier-3 Masterwork Relic Staging']
  }
];

export const WORLD_MAP_ZONE_MAP: Record<string, WorldMapZoneDef> = Object.fromEntries(
  WORLD_MAP_ZONES.map((z) => [z.id, z])
);

export const WORLD_MAP_EDGES: Array<[string, string]> = [
  // Valenhold Haven 3-Gate Capital Roads (West, North, East)
  ['valenhold', 'mirrorlake'],
  ['valenhold', 'whisperwood'],
  ['valenhold', 'meadows'],
  // Northern Timber & Highland Mining Cluster (Era 1)
  ['whisperwood', 'highland_watch'],
  ['highland_watch', 'ironpeak'],
  ['ironpeak', 'ironpeak_depths'],
  ['ironpeak_depths', 'whisperwood'],
  ['whisperwood', 'sunbrook_crossing'],
  // Eastern Meadows -> Quarry / Sunbrook -> Briarwood -> Chapel -> Blightwood Progression (Era 1)
  ['meadows', 'meadows_quarry'],
  ['meadows_quarry', 'sunbrook_crossing'],
  ['meadows', 'sunbrook_crossing'],
  ['sunbrook_crossing', 'briarwood_thicket'],
  ['briarwood_thicket', 'briarwood_chapel_grounds'],
  ['briarwood_chapel_grounds', 'blightwood_outskirts'],
  ['blightwood_outskirts', 'blightwood_glade'],
  // Western Starlight Charter Boat Spur (Era 6)
  ['mirrorlake', 'starlight_cove'],
  ['starlight_cove', 'starlight_shoals'],
  // Guarded Frontier Gate -> Era 2 Frontier & Crypts Multi-Map Network (Lv.21–40) -> Era 3 Ashen -> Era 4 Desert
  ['briarwood_chapel_grounds', 'goblin_outpost'],
  ['goblin_outpost', 'frontier_outpost'],
  ['goblin_outpost', 'bonechill_barrows'],
  ['goblin_outpost', 'sunken_catacombs'],
  ['frontier_outpost', 'ironfang_timberlands'],
  ['ironfang_timberlands', 'ironfang_fortress'],
  ['bonechill_barrows', 'sunken_catacombs'],
  ['bonechill_barrows', 'ironfang_fortress'],
  ['sunken_catacombs', 'ruins'],
  // Era 3 Ashen Borderlands 6-Zone Warfront Network (Lv.41–60)
  ['ruins', 'vanguard_camp'],
  ['ruins', 'cinder_flats'],
  ['ruins', 'ashen_citadel'],
  ['vanguard_camp', 'foundry_approach'],
  ['vanguard_camp', 'slag_trenches'],
  ['cinder_flats', 'foundry_approach'],
  ['foundry_approach', 'slag_trenches'],
  ['foundry_approach', 'ashen_citadel'],
  ['slag_trenches', 'ashen_citadel'],
  // Era 4 Sunscorched Desert 6-Zone Caravan & Pyramid Network (Lv.61–80)
  ['ashen_citadel', 'sunscorched_dunes'],
  ['sunscorched_dunes', 'oasis_haven'],
  ['sunscorched_dunes', 'mirage_canyon'],
  ['oasis_haven', 'dune_caravan_road'],
  ['dune_caravan_road', 'mirage_canyon'],
  ['dune_caravan_road', 'sunken_obelisk_basin'],
  ['mirage_canyon', 'sunspire_approaches'],
  ['sunken_obelisk_basin', 'sunspire_approaches'],
  // Ironpeak Mountain Lift -> Era 5 Frostpeak -> Era 7 Caldera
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
  { id: 'val_homestead', zoneId: 'valenhold', name: 'SW Homestead Quarter', x: 7, y: 27, radius: 6, tag: 'Farming & Ranching' },
  { id: 'val_exchange', zoneId: 'valenhold', name: 'Market Square', x: 26, y: 24, radius: 5, tag: 'Exchange' },
  { id: 'val_library', zoneId: 'valenhold', name: 'Grand Library', x: 29, y: 29, radius: 4, tag: 'Bestiary' },
  { id: 'val_fortress', zoneId: 'valenhold', name: "Knight's Fortress", x: 36, y: 21, radius: 5, tag: 'Knight Hall' },
  { id: 'val_archery', zoneId: 'valenhold', name: 'Archery Tower', x: 39, y: 27, radius: 4, tag: 'Ranger Hall' },

  // West Meadows & Old Mill (82x56)
  { id: 'mea_agility', zoneId: 'meadows', name: 'Heartland Agility Park', x: 18, y: 18, radius: 8, tag: 'Lv.1 Wayfaring' },
  { id: 'mea_slime_pond', zoneId: 'meadows', name: 'Slime Lagoon', x: 22, y: 38, radius: 11, tag: 'Slime Crack & Fishing' },
  { id: 'mea_crossroads', zoneId: 'meadows', name: 'Old Millhouse', x: 31, y: 25, radius: 9, tag: 'Old Mill & Cellar' },
  { id: 'mea_brook', zoneId: 'meadows', name: 'Sunlit Brook', x: 48, y: 28, radius: 8, tag: 'Bridges & Stepping-Stones' },
  { id: 'mea_acorn', zoneId: 'meadows', name: 'Acorn Ridge', x: 64, y: 14, radius: 12, tag: 'Lv.5 Boars' },
  { id: 'mea_orchard', zoneId: 'meadows', name: 'Tuskroot Orchard', x: 64, y: 40, radius: 12, tag: 'Lv.5–8 Boars' },

  // Meadows Bronze Quarry (70x48)
  { id: 'qua_shack', zoneId: 'meadows_quarry', name: "Foreman's Shack", x: 29, y: 14, radius: 8, tag: 'Quarry Overlook' },
  { id: 'qua_copper', zoneId: 'meadows_quarry', name: 'West Copper Terraces', x: 18, y: 28, radius: 11, tag: 'Lv.1 Copper Mining' },
  { id: 'qua_iron', zoneId: 'meadows_quarry', name: 'East Iron Cut', x: 50, y: 28, radius: 11, tag: 'Lv.3 Iron & Mithril' },
  { id: 'qua_sluice', zoneId: 'meadows_quarry', name: 'Ore-Washing Sluice', x: 35, y: 31, radius: 8, tag: 'Sluice Bridges' },

  // Mirrorlake Harbor (58x40)
  { id: 'mir_spear', zoneId: 'mirrorlake', name: 'West Marsh Pier', x: 8, y: 18, radius: 7, tag: 'Spear & Net Shoal' },
  { id: 'mir_deep', zoneId: 'mirrorlake', name: 'North Cove Pier', x: 17, y: 11, radius: 7, tag: 'Fly & Deep Fishing' },
  { id: 'mir_lilypad', zoneId: 'mirrorlake', name: 'Starlight Charter Pier', x: 15, y: 30, radius: 7, tag: 'Charter Boat' },
  { id: 'mir_piers', zoneId: 'mirrorlake', name: 'Caravel Landing Pier', x: 31, y: 18, radius: 8, tag: 'Warden Halden & Caravel' },
  { id: 'mir_boathouse', zoneId: 'mirrorlake', name: "Barnaby's Boathouse", x: 40, y: 12, radius: 6, tag: 'Old Barnaby & Finn' },
  { id: 'mir_kitchen', zoneId: 'mirrorlake', name: 'Lakeside Hearth', x: 42, y: 26, radius: 7, tag: 'Tier 2 Cooking' },

  // Whisperwood Edge (68x46)
  { id: 'whi_oak', zoneId: 'whisperwood', name: 'West Oak Glade', x: 15, y: 22, radius: 11, tag: 'Oak & Birch' },
  { id: 'whi_camp', zoneId: 'whisperwood', name: 'Rowan’s Forestry Camp', x: 35, y: 21, radius: 9, tag: 'Forester Rowan & Hearth' },
  { id: 'whi_stream', zoneId: 'whisperwood', name: 'Silver Stream Bridges', x: 44, y: 22, radius: 8, tag: 'Fly Eddy & Willows' },
  { id: 'whi_elder', zoneId: 'whisperwood', name: 'East Elderwood Ridge', x: 56, y: 16, radius: 10, tag: 'Mossy Hollow & Elderwood' },

  // Highland Watch & Timberline (66x44)
  { id: 'hig_post', zoneId: 'highland_watch', name: 'Timberline Watchpost', x: 28, y: 20, radius: 8, tag: 'Alpine Watchpost' },
  { id: 'hig_creek', zoneId: 'highland_watch', name: 'Cascade Creek Bridges', x: 33, y: 29, radius: 10, tag: '3 Timber Bridges' },
  { id: 'hig_ridge', zoneId: 'highland_watch', name: 'Iron Ridge Outcrops', x: 48, y: 12, radius: 10, tag: 'Iron & Timber Wolves' },

  // Ironpeak Foothills (74x50)
  { id: 'iro_copper', zoneId: 'ironpeak', name: 'West Quench Basin', x: 13, y: 26, radius: 9, tag: 'Waterfall & Copper' },
  { id: 'iro_forge', zoneId: 'ironpeak', name: 'Quarry Forge & Gemcutter', x: 29, y: 26, radius: 9, tag: 'Miner Torin' },
  { id: 'iro_smelter', zoneId: 'ironpeak', name: 'Blast Smelter Yard', x: 46, y: 26, radius: 9, tag: 'Smelting & Monoliths' },
  { id: 'iro_lift', zoneId: 'ironpeak', name: 'Mountain Lift Station', x: 34, y: 5, radius: 8, tag: 'To Frostpeak Summit' },

  // Ironpeak Deep Mines (72x50)
  { id: 'dep_haulage', zoneId: 'ironpeak_depths', name: 'West Haulage Gallery', x: 14, y: 24, radius: 11, tag: 'Deep Iron & Bats' },
  { id: 'dep_crystal', zoneId: 'ironpeak_depths', name: 'Crystal Pool Chamber', x: 35, y: 25, radius: 11, tag: 'Spear Pool & Cross Bridges' },
  { id: 'dep_vault', zoneId: 'ironpeak_depths', name: 'Deep Mithril Vault', x: 58, y: 16, radius: 11, tag: 'Mithril, Starlight & Crawlers' },

  // Sunbrook Village & Crossing (74x50)
  { id: 'sun_farmstead', zoneId: 'sunbrook_crossing', name: 'Sunbrook Hamlet & Orchards', x: 17, y: 21, radius: 10, tag: 'Hamlet & Orchards' },
  { id: 'sun_bridges', zoneId: 'sunbrook_crossing', name: 'Sunbrook River Crossing', x: 39, y: 24, radius: 10, tag: 'Scout Mara & Bridges' },
  { id: 'sun_bluff', zoneId: 'sunbrook_crossing', name: 'North Ore Bluff', x: 55, y: 7, radius: 10, tag: 'Copper & Iron Bluff' },
  { id: 'sun_ridge', zoneId: 'sunbrook_crossing', name: 'Raider Ridge', x: 59, y: 17, radius: 9, tag: 'Goblin Raider Hut' },

  // Briarwood Gate & King's Road (78x54)
  { id: 'bri_spring', zoneId: 'briarwood_thicket', name: 'Shaded Woodland Spring', x: 24, y: 19, radius: 9, tag: 'Waterfall & Spear Pool' },
  { id: 'bri_camp', zoneId: 'briarwood_thicket', name: "Ranger Kaelen's Camp", x: 38, y: 25, radius: 9, tag: 'Ranger Kaelen' },
  { id: 'bri_canopy', zoneId: 'briarwood_thicket', name: 'Briarwood Canopy Clearing', x: 55, y: 13, radius: 9, tag: 'Lv.12 Agility Site' },
  { id: 'bri_wolves', zoneId: 'briarwood_thicket', name: 'Timber Wolf Ridge', x: 64, y: 11, radius: 10, tag: 'Lv.12 Wolves & Mithril' },

  // Briarwood Chapel & Hollow (74x50)
  { id: 'cha_chapel', zoneId: 'briarwood_chapel_grounds', name: 'Briarwood Ruined Chapel', x: 33, y: 14, radius: 9, tag: 'Haunted Chapel' },
  { id: 'cha_hollow', zoneId: 'briarwood_chapel_grounds', name: 'Spider Hollow Mouth', x: 49, y: 15, radius: 9, tag: 'Lv.11–15 Lair' },
  { id: 'cha_stones', zoneId: 'briarwood_chapel_grounds', name: 'Ancient Standing Stones', x: 19, y: 36, radius: 10, tag: 'Wolf & Troll Glade' },
  { id: 'cha_gate', zoneId: 'briarwood_chapel_grounds', name: 'Guarded Frontier Gate', x: 42, y: 46, radius: 8, tag: 'To Era 2 Frontier' },

  // Blightwood Outskirts (68x46)
  { id: 'out_camp', zoneId: 'blightwood_outskirts', name: "Warden Sylvi's Ward Camp", x: 26, y: 22, radius: 9, tag: 'Warden Sylvi & Hearth' },
  { id: 'out_mire', zoneId: 'blightwood_outskirts', name: 'North Violet Fen', x: 16, y: 12, radius: 9, tag: 'Fen Fishing & Wolves' },
  { id: 'out_east', zoneId: 'blightwood_outskirts', name: 'Corrupted Root Border', x: 55, y: 25, radius: 10, tag: 'Moss Trolls & Wardens' },

  // Blightwood Heart (76x52)
  { id: 'bli_aqueduct', zoneId: 'blightwood_glade', name: 'Broken Aqueduct Ruins', x: 35, y: 9, radius: 10, tag: 'North Fen Ruins' },
  { id: 'bli_sanctum', zoneId: 'blightwood_glade', name: 'Ancient Stone Sanctum', x: 38, y: 26, radius: 11, tag: 'Monoliths & Sentinels' },
  { id: 'bli_burrow', zoneId: 'blightwood_glade', name: 'Blighted Root Cavern', x: 60, y: 14, radius: 9, tag: 'Lv.15–18 Lair' },
  { id: 'bli_moat', zoneId: 'blightwood_glade', name: 'Grand Fen Moat', x: 38, y: 39, radius: 10, tag: 'Harpoon Fishing & Herbs' },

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

  // Ashen Borderlands (Era 3, 6 Overworld Zones)
  { id: 'rui_square', zoneId: 'ruins', name: 'Scorched Crossroads', x: 12, y: 9, radius: 7, tag: 'Emberforged Titan' },
  { id: 'rui_monolith', zoneId: 'ruins', name: 'Ashen Monolith', x: 21, y: 15, radius: 5, tag: 'Rune Essence' },
  { id: 'van_plaza', zoneId: 'vanguard_camp', name: 'Ashwatch Plaza', x: 19, y: 14, radius: 8, tag: 'Safe Hub & Raid Herald' },
  { id: 'van_command', zoneId: 'vanguard_camp', name: 'Command Hall & Vault', x: 8, y: 7, radius: 5, tag: 'Bank & Archives' },
  { id: 'van_foundry', zoneId: 'vanguard_camp', name: 'Crucible Foundry', x: 18, y: 7, radius: 5, tag: 'Tier 3 Master Foundry' },
  { id: 'van_canteen', zoneId: 'vanguard_camp', name: 'Ashwatch Canteen', x: 28, y: 7, radius: 5, tag: 'Tier 3 Kitchen & Shop' },
  { id: 'cin_spring', zoneId: 'cinder_flats', name: 'Mineral Hot Springs', x: 28, y: 16, radius: 7, tag: 'Harpoon Deep Fishing' },
  { id: 'cin_camp', zoneId: 'cinder_flats', name: "Dain's Survey Camp", x: 10, y: 5, radius: 6, tag: 'Engineer Dain' },
  { id: 'fou_viaduct', zoneId: 'foundry_approach', name: 'Basalt Magma Viaduct', x: 19, y: 12, radius: 8, tag: 'Lv.48–53 Constructs' },
  { id: 'fou_kiln', zoneId: 'foundry_approach', name: 'Slag Kiln Breach', x: 31, y: 18, radius: 6, tag: 'Lv.50–55 Lair' },
  { id: 'sla_trenches', zoneId: 'slag_trenches', name: 'Choir Siegeworks', x: 19, y: 12, radius: 9, tag: 'Lv.51–56 Choir Front' },
  { id: 'sla_post', zoneId: 'slag_trenches', name: "Varek's Trench Post", x: 8, y: 5, radius: 6, tag: 'Trench Warden Varek' },
  { id: 'cit_keep', zoneId: 'ashen_citadel', name: 'Cursed Sanctum & Raid Gate', x: 14, y: 10, radius: 8, tag: '8-Player Raid & Lv.52–60' },

  // Sunscorched Desert (Era 4, 6 Overworld Zones)
  { id: 'dun_oasis', zoneId: 'sunscorched_dunes', name: 'Nomad Oasis', x: 13, y: 10, radius: 6, tag: 'Sage Zahra' },
  { id: 'dun_altar', zoneId: 'sunscorched_dunes', name: 'Sunfire Altar', x: 11, y: 6, radius: 5, tag: 'Enchanting' },
  { id: 'dun_scarab', zoneId: 'sunscorched_dunes', name: 'Scarab Vault Mouth', x: 21, y: 14, radius: 5, tag: 'Lv.63–66 Lair' },
  { id: 'oas_plaza', zoneId: 'oasis_haven', name: 'Sunspire Oasis Plaza', x: 19, y: 14, radius: 8, tag: 'Safe Hub & Raid Herald' },
  { id: 'oas_caravanserai', zoneId: 'oasis_haven', name: 'Sunspire Caravanserai', x: 8, y: 7, radius: 5, tag: 'Bank & Archives' },
  { id: 'oas_sunforge', zoneId: 'oasis_haven', name: 'Oasis Sunforge', x: 18, y: 7, radius: 5, tag: 'Tier 3 Master Foundry' },
  { id: 'oas_spice_hall', zoneId: 'oasis_haven', name: 'Oasis Spice Hall', x: 28, y: 7, radius: 5, tag: 'Tier 3 Kitchen & Shop' },
  { id: 'car_aqueduct', zoneId: 'dune_caravan_road', name: 'Sandstone Trade Aqueduct', x: 19, y: 12, radius: 8, tag: 'Lv.65–70 Caravan Road' },
  { id: 'car_camp', zoneId: 'dune_caravan_road', name: "Rashid's Caravan Post", x: 10, y: 5, radius: 6, tag: 'Caravan Master Rashid' },
  { id: 'mir_canyon', zoneId: 'mirage_canyon', name: 'Red-Sand Gorge', x: 14, y: 10, radius: 8, tag: 'Lv.71–76 Stalkers & Wyverns' },
  { id: 'mir_cistern', zoneId: 'mirage_canyon', name: 'Mirage Cistern Breach', x: 22, y: 15, radius: 5, tag: 'Lv.72–75 Lair' },
  { id: 'obe_basin', zoneId: 'sunken_obelisk_basin', name: 'Sunken Obelisk Court', x: 19, y: 12, radius: 9, tag: 'Lv.73–78 Solar Ruins' },
  { id: 'obe_crypt', zoneId: 'sunken_obelisk_basin', name: 'Pharaoh Crypt Steps', x: 29, y: 17, radius: 6, tag: 'Lv.75–78 Lair' },
  { id: 'sun_causeway', zoneId: 'sunspire_approaches', name: 'Sunspire Pyramid Causeway & Raid Gate', x: 18, y: 12, radius: 9, tag: '8-Player Raid & Lv.76–80' },

  // Frostpeak Reaches
  { id: 'fro_watch', zoneId: 'frostpeak_summit', name: 'Alpine Watch', x: 14, y: 5, radius: 6, tag: 'Frostwarden Eirik' },
  { id: 'fro_basin', zoneId: 'frostpeak_summit', name: 'Yeti Crags', x: 14, y: 13, radius: 7, tag: 'Lv.81–90 Frost' },
  { id: 'gla_pass', zoneId: 'glacier_ridge', name: 'Wyrm Glacier Pass', x: 14, y: 10, radius: 8, tag: 'Lv.91–100 Pass' },

  // Starlight Sea
  { id: 'sta_hearth', zoneId: 'starlight_cove', name: 'Starlight Master Kitchen', x: 24, y: 15, radius: 7, tag: '0% Burn Kitchen' },
  { id: 'sta_reef', zoneId: 'starlight_cove', name: 'Moonlit Reef Pier', x: 40, y: 15, radius: 7, tag: 'Starlight Salmon' },
  { id: 'sho_reef', zoneId: 'starlight_shoals', name: 'Moonstone Sanctum', x: 26, y: 18, radius: 10, tag: 'Lv.101–120 Reef' },
  { id: 'sho_pier', zoneId: 'starlight_shoals', name: 'Astral Landing', x: 46, y: 18, radius: 7, tag: 'To Starlight Cove' },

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
