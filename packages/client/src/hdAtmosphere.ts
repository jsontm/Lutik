import { isTutorialZoneId, type TileType, type ZoneMapData } from '@lutik/shared';
import { hash2d } from './pixelArt';

export type HdTimeMood = 'auto' | 'morning' | 'day' | 'golden' | 'night';

export const HD_TIME_MOOD_ORDER: readonly HdTimeMood[] = ['auto', 'golden', 'day', 'morning', 'night'];

export interface HdLightEmitter {
  /** World tile X */
  x: number;
  /** World tile Y */
  y: number;
  /** Light radius in world tiles */
  radiusTiles: number;
  /** RGB color triplet for lightmap & bloom */
  r: number;
  g: number;
  b: number;
  /** Peak intensity 0..1 */
  intensity: number;
  /** Optional gentle flame/arcane flicker phase seed */
  flickerSeed?: number;
  /** Flicker amplitude (0..0.18) */
  flickerAmp?: number;
  /** If true, adds a crisp additive specular bloom core even in daylight */
  dayBloom?: boolean;
}

export interface HdLightingProfile {
  resolvedMood: Exclude<HdTimeMood, 'auto'>;
  /** Multiply-blend ambient lightmap base color [r,g,b] (255,255,255 = neutral full bright) */
  ambientR: number;
  ambientG: number;
  ambientB: number;
  /** Overall lightmap multiply strength (0 = disabled, 1 = full ambient color) */
  lightmapStrength: number;
  /** Intensity multiplier for dynamic point lights */
  pointLightScale: number;
  /** Intensity multiplier for additive bloom halos */
  bloomScale: number;
  /** Cast shadow offset in tile units (NW sun casts SE shadows) */
  shadowDx: number;
  shadowDy: number;
  shadowAlpha: number;
  shadowColor: string;
  /** Volumetric diagonal sunbeam/god-ray alpha & RGB */
  sunbeamAlpha: number;
  sunbeamColor: [number, number, number];
  /** Overhead drifting cloud shadow strength (0 outdoors night/indoors) */
  cloudShadowAlpha: number;
  /** Subtle cinematic screen edge vignette alpha */
  vignetteAlpha: number;
  vignetteColor: string;
  /** Subtle warm/cool color grade wash */
  gradeColor: string | null;
  /** Firefly density weight (0..1) */
  fireflyWeight: number;
}

export interface HdFootprint {
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  kind: 'sand' | 'snow' | 'dust' | 'ripple';
  createdAt: number;
  durationMs: number;
  stepParity: number;
}

interface HdButterfly {
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  phase: number;
  speed: number;
  wingColor: string;
  accentColor: string;
}

interface HdSkyBird {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  scale: number;
}

interface HdSmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  createdAt: number;
  durationMs: number;
  tint: string;
}

export interface HdGrassTuftSpot {
  x: number;
  y: number;
  variant: number;
  flowerColor: string | null;
}

/**
 * Resolves the active lighting mood & biome color grading profile for any Lutik map.
 * Designed around a cohesive sunlit modern-retro HD-2D palette (Sea of Stars + Octopath + Eastward):
 * cool indigo-teal shadows, warm golden-honey highlights, and rich firelit interiors/dungeons.
 */
