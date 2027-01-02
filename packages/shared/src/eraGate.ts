import { WORLD_MAP_REGION_MAP, WORLD_MAP_ZONE_MAP, type WorldMapRegionDef } from './worldMap.js';
import { getParentOverworldZone, isTutorialZoneId } from './zoneMetadata.js';

export const MIN_LIVE_ERA = 1;
export const MAX_ERA_COUNT = 10;
export const LEVELS_PER_ERA = 20;
/**
 * Default live Era cap for development & automated test suites (all 10 Eras open).
 * Production realms can set `LUTIK_MAX_LIVE_ERA=1` (v0.1 TestFlight, Lv.20 cap),
 * `2` (v0.5/v1.0 App Store MVP, Lv.40 cap), or `3..10` as seasonal expansions launch.
 */
export const DEFAULT_MAX_LIVE_ERA = MAX_ERA_COUNT;

export function normalizeMaxLiveEra(raw?: unknown): number {
  if (raw === undefined || raw === null || raw === '') return DEFAULT_MAX_LIVE_ERA;
  const parsed = typeof raw === 'number' ? raw : Number(String(raw).trim());
  if (!Number.isFinite(parsed)) return DEFAULT_MAX_LIVE_ERA;
  const whole = Math.floor(parsed);
  if (whole < MIN_LIVE_ERA) return MIN_LIVE_ERA;
  if (whole > MAX_ERA_COUNT) return MAX_ERA_COUNT;
  return whole;
}

export function getMaxLevelForEra(maxLiveEra: number): number {
  return normalizeMaxLiveEra(maxLiveEra) * LEVELS_PER_ERA;
}

export function getEraForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(Number.isFinite(level) ? level : 1));
  return Math.min(MAX_ERA_COUNT, Math.floor((safeLevel - 1) / LEVELS_PER_ERA) + 1);
}

/**
 * Resolves the Era number (1..10) that owns a given zone ID (handling overworld zones,
 * building interiors, hidden lairs, guild halls, and Starfall tutorial maps).
 */
export function getZoneEra(zoneId: string | null | undefined): number {
  if (!zoneId) return 1;
  if (isTutorialZoneId(zoneId)) return 1;
  if (zoneId.startsWith('guild_hall_')) return 1;
  const parentZoneId = getParentOverworldZone(zoneId);
  const meta = WORLD_MAP_ZONE_MAP[parentZoneId];
  if (meta && typeof meta.era === 'number' && Number.isFinite(meta.era)) {
    return Math.max(MIN_LIVE_ERA, Math.min(MAX_ERA_COUNT, Math.floor(meta.era)));
  }
  return 1;
}

export function getRegionEra(region: Pick<WorldMapRegionDef, 'eraLabel' | 'zoneIds'>): number {
  const match = /\d+/.exec(region.eraLabel ?? '');
  if (match) {
    return Math.max(MIN_LIVE_ERA, Math.min(MAX_ERA_COUNT, Number(match[0])));
  }
  let minEra = MAX_ERA_COUNT;
  for (const zid of region.zoneIds) {
    minEra = Math.min(minEra, getZoneEra(zid));
  }
  return minEra === MAX_ERA_COUNT ? 1 : minEra;
}

export function isZoneOpenInLiveEra(zoneId: string | null | undefined, maxLiveEra: number): boolean {
  return getZoneEra(zoneId) <= normalizeMaxLiveEra(maxLiveEra);
}

export function isRegionOpenInLiveEra(
  region: Pick<WorldMapRegionDef, 'eraLabel' | 'zoneIds'>,
  maxLiveEra: number
): boolean {
  return getRegionEra(region) <= normalizeMaxLiveEra(maxLiveEra);
}

export function getEraSealedNotice(zoneId: string, maxLiveEra: number): string {
  const liveEra = normalizeMaxLiveEra(maxLiveEra);
  const liveCap = getMaxLevelForEra(liveEra);
  const parentZoneId = getParentOverworldZone(zoneId);
  const zoneMeta = WORLD_MAP_ZONE_MAP[parentZoneId];
  const targetEra = getZoneEra(parentZoneId);
  const regionMeta = zoneMeta ? WORLD_MAP_REGION_MAP[zoneMeta.regionId] : undefined;
  const placeName = zoneMeta?.name ?? regionMeta?.name ?? 'This region';
  return `Frontier Gate Sealed! ${placeName} (Era ${targetEra}) opens in a future Expansion — this realm is currently capped at Era ${liveEra} (Lv.${liveCap}).`;
}

export function getActivitySealedNotice(activityName: string, requiredLevel: number, maxLiveEra: number): string {
  const liveEra = normalizeMaxLiveEra(maxLiveEra);
  const liveCap = getMaxLevelForEra(liveEra);
  const targetEra = getEraForLevel(requiredLevel);
  return `Sealed Until Era ${targetEra}! ${activityName} (Lv.${requiredLevel}+) opens in a future Expansion — this realm is currently capped at Era ${liveEra} (Lv.${liveCap}).`;
}
