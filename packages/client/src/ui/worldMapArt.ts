import { WORLD_MAP_EDGES, WORLD_MAP_ZONE_MAP } from '@lutik/shared';
import worldMapParchmentUrl from '../assets/lutik-world-map.webp';

const MAP_W = 1312;
const MAP_H = 720;

/**
 * Generates delicate hand-inked cartographer trail & sea-passage overlays that
 * blend directly into the antique parchment via CSS multiply blending.
 */
function buildCartographerTrailsSvg(discovered: Set<string>): string {
  const bendHints: Record<string, number> = {
    'valenhold:ironpeak': -22,
    'valenhold:whisperwood': 14,
    'valenhold:mirrorlake': -18,
    'valenhold:meadows': -14,
    'valenhold:ruins': -16,
    'mirrorlake:starlight_cove': -26,
    'meadows:briarwood_thicket': 16,
    'briarwood_thicket:goblin_outpost': 18,
    'goblin_outpost:sunken_catacombs': 14,
    'sunken_catacombs:ruins': -12,
    'ruins:ashen_citadel': 14,
    'ashen_citadel:sunscorched_dunes': 22,
    'sunscorched_dunes:mirage_canyon': -14,
    'ironpeak:frostpeak_summit': -18,
    'frostpeak_summit:glacier_ridge': -22,
    'glacier_ridge:obsidian_caldera': -18,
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
    const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;

    if (isSeaRoute) {
      return `<path d="${d}" fill="none" stroke="${bothDiscovered ? 'rgba(36, 58, 76, 0.72)' : 'rgba(42, 64, 82, 0.42)'}" stroke-width="${bothDiscovered ? 2.4 : 1.8}" stroke-dasharray="5 7" stroke-linecap="round" />`;
    }

    return `<path d="${d}" fill="none" stroke="${bothDiscovered ? 'rgba(66, 39, 18, 0.68)' : 'rgba(72, 48, 26, 0.36)'}" stroke-width="${bothDiscovered ? 2.4 : 1.7}" stroke-dasharray="${bothDiscovered ? '7 5' : '3 6'}" stroke-linecap="round" />`;
  }).join('');
}

/**
 * Renders the hand-painted antique parchment fantasy atlas artwork with a warm
 * recessed paper vignette and subtle sepia cartographer ink trails.
 */
export function renderParchmentWorldMapBackdrop(discovered: Set<string>): string {
  const trailsSvg = buildCartographerTrailsSvg(discovered);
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
  // Crisp small ink cartographer point
  return `<svg viewBox="0 0 16 16" class="wm-stud-svg" aria-hidden="true">
    <circle cx="8" cy="8" r="3.4" fill="currentColor" />
  </svg>`;
}