export function resolveHdLightingProfile(
  zoneId: string,
  isInterior: boolean,
  requestedMood: HdTimeMood,
  nowEpochMs: number = Date.now()
): HdLightingProfile {
  const isDungeon =
    zoneId.startsWith('pq_') ||
    zoneId.startsWith('rift_') ||
    zoneId.startsWith('trial_') ||
    zoneId.startsWith('lair_') ||
    zoneId === 'sunken_catacombs' ||
    zoneId === 'ashen_citadel' ||
    zoneId === 'ironpeak_depths';
  const isCaldera = zoneId === 'obsidian_caldera' || zoneId === 'caldera_core';
  const isForest =
    zoneId === 'whisperwood' ||
    zoneId === 'briarwood_thicket' ||
    zoneId === 'blightwood_glade' ||
    zoneId === 'tutorial_grove';
  const isDesert = zoneId === 'sunscorched_dunes' || zoneId === 'mirage_canyon';
  const isSnow = zoneId === 'frostpeak_summit' || zoneId === 'glacier_ridge';
  const isCoastal =
    isTutorialZoneId(zoneId) || zoneId === 'mirrorlake' || zoneId === 'starlight_cove' || zoneId === 'valenhold';
  const isRuins = zoneId === 'ruins' || zoneId === 'tutorial_ruins';

  // Cozy sunlit interiors (cottages, towers, bank, forge, library)
  if (isInterior) {
    const isArcane = zoneId === 'valenhold_wizard_tower' || zoneId === 'valenhold_library';
    const isForge = zoneId === 'valenhold_forge';
    return {
      resolvedMood: 'golden',
      ambientR: isForge ? 196 : isArcane ? 168 : 194,
      ambientG: isForge ? 168 : isArcane ? 174 : 182,
      ambientB: isForge ? 156 : isArcane ? 216 : 176,
      lightmapStrength: 0.72,
      pointLightScale: 1.05,
      bloomScale: 0.92,
      shadowDx: 0.22,
      shadowDy: 0.16,
      shadowAlpha: 0.34,
      shadowColor: 'rgba(20, 14, 24, 0.42)',
      sunbeamAlpha: isArcane ? 0.14 : 0.12,
      sunbeamColor: isArcane ? [168, 210, 255] : [255, 224, 162],
      cloudShadowAlpha: 0,
      vignetteAlpha: 0.36,
      vignetteColor: 'rgba(14, 10, 18, 0.65)',
      gradeColor: isForge ? 'rgba(255, 148, 64, 0.045)' : isArcane ? 'rgba(99, 132, 255, 0.045)' : 'rgba(255, 214, 146, 0.035)',
      fireflyWeight: 0
    };
  }

  // Molten volcanic caldera (always dramatic ember glow + heat atmosphere)
  if (isCaldera) {
    return {
      resolvedMood: 'night',
      ambientR: 158,
      ambientG: 112,
      ambientB: 108,
      lightmapStrength: 0.74,
      pointLightScale: 1.15,
      bloomScale: 1.12,
      shadowDx: 0.25,
      shadowDy: 0.18,
      shadowAlpha: 0.4,
      shadowColor: 'rgba(28, 8, 12, 0.5)',
      sunbeamAlpha: 0.11,
      sunbeamColor: [255, 142, 68],
      cloudShadowAlpha: 0,
      vignetteAlpha: 0.42,
      vignetteColor: 'rgba(24, 6, 4, 0.75)',
      gradeColor: 'rgba(255, 110, 44, 0.065)',
      fireflyWeight: 0.5
    };
  }

  // Underground catacombs, lairs & PQ crypts
  if (isDungeon) {
    return {
      resolvedMood: 'night',
      ambientR: 116,
      ambientG: 128,
      ambientB: 168,
      lightmapStrength: 0.84,
      pointLightScale: 1.2,
      bloomScale: 1.05,
      shadowDx: 0.2,
      shadowDy: 0.16,
      shadowAlpha: 0.44,
      shadowColor: 'rgba(10, 12, 24, 0.54)',
      sunbeamAlpha: 0.08,
      sunbeamColor: [148, 196, 255],
      cloudShadowAlpha: 0,
      vignetteAlpha: 0.46,
      vignetteColor: 'rgba(6, 9, 20, 0.78)',
      gradeColor: 'rgba(42, 68, 132, 0.055)',
      fireflyWeight: 0.35
    };
  }

  // Resolve outdoor time-of-day mood
  let resolvedMood: Exclude<HdTimeMood, 'auto'>;
  if (requestedMood !== 'auto') {
    resolvedMood = requestedMood;
  } else {
    // 24-minute outdoor world cycle weighted toward gorgeous golden morning & afternoon light
    const phase = ((nowEpochMs / 1000) % 1440) / 1440;
    if (phase < 0.18) resolvedMood = 'morning';
    else if (phase < 0.56) resolvedMood = 'day';
    else if (phase < 0.78) resolvedMood = 'golden';
    else resolvedMood = 'night';
  }

  if (resolvedMood === 'night') {
    return {
      resolvedMood: 'night',
      ambientR: isSnow ? 108 : 88,
      ambientG: isSnow ? 128 : 108,
      ambientB: isSnow ? 188 : 172,
      lightmapStrength: 0.9,
      pointLightScale: 1.28,
      bloomScale: 1.2,
      shadowDx: 0.16,
      shadowDy: 0.18,
      shadowAlpha: 0.38,
      shadowColor: 'rgba(8, 14, 34, 0.48)',
      sunbeamAlpha: 0.075,
      sunbeamColor: [132, 188, 255],
      cloudShadowAlpha: 0,
      vignetteAlpha: 0.44,
      vignetteColor: 'rgba(6, 12, 32, 0.78)',
      gradeColor: 'rgba(28, 56, 134, 0.07)',
      fireflyWeight: isSnow ? 0.25 : 1
    };
  }

  if (resolvedMood === 'golden') {
    return {
      resolvedMood: 'golden',
      ambientR: 255,
      ambientG: isForest ? 202 : 194,
      ambientB: isSnow ? 186 : 146,
      lightmapStrength: 0.66,
      pointLightScale: 1.08,
      bloomScale: 1.1,
      shadowDx: 0.52,
      shadowDy: 0.24,
      shadowAlpha: 0.4,
      shadowColor: 'rgba(42, 20, 58, 0.46)',
      sunbeamAlpha: isForest ? 0.25 : 0.24,
      sunbeamColor: isForest ? [252, 218, 118] : [255, 192, 98],
      cloudShadowAlpha: 0.11,
      vignetteAlpha: 0.32,
      vignetteColor: 'rgba(34, 14, 30, 0.6)',
      gradeColor: 'rgba(255, 136, 46, 0.088)',
      fireflyWeight: 0.68
    };
  }

  if (resolvedMood === 'morning') {
    return {
      resolvedMood: 'morning',
      ambientR: 250,
      ambientG: 238,
      ambientB: 224,
      lightmapStrength: 0.36,
      pointLightScale: 0.72,
      bloomScale: 0.82,
      shadowDx: 0.38,
      shadowDy: 0.2,
      shadowAlpha: 0.31,
      shadowColor: 'rgba(18, 38, 62, 0.38)',
      sunbeamAlpha: isForest ? 0.21 : 0.17,
      sunbeamColor: isForest ? [210, 252, 168] : [255, 232, 168],
      cloudShadowAlpha: 0.1,
      vignetteAlpha: 0.2,
      vignetteColor: 'rgba(16, 24, 38, 0.44)',
      gradeColor: 'rgba(255, 212, 152, 0.038)',
      fireflyWeight: 0.14
    };
  }

  // Crisp sunlit Sea-of-Stars high-noon daytime with vivid biome clarity
  return {
    resolvedMood: 'day',
    ambientR: isDesert ? 255 : isSnow ? 236 : isRuins ? 232 : 248,
    ambientG: isDesert ? 244 : isSnow ? 246 : isForest ? 244 : 248,
    ambientB: isDesert ? 218 : isSnow ? 255 : isCoastal ? 244 : 240,
    lightmapStrength: isForest ? 0.28 : isRuins ? 0.32 : 0.18,
    pointLightScale: 0.48,
    bloomScale: 0.58,
    shadowDx: 0.22,
    shadowDy: 0.22,
    shadowAlpha: 0.27,
    shadowColor: isDesert ? 'rgba(46, 30, 24, 0.35)' : 'rgba(16, 40, 60, 0.35)',
    sunbeamAlpha: isForest ? 0.16 : isCoastal ? 0.1 : 0.085,
    sunbeamColor: isForest ? [194, 248, 152] : isSnow ? [210, 240, 255] : [255, 248, 212],
    cloudShadowAlpha: isDesert ? 0.08 : 0.12,
    vignetteAlpha: 0.16,
    vignetteColor: 'rgba(14, 24, 38, 0.36)',
    gradeColor: isDesert
      ? 'rgba(255, 194, 102, 0.04)'
      : isSnow
        ? 'rgba(130, 200, 255, 0.035)'
        : isForest
          ? 'rgba(84, 184, 110, 0.03)'
          : 'rgba(186, 234, 255, 0.018)',
    fireflyWeight: isForest ? 0.22 : 0
  };
}

