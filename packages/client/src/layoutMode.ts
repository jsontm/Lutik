export type HudLayoutPref = 'auto' | 'compact' | 'desktop';

export interface DeviceEnvSnapshot {
  innerWidth: number;
  innerHeight: number;
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  coarsePrimary: boolean;
}

export interface ResolvedLayoutMode {
  isPhoneViewport: boolean;
  isTouchTablet: boolean;
  compactPhone: boolean;
  tabletTouch: boolean;
}

export function isTouchTabletOrIpadEnv(env: DeviceEnvSnapshot): boolean {
  const isIpad =
    /\biPad\b/i.test(env.userAgent) ||
    ((/Macintosh/i.test(env.userAgent) || env.platform === 'MacIntel') && env.maxTouchPoints > 1);
  if (isIpad) return true;
  return env.coarsePrimary && Math.max(env.innerWidth, env.innerHeight) <= 1400;
}

export function resolveLayoutMode(
  env: DeviceEnvSnapshot,
  pref: HudLayoutPref = 'auto'
): ResolvedLayoutMode {
  const isPhoneViewport = env.innerWidth <= 680 || env.innerHeight <= 460;
  const isTouchTablet = isTouchTabletOrIpadEnv(env);

  if (pref === 'compact') {
    return {
      isPhoneViewport,
      isTouchTablet,
      compactPhone: true,
      tabletTouch: !isPhoneViewport
    };
  }
  if (pref === 'desktop') {
    return {
      isPhoneViewport,
      isTouchTablet,
      compactPhone: isPhoneViewport,
      tabletTouch: false
    };
  }
  return {
    isPhoneViewport,
    isTouchTablet,
    compactPhone: isPhoneViewport || isTouchTablet,
    tabletTouch: isTouchTablet && !isPhoneViewport
  };
}

export function readDeviceEnvSnapshot(): DeviceEnvSnapshot {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const platform = typeof navigator !== 'undefined' ? navigator.platform || '' : '';
  const maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints ?? 0 : 0;
  const coarsePrimary =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  return {
    innerWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
    innerHeight: typeof window !== 'undefined' ? window.innerHeight : 720,
    userAgent: ua,
    platform,
    maxTouchPoints,
    coarsePrimary
  };
}

export function computeMinimapScale(
  viewW: number,
  viewH: number,
  mapW: number,
  mapH: number,
  userScale = 1
): number {
  const isCompactLandscape = viewH <= 500;
  const isPortrait = viewH > viewW;
  const isTablet = viewW >= 768 && !isCompactLandscape;
  const baseScale = isCompactLandscape
    ? 2.6
    : isPortrait
      ? isTablet
        ? 3.45
        : 2.6
      : isTablet
        ? 4.5
        : 3.5;
  const userMult = Math.max(0.6, Math.min(1.8, userScale));
  const maxScaleW = (viewW * (isPortrait ? 0.34 : 0.44)) / Math.max(1, mapW);
  const maxScaleH = (viewH * (isPortrait ? 0.30 : 0.42)) / Math.max(1, mapH);
  return Math.max(1.2, Math.min(baseScale * userMult, maxScaleW, maxScaleH));
}

export interface FixedMinimapBox {
  /** Consistent pixel width of the radar viewport across every zone & interior */
  width: number;
  /** Consistent pixel height of the radar viewport across every zone & interior */
  height: number;
  /** Consistent pixels-per-tile radar zoom so markers & terrain stay readable in both small towns and huge regions */
  tilePx: number;
}

/**
 * Computes a consistent, fixed-size player-centered radar minimap box that NEVER
 * changes size when moving between zones or interiors (Valenhold, Mirrorlake,
 * tiny interiors, or large future Lv.200 regions), while still respecting the
 * user's S/M/L/XL minimap size setting.
 */
