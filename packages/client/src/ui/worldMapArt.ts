import { WORLD_MAP_EDGES, WORLD_MAP_ZONE_MAP } from '@lutik/shared';
import worldMapParchmentUrl from '../assets/lutik-world-map.webp';

const MAP_W = 1312;
const MAP_H = 720;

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

/**
 * Generates subtle hand-inked cartographer trail lines + evenly spaced trail dot markers
 * connecting every zone in WORLD_MAP_EDGES so players can clearly trace the realm's routes
 * across both bright snowfields and dark volcanic/forest terrain.
 */
function buildCartographerTrailsSvg(discovered: Set<string>, focusZoneId: string | null): string {
  // Custom slight quadratic bend offsets per edge so roads weave naturally around painted landmarks
  const bendHints: Record<string, number> = {
    'valenhold:ironpeak': -26,
    'valenhold:whisperwood': 16,
    'valenhold:mirrorlake': -18,
    'valenhold:meadows': -14,
    'valenhold:ruins': -16,
    'mirrorlake:starlight_cove': -22,
    'meadows:briarwood_thicket': 16,
    'briarwood_thicket:goblin_outpost': 18,
    'goblin_outpost:sunken_catacombs': 14,
    'sunken_catacombs:ruins': -12,
    'ruins:ashen_citadel': 14,
    'ashen_citadel:sunscorched_dunes': 28,
    'sunscorched_dunes:mirage_canyon': -16,
    'ironpeak:frostpeak_summit': -20,
    'frostpeak_summit:glacier_ridge': -22,
    'glacier_ridge:obsidian_caldera': -22,
    'obsidian_caldera:caldera_core': -12
  };

  return WORLD_MAP_EDGES.map(([aId, bId]) => {
    const a = WORLD_MAP_ZONE_MAP[aId];
    const b = WORLD_MAP_ZONE_MAP[bId];
    if (!a || !b) return '';

    const x1 = a.mapX * (MAP_W / 100);
    const y1 = a.mapY * (MAP_H / 100);
    const x2 = b.mapX * (MAP_W / 100);
    const y2 = b.mapY * (MAP_H / 100);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len;
    const ny = dx / len;
    const bend = bendHints[`${aId}:${bId}`] ?? bendHints[`${bId}:${aId}`] ?? 12;
    const cx = mx + nx * bend;
    const cy = my + ny * bend;

    const bothDiscovered = discovered.has(aId) && discovered.has(bId);
    const isSeaRoute = aId === 'starlight_cove' || bId === 'starlight_cove';
    const isHighlighted = Boolean(focusZoneId && (focusZoneId === aId || focusZoneId === bId));
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;

    // Place subtle evenly-spaced dot markers along the curve (avoiding the endpoints where zone studs sit)
    const approxCurveLen = Math.hypot(x2 - x1, y2 - y1) + Math.abs(bend) * 0.4;
    const dotCount = Math.max(2, Math.min(7, Math.floor(approxCurveLen / 46)));
    const dotRadius = isSeaRoute ? 2.5 : bothDiscovered ? 2.7 : 2.1;
    const dotsSvg: string[] = [];
    for (let i = 1; i <= dotCount; i++) {
      const t = i / (dotCount + 1);
      // Trim dots too close to endpoints on short roads
      if (approxCurveLen * Math.min(t, 1 - t) < 22) continue;
      const pt = quadPoint(x1, y1, cx, cy, x2, y2, t);
      dotsSvg.push(
        `<circle class="wm-trail-dot" cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${dotRadius}" />`
      );
    }

    const stateClasses = [
      'wm-trail-edge',
      isSeaRoute ? 'is-sea' : 'is-land',
      bothDiscovered ? 'is-discovered' : 'is-undiscovered',
      isHighlighted ? 'is-highlighted' : ''
    ]
      .filter(Boolean)
      .join(' ');

    return `
      <g class="${stateClasses}" data-edge-a="${aId}" data-edge-b="${bId}">
        <path class="wm-trail-halo" d="${d}" fill="none" stroke-linecap="round" />
        <path class="wm-trail-line" d="${d}" fill="none" stroke-linecap="round" />
        ${dotsSvg.join('')}
      </g>
    `;
  }).join('');
}

/**
 * Renders the richly illustrated hand-painted antique parchment fantasy atlas artwork
 * with a recessed sepia edge vignette and subtle ink trail lines + dot waymarks.
 */
export function renderParchmentWorldMapBackdrop(
  discovered: Set<string>,
  focusZoneId: string | null = null
): string {
  const trailsSvg = buildCartographerTrailsSvg(discovered, focusZoneId);
  return `
    <img class="worldmap-parchment-img" src="${worldMapParchmentUrl}" alt="" draggable="false" />
    <div class="worldmap-parchment-vignette" aria-hidden="true"></div>
    <svg class="worldmap-trails-svg" viewBox="0 0 ${MAP_W} ${MAP_H}" preserveAspectRatio="none" aria-hidden="true">
      ${trailsSvg}
    </svg>
  `;
}

/**
 * Minimal hand-inked cartographer mark rendered inside each antique map stud
 * so landmarks feel printed onto the parchment without covering the painted art.
 */
export function getWorldMapPinGlyphSvg(kind: 'town' | 'skilling' | 'combat', zoneId: string): string {
  if (kind === 'town' || zoneId === 'valenhold') {
    // Classic 4-point capital compass star
    return `<svg viewBox="0 0 16 16" class="wm-stud-svg" aria-hidden="true">
      <path d="M8 1.4L9.7 6.3L14.6 8L9.7 9.7L8 14.6L6.3 9.7L1.4 8L6.3 6.3Z" fill="currentColor" />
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