/**
 * Computes water depth distance (1 = shallow coastal/pond tile next to land, 2+ = deep open water)
 * once per zone so the renderer can paint translucent turquoise shallows transitioning into deep sapphire ocean!
 */
export function buildWaterDepthGrid(map: ZoneMapData): Uint8Array {
  const { width, height, tiles } = map;
  const depth = new Uint8Array(width * height);
  const isLand = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= width || y >= height) return false;
    const t = tiles[y][x];
    return t !== 'water' && t !== 'bridge';
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (tiles[y][x] !== 'water') continue;
      // Check 8-neighborhood for land -> depth 1 (crystal turquoise shallows!)
      let nearLand = false;
      for (let dy = -1; dy <= 1 && !nearLand; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          if (isLand(x + dx, y + dy)) {
            nearLand = true;
            break;
          }
        }
      }
      if (nearLand) {
        depth[y * width + x] = 1;
        continue;
      }
      // Check radius-2 ring for mid-shallows
      let midNear = false;
      for (let dy = -2; dy <= 2 && !midNear; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) continue;
          if (isLand(x + dx, y + dy)) {
            midNear = true;
            break;
          }
        }
      }
      depth[y * width + x] = midNear ? 2 : 3;
    }
  }
  return depth;
}

/**
 * Pre-collects deterministic interactive meadow grass & wildflower tuft positions for a map
 * so grass sways gently in wind waves and bends physically away from players & monsters!
 */
export function buildInteractiveGrassSpots(map: ZoneMapData): HdGrassTuftSpot[] {
  if (map.isInterior) return [];
  const spots: HdGrassTuftSpot[] = [];
  const flowerPalette = ['#fde047', '#fb7185', '#93c5fd', '#fef9c3'];
  for (let y = 1; y < map.height - 1; y++) {
    for (let x = 1; x < map.width - 1; x++) {
      if (map.tiles[y][x] !== 'grass') continue;
      const roll = hash2d(x, y, 733) % 100;
      if (roll >= 26) continue;
      const ox = 0.2 + ((hash2d(x, y, 191) % 60) / 100);
      const oy = 0.25 + ((hash2d(x, y, 257) % 55) / 100);
      const hasFlower = roll < 7;
      spots.push({
        x: x + ox,
        y: y + oy,
        variant: roll % 3,
        flowerColor: hasFlower ? flowerPalette[hash2d(x, y, 409) % flowerPalette.length] : null
      });
    }
  }
  return spots;
}

/**
 * Bakes crisp directional sun-cast shadows & soft ground ambient occlusion into the static
 * terrain canvas for walls, cliffs, and cottages (zero per-frame FPS cost!).
 */