export function computeFixedMinimapBox(
  viewW: number,
  viewH: number,
  userScale = 1
): FixedMinimapBox {
  const isCompactLandscape = viewH <= 500;
  const isPortrait = viewH > viewW;
  const isTablet = viewW >= 768 && !isCompactLandscape;
  const userMult = Math.max(0.6, Math.min(1.8, userScale));

  const baseW = isCompactLandscape ? 124 : isPortrait ? (isTablet ? 148 : 114) : isTablet ? 184 : 148;
  const baseH = isCompactLandscape ? 84 : isPortrait ? (isTablet ? 106 : 82) : isTablet ? 132 : 104;
  const baseTilePx = isCompactLandscape ? 3.8 : isPortrait ? (isTablet ? 4.2 : 3.6) : isTablet ? 5.0 : 4.2;

  const maxW = Math.round(viewW * (isCompactLandscape ? 0.24 : isPortrait ? 0.36 : 0.28));
  const maxH = Math.round(viewH * (isCompactLandscape ? 0.28 : isPortrait ? 0.24 : 0.30));

  const width = Math.max(88, Math.min(maxW, Math.round(baseW * userMult)));
  const height = Math.max(62, Math.min(maxH, Math.round(baseH * userMult)));
  const effectiveMult = Math.min(width / baseW, height / baseH);
  const tilePx = Math.max(2.4, Number((baseTilePx * effectiveMult).toFixed(2)));

  return { width, height, tilePx };
}

export interface OffscreenCompassLayout {
  screenX: number;
  screenY: number;
  pillCx: number;
  pillCy: number;
  tipX: number;
  tipY: number;
  angle: number;
}

/**
 * Projects a world-space beacon into screen coordinates using the renderer's camera-centered
 * transform (`sx = viewW / 2 + worldX - camX`, `sy = viewH / 2 + worldY - camY`).
 * Returns `null` when the beacon is already clearly visible on screen, or the clamped screen-edge
 * pill + outward directional arrow coordinates pointing directly toward the off-screen target.
 */
export function computeOffscreenCompassPointer(params: {
  worldX: number;
  worldY: number;
  camX: number;
  camY: number;
  viewW: number;
  viewH: number;
  pillW: number;
  pillH: number;
  pulse?: number;
}): OffscreenCompassLayout | null {
  const { worldX, worldY, camX, camY, viewW, viewH, pillW, pillH } = params;
  const pulse = Math.max(0, Math.min(1, params.pulse ?? 0));

  const cx = viewW * 0.5;
  const cy = viewH * 0.5;
  const sx = cx + (worldX - camX);
  const sy = cy + (worldY - camY);

  // Hide the off-screen compass whenever the world beacon itself is already visible on screen
  const visPadX = Math.min(48, viewW * 0.08);
  const visPadTop = Math.min(58, viewH * 0.13);
  const visPadBottom = Math.min(62, viewH * 0.14);
  if (sx >= visPadX && sx <= viewW - visPadX && sy >= visPadTop && sy <= viewH - visPadBottom) {
    return null;
  }

  const dx = sx - cx;
  const dy = sy - cy;
  const rayAngle = Math.atan2(dy, dx);
  const cos = Math.cos(rayAngle);
  const sin = Math.sin(rayAngle);

  const isCompactLandscape = viewH <= 500;
  const hw = pillW * 0.5;
  const hh = pillH * 0.5;

  const edgePadX = Math.max(26 + hw, Math.min(84, viewW * 0.12));
  const edgeTop = isCompactLandscape ? Math.max(82, 24 + hh) : Math.max(108, 28 + hh);
  const edgeBottom = isCompactLandscape ? viewH - Math.max(66, 24 + hh) : viewH - Math.max(104, 28 + hh);

  const minX = Math.min(cx, edgePadX);
  const maxX = Math.max(cx, viewW - edgePadX);
  const minY = Math.min(cy, edgeTop);
  const maxY = Math.max(cy, edgeBottom);

  const tx = Math.abs(cos) > 1e-4 ? (cos > 0 ? (maxX - cx) / cos : (minX - cx) / cos) : Infinity;
  const ty = Math.abs(sin) > 1e-4 ? (sin > 0 ? (maxY - cy) / sin : (minY - cy) / sin) : Infinity;
  const tEdge = Math.max(0, Math.min(tx, ty));

  const pillCx = Math.round(Math.max(minX, Math.min(maxX, cx + cos * tEdge)));
  const pillCy = Math.round(Math.max(minY, Math.min(maxY, cy + sin * tEdge)));

  // Aim the arrow straight from the clamped pill center toward the true screen-space target
  const angle = Math.atan2(sy - pillCy, sx - pillCx);
  const aCos = Math.cos(angle);
  const aSin = Math.sin(angle);
  const borderDist = Math.min(
    Math.abs(aCos) > 1e-4 ? hw / Math.abs(aCos) : Infinity,
    Math.abs(aSin) > 1e-4 ? hh / Math.abs(aSin) : Infinity
  );
  const arrowDist = borderDist + 10 + pulse * 2.5;
  const tipX = pillCx + aCos * arrowDist;
  const tipY = pillCy + aSin * arrowDist;

  return { screenX: sx, screenY: sy, pillCx, pillCy, tipX, tipY, angle };
}

