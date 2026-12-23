import {
  WORLD_MAP_EDGES,
  WORLD_MAP_REGION_EDGES,
  WORLD_MAP_REGION_MAP,
  WORLD_MAP_REGION_POLYGONS,
  WORLD_MAP_REGIONS,
  WORLD_MAP_ZONE_MAP,
  type WorldMapRegionDef,
  type ZoneMapData,
  type ZoneSubAreaDef
} from '@lutik/shared';
import worldMapParchmentUrl from '../assets/lutik-world-map.webp';
import heartlandRegionParchmentUrl from '../assets/region-heartland-valleys.webp';

export const ATLAS_MAP_W = 1312;
export const ATLAS_MAP_H = 720;

const REGION_ART_BY_ID: Record<string, string> = {
  heartland_valleys: heartlandRegionParchmentUrl
};

if (typeof Image !== 'undefined') {
  for (const url of [worldMapParchmentUrl, heartlandRegionParchmentUrl]) {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  }
}

/**
 * Evaluates a point on a quadratic Bézier curve at parameter t in [0, 1].
 */
function quadPoint(
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  t: number
): { x: number; y: number } {
  const mt = 1 - t;
  return {
    x: mt * mt * x1 + 2 * mt * t * cx + t * t * x2,
    y: mt * mt * y1 + 2 * mt * t * cy + t * t * y2
  };
}

