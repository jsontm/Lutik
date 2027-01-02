import {
  MONSTER_TEMPLATES,
  WORLD_MAP_EDGES,
  WORLD_MAP_REGION_MAP,
  WORLD_MAP_REGION_POLYGONS,
  WORLD_MAP_REGIONS,
  WORLD_MAP_ZONE_MAP,
  getZoneWorldProps,
  type MonsterSpawnPoint,
  type ResourceNodeState,
  type WorldMapRegionDef,
  type ZoneMapData,
  type ZoneSubAreaDef
} from '@lutik/shared';
import { getZoneBuildings, type WorldBuildingPlacement } from '../scenery';
import worldMapParchmentUrl from '../assets/lutik-world-map.webp';
import heartlandRegionParchmentUrl from '../assets/region-heartland-valleys.webp';
import frontierRegionParchmentUrl from '../assets/region-frontier-crypts.webp';
import ashenRegionParchmentUrl from '../assets/region-ashen-borderlands.webp';

export const ATLAS_MAP_W = 1312;
export const ATLAS_MAP_H = 720;
/** High-resolution Layer 3 Zone Map internal backing size (exact 1312:720 native aspect ratio) */
export const ZONE_CANVAS_W = 1640;
export const ZONE_CANVAS_H = 900;

const REGION_ART_BY_ID: Record<string, string> = {
  heartland_valleys: heartlandRegionParchmentUrl,
  frontier_crypts: frontierRegionParchmentUrl,
  ashen_borderlands: ashenRegionParchmentUrl
};

const preloadedAtlasImages: HTMLImageElement[] = [];
let atlasBackdropsPreloaded = false;

/** Lazily preloads and decodes the WebP parchment continent/region backdrops when the World Map first opens. */
export function preloadAtlasBackdropImages(): void {
  if (atlasBackdropsPreloaded || typeof Image === 'undefined') return;
  atlasBackdropsPreloaded = true;
  for (const url of [
    worldMapParchmentUrl,
    heartlandRegionParchmentUrl,
    frontierRegionParchmentUrl,
    ashenRegionParchmentUrl
  ]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {
        // Ignore decode rejection if image isn't ready yet
      });
    }
    preloadedAtlasImages.push(img);
  }
}

/**
 * Layer 1 — Continent Atlas backdrop:
 * Hand-painted antique parchment continent map (with painted roads baked directly into the art)
 * + seamless touching 7-Region territory borders for interactive hover & tap highlight.
 */
export function renderContinentMapBackdrop(
  discovered: Set<string>,
  _focusRegionId: string | null = null,
  selectedRegionId: string | null = null
): string {
  const regionHasDiscovered = (regionId: string): boolean => {
    const reg = WORLD_MAP_REGION_MAP[regionId];
    return Boolean(reg && reg.zoneIds.some((zid) => discovered.has(zid)));
  };

  // Paint selected region polygon last so its highlighted frontier draws cleanly on top of neighbors
  const orderedRegions = [...WORLD_MAP_REGIONS].sort((a, b) => {
    if (a.id === selectedRegionId) return 1;
    if (b.id === selectedRegionId) return -1;
    return 0;
  });

  const regionPolysSvg = orderedRegions
    .map((reg) => {
      const pts = WORLD_MAP_REGION_POLYGONS[reg.id];
      if (!pts || pts.length < 3) return '';
      const pointsAttr = pts.map(([x, y]) => `${x},${y}`).join(' ');
      const isSelected = selectedRegionId === reg.id;
      const isDisc = regionHasDiscovered(reg.id);
      const cls = [
        'wm-region-poly',
        isSelected ? 'is-selected' : '',
        isDisc ? 'is-discovered' : 'is-undiscovered'
      ]
        .filter(Boolean)
        .join(' ');
      return `<polygon class="${cls}" data-region-poly="${reg.id}" points="${pointsAttr}" style="--region-accent:${reg.accentColor};" role="button" tabindex="-1" aria-label="${reg.name} Territory" />`;
    })
    .join('');

  return `
    <img class="worldmap-parchment-img" src="${worldMapParchmentUrl}" alt="" draggable="false" decoding="sync" />
    <div class="worldmap-parchment-vignette" aria-hidden="true"></div>
    <svg class="worldmap-regions-svg" viewBox="0 0 ${ATLAS_MAP_W} ${ATLAS_MAP_H}" preserveAspectRatio="none">
      ${regionPolysSvg}
    </svg>
  `;
}

/**
 * Layer 2 — Regional Parchment Map backdrop:
 * Uses dedicated hand-painted regional parchment artwork when available (e.g. Heartland Valleys),
 * or an aspect-locked parchment zoom-crop of the Continent map for other Regions.
 * Renders subtle hand-inked solid cartographic road ribbons connecting intra-region map pins
 * and real Travel Hub border exits (zero dashed/dotted overlays).
 */
export function renderRegionalMapBackdrop(
  region: WorldMapRegionDef,
  _discovered?: Set<string>,
  _focusZoneId: string | null = null
): string {
  const customArtUrl = REGION_ART_BY_ID[region.id];
  let imgHtml = '';
  if (customArtUrl) {
    imgHtml = `<img class="worldmap-parchment-img" src="${customArtUrl}" alt="" draggable="false" decoding="sync" />`;
  } else if (region.cropBox) {
    const { x0, y0, span } = region.cropBox;
    const scalePct = (10000 / span).toFixed(3);
    const leftPct = ((-x0 * 100) / span).toFixed(3);
    const topPct = ((-y0 * 100) / span).toFixed(3);
    imgHtml = `<img class="worldmap-parchment-img is-region-crop" src="${worldMapParchmentUrl}" alt="" draggable="false" decoding="sync" style="width:${scalePct}%; height:${scalePct}%; left:${leftPct}%; top:${topPct}%;" />`;
  } else {
    imgHtml = `<img class="worldmap-parchment-img" src="${worldMapParchmentUrl}" alt="" draggable="false" decoding="sync" />`;
  }

  const regionZoneSet = new Set(region.zoneIds);
  const roadPaths: string[] = [];
  const makeCurve = (x1: number, y1: number, x2: number, y2: number, bend: number): string => {
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const cx = mx + nx * bend;
    const cy = my + ny * bend;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };

  for (let idx = 0; idx < WORLD_MAP_EDGES.length; idx++) {
    const [aId, bId] = WORLD_MAP_EDGES[idx];
    if (!regionZoneSet.has(aId) || !regionZoneSet.has(bId)) continue;
    const za = WORLD_MAP_ZONE_MAP[aId];
    const zb = WORLD_MAP_ZONE_MAP[bId];
    if (!za || !zb) continue;
    const x1 = (za.regionX / 100) * ATLAS_MAP_W;
    const y1 = (za.regionY / 100) * ATLAS_MAP_H;
    const x2 = (zb.regionX / 100) * ATLAS_MAP_W;
    const y2 = (zb.regionY / 100) * ATLAS_MAP_H;
    const bend = (idx % 2 === 0 ? 1 : -1) * Math.min(22, Math.hypot(x2 - x1, y2 - y1) * 0.09);
    const d = makeCurve(x1, y1, x2, y2, bend);
    roadPaths.push(
      `<path d="${d}" fill="none" stroke="rgba(68, 42, 18, 0.54)" stroke-width="6.4" stroke-linecap="round" />` +
        `<path d="${d}" fill="none" stroke="rgba(241, 219, 174, 0.84)" stroke-width="3.0" stroke-linecap="round" />`
    );
  }

  for (let idx = 0; idx < region.borderExits.length; idx++) {
    const exit = region.borderExits[idx];
    const fromZone = WORLD_MAP_ZONE_MAP[exit.fromZoneId];
    if (!fromZone) continue;
    const x1 = (fromZone.regionX / 100) * ATLAS_MAP_W;
    const y1 = (fromZone.regionY / 100) * ATLAS_MAP_H;
    const x2 = (exit.x / 100) * ATLAS_MAP_W;
    const y2 = (exit.y / 100) * ATLAS_MAP_H;
    const bend = (idx % 2 === 0 ? -1 : 1) * Math.min(18, Math.hypot(x2 - x1, y2 - y1) * 0.08);
    const d = makeCurve(x1, y1, x2, y2, bend);
    if (exit.isSea) {
      roadPaths.push(
        `<path d="${d}" fill="none" stroke="rgba(28, 72, 118, 0.58)" stroke-width="6.0" stroke-linecap="round" />` +
          `<path d="${d}" fill="none" stroke="rgba(165, 216, 255, 0.86)" stroke-width="2.6" stroke-linecap="round" />`
      );
    } else {
      roadPaths.push(
        `<path d="${d}" fill="none" stroke="rgba(68, 42, 18, 0.52)" stroke-width="6.0" stroke-linecap="round" />` +
          `<path d="${d}" fill="none" stroke="rgba(241, 219, 174, 0.80)" stroke-width="2.8" stroke-linecap="round" />`
      );
    }
  }

  const roadsSvg =
    roadPaths.length > 0
      ? `<svg class="worldmap-roads-svg" viewBox="0 0 ${ATLAS_MAP_W} ${ATLAS_MAP_H}" preserveAspectRatio="none" aria-hidden="true">${roadPaths.join('')}</svg>`
      : '';

  return `
    ${imgHtml}
    <div class="worldmap-parchment-vignette" aria-hidden="true"></div>
    ${roadsSvg}
  `;
}

/**
 * Legacy alias kept for compatibility.
 */
export function renderParchmentWorldMapBackdrop(
  discovered: Set<string>,
  focusZoneId: string | null = null
): string {
  const focusRegion = focusZoneId ? WORLD_MAP_ZONE_MAP[focusZoneId]?.regionId ?? null : null;
  return renderContinentMapBackdrop(discovered, focusRegion);
}

/**
 * Minimal hand-inked cartographer mark rendered inside each antique map stud
 * so landmarks feel printed onto the parchment without covering the painted art.
 */