export function bakeTerrainGroundAo(
  ctx: CanvasRenderingContext2D,
  map: ZoneMapData,
  ts: number,
  buildingFootprints: Array<{ x: number; y: number; w: number; h: number }> = []
): void {
  const isValenhold = map.id === 'valenhold';
  const tileAt = (gx: number, gy: number): TileType | null => {
    if (gy < 0 || gy >= map.height || gx < 0 || gx >= map.width) return null;
    return map.tiles[gy][gx];
  };
  const isSolidCaster = (t: TileType | null): boolean =>
    t === 'cliff' || (t === 'wall' && !isValenhold);

  ctx.save();
  // 1. Directional SE ground cast shadows + contact AO below & east of walls and cliffs
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < map.width; x++) {
      const t = map.tiles[y][x];
      if (isSolidCaster(t) || t === 'water') continue;
      const castN = isSolidCaster(tileAt(x, y - 1));
      const castW = isSolidCaster(tileAt(x - 1, y));
      const castNW = isSolidCaster(tileAt(x - 1, y - 1));
      const dx = x * ts;
      const dy = y * ts;
      if (castN) {
        const g = ctx.createLinearGradient(dx, dy, dx, dy + ts * 0.42);
        g.addColorStop(0, 'rgba(14, 24, 42, 0.34)');
        g.addColorStop(1, 'rgba(14, 24, 42, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(dx, dy, ts + 0.5, ts * 0.42);
      }
      if (castW) {
        const g = ctx.createLinearGradient(dx, dy, dx + ts * 0.36, dy);
        g.addColorStop(0, 'rgba(14, 24, 42, 0.28)');
        g.addColorStop(1, 'rgba(14, 24, 42, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(dx, dy, ts * 0.36, ts + 0.5);
      }
      if (!castN && !castW && castNW) {
        const g = ctx.createRadialGradient(dx, dy, 1, dx, dy, ts * 0.42);
        g.addColorStop(0, 'rgba(14, 24, 42, 0.22)');
        g.addColorStop(1, 'rgba(14, 24, 42, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(dx, dy, ts * 0.45, ts * 0.45);
      }
    }
  }

  // 2. Soft diagonal sunlight cast shadows stretching SE beneath Valenhold cottages & towers!
  for (const b of buildingFootprints) {
    const bx = b.x * ts;
    const by = b.y * ts;
    const bw = b.w * ts;
    const bh = b.h * ts;
    const sx = ts * 0.58;
    const sy = ts * 0.34;
    ctx.fillStyle = 'rgba(16, 28, 48, 0.26)';
    ctx.beginPath();
    ctx.moveTo(bx + bw - 2, by + ts * 0.15);
    ctx.lineTo(bx + bw + sx, by + ts * 0.15 + sy);
    ctx.lineTo(bx + bw + sx, by + bh + sy);
    ctx.lineTo(bx + sx * 0.45, by + bh + sy);
    ctx.lineTo(bx + 2, by + bh - 1);
    ctx.closePath();
    ctx.fill();

    // Crisp ground foundation contact AO directly hugging the bottom wall base
    const ao = ctx.createLinearGradient(bx, by + bh - 2, bx, by + bh + ts * 0.26);
    ao.addColorStop(0, 'rgba(14, 20, 32, 0.38)');
    ao.addColorStop(1, 'rgba(14, 20, 32, 0)');
    ctx.fillStyle = ao;
    ctx.fillRect(bx - 2, by + bh - 2, bw + 6, ts * 0.28);
  }
  ctx.restore();
}

export class HdAtmosphereEngine {
  private lightCanvas: HTMLCanvasElement | null = null;
  private lightCtx: CanvasRenderingContext2D | null = null;
  private cloudTileCanvas: HTMLCanvasElement | null = null;
  private glowCache = new Map<string, HTMLCanvasElement>();

  private activeZoneId = '';
  private grassSpots: HdGrassTuftSpot[] = [];
  private butterflies: HdButterfly[] = [];
  private skyBirds: HdSkyBird[] = [];
  private footprints: HdFootprint[] = [];
  private smokePuffs: HdSmokePuff[] = [];
  private lastFootprintX = -999;
  private lastFootprintY = -999;
  private footprintParity = 0;
  private lastSmokeSpawnAt = 0;

  syncZone(map: ZoneMapData): void {
    if (this.activeZoneId === map.id) return;
    this.activeZoneId = map.id;
    this.grassSpots = buildInteractiveGrassSpots(map);
    this.footprints.length = 0;
    this.smokePuffs.length = 0;
    this.butterflies.length = 0;
    this.skyBirds.length = 0;
    this.lastFootprintX = -999;
    this.lastFootprintY = -999;

    const isLivingOutdoor =
      !map.isInterior &&
      !map.id.startsWith('pq_') &&
      !map.id.startsWith('rift_') &&
      !map.id.startsWith('trial_') &&
      !map.id.startsWith('lair_') &&
      !map.id.includes('caldera') &&
      map.id !== 'sunken_catacombs' &&
      map.id !== 'ashen_citadel' &&
      map.id !== 'frostpeak_summit' &&
      map.id !== 'glacier_ridge';

    if (!isLivingOutdoor) return;

    // Seed fluttering butterflies around blooming grass & herb areas
    const butterflyColors: Array<[string, string]> = [
      ['#facc15', '#fef08a'],
      ['#38bdf8', '#e0f2fe'],
      ['#fb7185', '#ffe4e6'],
      ['#f8fafc', '#fde68a']
    ];
    const targetButterflies = Math.min(8, Math.max(3, Math.floor(this.grassSpots.length / 26)));
    for (let i = 0; i < targetButterflies; i++) {
      const spot =
        this.grassSpots.length > 0
          ? this.grassSpots[(i * 19 + 5) % this.grassSpots.length]
          : { x: map.width * 0.5, y: map.height * 0.5 };
      const [wingColor, accentColor] = butterflyColors[i % butterflyColors.length];
      this.butterflies.push({
        x: spot.x,
        y: spot.y,
        homeX: spot.x,
        homeY: spot.y,
        phase: i * 1.9,
        speed: 0.75 + (i % 3) * 0.22,
        wingColor,
        accentColor
      });
    }

    // Seed 2–3 high-altitude gliding birds with subtle ground shadows
    const birdCount = map.id === 'sunscorched_dunes' || map.id === 'mirage_canyon' ? 2 : 3;
    for (let i = 0; i < birdCount; i++) {
      this.skyBirds.push({
        x: (i * 13 + 4) % map.width,
        y: (i * 7 + 3) % map.height,
        vx: 1.55 + (i % 2) * 0.45,
        vy: 0.42 + (i % 3) * 0.14,
        phase: i * 2.1,
        scale: 0.9 + (i % 2) * 0.2
      });
    }
  }

  /** Tracks fading sand/snow footprints & light path dust puffs behind the player. */
  recordPlayerStep(
    map: ZoneMapData,
    px: number,
    py: number,
    dirX: number,
    dirY: number,
    now: number
  ): void {
    const dist = Math.hypot(px - this.lastFootprintX, py - this.lastFootprintY);
    if (dist < 0.48) return;
    this.lastFootprintX = px;
    this.lastFootprintY = py;
    this.footprintParity = (this.footprintParity + 1) % 2;

    const tx = Math.floor(px + 0.5);
    const ty = Math.floor(py + 0.8);
    if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) return;
    const tile = map.tiles[ty][tx];
    let kind: HdFootprint['kind'] | null = null;
    let durationMs = 2600;
    if (tile === 'sand') {
      kind = 'sand';
      durationMs = 5400;
    } else if (tile === 'snow') {
      kind = 'snow';
      durationMs = 6000;
    } else if (tile === 'path' || tile === 'stone') {
      kind = 'dust';
      durationMs = 650;
    }
    if (!kind) return;
    if (this.footprints.length >= 64) {
      this.footprints.shift();
    }
    this.footprints.push({
      x: px + 0.5,
      y: py + 0.86,
      dirX,
      dirY,
      kind,
      createdAt: now,
      durationMs,
      stepParity: this.footprintParity
    });
  }

  spawnWaterRipple(worldX: number, worldY: number, now: number): void {
    if (this.footprints.length >= 68) this.footprints.shift();
    this.footprints.push({
      x: worldX,
      y: worldY,
      dirX: 0,
      dirY: 0,
      kind: 'ripple',
      createdAt: now,
      durationMs: 1100,
      stepParity: 0
    });
  }

  spawnChimneySmoke(sources: Array<{ x: number; y: number; tint?: string }>, now: number): void {
    if (sources.length === 0 || now - this.lastSmokeSpawnAt < 520) return;
    this.lastSmokeSpawnAt = now;
    for (const s of sources) {
      if (this.smokePuffs.length >= 42) this.smokePuffs.shift();
      const jitter = ((now * 0.013 + s.x * 3.1) % 1) - 0.5;
      this.smokePuffs.push({
        x: s.x + jitter * 0.14,
        y: s.y,
        vx: 0.28 + Math.abs(jitter) * 0.18,
        vy: -0.58 - Math.abs(jitter) * 0.16,
        size: 0.14,
        createdAt: now,
        durationMs: 2800,
        tint: s.tint ?? 'rgba(232, 228, 224, 0.36)'
      });
    }
  }

  /** Renders fading footprints in sand/snow, light step dust puffs, and water rings. */
  renderGroundFootprints(ctx: CanvasRenderingContext2D, ts: number, now: number): void {
    if (this.footprints.length === 0) return;
    ctx.save();
    for (let i = this.footprints.length - 1; i >= 0; i--) {
      const fp = this.footprints[i];
      const elapsed = now - fp.createdAt;
      if (elapsed >= fp.durationMs) {
        this.footprints.splice(i, 1);
        continue;
      }
      const t = Math.max(0, elapsed / fp.durationMs);
      const sx = fp.x * ts;
      const sy = fp.y * ts;
      const side = (fp.stepParity === 0 ? -1 : 1) * Math.max(2.6, ts * 0.095);
      const perpX = -fp.dirY * side;
      const perpY = fp.dirX * side;

      if (fp.kind === 'sand' || fp.kind === 'snow') {
        const fade = Math.pow(1 - t, 0.85);
        const alpha = fade * (fp.kind === 'snow' ? 0.56 : 0.5);
        const fx = sx + perpX;
        const fy = sy + perpY;
        const rx = Math.max(2.6, ts * 0.088);
        const ry = Math.max(1.9, ts * 0.062);
        // Subtle sunlit rim highlight on SE edge of indentation
        ctx.fillStyle =
          fp.kind === 'snow'
            ? `rgba(255, 255, 255, ${(alpha * 0.55).toFixed(2)})`
            : `rgba(248, 224, 168, ${(alpha * 0.48).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(fx + 0.8, fy + 0.8, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        // Pressed shadow boot sole
        ctx.fillStyle =
          fp.kind === 'snow'
            ? `rgba(96, 138, 184, ${alpha.toFixed(2)})`
            : `rgba(116, 76, 30, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(fx, fy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (fp.kind === 'dust') {
        const alpha = (1 - t) * 0.3;
        const r = Math.max(1.8, ts * (0.055 + t * 0.1));
        ctx.fillStyle = `rgba(226, 206, 174, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx + perpX * 0.6 - fp.dirX * t * 6, sy - t * 6, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (fp.kind === 'ripple') {
        const alpha = (1 - t) * 0.52;
        ctx.strokeStyle = `rgba(224, 248, 255, ${alpha.toFixed(2)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(sx, sy, ts * (0.14 + t * 0.44), ts * (0.08 + t * 0.24), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /**
   * Renders interactive multi-blade meadow grass tufts & delicate wildflowers in the visible viewport
   * that sway smoothly in passing wind gusts and physically bend aside around walking heroes & mobs!
   */
  renderInteractiveMeadowGrass(
    ctx: CanvasRenderingContext2D,
    ts: number,
    now: number,
    minTileX: number,
    maxTileX: number,
    minTileY: number,
    maxTileY: number,
    movers: Array<{ x: number; y: number }>
  ): void {
    if (this.grassSpots.length === 0) return;
    ctx.save();
    const pxUnit = Math.max(1.5, ts / 24);
    for (const spot of this.grassSpots) {
      if (spot.x < minTileX - 1 || spot.x > maxTileX + 1 || spot.y < minTileY - 1 || spot.y > maxTileY + 1) continue;

      // Ambient wind wave rippling diagonally across the meadow
      const windWave = Math.sin(now * 0.0022 + spot.x * 0.55 + spot.y * 0.35) * 0.9;
      let bendX = windWave;
      for (const m of movers) {
        const dx = spot.x - (m.x + 0.5);
        const dy = spot.y - (m.y + 0.82);
        const d2 = dx * dx + dy * dy;
        if (d2 < 0.72 && d2 > 0.0001) {
          const push = (1 - Math.sqrt(d2) / 0.85) * 3.8;
          bendX += (dx >= 0 ? 1 : -1) * push;
        }
      }

      const bx = spot.x * ts;
      const by = spot.y * ts;
      const bladeH = ts * (spot.variant === 0 ? 0.19 : 0.15);

      // Soft grass root contact shade
      ctx.fillStyle = 'rgba(26, 54, 18, 0.35)';
      ctx.fillRect(Math.round(bx - pxUnit * 2), Math.round(by), Math.round(pxUnit * 5), Math.round(pxUnit));

      // Three tapered waving grass blades (hue-shifted olive-shadow to golden-emerald tip)
      const offsets = [-pxUnit * 1.4, 0, pxUnit * 1.5];
      const colors = ['#477d29', '#67a83b', '#86c94d'];
      for (let b = 0; b < 3; b++) {
        const ox = offsets[b];
        const lean = bendX * (0.7 + b * 0.18) + (b - 1) * pxUnit * 0.7;
        ctx.strokeStyle = colors[b];
        ctx.lineWidth = Math.max(1.4, pxUnit * 0.85);
        ctx.beginPath();
        ctx.moveTo(bx + ox, by + 1);
        ctx.quadraticCurveTo(bx + ox + lean * 0.45, by - bladeH * 0.55, bx + ox + lean, by - bladeH);
        ctx.stroke();
      }

      // Delicate sunlit wildflower bud swaying on top of center blade
      if (spot.flowerColor) {
        ctx.fillStyle = spot.flowerColor;
        ctx.fillRect(Math.round(bx + bendX * 0.85 - pxUnit * 0.7), Math.round(by - bladeH - pxUnit * 0.7), Math.round(pxUnit * 1.6), Math.round(pxUnit * 1.6));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(bx + bendX * 0.85 - pxUnit * 0.3), Math.round(by - bladeH - pxUnit * 0.4), Math.round(pxUnit * 0.7), Math.round(pxUnit * 0.7));
      }
    }
    ctx.restore();
  }

  /**
   * Draws a soft angled SE directional sun-shadow anchored cleanly at an entity/prop's feet.
   */
  drawDirectionalCastShadow(
    ctx: CanvasRenderingContext2D,
    footX: number,
    footY: number,
    radiusX: number,
    radiusY: number,
    profile: HdLightingProfile
  ): void {
    if (profile.shadowAlpha <= 0.02) return;
    ctx.save();
    ctx.fillStyle = profile.shadowColor;
    ctx.globalAlpha = profile.shadowAlpha * 0.62;
    ctx.translate(footX + radiusX * profile.shadowDx * 1.65, footY + radiusY * profile.shadowDy * 1.15);
    ctx.transform(1, 0, profile.shadowDx * 1.15, 0.55, 0, 0);
    ctx.beginPath();
    ctx.ellipse(0, 0, radiusX * 1.08, radiusY * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Renders rising chimney & forge smoke curls, fluttering butterflies, and high-flying gliding birds.
   */
  renderLivingWorldOverlay(
    ctx: CanvasRenderingContext2D,
    map: ZoneMapData,
    ts: number,
    now: number,
    dtSec: number,
    profile: HdLightingProfile
  ): void {
    ctx.save();

    // 1. Soft rising chimney/oven/forge smoke curls
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const p = this.smokePuffs[i];
      const elapsed = now - p.createdAt;
      if (elapsed >= p.durationMs) {
        this.smokePuffs.splice(i, 1);
        continue;
      }
      const t = elapsed / p.durationMs;
      p.x += p.vx * dtSec;
      p.y += p.vy * dtSec;
      const sway = Math.sin(now * 0.002 + i) * 0.08;
      const r = (p.size + t * 0.34) * ts;
      const alpha = Math.sin(t * Math.PI) * 0.36;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.tint;
      ctx.beginPath();
      ctx.arc((p.x + sway) * ts, p.y * ts, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Fluttering butterflies (active in daytime/morning/golden light)
    if (profile.resolvedMood !== 'night' && this.butterflies.length > 0) {
      for (const b of this.butterflies) {
        b.phase += dtSec * (3.2 * b.speed);
        b.x = b.homeX + Math.sin(b.phase * 0.35) * 1.8 + Math.cos(b.phase * 0.17) * 0.9;
        b.y = b.homeY + Math.cos(b.phase * 0.42) * 1.3;
        const sx = b.x * ts;
        const sy = b.y * ts;
        const flap = Math.abs(Math.sin(now * 0.018 + b.phase));
        const wingW = Math.max(1.5, (1.5 + flap * 3.4));
        const hoverY = Math.sin(now * 0.008 + b.phase) * 3;
        // Tiny ground shadow beneath butterfly
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(Math.round(sx - 1.5), Math.round(sy + 7), 3, 1.5);
        // Fluttering pixel wings
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = b.wingColor;
        ctx.fillRect(Math.round(sx - wingW - 0.5), Math.round(sy - 2 + hoverY), Math.round(wingW), 3);
        ctx.fillRect(Math.round(sx + 0.5), Math.round(sy - 2 + hoverY), Math.round(wingW), 3);
        ctx.fillStyle = b.accentColor;
        ctx.fillRect(Math.round(sx - wingW * 0.7), Math.round(sy - 1 + hoverY), Math.max(1, Math.round(wingW * 0.5)), 1);
        ctx.fillRect(Math.round(sx + 1), Math.round(sy - 1 + hoverY), Math.max(1, Math.round(wingW * 0.5)), 1);
      }
    }

    // 3. Distant soaring birds casting small sunlit shadows far below
    if (profile.resolvedMood !== 'night' && this.skyBirds.length > 0) {
      for (const bird of this.skyBirds) {
        bird.x += bird.vx * dtSec;
        bird.y += bird.vy * dtSec;
        if (bird.x > map.width + 6) bird.x = -5;
        if (bird.y > map.height + 6) bird.y = -4;
        const sx = bird.x * ts;
        const sy = bird.y * ts;
        const wingY = Math.sin(now * 0.009 + bird.phase) * 2.5 * bird.scale;
        const span = 5.5 * bird.scale;

        // Soft bird shadow drifting across ground 2.4 tiles southeast
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = '#0f2035';
        ctx.beginPath();
        ctx.ellipse(sx + ts * 1.4, sy + ts * 2.2, span * 0.95, 2.2 * bird.scale, 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Crisp V-wing pixel bird silhouette soaring overhead
        ctx.globalAlpha = 0.72;
        ctx.strokeStyle = profile.resolvedMood === 'golden' ? '#4a2b32' : '#1e293b';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx - span, sy + wingY);
        ctx.quadraticCurveTo(sx - span * 0.4, sy - 2, sx, sy);
        ctx.quadraticCurveTo(sx + span * 0.4, sy - 2, sx + span, sy + wingY);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * Renders softly undulating upside-down mirror reflections strictly clipped to visible water tiles!
   */
  renderWaterReflections(
    ctx: CanvasRenderingContext2D,
    map: ZoneMapData,
    ts: number,
    now: number,
    minTileX: number,
    maxTileX: number,
    minTileY: number,
    maxTileY: number,
    reflectors: Array<{
      canvas: HTMLCanvasElement | HTMLImageElement;
      sx?: number;
      sy?: number;
      sw?: number;
      sh?: number;
      worldX: number;
      worldY: number;
      drawW: number;
      drawH: number;
      alpha?: number;
    }>
  ): void {
    if (reflectors.length === 0) return;
    // Build a fast clip path of ONLY visible water tiles (never bleeds onto land or piers!)
    let hasWater = false;
    ctx.save();
    ctx.beginPath();
    for (let y = minTileY; y <= maxTileY; y++) {
      for (let x = minTileX; x <= maxTileX; x++) {
        if (map.tiles[y]?.[x] === 'water') {
          ctx.rect(x * ts, y * ts, ts + 0.5, ts + 0.5);
          hasWater = true;
        }
      }
    }
    if (!hasWater) {
      ctx.restore();
      return;
    }
    ctx.clip();

    // Draw softly rippled vertically-flipped reflections in 4 gentle horizontal wave strips
    const strips = 4;
    for (const ref of reflectors) {
      const baseAlpha = ref.alpha ?? 0.28;
      const srcX = ref.sx ?? 0;
      const srcY = ref.sy ?? 0;
      const natW = 'naturalWidth' in ref.canvas ? ref.canvas.naturalWidth : ref.canvas.width;
      const natH = 'naturalHeight' in ref.canvas ? ref.canvas.naturalHeight : ref.canvas.height;
      const srcW = ref.sw ?? natW;
      const srcH = ref.sh ?? natH;
      if (srcW <= 0 || srcH <= 0) continue;

      const reflTopY = ref.worldY * ts;
      const reflH = ref.drawH * 0.72;
      const stripDestH = reflH / strips;
      const stripSrcH = srcH / strips;

      for (let s = 0; s < strips; s++) {
        const waveShift = Math.sin(now * 0.0042 + s * 1.45 + ref.worldX * 0.8) * (1.2 + s * 0.55);
        const stripAlpha = baseAlpha * (1 - s * 0.2);
        if (stripAlpha <= 0.03) continue;
        ctx.save();
        ctx.globalAlpha = stripAlpha;
        // Flip each strip vertically from the bottom of the sprite upward
        const destY = reflTopY + s * stripDestH;
        const sampleY = srcY + srcH - (s + 1) * stripSrcH;
        ctx.translate(ref.worldX * ts + waveShift, destY + stripDestH);
        ctx.scale(1, -1);
        ctx.drawImage(
          ref.canvas,
          srcX,
          sampleY,
          srcW,
          stripSrcH,
          -ref.drawW * 0.5,
          0,
          ref.drawW,
          stripDestH + 0.5
        );
        ctx.restore();
      }
    }

    ctx.restore();
  }

  /**
   * Renders slow-drifting overhead cloud shadows in world space across outdoor maps.
   */
  renderCloudShadows(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    offsetX: number,
    offsetY: number,
    now: number,
    profile: HdLightingProfile
  ): void {
    if (profile.cloudShadowAlpha <= 0.01) return;
    const tile = this.getCloudTileCanvas();
    if (!tile) return;
    const tileSize = tile.width;
    const driftX = (now * 0.014) % tileSize;
    const driftY = (now * 0.0065) % tileSize;
    const startX = (((offsetX + driftX) % tileSize) + tileSize) % tileSize - tileSize;
    const startY = (((offsetY + driftY) % tileSize) + tileSize) % tileSize - tileSize;

    ctx.save();
    ctx.globalAlpha = profile.cloudShadowAlpha;
    for (let y = startY; y < viewH + tileSize; y += tileSize) {
      for (let x = startX; x < viewW + tileSize; x += tileSize) {
        ctx.drawImage(tile, Math.round(x), Math.round(y));
      }
    }
    ctx.restore();
  }

  /**
   * Renders the quarter-resolution real-time HD-2D lightmap (multiply shadow pass + additive bloom pass),
   * volumetric diagonal god rays, subtle color grading, and cinematic vignette.
   */
  renderPostLightingAndAtmosphere(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    offsetX: number,
    offsetY: number,
    ts: number,
    now: number,
    profile: HdLightingProfile,
    emitters: HdLightEmitter[]
  ): void {
    // 1. Quarter-resolution real-time offscreen lightmap (Multiply pass!)
    if (profile.lightmapStrength > 0.04) {
      const lm = this.ensureLightCanvas(viewW, viewH);
      if (lm) {
        const { canvas: lightCanvas, ctx: lctx, scale } = lm;
        const lw = lightCanvas.width;
        const lh = lightCanvas.height;

        // Blend neutral white (255) toward profile ambient RGB by lightmapStrength
        const s = profile.lightmapStrength;
        const ar = Math.round(255 + (profile.ambientR - 255) * s);
        const ag = Math.round(255 + (profile.ambientG - 255) * s);
        const ab = Math.round(255 + (profile.ambientB - 255) * s);

        lctx.save();
        lctx.globalCompositeOperation = 'source-over';
        lctx.fillStyle = `rgb(${ar},${ag},${ab})`;
        lctx.fillRect(0, 0, lw, lh);

        // Punch warm firelight & arcane light pools directly into the shadow lightmap
        lctx.globalCompositeOperation = 'lighter';
        for (const em of emitters) {
          const flick =
            em.flickerAmp && em.flickerAmp > 0
              ? 1 + Math.sin(now * 0.0075 + (em.flickerSeed ?? em.x * 2.3)) * em.flickerAmp +
                Math.sin(now * 0.017 + (em.flickerSeed ?? em.y * 4.1)) * (em.flickerAmp * 0.45)
              : 1;
          const screenX = (em.x * ts + offsetX) * scale;
          const screenY = (em.y * ts + offsetY) * scale;
          const rPx = em.radiusTiles * ts * scale * flick;
          if (screenX + rPx < 0 || screenX - rPx > lw || screenY + rPx < 0 || screenY - rPx > lh) continue;

          const power = Math.min(1, em.intensity * profile.pointLightScale * flick);
          if (power <= 0.02) continue;
          const glow = this.getRadialGlow(em.r, em.g, em.b);
          lctx.globalAlpha = power;
          lctx.drawImage(glow, screenX - rPx, screenY - rPx, rPx * 2, rPx * 2);
        }
        lctx.restore();

        // Multiply the silky upscaled lightmap cleanly onto the live scene
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.globalCompositeOperation = 'multiply';
        ctx.drawImage(lightCanvas, 0, 0, viewW, viewH);
        ctx.restore();
      }
    }

    // 2. Crisp additive bloom halos around fires, cottage windows, arcane altars & combat spells!
    if (profile.bloomScale > 0.05 && emitters.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.imageSmoothingEnabled = true;
      for (const em of emitters) {
        if (!em.dayBloom && profile.resolvedMood === 'day' && profile.lightmapStrength < 0.4) continue;
        const flick =
          em.flickerAmp && em.flickerAmp > 0
            ? 1 + Math.sin(now * 0.0085 + (em.flickerSeed ?? em.x * 1.9)) * em.flickerAmp
            : 1;
        const sx = em.x * ts + offsetX;
        const sy = em.y * ts + offsetY;
        const rPx = em.radiusTiles * ts * 0.56 * flick;
        if (sx + rPx < 0 || sx - rPx > viewW || sy + rPx < 0 || sy - rPx > viewH) continue;
        const alpha = Math.min(0.46, em.intensity * profile.bloomScale * (em.dayBloom ? 0.34 : 0.24) * flick);
        if (alpha <= 0.015) continue;
        const glow = this.getRadialGlow(em.r, em.g, em.b);
        ctx.globalAlpha = alpha;
        ctx.drawImage(glow, sx - rPx, sy - rPx, rPx * 2, rPx * 2);
      }
      ctx.restore();
    }

    // 3. Volumetric diagonal sunbeams / forest canopy shafts / moonbeams
    if (profile.sunbeamAlpha > 0.01) {
      const [sr, sg, sb] = profile.sunbeamColor;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const rayCount = 4;
      for (let i = 0; i < rayCount; i++) {
        const pulse = 0.68 + 0.32 * Math.sin(now * 0.00055 + i * 1.7);
        const anchorX = viewW * (0.06 + i * 0.27) + Math.sin(now * 0.00022 + i * 2.1) * 34;
        const rayW = Math.max(95, viewW * (0.11 + (i % 2) * 0.05));
        const slant = viewH * 0.52;
        const grad = ctx.createLinearGradient(anchorX, 0, anchorX + slant * 0.45, viewH * 0.88);
        const a = profile.sunbeamAlpha * pulse;
        grad.addColorStop(0, `rgba(${sr}, ${sg}, ${sb}, ${(a * 0.95).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(${sr}, ${sg}, ${sb}, ${(a * 0.42).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${sr}, ${sg}, ${sb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(anchorX, -20);
        ctx.lineTo(anchorX + rayW, -20);
        ctx.lineTo(anchorX + rayW + slant, viewH + 20);
        ctx.lineTo(anchorX + slant, viewH + 20);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. Delicate biome/time-of-day color grade wash
    if (profile.gradeColor) {
      ctx.save();
      ctx.fillStyle = profile.gradeColor;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }

    // 5. Soft cinematic HD-2D edge vignette framing (preserves crisp center readability)
    if (profile.vignetteAlpha > 0.02) {
      ctx.save();
      const cx = viewW * 0.5;
      const cy = viewH * 0.5;
      const innerR = Math.min(viewW, viewH) * 0.42;
      const outerR = Math.hypot(viewW, viewH) * 0.62;
      const vg = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
      vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vg.addColorStop(1, profile.vignetteColor);
      ctx.globalAlpha = profile.vignetteAlpha;
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, viewW, viewH);
      ctx.restore();
    }
  }

  private ensureLightCanvas(
    viewW: number,
    viewH: number
  ): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; scale: number } | null {
    if (typeof document === 'undefined') return null;
    const scale = 0.25;
    const targetW = Math.max(96, Math.ceil(viewW * scale));
    const targetH = Math.max(64, Math.ceil(viewH * scale));
    if (!this.lightCanvas) {
      this.lightCanvas = document.createElement('canvas');
      this.lightCtx = this.lightCanvas.getContext('2d');
    }
    if (!this.lightCtx) return null;
    if (this.lightCanvas.width !== targetW || this.lightCanvas.height !== targetH) {
      this.lightCanvas.width = targetW;
      this.lightCanvas.height = targetH;
    }
    return { canvas: this.lightCanvas, ctx: this.lightCtx, scale };
  }

  private getRadialGlow(r: number, g: number, b: number): HTMLCanvasElement {
    const key = `${r},${g},${b}`;
    const existing = this.glowCache.get(key);
    if (existing) return existing;
    const size = 96;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const gctx = c.getContext('2d');
    if (gctx) {
      const grad = gctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
      grad.addColorStop(0, `rgba(${r},${g},${b},1)`);
      grad.addColorStop(0.32, `rgba(${r},${g},${b},0.65)`);
      grad.addColorStop(0.68, `rgba(${r},${g},${b},0.18)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, size, size);
    }
    this.glowCache.set(key, c);
    return c;
  }

  private getCloudTileCanvas(): HTMLCanvasElement | null {
    if (this.cloudTileCanvas) return this.cloudTileCanvas;
    if (typeof document === 'undefined') return null;
    const size = 512;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const cctx = c.getContext('2d');
    if (!cctx) return null;
    // Broad seamless organic cumulus cloud shadow silhouettes
    const blobs: Array<[number, number, number, number]> = [
      [115, 110, 108, 62],
      [175, 128, 86, 54],
      [78, 134, 70, 44],
      [355, 290, 122, 68],
      [420, 312, 84, 52],
      [308, 322, 74, 46],
      [140, 390, 92, 48]
    ];
    for (const [cx, cy, rx, ry] of blobs) {
      const grad = cctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(rx, ry));
      grad.addColorStop(0, 'rgba(12, 34, 58, 0.85)');
      grad.addColorStop(0.6, 'rgba(12, 34, 58, 0.42)');
      grad.addColorStop(1, 'rgba(12, 34, 58, 0)');
      cctx.save();
      cctx.translate(cx, cy);
      cctx.scale(1, ry / rx);
      cctx.fillStyle = grad;
      cctx.beginPath();
      cctx.arc(0, 0, rx, 0, Math.PI * 2);
      cctx.fill();
      cctx.restore();
    }
    this.cloudTileCanvas = c;
    return c;
  }
}