function buildDottedCurveSvg(opts: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  bend: number;
  isSea: boolean;
  isDiscovered: boolean;
  isHighlighted: boolean;
  edgeA: string;
  edgeB: string;
  dotSpacing?: number;
}): string {
  const { x1, y1, x2, y2, bend, isSea, isDiscovered, isHighlighted, edgeA, edgeB, dotSpacing = 48 } = opts;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * bend;
  const cy = my + ny * bend;

  const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  const approxCurveLen = Math.hypot(dx, dy) + Math.abs(bend) * 0.4;
  const dotCount = Math.max(2, Math.min(8, Math.floor(approxCurveLen / dotSpacing)));
  const dotRadius = isSea ? 2.6 : isDiscovered ? 2.8 : 2.2;
  const dotsSvg: string[] = [];
  for (let i = 1; i <= dotCount; i++) {
    const t = i / (dotCount + 1);
    if (approxCurveLen * Math.min(t, 1 - t) < 26) continue;
    const pt = quadPoint(x1, y1, cx, cy, x2, y2, t);
    dotsSvg.push(
      `<circle class="wm-trail-dot" cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${dotRadius}" />`
    );
  }

  const stateClasses = [
    'wm-trail-edge',
    isSea ? 'is-sea' : 'is-land',
    isDiscovered ? 'is-discovered' : 'is-undiscovered',
    isHighlighted ? 'is-highlighted' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return `
    <g class="${stateClasses}" data-edge-a="${edgeA}" data-edge-b="${edgeB}">
      <path class="wm-trail-halo" d="${d}" fill="none" stroke-linecap="round" />
      <path class="wm-trail-line" d="${d}" fill="none" stroke-linecap="round" />
      ${dotsSvg.join('')}
    </g>
  `;
}

/**
 * Layer 1 — Continent Atlas backdrop:
 * Hand-painted antique parchment continent map + seamless touching 7-Region territory borders
 * (interactive hover & tap highlight) + clean dotted regional highway trails.
 */
export function renderContinentMapBackdrop(
  discovered: Set<string>,
  focusRegionId: string | null = null,
  selectedRegionId: string | null = null
): string {
  const bendHints: Record<string, number> = {
    'heartland_valleys:frostpeak_reaches': -34,
    'frostpeak_reaches:obsidian_caldera': -28,
    'heartland_valleys:starlight_sea': -30,
    'heartland_valleys:frontier_crypts': 24,
    'heartland_valleys:ashen_borderlands': -22,
    'frontier_crypts:ashen_borderlands': 18,
    'ashen_borderlands:sunscorched_desert': 32
  };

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

  const trailsSvg = WORLD_MAP_REGION_EDGES.map(([aId, bId]) => {
    const a = WORLD_MAP_REGION_MAP[aId];
    const b = WORLD_MAP_REGION_MAP[bId];
    if (!a || !b) return '';
    return buildDottedCurveSvg({
      x1: a.continentX * (ATLAS_MAP_W / 100),
      y1: a.continentY * (ATLAS_MAP_H / 100),
      x2: b.continentX * (ATLAS_MAP_W / 100),
      y2: b.continentY * (ATLAS_MAP_H / 100),
      bend: bendHints[`${aId}:${bId}`] ?? bendHints[`${bId}:${aId}`] ?? 18,
      isSea: aId === 'starlight_sea' || bId === 'starlight_sea',
      isDiscovered: regionHasDiscovered(aId) && regionHasDiscovered(bId),
      isHighlighted: Boolean(focusRegionId && (focusRegionId === aId || focusRegionId === bId)),
      edgeA: aId,
      edgeB: bId,
      dotSpacing: 58
    });
  }).join('');

  return `
    <img class="worldmap-parchment-img" src="${worldMapParchmentUrl}" alt="" draggable="false" />
    <div class="worldmap-parchment-vignette" aria-hidden="true"></div>
    <svg class="worldmap-regions-svg" viewBox="0 0 ${ATLAS_MAP_W} ${ATLAS_MAP_H}" preserveAspectRatio="none">
      ${regionPolysSvg}
    </svg>
    <svg class="worldmap-trails-svg" viewBox="0 0 ${ATLAS_MAP_W} ${ATLAS_MAP_H}" preserveAspectRatio="none" aria-hidden="true">
      ${trailsSvg}
    </svg>
  `;
}

/**
 * Layer 2 — Regional Parchment Map backdrop:
 * Uses dedicated hand-painted regional parchment artwork when available (e.g. Heartland Valleys),
 * or an aspect-locked parchment zoom-crop of the Continent map for other Regions, plus
 * subtle dotted cartographer trails connecting every zone inside the Region and its border exits.
 */
export function renderRegionalMapBackdrop(
  region: WorldMapRegionDef,
  discovered: Set<string>,
  focusZoneId: string | null = null
): string {
  const customArtUrl = REGION_ART_BY_ID[region.id];
  let imgHtml = '';
  if (customArtUrl) {
    imgHtml = `<img class="worldmap-parchment-img" src="${customArtUrl}" alt="" draggable="false" />`;
  } else if (region.cropBox) {
    const { x0, y0, span } = region.cropBox;
    const scalePct = (10000 / span).toFixed(3);
    const leftPct = ((-x0 * 100) / span).toFixed(3);
    const topPct = ((-y0 * 100) / span).toFixed(3);
    imgHtml = `<img class="worldmap-parchment-img is-region-crop" src="${worldMapParchmentUrl}" alt="" draggable="false" style="width:${scalePct}%; height:${scalePct}%; left:${leftPct}%; top:${topPct}%;" />`;
  } else {
    imgHtml = `<img class="worldmap-parchment-img" src="${worldMapParchmentUrl}" alt="" draggable="false" />`;
  }

  const regionZoneSet = new Set(region.zoneIds);
  const regionalBendHints: Record<string, number> = {
    'valenhold:ironpeak': -28,
    'valenhold:whisperwood': -20,
    'valenhold:mirrorlake': 18,
    'valenhold:meadows': 16,
    'ironpeak:ironpeak_depths': -14,
    'ironpeak_depths:whisperwood': -14,
    'whisperwood:sunbrook_crossing': -16,
    'meadows:sunbrook_crossing': 18,
    'sunbrook_crossing:briarwood_thicket': -18,
    'meadows:briarwood_thicket': 14,
    'meadows:blightwood_glade': -16,
    'briarwood_thicket:blightwood_glade': 18,
    'goblin_outpost:sunken_catacombs': 24,
    'ruins:ashen_citadel': 18,
    'sunscorched_dunes:mirage_canyon': -20,
    'frostpeak_summit:glacier_ridge': -28,
    'obsidian_caldera:caldera_core': -18
  };

  // Internal roads connecting zones inside this region
  const internalTrails = WORLD_MAP_EDGES.filter(([a, b]) => regionZoneSet.has(a) && regionZoneSet.has(b))
    .map(([aId, bId]) => {
      const a = WORLD_MAP_ZONE_MAP[aId];
      const b = WORLD_MAP_ZONE_MAP[bId];
      if (!a || !b) return '';
      return buildDottedCurveSvg({
        x1: a.regionX * (ATLAS_MAP_W / 100),
        y1: a.regionY * (ATLAS_MAP_H / 100),
        x2: b.regionX * (ATLAS_MAP_W / 100),
        y2: b.regionY * (ATLAS_MAP_H / 100),
        bend: regionalBendHints[`${aId}:${bId}`] ?? regionalBendHints[`${bId}:${aId}`] ?? 18,
        isSea: aId === 'starlight_cove' || bId === 'starlight_cove',
        isDiscovered: discovered.has(aId) && discovered.has(bId),
        isHighlighted: Boolean(focusZoneId && (focusZoneId === aId || focusZoneId === bId)),
        edgeA: aId,
        edgeB: bId,
        dotSpacing: 52
      });
    })
    .join('');

  // Border trails extending smoothly from edge zones to each neighboring-Region exit signpost
  const borderTrails = region.borderExits
    .map((exit) => {
      const from = WORLD_MAP_ZONE_MAP[exit.fromZoneId];
      if (!from) return '';
      return buildDottedCurveSvg({
        x1: from.regionX * (ATLAS_MAP_W / 100),
        y1: from.regionY * (ATLAS_MAP_H / 100),
        x2: exit.x * (ATLAS_MAP_W / 100),
        y2: exit.y * (ATLAS_MAP_H / 100),
        bend: exit.isSea ? -20 : 14,
        isSea: Boolean(exit.isSea),
        isDiscovered: discovered.has(exit.fromZoneId) && discovered.has(exit.targetZoneId),
        isHighlighted: Boolean(focusZoneId && focusZoneId === exit.fromZoneId),
        edgeA: exit.fromZoneId,
        edgeB: `exit:${exit.targetRegionId}`,
        dotSpacing: 46
      });
    })
    .join('');

  return `
    ${imgHtml}
    <div class="worldmap-parchment-vignette" aria-hidden="true"></div>
    <svg class="worldmap-trails-svg" viewBox="0 0 ${ATLAS_MAP_W} ${ATLAS_MAP_H}" preserveAspectRatio="none" aria-hidden="true">
      ${borderTrails}
      ${internalTrails}
    </svg>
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
// Layer 3 — Live Hand-Inked Parchment Zone Map Canvas Renderer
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
  const padX = 76;
  const padY = 52;
  const availW = ATLAS_MAP_W - padX * 2;
  const availH = ATLAS_MAP_H - padY * 2;
  const tilePx = Math.max(4, Math.min(availW / Math.max(1, mapW), availH / Math.max(1, mapH)));
  const gridPxW = tilePx * mapW;
  const gridPxH = tilePx * mapH;
  const offsetX = (ATLAS_MAP_W - gridPxW) / 2;
  const offsetY = (ATLAS_MAP_H - gridPxH) / 2;
  return {
    canvasW: ATLAS_MAP_W,
    canvasH: ATLAS_MAP_H,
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
 * coordinates matching the 1312×720 Layer 3 parchment canvas so interactive HTML markers align exactly.
 */
export function zoneTileToCanvasPct(
  layout: ParchmentZoneLayout,
  tx: number,
  ty: number
): { leftPct: number; topPct: number } {
  const cx = layout.offsetX + (tx + 0.5) * layout.tilePx;
  const cy = layout.offsetY + (ty + 0.5) * layout.tilePx;
  return {
    leftPct: Math.max(2, Math.min(98, (cx / layout.canvasW) * 100)),
    topPct: Math.max(3, Math.min(97, (cy / layout.canvasH) * 100))
  };
}

const zoneBaseCanvasCache = new Map<string, HTMLCanvasElement>();

function hashTile(x: number, y: number): number {
  let n = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function drawCompassRose(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(72, 46, 22, 0.58)';
  ctx.fillStyle = 'rgba(72, 46, 22, 0.52)';
  ctx.lineWidth = 1.4;

  // Outer compass rings
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.stroke();

  // 4-point main star
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.2, 0);
    ctx.lineTo(0, r * 0.16);
    ctx.closePath();
    ctx.fillStyle = 'rgba(66, 38, 16, 0.72)';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(-r * 0.2, 0);
    ctx.lineTo(0, r * 0.16);
    ctx.closePath();
    ctx.fillStyle = 'rgba(225, 206, 168, 0.78)';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = 'rgba(62, 36, 14, 0.8)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 0, -r - 10);
  ctx.restore();
}

function getOrBuildParchmentZoneBaseCanvas(map: ZoneMapData, layout: ParchmentZoneLayout): HTMLCanvasElement {
  const cacheKey = `${map.id}:${map.width}x${map.height}`;
  const cached = zoneBaseCanvasCache.get(cacheKey);
  if (cached) return cached;

  const off = document.createElement('canvas');
  off.width = layout.canvasW;
  off.height = layout.canvasH;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const W = layout.canvasW;
  const H = layout.canvasH;

  // 1. Warm aged parchment sheet background
  const paperGrad = ctx.createRadialGradient(W * 0.5, H * 0.48, 80, W * 0.5, H * 0.5, W * 0.64);
  paperGrad.addColorStop(0, '#ecddbc');
  paperGrad.addColorStop(0.68, '#dec99e');
  paperGrad.addColorStop(1, '#c3a776');
  ctx.fillStyle = paperGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle parchment aging mottling
  ctx.save();
  for (let i = 0; i < 48; i++) {
    const px = hashTile(i, 11) * W;
    const py = hashTile(i, 29) * H;
    const pr = 40 + hashTile(i, 47) * 90;
    const stain = ctx.createRadialGradient(px, py, 4, px, py, pr);
    stain.addColorStop(0, i % 2 === 0 ? 'rgba(130, 92, 42, 0.055)' : 'rgba(255, 248, 230, 0.06)');
    stain.addColorStop(1, 'rgba(130, 92, 42, 0)');
    ctx.fillStyle = stain;
    ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
  }
  ctx.restore();

  // Subtle nautical rhumb lines in the parchment margins
  ctx.save();
  ctx.strokeStyle = 'rgba(102, 72, 36, 0.1)';
  ctx.lineWidth = 1;
  for (let x = 120; x < W; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 18);
    ctx.lineTo(x, H - 18);
    ctx.stroke();
  }
  for (let y = 120; y < H; y += 140) {
    ctx.beginPath();
    ctx.moveTo(18, y);
    ctx.lineTo(W - 18, y);
    ctx.stroke();
  }
  ctx.restore();

  // Antique double-line border frame
  ctx.strokeStyle = 'rgba(72, 44, 18, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.strokeStyle = 'rgba(92, 58, 25, 0.45)';
  ctx.lineWidth = 1;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // Soft recessed cartouche frame around the actual zone tile grid
  const { offsetX, offsetY, tilePx, gridPxW, gridPxH } = layout;
  ctx.save();
  ctx.shadowColor = 'rgba(54, 32, 12, 0.25)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#d4c39b';
  ctx.fillRect(offsetX - 3, offsetY - 3, gridPxW + 6, gridPxH + 6);
  ctx.restore();

  // 2. Hand-inked watercolor tile pass
  const tiles = map.tiles;
  const h = map.height;
  const w = map.width;

  const baseFillFor = (t: string, x: number, y: number): string => {
    const n = hashTile(x, y);
    switch (t) {
      case 'grass':
        return n > 0.66 ? '#c5ce9e' : n > 0.33 ? '#ced6aa' : '#bfc895';
      case 'path':
        return n > 0.5 ? '#e1cd9f' : '#d8c291';
      case 'stone':
        return n > 0.5 ? '#cac0ab' : '#bfb49d';
      case 'water':
        return n > 0.5 ? '#96b5c0' : '#8dadba';
      case 'bridge':
        return '#946237';
      case 'wall':
        return '#785f46';
      case 'tree':
        // Base grass underneath inked canopy
        return '#bcc693';
      case 'fountain':
        return '#6daec7';
      case 'sand':
        return n > 0.5 ? '#e5ce98' : '#dcc389';
      case 'snow':
        return n > 0.5 ? '#ebe8de' : '#e2dfd4';
      case 'ice':
        return '#b6d5e3';
      case 'floor_crypt':
        return n > 0.5 ? '#9e9588' : '#948b7e';
      case 'floor_sanctum':
        return n > 0.5 ? '#7c6d75' : '#73646c';
      case 'lava_crack':
        return '#b35327';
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
      ctx.fillRect(px, py, tilePx + 0.6, tilePx + 0.6);
    }
  }

  // 3. Hand-inked terrain details (water shorelines, road edges, stone masonry, bridges, walls, tree canopies)
  for (let y = 0; y < h; y++) {
    const row = tiles[y];
    if (!row) continue;
    for (let x = 0; x < w; x++) {
      const t = row[x];
      const px = offsetX + x * tilePx;
      const py = offsetY + y * tilePx;
      const cx = px + tilePx / 2;
      const cy = py + tilePx / 2;

      if (t === 'water') {
        // Ink shorelines where water meets land
        ctx.strokeStyle = 'rgba(56, 84, 96, 0.72)';
        ctx.lineWidth = Math.max(1, tilePx * 0.11);
        if (y > 0 && tiles[y - 1][x] !== 'water' && tiles[y - 1][x] !== 'bridge') {
          ctx.beginPath();
          ctx.moveTo(px, py + 0.5);
          ctx.lineTo(px + tilePx, py + 0.5);
          ctx.stroke();
        }
        if (y < h - 1 && tiles[y + 1][x] !== 'water' && tiles[y + 1][x] !== 'bridge') {
          ctx.beginPath();
          ctx.moveTo(px, py + tilePx - 0.5);
          ctx.lineTo(px + tilePx, py + tilePx - 0.5);
          ctx.stroke();
        }
        if (x > 0 && tiles[y][x - 1] !== 'water' && tiles[y][x - 1] !== 'bridge') {
          ctx.beginPath();
          ctx.moveTo(px + 0.5, py);
          ctx.lineTo(px + 0.5, py + tilePx);
          ctx.stroke();
        }
        if (x < w - 1 && tiles[y][x + 1] !== 'water' && tiles[y][x + 1] !== 'bridge') {
          ctx.beginPath();
          ctx.moveTo(px + tilePx - 0.5, py);
          ctx.lineTo(px + tilePx - 0.5, py + tilePx);
          ctx.stroke();
        }
        // Gentle water wave hatching
        if (hashTile(x, y) > 0.76) {
          ctx.strokeStyle = 'rgba(232, 244, 248, 0.42)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px + tilePx * 0.2, cy);
          ctx.lineTo(px + tilePx * 0.78, cy);
          ctx.stroke();
        }
      } else if (t === 'path') {
        // Subtle road borders against grass/sand/snow
        ctx.strokeStyle = 'rgba(128, 96, 56, 0.35)';
        ctx.lineWidth = 1;
        if (y > 0 && tiles[y - 1][x] === 'grass') {
          ctx.beginPath();
          ctx.moveTo(px, py + 0.5);
          ctx.lineTo(px + tilePx, py + 0.5);
          ctx.stroke();
        }
        if (y < h - 1 && tiles[y + 1][x] === 'grass') {
          ctx.beginPath();
          ctx.moveTo(px, py + tilePx - 0.5);
          ctx.lineTo(px + tilePx, py + tilePx - 0.5);
          ctx.stroke();
        }
        if (x > 0 && tiles[y][x - 1] === 'grass') {
          ctx.beginPath();
          ctx.moveTo(px + 0.5, py);
          ctx.lineTo(px + 0.5, py + tilePx);
          ctx.stroke();
        }
        if (x < w - 1 && tiles[y][x + 1] === 'grass') {
          ctx.beginPath();
          ctx.moveTo(px + tilePx - 0.5, py);
          ctx.lineTo(px + tilePx - 0.5, py + tilePx);
          ctx.stroke();
        }
      } else if (t === 'bridge') {
        ctx.strokeStyle = 'rgba(58, 34, 14, 0.78)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(px + 0.5, py + 0.5, tilePx - 1, tilePx - 1);
      } else if (t === 'wall') {
        ctx.fillStyle = '#6c523b';
        ctx.fillRect(px + 1, py + 1, tilePx - 2, tilePx - 2);
        ctx.strokeStyle = 'rgba(46, 28, 13, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(px + 0.5, py + 0.5, tilePx - 1, tilePx - 1);
      } else if (t === 'fountain') {
        ctx.fillStyle = '#e8d8b5';
        ctx.beginPath();
        ctx.arc(cx, cy, tilePx * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5ba7c4';
        ctx.beginPath();
        ctx.arc(cx, cy, tilePx * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3b2410';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (t === 'lava_crack') {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = Math.max(1.2, tilePx * 0.14);
        ctx.beginPath();
        ctx.moveTo(px + tilePx * 0.2, py + tilePx * 0.25);
        ctx.lineTo(cx, cy);
        ctx.lineTo(px + tilePx * 0.82, py + tilePx * 0.78);
        ctx.stroke();
      } else if (t === 'tree') {
        const jx = (hashTile(x + 3, y) - 0.5) * tilePx * 0.18;
        const jy = (hashTile(x, y + 7) - 0.5) * tilePx * 0.18;
        const rad = tilePx * (0.43 + hashTile(x, y) * 0.12);
        ctx.fillStyle = 'rgba(58, 42, 22, 0.18)';
        ctx.beginPath();
        ctx.arc(cx + jx + 1.2, cy + jy + 1.5, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = hashTile(x * 2, y) > 0.5 ? '#758f57' : '#657e4a';
        ctx.beginPath();
        ctx.arc(cx + jx, cy + jy, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(46, 58, 30, 0.65)';
        ctx.lineWidth = Math.max(0.8, tilePx * 0.075);
        ctx.stroke();
      }
    }
  }

  // Crisp ink border around the tile grid
  ctx.strokeStyle = 'rgba(64, 39, 17, 0.82)';
  ctx.lineWidth = 2;
  ctx.strokeRect(offsetX, offsetY, gridPxW, gridPxH);

  // Corner antique compass rose in the parchment margin
  drawCompassRose(ctx, 44, H - 46, 20);

  zoneBaseCanvasCache.set(cacheKey, off);
  return off;
}

export interface ParchmentZoneOverlayOpts {
  subAreas: ZoneSubAreaDef[];
  highlightSubArea?: { x: number; y: number; name: string } | null;
  npcQuestKinds?: Record<string, 'main' | 'turnin' | 'available' | 'hunt' | null>;
}

/**
 * Draws the Layer 3 hand-inked antique parchment zone map (base tile blueprint + subtle skilling
 * & NPC landmarks + named sub-area serif captions) onto `canvas`.
 * Interactive pins (Portals, YOU, Party allies, Located Friend) are overlaid as crisp DOM elements
 * using `zoneTileToCanvasPct(layout, tx, ty)`.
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

  // 1. Subtle skilling node dots
  for (const node of map.resourceNodes ?? []) {
    const cx = offsetX + (node.x + 0.5) * tilePx;
    const cy = offsetY + (node.y + 0.5) * tilePx;
    const r = Math.max(3.4, Math.min(6, tilePx * 0.34));

    let fill = '#65a30d';
    if (node.kind === 'fishing_spot') fill = '#0284c7';
    else if (node.kind === 'campfire') fill = '#ea580c';
    else if (node.kind === 'anvil') fill = '#b45309';
    else if (node.kind === 'ore_vein') fill = '#d97706';
    else if (node.kind === 'herb_patch') fill = '#16a34a';
    else if (node.kind === 'rune_altar' || node.kind === 'rune_essence_rock') fill = '#7c3aed';
    else if (node.kind === 'cauldron') fill = '#0d9488';

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#f8ecd0';
    ctx.stroke();
    ctx.restore();
  }

  // 2. NPC brass dots + quest indicator badges
  for (const npc of map.npcs ?? []) {
    const cx = offsetX + (npc.x + 0.5) * tilePx;
    const cy = offsetY + (npc.y + 0.5) * tilePx;
    const r = Math.max(4, Math.min(6.4, tilePx * 0.36));
    const qKind = opts.npcQuestKinds?.[npc.id] ?? null;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = qKind === 'main' ? '#eab308' : qKind === 'turnin' ? '#16a34a' : '#854d0e';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#fef3c7';
    ctx.stroke();

    if (qKind) {
      const sym = qKind === 'main' ? '★' : qKind === 'turnin' ? '?' : '!';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#241406';
      ctx.strokeText(sym, cx, cy - r - 1);
      ctx.fillStyle = qKind === 'turnin' ? '#86efac' : '#fde047';
      ctx.fillText(sym, cx, cy - r - 1);
    }
    ctx.restore();
  }

  // 3. Optional search-highlighted sub-area beacon ring
  if (opts.highlightSubArea) {
    const hx = offsetX + (opts.highlightSubArea.x + 0.5) * tilePx;
    const hy = offsetY + (opts.highlightSubArea.y + 0.5) * tilePx;
    ctx.save();
    ctx.beginPath();
    ctx.arc(hx, hy, Math.max(24, tilePx * 2.2), 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
    ctx.fill();
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#b45309';
    ctx.stroke();
    ctx.restore();
  }

  // 4. Antique serif Sub-Area captions printed gently across the parchment
  ctx.save();
  const isDenseTown = opts.subAreas.length >= 8;
  ctx.font = isDenseTown ? 'italic 700 14px Georgia, "Times New Roman", serif' : 'italic 700 17px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const sa of opts.subAreas) {
    const sx = offsetX + (sa.x + 0.5) * tilePx;
    const sy = offsetY + (sa.y + 0.5) * tilePx;
    const isHl = Boolean(
      opts.highlightSubArea &&
        opts.highlightSubArea.name.toLowerCase() === sa.name.toLowerCase()
    );
    ctx.lineWidth = isHl ? 5 : 4;
    ctx.strokeStyle = isHl ? 'rgba(254, 240, 138, 0.96)' : 'rgba(244, 232, 202, 0.88)';
    ctx.strokeText(sa.name, sx, sy);
    ctx.fillStyle = isHl ? '#7c2d12' : 'rgba(54, 30, 12, 0.88)';
    ctx.fillText(sa.name, sx, sy);
  }
  ctx.restore();

  return layout;
}