export function getWorldMapPinGlyphSvg(kind: 'town' | 'skilling' | 'combat' | 'region', id: string): string {
  if (kind === 'town' || id === 'valenhold' || id === 'heartland_valleys') {
    // Classic 4-point capital compass star
    return `<svg viewBox="0 0 16 16" class="wm-stud-svg" aria-hidden="true">
      <path d="M8 1.4L9.7 6.3L14.6 8L9.7 9.7L8 14.6L6.3 9.7L1.4 8L6.3 6.3Z" fill="currentColor" />
    </svg>`;
  }
  if (kind === 'region') {
    // Crisp antique cartographer compass diamond
    return `<svg viewBox="0 0 16 16" class="wm-stud-svg" aria-hidden="true">
      <path d="M8 1.8L13.8 8L8 14.2L2.2 8Z" fill="none" stroke="currentColor" stroke-width="1.8" />
      <circle cx="8" cy="8" r="2.5" fill="currentColor" />
    </svg>`;
  }
  if (kind === 'skilling') {
    // Subtle antique diamond waystone mark
    return `<svg viewBox="0 0 16 16" class="wm-stud-svg" aria-hidden="true">
      <path d="M8 2.4L13.6 8L8 13.6L2.4 8Z" fill="none" stroke="currentColor" stroke-width="2" />
      <circle cx="8" cy="8" r="2" fill="currentColor" />
    </svg>`;
  }
  // Crisp small ink cartographer dot
  return `<svg viewBox="0 0 16 16" class="wm-stud-svg" aria-hidden="true">
    <circle cx="8" cy="8" r="3.4" fill="currentColor" />
  </svg>`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Layer 3 — High-Detail Hand-Inked Parchment Zone Map Canvas Renderer
// (Fullscreen Zone Map only; HUD minimap remains untouched!)
// ─────────────────────────────────────────────────────────────────────────────

export interface ParchmentZoneLayout {
  canvasW: number;
  canvasH: number;
  mapW: number;
  mapH: number;
  tilePx: number;
  offsetX: number;
  offsetY: number;
  gridPxW: number;
  gridPxH: number;
}

export function computeParchmentZoneLayout(mapW: number, mapH: number): ParchmentZoneLayout {
  const padX = 56;
  const padY = 42;
  const availW = ZONE_CANVAS_W - padX * 2;
  const availH = ZONE_CANVAS_H - padY * 2;
  const tilePx = Math.max(5, Math.min(availW / Math.max(1, mapW), availH / Math.max(1, mapH)));
  const gridPxW = tilePx * mapW;
  const gridPxH = tilePx * mapH;
  const offsetX = (ZONE_CANVAS_W - gridPxW) / 2;
  const offsetY = (ZONE_CANVAS_H - gridPxH) / 2;
  return {
    canvasW: ZONE_CANVAS_W,
    canvasH: ZONE_CANVAS_H,
    mapW,
    mapH,
    tilePx,
    offsetX,
    offsetY,
    gridPxW,
    gridPxH
  };
}

/**
 * Converts a tile coordinate `(tx, ty)` inside `map` into percentage `(leftPct, topPct)`
 * coordinates matching the high-resolution Layer 3 parchment canvas so interactive markers align 1:1.
 */
export function zoneTileToCanvasPct(
  layout: ParchmentZoneLayout,
  tx: number,
  ty: number
): { leftPct: number; topPct: number } {
  const cx = layout.offsetX + (tx + 0.5) * layout.tilePx;
  const cy = layout.offsetY + (ty + 0.5) * layout.tilePx;
  return {
    leftPct: Math.max(1.8, Math.min(98.2, (cx / layout.canvasW) * 100)),
    topPct: Math.max(2.5, Math.min(97.5, (cy / layout.canvasH) * 100))
  };
}

const MAX_ZONE_BASE_CANVAS_CACHE = 6;
const zoneBaseCanvasCache = new Map<string, HTMLCanvasElement>();

function getCachedZoneBaseCanvas(key: string): HTMLCanvasElement | undefined {
  const existing = zoneBaseCanvasCache.get(key);
  if (!existing) return undefined;
  // Refresh LRU recency
  zoneBaseCanvasCache.delete(key);
  zoneBaseCanvasCache.set(key, existing);
  return existing;
}

function setCachedZoneBaseCanvas(key: string, canvas: HTMLCanvasElement): void {
  if (zoneBaseCanvasCache.has(key)) {
    zoneBaseCanvasCache.delete(key);
  }
  zoneBaseCanvasCache.set(key, canvas);
  while (zoneBaseCanvasCache.size > MAX_ZONE_BASE_CANVAS_CACHE) {
    const oldestKey = zoneBaseCanvasCache.keys().next().value;
    if (oldestKey === undefined) break;
    const evicted = zoneBaseCanvasCache.get(oldestKey);
    zoneBaseCanvasCache.delete(oldestKey);
    if (evicted) {
      // Explicitly release WebKit / iOS Safari backing store memory
      evicted.width = 0;
      evicted.height = 0;
    }
  }
}

function hashTile(x: number, y: number): number {
  let n = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

type ZoneBiomeKind = 'heartland' | 'alpine' | 'desert' | 'volcanic' | 'crypt' | 'starlight';

interface ZoneBiomePalette {
  kind: ZoneBiomeKind;
  paperInner: string;
  paperMid: string;
  paperOuter: string;
  cliffTop: string;
  cliffFace: string;
  cliffStroke: string;
  cliffCap: string;
  waterDeep: string;
  waterMid: string;
  waterShoal: string;
  waterShoreStroke: string;
  treeBaseA: string;
  treeBaseB: string;
  treeHi: string;
  treeStroke: string;
  treeStyle: 'deciduous' | 'pine' | 'palm' | 'scorched';
}

function getZoneBiomePalette(zoneId: string): ZoneBiomePalette {
  const id = zoneId.toLowerCase();
  if (id.includes('frost') || id.includes('glacier') || id.includes('snow')) {
    return {
      kind: 'alpine',
      paperInner: '#ece8dc',
      paperMid: '#ddd8c8',
      paperOuter: '#bfb8a4',
      cliffTop: '#9aa7b4',
      cliffFace: '#687686',
      cliffStroke: 'rgba(42, 54, 68, 0.84)',
      cliffCap: '#eef3f7',
      waterDeep: '#6a96ae',
      waterMid: '#7da8be',
      waterShoal: '#acd0dc',
      waterShoreStroke: 'rgba(42, 72, 92, 0.78)',
      treeBaseA: '#4d7360',
      treeBaseB: '#3e6150',
      treeHi: '#dfe9ec',
      treeStroke: 'rgba(30, 48, 42, 0.76)',
      treeStyle: 'pine'
    };
  }
  if (id.includes('desert') || id.includes('mirage') || id.includes('dune') || id.includes('sunscorch')) {
    return {
      kind: 'desert',
      paperInner: '#f1dfc0',
      paperMid: '#e3caa0',
      paperOuter: '#c6a471',
      cliffTop: '#ba7e4d',
      cliffFace: '#8c532e',
      cliffStroke: 'rgba(72, 36, 16, 0.84)',
      cliffCap: '#d9a471',
      waterDeep: '#6199a4',
      waterMid: '#78aeb8',
      waterShoal: '#b3d4cf',
      waterShoreStroke: 'rgba(48, 82, 88, 0.74)',
      treeBaseA: '#6c8d45',
      treeBaseB: '#597a37',
      treeHi: '#9db863',
      treeStroke: 'rgba(44, 58, 22, 0.74)',
      treeStyle: 'palm'
    };
  }
  if (id.includes('obsidian') || id.includes('caldera') || id.includes('ashen') || id.includes('ruins')) {
    return {
      kind: 'volcanic',
      paperInner: '#e4d3b8',
      paperMid: '#d3be9c',
      paperOuter: '#b49a74',
      cliffTop: '#6b5e58',
      cliffFace: '#433834',
      cliffStroke: 'rgba(34, 24, 20, 0.88)',
      cliffCap: '#8a7a70',
      waterDeep: '#687b86',
      waterMid: '#7a8e99',
      waterShoal: '#a3b3b8',
      waterShoreStroke: 'rgba(46, 56, 62, 0.76)',
      treeBaseA: '#6b604a',
      treeBaseB: '#574d3b',
      treeHi: '#8a7b5e',
      treeStroke: 'rgba(42, 32, 22, 0.8)',
      treeStyle: 'scorched'
    };
  }
  if (id.includes('crypt') || id.includes('depths') || id.includes('catacomb') || id.includes('tomb') || id.includes('void')) {
    return {
      kind: 'crypt',
      paperInner: '#e1d4bb',
      paperMid: '#cfbe9f',
      paperOuter: '#ae9a78',
      cliffTop: '#7e766b',
      cliffFace: '#524b43',
      cliffStroke: 'rgba(38, 32, 26, 0.86)',
      cliffCap: '#9a9183',
      waterDeep: '#628394',
      waterMid: '#7698a8',
      waterShoal: '#a2bec8',
      waterShoreStroke: 'rgba(40, 62, 74, 0.78)',
      treeBaseA: '#607354',
      treeBaseB: '#4f6145',
      treeHi: '#7e936d',
      treeStroke: 'rgba(34, 46, 28, 0.78)',
      treeStyle: 'deciduous'
    };
  }
  if (id.includes('starlight') || id.includes('lunar')) {
    return {
      kind: 'starlight',
      paperInner: '#e8dfc9',
      paperMid: '#d8ccb0',
      paperOuter: '#b8a888',
      cliffTop: '#7f899c',
      cliffFace: '#535d70',
      cliffStroke: 'rgba(34, 42, 58, 0.84)',
      cliffCap: '#adb8cc',
      waterDeep: '#5d7ea6',
      waterMid: '#7294ba',
      waterShoal: '#a5c0d8',
      waterShoreStroke: 'rgba(38, 58, 86, 0.78)',
      treeBaseA: '#547c74',
      treeBaseB: '#446b64',
      treeHi: '#88b3a8',
      treeStroke: 'rgba(26, 52, 48, 0.76)',
      treeStyle: 'deciduous'
    };
  }
  return {
    kind: 'heartland',
    paperInner: '#efe1c1',
    paperMid: '#e0cca2',
    paperOuter: '#c3a877',
    cliffTop: '#8e846f',
    cliffFace: '#635947',
    cliffStroke: 'rgba(48, 36, 22, 0.84)',
    cliffCap: '#a7b57a',
    waterDeep: '#6c98ab',
    waterMid: '#82abb9',
    waterShoal: '#b2cfd5',
    waterShoreStroke: 'rgba(48, 76, 88, 0.78)',
    treeBaseA: '#6c8b4e',
    treeBaseB: '#5c7a42',
    treeHi: '#96b16f',
    treeStroke: 'rgba(38, 52, 24, 0.76)',
    treeStyle: 'deciduous'
  };
}

function drawCompassRose(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(72, 46, 22, 0.62)';
  ctx.fillStyle = 'rgba(72, 46, 22, 0.56)';
  ctx.lineWidth = 1.4;

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.64, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.72);
    ctx.lineTo(r * 0.13, 0);
    ctx.lineTo(0, r * 0.12);
    ctx.lineTo(-r * 0.13, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(110, 74, 34, 0.42)';
    ctx.fill();
    ctx.restore();
  }

  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.21, 0);
    ctx.lineTo(0, r * 0.16);
    ctx.closePath();
    ctx.fillStyle = i === 0 ? 'rgba(138, 44, 22, 0.86)' : 'rgba(66, 38, 16, 0.76)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(-r * 0.21, 0);
    ctx.lineTo(0, r * 0.16);
    ctx.closePath();
    ctx.fillStyle = 'rgba(235, 218, 182, 0.86)';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(62, 36, 14, 0.85)';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 0, -r - 9);
  ctx.font = 'bold 9px Georgia, serif';
  ctx.fillStyle = 'rgba(62, 36, 14, 0.62)';
  ctx.fillText('S', 0, r + 8);
  ctx.fillText('E', r + 8, 0);
  ctx.fillText('W', -r - 9, 0);
  ctx.restore();
}