/**
 * Computes exact XP gained between two snapshots, including across single or multiple level-ups.
 */
export function computeXpGainDelta(params: {
  prevLevel: number;
  prevXp: number;
  prevXpToNext: number;
  nextLevel: number;
  nextXp: number;
  xpForLevel: (level: number) => number;
}): number {
  const { prevLevel, prevXp, prevXpToNext, nextLevel, nextXp, xpForLevel } = params;
  if (nextLevel < prevLevel) return 0;
  if (nextLevel === prevLevel) {
    return Math.max(0, nextXp - prevXp);
  }
  let delta = Math.max(0, prevXpToNext - prevXp);
  for (let lv = prevLevel + 1; lv < nextLevel; lv += 1) {
    delta += Math.max(0, xpForLevel(lv));
  }
  delta += Math.max(0, nextXp);
  return delta;
}

/**
 * Clamps the world camera center inside the playable map bounds so overworld edges and corners
 * never reveal outside void; the hero smoothly de-centers near borders. Small interiors whose
 * dimensions fit inside the viewport remain cleanly centered.
 */
export function clampCameraPosition(params: {
  rawX: number;
  rawY: number;
  mapPxW: number;
  mapPxH: number;
  viewW: number;
  viewH: number;
}): { x: number; y: number } {
  const { rawX, rawY, mapPxW, mapPxH, viewW, viewH } = params;
  const x =
    mapPxW <= viewW ? mapPxW * 0.5 : Math.max(viewW * 0.5, Math.min(mapPxW - viewW * 0.5, rawX));
  const y =
    mapPxH <= viewH ? mapPxH * 0.5 : Math.max(viewH * 0.5, Math.min(mapPxH - viewH * 0.5, rawY));
  return { x, y };
}

/**
 * Computes smooth proximity/hover visibility alpha (0..1) for world skilling & resource node labels.
 * Keeps the world visually uncluttered while roaming and smoothly reveals names on walk-up, hover, or interaction.
 */
export function computeResourceLabelAlpha(opts: {
  distTiles: number;
  isHovered: boolean;
  isInteracting: boolean;
  isHidden?: boolean;
}): number {
  if (opts.isHidden) return 0;
  if (opts.isHovered || opts.isInteracting) return 1;
  const fullDist = 3.2;
  const fadeOutDist = 4.4;
  if (opts.distTiles <= fullDist) return 1;
  if (opts.distTiles >= fadeOutDist) return 0;
  return (fadeOutDist - opts.distTiles) / (fadeOutDist - fullDist);
}