function drawIllustratedValenholdBuilding(
  ctx: CanvasRenderingContext2D,
  b: WorldBuildingPlacement,
  offsetX: number,
  offsetY: number,
  tilePx: number
): void {
  const bx = offsetX + b.x * tilePx;
  const by = offsetY + b.y * tilePx;
  const bw = b.w * tilePx;
  const bh = b.h * tilePx;
  const roofPad = tilePx * 0.16;
  const rx = bx - roofPad * 0.6;
  const ry = by - roofPad;
  const rw = bw + roofPad * 1.2;
  const rh = bh + roofPad * 1.15;

  ctx.save();
  ctx.fillStyle = 'rgba(42, 24, 10, 0.28)';
  ctx.beginPath();
  ctx.roundRect(rx + tilePx * 0.18, ry + tilePx * 0.22, rw, rh, 4);
  ctx.fill();

  ctx.fillStyle = '#a89274';
  ctx.strokeStyle = '#362110';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 3);
  ctx.fill();
  ctx.stroke();

  let roofLight = '#a65432';
  let roofDark = '#7c381f';
  let trimColor = '#3f2210';
  let ridgeColor = '#e3c083';
  switch (b.kind) {
    case 'cottage_bank':
      roofLight = '#d8c59e';
      roofDark = '#b0996e';
      trimColor = '#5b4118';
      ridgeColor = '#f5d26b';
      break;
    case 'cottage_boathouse':
      roofLight = '#347599';
      roofDark = '#1d4b66';
      trimColor = '#162c3d';
      ridgeColor = '#ebd09d';
      break;
    case 'cottage_forge':
      roofLight = '#69625d';
      roofDark = '#48423f';
      trimColor = '#29221e';
      ridgeColor = '#d97706';
      break;
    case 'cottage_thatch':
      roofLight = '#cfa356';
      roofDark = '#a67b34';
      trimColor = '#4a3112';
      ridgeColor = '#f2d699';
      break;
    case 'cottage_watchhouse':
      roofLight = '#4c7e94';
      roofDark = '#294c5e';
      trimColor = '#1b313d';
      ridgeColor = '#ebd09d';
      break;
    case 'cottage_sanctuary':
      roofLight = '#4c826a';
      roofDark = '#325c4a';
      trimColor = '#1e3a2e';
      ridgeColor = '#e8d49c';
      break;
    case 'tower_wizard':
      roofLight = '#3c5ea8';
      roofDark = '#253c73';
      trimColor = '#19264a';
      ridgeColor = '#93c5fd';
      break;
    case 'cottage_pet_sanctuary':
      roofLight = '#688c52';
      roofDark = '#496938';
      trimColor = '#2c4020';
      ridgeColor = '#dfd29c';
      break;
    case 'cottage_shop':
      roofLight = '#b85a3a';
      roofDark = '#8b3e24';
      trimColor = '#471e11';
      ridgeColor = '#f5d59c';
      break;
    case 'cottage_salon':
      roofLight = '#8f4f7d';
      roofDark = '#69345c';
      trimColor = '#3b1933';
      ridgeColor = '#f5c2d9';
      break;
    case 'cottage_library':
      roofLight = '#7b3c42';
      roofDark = '#56242a';
      trimColor = '#331216';
      ridgeColor = '#e6c278';
      break;
    case 'fortress_knight':
      roofLight = '#8f897e';
      roofDark = '#69635a';
      trimColor = '#332e29';
      ridgeColor = '#dc2626';
      break;
    case 'tower_archery':
      roofLight = '#87603c';
      roofDark = '#5f4124';
      trimColor = '#362210';
      ridgeColor = '#b91c1c';
      break;
  }

  if (b.kind === 'tower_wizard') {
    const cx = bx + bw * 0.5;
    const cy = by + bh * 0.44;
    const rad = Math.min(bw, bh) * 0.58;
    ctx.fillStyle = roofDark;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = roofLight;
    ctx.beginPath();
    ctx.arc(cx - rad * 0.14, cy - rad * 0.14, rad * 0.82, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = ridgeColor;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2.6, tilePx * 0.14), 0, Math.PI * 2);
    ctx.fill();
  } else if (b.kind === 'fortress_knight') {
    ctx.fillStyle = roofLight;
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(rx, ry, rw, rh, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = roofDark;
    ctx.fillRect(rx + tilePx * 0.34, ry + tilePx * 0.32, rw - tilePx * 0.68, rh - tilePx * 0.64);
    ctx.strokeStyle = 'rgba(40, 34, 28, 0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(rx + tilePx * 0.34, ry + tilePx * 0.32, rw - tilePx * 0.68, rh - tilePx * 0.64);
    const tSize = tilePx * 0.48;
    for (const [tx, ty] of [
      [rx - 2, ry - 2],
      [rx + rw - tSize + 2, ry - 2],
      [rx - 2, ry + rh - tSize + 2],
      [rx + rw - tSize + 2, ry + rh - tSize + 2]
    ]) {
      ctx.fillStyle = '#aba498';
      ctx.fillRect(tx, ty, tSize, tSize);
      ctx.strokeStyle = trimColor;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(tx, ty, tSize, tSize);
    }
    const mx = rx + rw * 0.5;
    const my = ry + rh * 0.5;
    ctx.fillStyle = ridgeColor;
    ctx.beginPath();
    ctx.moveTo(mx - 4, my - 5);
    ctx.lineTo(mx + 6, my - 1);
    ctx.lineTo(mx - 4, my + 3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    const midY = ry + rh * 0.48;
    ctx.fillStyle = roofLight;
    ctx.fillRect(rx, ry, rw, midY - ry);
    ctx.fillStyle = roofDark;
    ctx.fillRect(rx, midY, rw, ry + rh - midY);

    ctx.strokeStyle = 'rgba(30, 18, 8, 0.2)';
    ctx.lineWidth = 0.9;
    const step = Math.max(5, tilePx * 0.34);
    for (let sx = rx + step; sx < rx + rw - 2; sx += step) {
      ctx.beginPath();
      ctx.moveTo(sx, ry + 1);
      ctx.lineTo(sx, ry + rh - 1);
      ctx.stroke();
    }

    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.7;
    ctx.strokeRect(rx, ry, rw, rh);

    ctx.strokeStyle = ridgeColor;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(rx + tilePx * 0.22, midY);
    ctx.lineTo(rx + rw - tilePx * 0.22, midY);
    ctx.stroke();

    if (b.kind === 'cottage_bank') {
      const cx = rx + rw * 0.5;
      ctx.fillStyle = '#e5b84b';
      ctx.strokeStyle = '#5c3c0e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, midY, tilePx * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(cx - tilePx * 0.1, midY - tilePx * 0.1, tilePx * 0.14, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.kind === 'cottage_forge') {
      const chX = rx + tilePx * 0.35;
      const chY = ry + tilePx * 0.25;
      const chS = tilePx * 0.42;
      ctx.fillStyle = '#4a3a30';
      ctx.strokeStyle = '#1f1611';
      ctx.lineWidth = 1.2;
      ctx.fillRect(chX, chY, chS, chS);
      ctx.strokeRect(chX, chY, chS, chS);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(chX + 2, chY + 2, chS - 4, chS - 4);
    } else if (b.kind === 'cottage_shop') {
      const awH = Math.max(4, tilePx * 0.24);
      const stripes = 6;
      const sw = (rw - 4) / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#dc2626' : '#fef3c7';
        ctx.fillRect(rx + 2 + i * sw, ry + rh - awH, sw, awH);
      }
      ctx.strokeStyle = '#471e11';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 2, ry + rh - awH, rw - 4, awH);
    } else if (b.kind === 'cottage_library') {
      const cx = rx + rw * 0.5;
      ctx.fillStyle = '#f5d07a';
      ctx.strokeStyle = '#451a1d';
      ctx.lineWidth = 1.3;
      ctx.fillRect(cx - tilePx * 0.28, midY - tilePx * 0.24, tilePx * 0.56, tilePx * 0.48);
      ctx.strokeRect(cx - tilePx * 0.28, midY - tilePx * 0.24, tilePx * 0.56, tilePx * 0.48);
    } else if (b.kind === 'tower_archery') {
      const cx = rx + rw * 0.5;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(cx, midY - 6);
      ctx.lineTo(cx + 10, midY - 2);
      ctx.lineTo(cx, midY + 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#362210';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, midY - 7);
      ctx.lineTo(cx, midY + 5);
      ctx.stroke();
    } else if (b.kind === 'cottage_sanctuary') {
      const cx = rx + rw * 0.5;
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(cx - 1.5, midY - 5, 3, 10);
      ctx.fillRect(cx - 5, midY - 1.5, 10, 3);
    }
  }

  const doorW = Math.max(6, tilePx * 0.55);
  const doorH = Math.max(3, tilePx * 0.2);
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.1;
  ctx.fillRect(bx + bw * 0.5 - doorW * 0.5, by + bh - doorH * 0.45, doorW, doorH);
  ctx.strokeRect(bx + bw * 0.5 - doorW * 0.5, by + bh - doorH * 0.45, doorW, doorH);

  ctx.restore();
}

function getOrBuildParchmentZoneBaseCanvas(map: ZoneMapData, layout: ParchmentZoneLayout): HTMLCanvasElement {
  const cacheKey = `${map.id}:${map.width}x${map.height}:${layout.canvasW}x${layout.canvasH}:v2`;
  const cached = getCachedZoneBaseCanvas(cacheKey);
  if (cached) return cached;

  const off = document.createElement('canvas');
  off.width = layout.canvasW;
  off.height = layout.canvasH;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const W = layout.canvasW;
  const H = layout.canvasH;
  const palette = getZoneBiomePalette(map.id);

  // 1. Warm aged parchment sheet background
  const paperGrad = ctx.createRadialGradient(W * 0.5, H * 0.48, 90, W * 0.5, H * 0.5, W * 0.65);
  paperGrad.addColorStop(0, palette.paperInner);
  paperGrad.addColorStop(0.68, palette.paperMid);
  paperGrad.addColorStop(1, palette.paperOuter);
  ctx.fillStyle = paperGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle parchment aging mottling
  ctx.save();
  for (let i = 0; i < 56; i++) {
    const px = hashTile(i, 11) * W;
    const py = hashTile(i, 29) * H;
    const pr = 46 + hashTile(i, 47) * 105;
    const stain = ctx.createRadialGradient(px, py, 4, px, py, pr);
    stain.addColorStop(0, i % 2 === 0 ? 'rgba(130, 92, 42, 0.055)' : 'rgba(255, 248, 230, 0.065)');
    stain.addColorStop(1, 'rgba(130, 92, 42, 0)');
    ctx.fillStyle = stain;
    ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  }
  ctx.restore();

  // Subtle cartographer grid / rhumb lines in margins
  ctx.save();
  ctx.strokeStyle = 'rgba(102, 72, 36, 0.09)';
  ctx.lineWidth = 1;
  for (let x = 140; x < W; x += 180) {
    ctx.beginPath();
    ctx.moveTo(x, 18);
    ctx.lineTo(x, H - 18);
    ctx.stroke();
  }
  for (let y = 130; y < H; y += 150) {
    ctx.beginPath();
    ctx.moveTo(18, y);
    ctx.lineTo(W - 18, y);
    ctx.stroke();
  }
  ctx.restore();

  // Antique double-line border frame
  ctx.strokeStyle = 'rgba(72, 44, 18, 0.72)';
  ctx.lineWidth = 2.6;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.strokeStyle = 'rgba(92, 58, 25, 0.45)';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(21, 21, W - 42, H - 42);

  // Soft recessed cartouche frame around the actual zone tile grid
  const { offsetX, offsetY, tilePx, gridPxW, gridPxH } = layout;
  ctx.save();
  ctx.shadowColor = 'rgba(54, 32, 12, 0.28)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#c8b48a';
  ctx.fillRect(offsetX - 4, offsetY - 4, gridPxW + 8, gridPxH + 8);
  ctx.restore();

  const tiles = map.tiles;
  const h = map.height;
  const w = map.width;
  const isValenhold = map.id === 'valenhold';
  const mapBuildings = getZoneBuildings(map.id);
  const isTileInsideBuilding = (tx: number, ty: number): boolean => {
    for (const b of mapBuildings) {
      if (tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h) return true;
    }
    return false;
  };

  const tileAt = (x: number, y: number): string => {
    if (y < 0 || y >= h || x < 0 || x >= w) return '';
    return tiles[y]?.[x] ?? '';
  };

  // 2. Watercolor base tile pass (with coastal water shoal depth!)
  const baseFillFor = (t: string, x: number, y: number): string => {
    const n = hashTile(x, y);
    switch (t) {
      case 'grass':
        return n > 0.68 ? '#c3cf9a' : n > 0.34 ? '#ccd7a6' : '#bac690';
      case 'path':
        return n > 0.5 ? '#e4cf9f' : '#dac390';
      case 'stone':
        return n > 0.5 ? '#ccc2ad' : '#c0b59e';
      case 'water': {
        const nearLand =
          tileAt(x - 1, y) !== 'water' ||
          tileAt(x + 1, y) !== 'water' ||
          tileAt(x, y - 1) !== 'water' ||
          tileAt(x, y + 1) !== 'water';
        if (nearLand) return palette.waterShoal;
        return n > 0.5 ? palette.waterMid : palette.waterDeep;
      }
      case 'bridge':
        return '#9b6738';
      case 'wall':
        return '#856b52';
      case 'cliff':
        return palette.cliffTop;
      case 'tree':
        return palette.kind === 'alpine'
          ? '#e0e3dc'
          : palette.kind === 'desert'
            ? '#e2ca94'
            : palette.kind === 'volcanic'
              ? '#8f8273'
              : '#b8c48f';
      case 'fountain':
        return '#c8beaa';
      case 'sand':
        return n > 0.5 ? '#e8d19b' : '#dec58b';
      case 'snow':
        return n > 0.5 ? '#edf0eb' : '#e2e6df';
      case 'ice':
        return n > 0.5 ? '#b9daea' : '#abd0e3';
      case 'floor_crypt':
        return n > 0.5 ? '#9e9587' : '#938a7c';
      case 'floor_sanctum':
        return n > 0.5 ? '#7e6f78' : '#73646d';
      case 'lava_crack':
        return '#633528';
      default:
        return '#d2c7a8';
    }
  };

  for (let y = 0; y < h; y++) {
    const row = tiles[y];
    if (!row) continue;
    for (let x = 0; x < w; x++) {
      const t = row[x];
      const px = offsetX + x * tilePx;
      const py = offsetY + y * tilePx;
      ctx.fillStyle = baseFillFor(t, x, y);
      ctx.fillRect(px, py, tilePx + 0.65, tilePx + 0.65);
    }
  }

  // 3. Detailed hand-inked terrain cartography pass (cliffs, shorelines, cobbles, dunes, bridges, walls, foliage)
  for (let y = 0; y < h; y++) {
    const row = tiles[y];
    if (!row) continue;
    for (let x = 0; x < w; x++) {
      const t = row[x];
      const px = offsetX + x * tilePx;
      const py = offsetY + y * tilePx;
      const cx = px + tilePx * 0.5;
      const cy = py + tilePx * 0.5;
      const n = hashTile(x, y);

      if (t === 'grass') {
        if (n > 0.72) {
          ctx.strokeStyle = 'rgba(84, 106, 52, 0.34)';
          ctx.lineWidth = Math.max(0.8, tilePx * 0.055);
          const gx = px + tilePx * (0.25 + hashTile(x + 5, y) * 0.5);
          const gy = py + tilePx * (0.45 + hashTile(x, y + 9) * 0.35);
          ctx.beginPath();
          ctx.moveTo(gx - tilePx * 0.1, gy);
          ctx.lineTo(gx - tilePx * 0.14, gy - tilePx * 0.18);
          ctx.moveTo(gx, gy + 1);
          ctx.lineTo(gx + tilePx * 0.02, gy - tilePx * 0.22);
          ctx.moveTo(gx + tilePx * 0.1, gy);
          ctx.lineTo(gx + tilePx * 0.16, gy - tilePx * 0.16);
          ctx.stroke();
        } else if (n < 0.07) {
          ctx.fillStyle = hashTile(x * 3, y) > 0.5 ? 'rgba(234, 179, 8, 0.55)' : 'rgba(239, 108, 128, 0.45)';
          ctx.beginPath();
          ctx.arc(cx + (n - 0.03) * tilePx * 3, cy, Math.max(1.2, tilePx * 0.08), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (t === 'stone' || t === 'floor_crypt' || t === 'floor_sanctum') {
        ctx.strokeStyle =
          t === 'stone' ? 'rgba(112, 96, 72, 0.24)' : 'rgba(42, 34, 30, 0.32)';
        ctx.lineWidth = 0.85;
        ctx.strokeRect(px + 0.5, py + 0.5, tilePx - 1, tilePx - 1);
        if (tilePx >= 14) {
          const midY = py + tilePx * 0.5;
          const splitX = px + tilePx * ((x + y) % 2 === 0 ? 0.48 : 0.65);
          ctx.beginPath();
          ctx.moveTo(px + 1, midY);
          ctx.lineTo(px + tilePx - 1, midY);
          ctx.moveTo(splitX, py + 1);
          ctx.lineTo(splitX, midY);
          ctx.stroke();
        }
      } else if (t === 'sand') {
        if (n > 0.72) {
          ctx.strokeStyle = 'rgba(166, 124, 66, 0.34)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px + tilePx * 0.12, cy + tilePx * 0.1);
          ctx.quadraticCurveTo(cx, cy - tilePx * 0.14, px + tilePx * 0.88, cy + tilePx * 0.06);
          ctx.stroke();
        }
      } else if (t === 'snow' || t === 'ice') {
        if (t === 'ice' && n > 0.55) {
          ctx.strokeStyle = 'rgba(240, 250, 255, 0.65)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px + tilePx * 0.2, py + tilePx * 0.75);
          ctx.lineTo(px + tilePx * 0.72, py + tilePx * 0.22);
          ctx.stroke();
        } else if (t === 'snow' && n > 0.76) {
          ctx.strokeStyle = 'rgba(148, 168, 184, 0.34)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px + tilePx * 0.16, cy);
          ctx.quadraticCurveTo(cx, cy + tilePx * 0.14, px + tilePx * 0.84, cy - tilePx * 0.04);
          ctx.stroke();
        }
      } else if (t === 'water') {
        ctx.strokeStyle = palette.waterShoreStroke;
        ctx.lineWidth = Math.max(1.2, tilePx * 0.1);
        const isCoast = (nx: number, ny: number) => {
          const nt = tileAt(nx, ny);
          return nt !== '' && nt !== 'water' && nt !== 'bridge';
        };
        if (isCoast(x, y - 1)) {
          ctx.beginPath();
          ctx.moveTo(px, py + 0.6);
          ctx.lineTo(px + tilePx, py + 0.6);
          ctx.stroke();
        }
        if (isCoast(x, y + 1)) {
          ctx.beginPath();
          ctx.moveTo(px, py + tilePx - 0.6);
          ctx.lineTo(px + tilePx, py + tilePx - 0.6);
          ctx.stroke();
        }
        if (isCoast(x - 1, y)) {
          ctx.beginPath();
          ctx.moveTo(px + 0.6, py);
          ctx.lineTo(px + 0.6, py + tilePx);
          ctx.stroke();
        }
        if (isCoast(x + 1, y)) {
          ctx.beginPath();
          ctx.moveTo(px + tilePx - 0.6, py);
          ctx.lineTo(px + tilePx - 0.6, py + tilePx);
          ctx.stroke();
        }
        if (n > 0.7) {
          ctx.strokeStyle = 'rgba(238, 248, 252, 0.45)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px + tilePx * 0.18, cy);
          ctx.quadraticCurveTo(cx, cy - tilePx * 0.12, px + tilePx * 0.82, cy);
          ctx.stroke();
        }
      } else if (t === 'path') {
        ctx.strokeStyle = 'rgba(112, 80, 42, 0.44)';
        ctx.lineWidth = Math.max(1, tilePx * 0.065);
        const isSoftEdge = (nx: number, ny: number) => {
          const nt = tileAt(nx, ny);
          return nt === 'grass' || nt === 'sand' || nt === 'snow' || nt === 'tree';
        };
        if (isSoftEdge(x, y - 1)) {
          ctx.beginPath();
          ctx.moveTo(px, py + 0.6);
          ctx.lineTo(px + tilePx, py + 0.6);
          ctx.stroke();
        }
        if (isSoftEdge(x, y + 1)) {
          ctx.beginPath();
          ctx.moveTo(px, py + tilePx - 0.6);
          ctx.lineTo(px + tilePx, py + tilePx - 0.6);
          ctx.stroke();
        }
        if (isSoftEdge(x - 1, y)) {
          ctx.beginPath();
          ctx.moveTo(px + 0.6, py);
          ctx.lineTo(px + 0.6, py + tilePx);
          ctx.stroke();
        }
        if (isSoftEdge(x + 1, y)) {
          ctx.beginPath();
          ctx.moveTo(px + tilePx - 0.6, py);
          ctx.lineTo(px + tilePx - 0.6, py + tilePx);
          ctx.stroke();
        }
        if (n > 0.74) {
          ctx.fillStyle = 'rgba(128, 92, 48, 0.3)';
          ctx.fillRect(px + tilePx * 0.3, py + tilePx * 0.45, Math.max(1.5, tilePx * 0.08), Math.max(1.5, tilePx * 0.08));
        }
      } else if (t === 'bridge') {
        const horizBridge = tileAt(x - 1, y) === 'bridge' || tileAt(x + 1, y) === 'bridge';
        ctx.strokeStyle = 'rgba(66, 38, 16, 0.62)';
        ctx.lineWidth = 1;
        const plankCount = Math.max(3, Math.round(tilePx / 5.5));
        for (let i = 1; i < plankCount; i++) {
          const frac = i / plankCount;
          ctx.beginPath();
          if (horizBridge) {
            ctx.moveTo(px + tilePx * frac, py + 1);
            ctx.lineTo(px + tilePx * frac, py + tilePx - 1);
          } else {
            ctx.moveTo(px + 1, py + tilePx * frac);
            ctx.lineTo(px + tilePx - 1, py + tilePx * frac);
          }
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(48, 26, 10, 0.85)';
        ctx.lineWidth = 1.6;
        if (tileAt(x, y - 1) === 'water') {
          ctx.beginPath();
          ctx.moveTo(px, py + 0.8);
          ctx.lineTo(px + tilePx, py + 0.8);
          ctx.stroke();
        }
        if (tileAt(x, y + 1) === 'water') {
          ctx.beginPath();
          ctx.moveTo(px, py + tilePx - 0.8);
          ctx.lineTo(px + tilePx, py + tilePx - 0.8);
          ctx.stroke();
        }
        if (tileAt(x - 1, y) === 'water') {
          ctx.beginPath();
          ctx.moveTo(px + 0.8, py);
          ctx.lineTo(px + 0.8, py + tilePx);
          ctx.stroke();
        }
        if (tileAt(x + 1, y) === 'water') {
          ctx.beginPath();
          ctx.moveTo(px + tilePx - 0.8, py);
          ctx.lineTo(px + tilePx - 0.8, py + tilePx);
          ctx.stroke();
        }
      } else if (t === 'cliff') {
        const southWalkable = tileAt(x, y + 1) !== '' && tileAt(x, y + 1) !== 'cliff';
        const faceH = southWalkable ? tilePx * 0.44 : tilePx * 0.28;
        ctx.fillStyle = palette.cliffFace;
        ctx.fillRect(px, py + tilePx - faceH, tilePx + 0.5, faceH + 0.5);
        ctx.fillStyle = palette.cliffCap;
        ctx.fillRect(px + 1, py + 1, tilePx - 2, Math.max(2.2, tilePx * 0.24));
        ctx.strokeStyle = palette.cliffStroke;
        ctx.lineWidth = 1;
        const hachures = Math.max(2, Math.round(tilePx / 8));
        for (let i = 0; i < hachures; i++) {
          const hx = px + tilePx * ((i + 0.5) / hachures);
          ctx.beginPath();
          ctx.moveTo(hx, py + tilePx - faceH);
          ctx.lineTo(hx + (n - 0.5) * 2.5, py + tilePx - 1);
          ctx.stroke();
        }
        if (southWalkable) {
          ctx.fillStyle = 'rgba(42, 28, 14, 0.22)';
          ctx.fillRect(px, py + tilePx, tilePx, Math.max(2.5, tilePx * 0.22));
        }
        if (tileAt(x + 1, y) !== '' && tileAt(x + 1, y) !== 'cliff') {
          ctx.fillStyle = 'rgba(42, 28, 14, 0.16)';
          ctx.fillRect(px + tilePx, py, Math.max(2, tilePx * 0.16), tilePx);
        }
      } else if (t === 'wall' && !isTileInsideBuilding(x, y)) {
        ctx.fillStyle = '#735a42';
        ctx.fillRect(px + 1, py + 1, tilePx - 2, tilePx - 2);
        ctx.fillStyle = 'rgba(232, 214, 182, 0.22)';
        ctx.fillRect(px + 1, py + 1, tilePx - 2, Math.max(2, tilePx * 0.22));
        ctx.strokeStyle = 'rgba(46, 28, 13, 0.85)';
        ctx.lineWidth = 1.25;
        ctx.strokeRect(px + 0.5, py + 0.5, tilePx - 1, tilePx - 1);
        if (tileAt(x, y + 1) !== 'wall') {
          ctx.fillStyle = 'rgba(38, 22, 10, 0.22)';
          ctx.fillRect(px + 1, py + tilePx, tilePx - 1, Math.max(2.5, tilePx * 0.2));
        }
      } else if (t === 'fountain') {
        ctx.fillStyle = 'rgba(42, 26, 12, 0.22)';
        ctx.beginPath();
        ctx.arc(cx + 1.5, cy + 1.8, tilePx * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ebe0c6';
        ctx.strokeStyle = '#4a331d';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, tilePx * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4ea5c7';
        ctx.beginPath();
        ctx.arc(cx, cy, tilePx * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(236, 250, 255, 0.72)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, tilePx * 0.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#f0f9ff';
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(1.8, tilePx * 0.1), 0, Math.PI * 2);
        ctx.fill();
      } else if (t === 'lava_crack') {
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = Math.max(2.2, tilePx * 0.22);
        ctx.beginPath();
        ctx.moveTo(px + tilePx * 0.16, py + tilePx * 0.22);
        ctx.lineTo(cx, cy);
        ctx.lineTo(px + tilePx * 0.84, py + tilePx * 0.78);
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = Math.max(1, tilePx * 0.09);
        ctx.stroke();
      } else if (t === 'tree') {
        const jx = (hashTile(x + 3, y) - 0.5) * tilePx * 0.18;
        const jy = (hashTile(x, y + 7) - 0.5) * tilePx * 0.18;
        const rad = tilePx * (0.45 + n * 0.12);

        ctx.fillStyle = 'rgba(46, 32, 16, 0.22)';
        ctx.beginPath();
        ctx.arc(cx + jx + 1.8, cy + jy + 2.2, rad, 0, Math.PI * 2);
        ctx.fill();

        if (palette.treeStyle === 'pine') {
          ctx.fillStyle = n > 0.5 ? palette.treeBaseA : palette.treeBaseB;
          ctx.strokeStyle = palette.treeStroke;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(cx + jx, cy + jy - rad * 1.15);
          ctx.lineTo(cx + jx + rad * 0.95, cy + jy + rad * 0.82);
          ctx.lineTo(cx + jx - rad * 0.95, cy + jy + rad * 0.82);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = palette.treeHi;
          ctx.beginPath();
          ctx.moveTo(cx + jx, cy + jy - rad * 1.1);
          ctx.lineTo(cx + jx + rad * 0.42, cy + jy - rad * 0.18);
          ctx.lineTo(cx + jx - rad * 0.42, cy + jy - rad * 0.18);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = n > 0.5 ? palette.treeBaseA : palette.treeBaseB;
          ctx.beginPath();
          ctx.arc(cx + jx, cy + jy, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = palette.treeHi;
          ctx.beginPath();
          ctx.arc(cx + jx - rad * 0.24, cy + jy - rad * 0.24, rad * 0.54, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = palette.treeStroke;
          ctx.lineWidth = Math.max(0.95, tilePx * 0.07);
          ctx.beginPath();
          ctx.arc(cx + jx, cy + jy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
  }

  // 4. Illustrated Architectural Buildings (Valenhold + Mirrorlake Boathouse!)
  for (const b of mapBuildings) {
    drawIllustratedValenholdBuilding(ctx, b, offsetX, offsetY, tilePx);
  }

  // 5. Village, Outpost & Quarry World Props (full PropKind coverage across all 7 Eras)
  const props = getZoneWorldProps(map.id);
  if (props && props.length > 0) {
    ctx.save();
    for (const p of props) {
      const px = offsetX + (p.x + 0.5) * tilePx;
      const py = offsetY + (p.y + 0.5) * tilePx;
      switch (p.kind) {
        case 'fence_h':
          ctx.strokeStyle = '#6b4222';
          ctx.lineWidth = Math.max(1.8, tilePx * 0.12);
          ctx.beginPath();
          ctx.moveTo(offsetX + p.x * tilePx, py + tilePx * 0.2);
          ctx.lineTo(offsetX + (p.x + 1) * tilePx, py + tilePx * 0.2);
          ctx.stroke();
          break;
        case 'fence_post':
          ctx.fillStyle = '#6b4222';
          ctx.strokeStyle = '#362110';
          ctx.lineWidth = 1;
          ctx.fillRect(px - tilePx * 0.1, py - tilePx * 0.12, tilePx * 0.2, tilePx * 0.24);
          ctx.strokeRect(px - tilePx * 0.1, py - tilePx * 0.12, tilePx * 0.2, tilePx * 0.24);
          break;
        case 'rock':
          ctx.fillStyle = '#8b8378';
          ctx.strokeStyle = '#474038';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(px, py, tilePx * 0.3, tilePx * 0.22, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          break;
        case 'stump':
          ctx.fillStyle = '#8c6239';
          ctx.strokeStyle = '#472c14';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(px, py, tilePx * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          break;
        case 'brazier':
          ctx.fillStyle = '#3b281a';
          ctx.beginPath();
          ctx.arc(px, py, Math.max(2.4, tilePx * 0.15), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fb923c';
          ctx.beginPath();
          ctx.arc(px, py, Math.max(1.4, tilePx * 0.085), 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'arcane_crystal':
        case 'spell_pedestal':
          ctx.fillStyle = p.kind === 'arcane_crystal' ? '#38bdf8' : '#a78bfa';
          ctx.strokeStyle = '#1e3a8a';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py - tilePx * 0.24);
          ctx.lineTo(px + tilePx * 0.16, py);
          ctx.lineTo(px, py + tilePx * 0.24);
          ctx.lineTo(px - tilePx * 0.16, py);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
        case 'arcane_circle':
          ctx.strokeStyle = 'rgba(139, 92, 246, 0.58)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(4, tilePx * 0.38), 0, Math.PI * 2);
          ctx.stroke();
          break;
        case 'archery_target':
          ctx.fillStyle = '#fef3c7';
          ctx.strokeStyle = '#b91c1c';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(3, tilePx * 0.19), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.arc(px, py, Math.max(1.3, tilePx * 0.08), 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'supply_crates':
        case 'coin_chest':
          ctx.fillStyle = p.kind === 'coin_chest' ? '#d97706' : '#a4713b';
          ctx.strokeStyle = '#4a2b10';
          ctx.lineWidth = 1;
          ctx.fillRect(px - tilePx * 0.2, py - tilePx * 0.16, tilePx * 0.4, tilePx * 0.32);
          ctx.strokeRect(px - tilePx * 0.2, py - tilePx * 0.16, tilePx * 0.4, tilePx * 0.32);
          if (p.kind === 'coin_chest') {
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(px - tilePx * 0.06, py - tilePx * 0.04, tilePx * 0.12, tilePx * 0.08);
          }
          break;
        case 'weapon_rack':
        case 'bow_rack':
        case 'knight_armor_stand':
          ctx.fillStyle = '#78716c';
          ctx.strokeStyle = '#292524';
          ctx.lineWidth = 1;
          ctx.fillRect(px - tilePx * 0.22, py - tilePx * 0.12, tilePx * 0.44, tilePx * 0.24);
          ctx.strokeRect(px - tilePx * 0.22, py - tilePx * 0.12, tilePx * 0.44, tilePx * 0.24);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(px - tilePx * 0.14, py - tilePx * 0.05, tilePx * 0.28, tilePx * 0.08);
          break;
        case 'shield_banner':
          ctx.fillStyle = '#b91c1c';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px - tilePx * 0.14, py - tilePx * 0.2);
          ctx.lineTo(px + tilePx * 0.14, py - tilePx * 0.2);
          ctx.lineTo(px + tilePx * 0.14, py + tilePx * 0.08);
          ctx.lineTo(px, py + tilePx * 0.22);
          ctx.lineTo(px - tilePx * 0.14, py + tilePx * 0.08);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          break;
        case 'war_table':
        case 'banquet_table':
        case 'bookshelf':
        case 'herb_shelf':
          ctx.fillStyle = p.kind === 'herb_shelf' ? '#3f6212' : '#7c4a21';
          ctx.strokeStyle = '#362110';
          ctx.lineWidth = 1;
          ctx.fillRect(px - tilePx * 0.26, py - tilePx * 0.16, tilePx * 0.52, tilePx * 0.32);
          ctx.strokeRect(px - tilePx * 0.26, py - tilePx * 0.16, tilePx * 0.52, tilePx * 0.32);
          break;
        case 'ingot_stack':
          ctx.fillStyle = '#d97706';
          ctx.strokeStyle = '#451a03';
          ctx.lineWidth = 1;
          ctx.fillRect(px - tilePx * 0.2, py - tilePx * 0.1, tilePx * 0.4, tilePx * 0.22);
          ctx.strokeRect(px - tilePx * 0.2, py - tilePx * 0.1, tilePx * 0.4, tilePx * 0.22);
          ctx.fillStyle = '#fde68a';
          ctx.fillRect(px - tilePx * 0.12, py - tilePx * 0.18, tilePx * 0.24, tilePx * 0.1);
          break;
        case 'coal_bin':
          ctx.fillStyle = '#292524';
          ctx.strokeStyle = '#57534e';
          ctx.lineWidth = 1;
          ctx.fillRect(px - tilePx * 0.2, py - tilePx * 0.16, tilePx * 0.4, tilePx * 0.32);
          ctx.strokeRect(px - tilePx * 0.2, py - tilePx * 0.16, tilePx * 0.4, tilePx * 0.32);
          break;
        case 'quench_trough':
          ctx.fillStyle = '#57534e';
          ctx.fillRect(px - tilePx * 0.24, py - tilePx * 0.14, tilePx * 0.48, tilePx * 0.28);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px - tilePx * 0.18, py - tilePx * 0.08, tilePx * 0.36, tilePx * 0.16);
          break;
        case 'grindstone':
          ctx.fillStyle = '#94a3b8';
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(2.6, tilePx * 0.18), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          break;
        case 'mine_timber_arch':
        case 'ruin_arch':
        case 'town_stone_arch':
        case 'grove_arbor_arch':
        case 'harbor_pier_arch':
        case 'interior_beam_arch':
        case 'desert_sandstone_arch':
        case 'frost_timber_arch':
        case 'obsidian_gate_arch': {
          const spanPx = Math.max(tilePx * 1.4, (p.spanTiles ?? 3.4) * tilePx * 0.72);
          ctx.strokeStyle =
            p.kind === 'ruin_arch' || p.kind === 'town_stone_arch'
              ? '#64748b'
              : p.kind === 'obsidian_gate_arch'
                ? '#c2410c'
                : p.kind === 'desert_sandstone_arch'
                  ? '#b45309'
                  : p.kind === 'grove_arbor_arch'
                    ? '#2f6b2f'
                    : '#78350f';
          ctx.lineWidth = Math.max(2, tilePx * 0.14);
          ctx.strokeRect(px - spanPx * 0.5, py - tilePx * 0.22, spanPx, tilePx * 0.44);
          break;
        }
        case 'mine_rail_h':
          ctx.strokeStyle = '#524944';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(offsetX + p.x * tilePx, py - 2);
          ctx.lineTo(offsetX + (p.x + 1) * tilePx, py - 2);
          ctx.moveTo(offsetX + p.x * tilePx, py + 2);
          ctx.lineTo(offsetX + (p.x + 1) * tilePx, py + 2);
          ctx.stroke();
          break;
        case 'ore_minecart':
          ctx.fillStyle = '#57534e';
          ctx.strokeStyle = '#1c1917';
          ctx.lineWidth = 1.2;
          ctx.fillRect(px - tilePx * 0.26, py - tilePx * 0.18, tilePx * 0.52, tilePx * 0.36);
          ctx.strokeRect(px - tilePx * 0.26, py - tilePx * 0.18, tilePx * 0.52, tilePx * 0.36);
          ctx.fillStyle = '#d97706';
          ctx.fillRect(px - tilePx * 0.16, py - tilePx * 0.1, tilePx * 0.32, tilePx * 0.16);
          break;
        case 'fern':
          ctx.fillStyle = 'rgba(46, 125, 50, 0.55)';
          ctx.beginPath();
          ctx.arc(px, py, Math.max(1.6, tilePx * 0.12), 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'flowers_gold':
        case 'flowers_red':
        case 'flowers_blue':
          ctx.fillStyle =
            p.kind === 'flowers_gold'
              ? 'rgba(234, 179, 8, 0.72)'
              : p.kind === 'flowers_red'
                ? 'rgba(225, 29, 72, 0.65)'
                : 'rgba(59, 130, 246, 0.65)';
          ctx.beginPath();
          ctx.arc(px - 2, py, 1.8, 0, Math.PI * 2);
          ctx.arc(px + 2.5, py - 1.5, 1.6, 0, Math.PI * 2);
          ctx.arc(px + 0.5, py + 2.2, 1.5, 0, Math.PI * 2);
          ctx.fill();
          break;
      }
    }
    ctx.restore();
  }

  // 5b. Regional Outpost & Crafting Station Landmarks (Anvils, Hearths, Runic Altars, Quest Boards)
  const drawStationLandmark = (
    tx: number,
    ty: number,
    fill: string,
    stroke: string,
    shape: 'square' | 'diamond' | 'hearth'
  ) => {
    const cx = offsetX + (tx + 0.5) * tilePx;
    const cy = offsetY + (ty + 0.5) * tilePx;
    ctx.save();
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.3;
    if (shape === 'hearth') {
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(3.6, tilePx * 0.28), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(1.8, tilePx * 0.12), 0, Math.PI * 2);
      ctx.fill();
    } else if (shape === 'diamond') {
      const r = Math.max(4, tilePx * 0.3);
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      const r = Math.max(3.5, tilePx * 0.26);
      ctx.fillRect(cx - r, cy - r * 0.78, r * 2, r * 1.56);
      ctx.strokeRect(cx - r, cy - r * 0.78, r * 2, r * 1.56);
    }
    ctx.restore();
  };

  for (const st of map.resourceNodes ?? []) {
    if (st.kind === 'campfire') {
      drawStationLandmark(st.x, st.y, '#ea580c', '#431407', 'hearth');
    } else if (st.kind === 'anvil') {
      drawStationLandmark(st.x, st.y, '#64748b', '#0f172a', 'square');
    } else if (st.kind === 'cauldron') {
      drawStationLandmark(st.x, st.y, '#15803d', '#052e16', 'hearth');
    } else if (st.kind === 'rune_altar') {
      drawStationLandmark(st.x, st.y, '#8b5cf6', '#2e1065', 'diamond');
    } else if (st.kind === 'fletching_bench') {
      drawStationLandmark(st.x, st.y, '#0d9488', '#134e4a', 'square');
    } else if (st.kind === 'crafting_bench') {
      drawStationLandmark(st.x, st.y, '#d97706', '#451a03', 'diamond');
    } else if (st.kind === 'wayfaring_course') {
      drawStationLandmark(st.x, st.y, '#10b981', '#064e3b', 'diamond');
    } else if (st.kind === 'farm_plot') {
      drawStationLandmark(st.x, st.y, '#84cc16', '#365314', 'square');
    } else if (st.kind === 'ranch_pen') {
      drawStationLandmark(st.x, st.y, '#f97316', '#7c2d12', 'square');
    }
  }

  // 6. Shrines & Obelisks baked into terrain layer
  for (const ob of map.obelisks ?? []) {
    const cx = offsetX + (ob.x + 0.5) * tilePx;
    const cy = offsetY + (ob.y + 0.5) * tilePx;
    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(8, tilePx * 0.62), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - tilePx * 0.42);
    ctx.lineTo(cx + tilePx * 0.26, cy);
    ctx.lineTo(cx, cy + tilePx * 0.42);
    ctx.lineTo(cx - tilePx * 0.26, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  for (const sh of map.shrines ?? []) {
    const cx = offsetX + (sh.x + 0.5) * tilePx;
    const cy = offsetY + (sh.y + 0.5) * tilePx;
    ctx.save();
    ctx.fillStyle = 'rgba(250, 204, 21, 0.2)';
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(8, tilePx * 0.62), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(4.5, tilePx * 0.32), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 7. Crisp ink border around the tile grid + antique corner compass rose & scale bar
  ctx.strokeStyle = 'rgba(64, 39, 17, 0.85)';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(offsetX, offsetY, gridPxW, gridPxH);

  drawCompassRose(ctx, 56, H - 56, 24);

  const scaleTiles = 10;
  const barW = Math.min(180, Math.max(64, tilePx * scaleTiles));
  const barX = W - 40 - barW;
  const barY = H - 34;
  ctx.save();
  ctx.fillStyle = 'rgba(62, 36, 14, 0.72)';
  ctx.strokeStyle = 'rgba(62, 36, 14, 0.8)';
  ctx.lineWidth = 1.2;
  ctx.fillRect(barX, barY, barW * 0.5, 4);
  ctx.fillStyle = 'rgba(244, 232, 200, 0.85)';
  ctx.fillRect(barX + barW * 0.5, barY, barW * 0.5, 4);
  ctx.strokeRect(barX, barY, barW, 4);
  ctx.fillStyle = 'rgba(62, 36, 14, 0.78)';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`${scaleTiles} Paces`, barX + barW * 0.5, barY - 3);
  ctx.restore();

  setCachedZoneBaseCanvas(cacheKey, off);
  return off;
}

/**
 * Lazily pre-bakes the static offscreen parchment base canvas for a Zone Map so zooming
 * from Territory -> Live Zone completes in < 1ms without a main-thread draw stall.
 */
export function prewarmParchmentZoneCanvas(map: ZoneMapData): void {
  if (typeof document === 'undefined') return;
  const layout = computeParchmentZoneLayout(map.width, map.height);
  getOrBuildParchmentZoneBaseCanvas(map, layout);
}

export interface MonsterTerritoryCluster {
  templateId: string;
  name: string;
  level: number;
  cx: number;
  cy: number;
  radiusTiles: number;
  count: number;
}

/**
 * Groups raw monster spawn tiles into clean spatial hunting-ground clusters (within ~14 tiles)
 * so the fullscreen Layer 3 Zone Map clearly shows where each monster pack roams.
 */
export function clusterMonsterSpawns(spawns: readonly MonsterSpawnPoint[]): MonsterTerritoryCluster[] {
  const groups: Array<{ templateId: string; xs: number[]; ys: number[] }> = [];
  const MERGE_DIST = 14;

  for (const sp of spawns) {
    let matched = false;
    for (const g of groups) {
      if (g.templateId !== sp.templateId) continue;
      const avgX = g.xs.reduce((a, b) => a + b, 0) / g.xs.length;
      const avgY = g.ys.reduce((a, b) => a + b, 0) / g.ys.length;
      if (Math.hypot(sp.x - avgX, sp.y - avgY) <= MERGE_DIST) {
        g.xs.push(sp.x);
        g.ys.push(sp.y);
        matched = true;
        break;
      }
    }
    if (!matched) {
      groups.push({ templateId: sp.templateId, xs: [sp.x], ys: [sp.y] });
    }
  }

  return groups.map((g) => {
    const cx = g.xs.reduce((a, b) => a + b, 0) / g.xs.length;
    const cy = g.ys.reduce((a, b) => a + b, 0) / g.ys.length;
    let maxD = 2.4;
    for (let i = 0; i < g.xs.length; i++) {
      maxD = Math.max(maxD, Math.hypot(g.xs[i]! - cx, g.ys[i]! - cy) + 1.8);
    }
    const tpl = MONSTER_TEMPLATES[g.templateId];
    return {
      templateId: g.templateId,
      name: tpl?.name ?? g.templateId.replace(/_/g, ' '),
      level: tpl?.level ?? 1,
      cx,
      cy,
      radiusTiles: Math.min(7.5, maxD),
      count: g.xs.length
    };
  });
}

function drawResourceNodeEmblem(
  ctx: CanvasRenderingContext2D,
  node: ResourceNodeState,
  cx: number,
  cy: number,
  tilePx: number
): void {
  const r = Math.max(5.5, Math.min(9.5, tilePx * 0.42));
  let bg = '#4d7c0f';
  const rim = '#fef3c7';
  switch (node.kind) {
    case 'fishing_spot':
      bg = '#0284c7';
      break;
    case 'campfire':
      bg = '#ea580c';
      break;
    case 'anvil':
      bg = '#57534e';
      break;
    case 'ore_vein':
      bg = '#b45309';
      break;
    case 'herb_patch':
      bg = '#15803d';
      break;
    case 'rune_altar':
    case 'rune_essence_rock':
      bg = '#6d28d9';
      break;
    case 'fletching_bench':
      bg = '#0d9488';
      break;
    case 'crafting_bench':
      bg = '#d97706';
      break;
    case 'wayfaring_course':
      bg = '#059669';
      break;
    case 'farm_plot':
      bg = '#65a30d';
      break;
    case 'ranch_pen':
      bg = '#ea580c';
      break;
    case 'cauldron':
      bg = '#0f766e';
      break;
    case 'tree':
      bg = '#3f6212';
      break;
  }

  ctx.save();
  ctx.fillStyle = 'rgba(28, 16, 6, 0.34)';
  ctx.beginPath();
  ctx.arc(cx + 1, cy + 1.5, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = rim;
  ctx.stroke();

  ctx.fillStyle = '#fef9c3';
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 1.25;
  const s = r * 0.56;
  if (node.kind === 'fishing_spot') {
    ctx.beginPath();
    ctx.ellipse(cx - s * 0.12, cy, s * 0.72, s * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.45, cy);
    ctx.lineTo(cx + s * 0.98, cy - s * 0.48);
    ctx.lineTo(cx + s * 0.98, cy + s * 0.48);
    ctx.closePath();
    ctx.fill();
  } else if (node.kind === 'ore_vein') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.92);
    ctx.lineTo(cx + s * 0.78, cy - s * 0.12);
    ctx.lineTo(cx + s * 0.45, cy + s * 0.82);
    ctx.lineTo(cx - s * 0.45, cy + s * 0.82);
    ctx.lineTo(cx - s * 0.78, cy - s * 0.12);
    ctx.closePath();
    ctx.fill();
  } else if (node.kind === 'campfire') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.96);
    ctx.quadraticCurveTo(cx + s * 0.82, cy + s * 0.05, cx, cy + s * 0.88);
    ctx.quadraticCurveTo(cx - s * 0.82, cy + s * 0.05, cx, cy - s * 0.96);
    ctx.fill();
  } else if (node.kind === 'anvil') {
    ctx.fillRect(cx - s * 0.85, cy - s * 0.45, s * 1.7, s * 0.42);
    ctx.fillRect(cx - s * 0.35, cy - s * 0.05, s * 0.7, s * 0.55);
    ctx.fillRect(cx - s * 0.65, cy + s * 0.44, s * 1.3, s * 0.32);
  } else if (node.kind === 'herb_patch') {
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.36, s * 0.38, 0, Math.PI * 2);
    ctx.arc(cx - s * 0.42, cy + s * 0.24, s * 0.36, 0, Math.PI * 2);
    ctx.arc(cx + s * 0.42, cy + s * 0.24, s * 0.36, 0, Math.PI * 2);
    ctx.fill();
  } else if (node.kind === 'rune_altar' || node.kind === 'rune_essence_rock') {
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.95);
    ctx.lineTo(cx + s * 0.75, cy);
    ctx.lineTo(cx, cy + s * 0.95);
    ctx.lineTo(cx - s * 0.75, cy);
    ctx.closePath();
    ctx.fill();
  } else if (node.kind === 'fletching_bench') {
    // Diagonal arrow & curved bow arc
    ctx.beginPath();
    ctx.arc(cx - s * 0.2, cy, s * 0.72, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.8, cy + s * 0.4);
    ctx.lineTo(cx + s * 0.8, cy - s * 0.4);
    ctx.stroke();
  } else if (node.kind === 'crafting_bench') {
    // Faceted gemstone crown
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.9);
    ctx.lineTo(cx + s * 0.85, cy - s * 0.15);
    ctx.lineTo(cx, cy + s * 0.9);
    ctx.lineTo(cx - s * 0.85, cy - s * 0.15);
    ctx.closePath();
    ctx.fill();
  } else if (node.kind === 'wayfaring_course') {
    // Pennant flag on post
    ctx.fillRect(cx - s * 0.55, cy - s * 0.85, s * 0.25, s * 1.7);
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.3, cy - s * 0.8);
    ctx.lineTo(cx + s * 0.85, cy - s * 0.35);
    ctx.lineTo(cx - s * 0.3, cy + s * 0.1);
    ctx.closePath();
    ctx.fill();
  } else if (node.kind === 'farm_plot') {
    // Three sprouting stalks over soil bar
    ctx.fillRect(cx - s * 0.8, cy + s * 0.35, s * 1.6, s * 0.4);
    ctx.fillRect(cx - s * 0.55, cy - s * 0.45, s * 0.25, s * 0.8);
    ctx.fillRect(cx - s * 0.12, cy - s * 0.78, s * 0.25, s * 1.13);
    ctx.fillRect(cx + s * 0.32, cy - s * 0.45, s * 0.25, s * 0.8);
  } else if (node.kind === 'ranch_pen') {
    // Cozy pasture fence + fluffy cloud silhouette
    ctx.beginPath();
    ctx.arc(cx - s * 0.25, cy - s * 0.15, s * 0.42, 0, Math.PI * 2);
    ctx.arc(cx + s * 0.25, cy - s * 0.15, s * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - s * 0.85, cy + s * 0.38, s * 1.7, s * 0.28);
  } else if (node.kind === 'cauldron') {
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.16, s * 0.68, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(cx - s * 0.72, cy - s * 0.18, s * 1.44, s * 0.36);
    ctx.beginPath();
    ctx.arc(cx - s * 0.22, cy - s * 0.52, s * 0.22, 0, Math.PI * 2);
    ctx.arc(cx + s * 0.28, cy - s * 0.64, s * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.92);
    ctx.lineTo(cx + s * 0.75, cy + s * 0.38);
    ctx.lineTo(cx - s * 0.75, cy + s * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - s * 0.2, cy + s * 0.36, s * 0.4, s * 0.48);
  }
  ctx.restore();
}

export interface ParchmentZoneOverlayOpts {
  subAreas: ZoneSubAreaDef[];
  spawns?: readonly MonsterSpawnPoint[];
  highlightSubArea?: { x: number; y: number; name: string } | null;
  npcQuestKinds?: Record<string, 'main' | 'turnin' | 'available' | 'hunt' | null>;
}

/**
 * Draws the high-resolution Layer 3 hand-inked antique parchment zone map (biome terrain,
 * architectural Valenhold buildings, world props, illustrated skilling emblems, monster hunting
 * ground zones, NPC medallions, and antique serif district captions) onto `canvas`.
 * Interactive pins (Portals, Building Doorways, NPCs, YOU, Party, Friends) align 1:1 in `#wm-pin-layer`.
 */
export function drawParchmentZoneMapCanvas(
  canvas: HTMLCanvasElement,
  map: ZoneMapData,
  opts: ParchmentZoneOverlayOpts
): ParchmentZoneLayout {
  const layout = computeParchmentZoneLayout(map.width, map.height);
  if (canvas.width !== layout.canvasW || canvas.height !== layout.canvasH) {
    canvas.width = layout.canvasW;
    canvas.height = layout.canvasH;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return layout;

  const base = getOrBuildParchmentZoneBaseCanvas(map, layout);
  ctx.clearRect(0, 0, layout.canvasW, layout.canvasH);
  ctx.drawImage(base, 0, 0);

  const { offsetX, offsetY, tilePx } = layout;

  // Identify enterable building doorways so canvas sub-area captions never duplicate screen-space building plates
  const doorPortals = map.portals.filter((p) => p.style === 'door');
  const isDenseTown = opts.subAreas.length >= 8;
  const visibleSubAreas = opts.subAreas.filter(
    (sa) => !doorPortals.some((d) => Math.hypot(d.x - sa.x, d.y - 0.55 - sa.y) < 3.0)
  );
  const subAreaScreens = visibleSubAreas.map((sa) => ({
    sa,
    sx: offsetX + (sa.x + 0.5) * tilePx,
    sy: offsetY + (sa.y + 0.5) * tilePx,
    hasTag: Boolean(sa.tag && !isDenseTown)
  }));

  // 1. Shaded Monster Hunting Grounds (combat zones & training dummy areas)
  if (opts.spawns && opts.spawns.length > 0) {
    const clusters = clusterMonsterSpawns(opts.spawns);
    const placedLabels: Array<{ x: number; y: number }> = [];
    for (const c of clusters) {
      const mx = offsetX + (c.cx + 0.5) * tilePx;
      const my = offsetY + (c.cy + 0.5) * tilePx;
      const rx = Math.max(24, c.radiusTiles * tilePx * 0.72);
      const ry = Math.max(18, c.radiusTiles * tilePx * 0.55);
      const isTrainingDummy = Boolean(map.isSafeZone);

      ctx.save();
      ctx.fillStyle = isTrainingDummy ? 'rgba(120, 74, 24, 0.08)' : 'rgba(153, 27, 27, 0.08)';
      ctx.strokeStyle = isTrainingDummy ? 'rgba(120, 74, 24, 0.34)' : 'rgba(153, 27, 27, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Position hunting-ground label cleanly below any nearby sub-area title so captions never overlap
      let labelY = my;
      for (const s of subAreaScreens) {
        if (Math.abs(mx - s.sx) < 125 && Math.abs(labelY - s.sy) < (s.hasTag ? 42 : 28)) {
          labelY = s.sy + (s.hasTag ? 34 : 22);
        }
      }
      for (const prev of placedLabels) {
        if (Math.abs(mx - prev.x) < 120 && Math.abs(labelY - prev.y) < 18) {
          labelY = prev.y + 18;
        }
      }
      labelY = Math.max(offsetY + 14, Math.min(offsetY + layout.gridPxH - 14, labelY));
      placedLabels.push({ x: mx, y: labelY });

      const label = `${c.name} · Lv.${c.level}`;
      ctx.font = '700 12px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.6;
      ctx.strokeStyle = 'rgba(246, 236, 210, 0.94)';
      ctx.strokeText(`⚔ ${label}`, mx, labelY);
      ctx.fillStyle = isTrainingDummy ? '#78350f' : '#7f1d1d';
      ctx.fillText(`⚔ ${label}`, mx, labelY);
      ctx.restore();
    }
  }

  // 2. Illustrated Skilling & Crafting Node Emblems
  for (const node of map.resourceNodes ?? []) {
    const cx = offsetX + (node.x + 0.5) * tilePx;
    const cy = offsetY + (node.y + 0.5) * tilePx;
    drawResourceNodeEmblem(ctx, node, cx, cy, tilePx);
  }

  // 3. NPC brass medallions (interactive pins & quest markers also overlay on #wm-pin-layer)
  for (const npc of map.npcs ?? []) {
    const cx = offsetX + (npc.x + 0.5) * tilePx;
    const cy = offsetY + (npc.y + 0.5) * tilePx;
    const r = Math.max(5.5, Math.min(8.5, tilePx * 0.36));
    const qKind = opts.npcQuestKinds?.[npc.id] ?? null;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = qKind === 'main' ? '#eab308' : qKind === 'turnin' ? '#16a34a' : '#92400e';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#fef3c7';
    ctx.stroke();
    ctx.restore();
  }

  // 4. Optional search-highlighted sub-area beacon ring
  if (opts.highlightSubArea) {
    const hx = offsetX + (opts.highlightSubArea.x + 0.5) * tilePx;
    const hy = offsetY + (opts.highlightSubArea.y + 0.5) * tilePx;
    ctx.save();
    ctx.beginPath();
    ctx.arc(hx, hy, Math.max(30, tilePx * 2.3), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
    ctx.fill();
    ctx.setLineDash([7, 4]);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#b45309';
    ctx.stroke();
    ctx.restore();
  }

  // 5. Antique serif Sub-Area / District captions with subtle parchment halo (open-air districts only)
  ctx.save();
  ctx.font = isDenseTown
    ? 'italic 700 15px Georgia, "Times New Roman", serif'
    : 'italic 700 19px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const { sa, sx, sy, hasTag } of subAreaScreens) {
    const isHl = Boolean(
      opts.highlightSubArea &&
        opts.highlightSubArea.name.toLowerCase() === sa.name.toLowerCase()
    );
    ctx.lineWidth = isHl ? 6 : 4.5;
    ctx.strokeStyle = isHl ? 'rgba(254, 240, 138, 0.96)' : 'rgba(246, 236, 210, 0.9)';
    ctx.strokeText(sa.name, sx, sy);
    ctx.fillStyle = isHl ? '#7c2d12' : 'rgba(46, 24, 9, 0.9)';
    ctx.fillText(sa.name, sx, sy);

    if (hasTag && sa.tag) {
      ctx.save();
      ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = 'rgba(246, 236, 210, 0.9)';
      ctx.strokeText(sa.tag, sx, sy + 16);
      ctx.fillStyle = 'rgba(92, 54, 22, 0.86)';
      ctx.fillText(sa.tag, sx, sy + 16);
      ctx.restore();
    }
  }
  ctx.restore();

  return layout;
}
