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

export interface HudAvoidRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Projects a world-space beacon into screen coordinates using the renderer's camera-centered
 * transform (`sx = viewW / 2 + worldX - camX`, `sy = viewH / 2 + worldY - camY`).
 * Returns `null` when the beacon is already clearly visible on screen, or the clamped screen-edge
 * pill + outward directional arrow coordinates pointing directly toward the off-screen target.
 * When `avoidRects` are supplied (e.g. the top-right Minimap or right-edge quickslots), the
 * clamped pill slides cleanly clear of every HUD rectangle so it is never clipped underneath.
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
  avoidRects?: ReadonlyArray<HudAvoidRect>;
}): OffscreenCompassLayout | null {
  const { worldX, worldY, camX, camY, viewW, viewH, pillW, pillH, avoidRects } = params;
  const pulse = Math.max(0, Math.min(1, params.pulse ?? 0));

  const cx = viewW * 0.5;
  const cy = viewH * 0.5;
  const sx = cx + (worldX - camX);
  const sy = cy + (worldY - camY);

  // Hide the off-screen compass whenever the world beacon itself is already visible inside the viewport
  const visPadX = Math.min(20, viewW * 0.03);
  const visPadTop = Math.min(24, viewH * 0.05);
  const visPadBottom = Math.min(22, viewH * 0.05);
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

  let pillCx = Math.round(Math.max(minX, Math.min(maxX, cx + cos * tEdge)));
  let pillCy = Math.round(Math.max(minY, Math.min(maxY, cy + sin * tEdge)));

  // Protect the center of the viewport (the hero sprite, nameplate, and immediate surroundings)
  // so HUD avoidance can NEVER push a compass banner onto the player's character.
  const heroSafeW = Math.min(200, viewW * 0.26);
  const heroSafeH = Math.min(150, viewH * 0.38);
  const heroSafeRect: HudAvoidRect = {
    x: cx - heroSafeW * 0.5,
    y: cy - heroSafeH * 0.5,
    w: heroSafeW,
    h: heroSafeH
  };

  const overlapsSingleRect = (px: number, py: number, halfW: number, halfH: number, rect: HudAvoidRect): boolean =>
    px + halfW > rect.x &&
    px - halfW < rect.x + rect.w &&
    py + halfH > rect.y &&
    py - halfH < rect.y + rect.h;

  // Keep the pill + directional arrowhead clear of HUD panels AND the central character safe zone
  const hudRects = (avoidRects ?? []).filter((r) => r.w > 0 && r.h > 0);
  const activeRects: HudAvoidRect[] = [...hudRects, heroSafeRect];
  if (activeRects.length > 0) {
    const arrowMargin = 16;
    const footW = hw + arrowMargin;
    const footH = hh + arrowMargin;

    const overlapArea = (px: number, py: number): number => {
      let area = 0;
      const l = px - footW;
      const r = px + footW;
      const t = py - footH;
      const b = py + footH;
      for (const rect of activeRects) {
        const ox = Math.min(r, rect.x + rect.w) - Math.max(l, rect.x);
        const oy = Math.min(b, rect.y + rect.h) - Math.max(t, rect.y);
        if (ox > 0 && oy > 0) area += ox * oy;
      }
      return area;
    };

    if (overlapArea(pillCx, pillCy) > 0) {
      const origX = pillCx;
      const origY = pillCy;
      const clampX = (v: number) => Math.round(Math.max(minX, Math.min(maxX, v)));
      const clampY = (v: number) => Math.round(Math.max(minY, Math.min(maxY, v)));
      const candidates: Array<{ x: number; y: number }> = [];
      const addCand = (x: number, y: number) => {
        candidates.push({ x: clampX(x), y: clampY(y) });
      };

      for (const r of activeRects) {
        const leftX = r.x - footW;
        const rightX = r.x + r.w + footW;
        const aboveY = r.y - footH;
        const belowY = r.y + r.h + footH;
        addCand(origX, belowY);
        addCand(leftX, origY);
        addCand(origX, aboveY);
        addCand(rightX, origY);
        addCand(leftX, belowY);
        addCand(rightX, belowY);
        addCand(leftX, aboveY);
        addCand(rightX, aboveY);
      }
      // Perimeter edge slide candidates so avoidance prefers staying along the screen rim
      addCand(minX, origY);
      addCand(maxX, origY);
      addCand(origX, minY);
      addCand(origX, maxY);
      addCand(minX, minY);
      addCand(maxX, minY);
      addCand(minX, maxY);
      addCand(maxX, maxY);
      // Pairwise corner candidates (e.g. slide below Minimap AND left of right-side quickslot flasks)
      for (let i = 0; i < activeRects.length; i++) {
        for (let j = i + 1; j < activeRects.length; j++) {
          const a = activeRects[i];
          const b = activeRects[j];
          const xs = [a.x - footW, a.x + a.w + footW, b.x - footW, b.x + b.w + footW];
          const ys = [a.y - footH, a.y + a.h + footH, b.y - footH, b.y + b.h + footH];
          for (const x of xs) {
            for (const y of ys) {
              addCand(x, y);
            }
          }
        }
      }

      let bestFree: { x: number; y: number; distSq: number } | null = null;
      let bestFallback: { x: number; y: number; area: number; distSq: number } | null = null;
      for (const cand of candidates) {
        const area = overlapArea(cand.x, cand.y);
        const distSq = (cand.x - origX) ** 2 + (cand.y - origY) ** 2;
        if (area === 0) {
          if (!bestFree || distSq < bestFree.distSq) {
            bestFree = { x: cand.x, y: cand.y, distSq };
          }
        } else if (
          !overlapsSingleRect(cand.x, cand.y, hw + 6, hh + 6, heroSafeRect) &&
          (!bestFallback ||
            area < bestFallback.area ||
            (area === bestFallback.area && distSq < bestFallback.distSq))
        ) {
          bestFallback = { x: cand.x, y: cand.y, area, distSq };
        }
      }

      if (bestFree) {
        pillCx = bestFree.x;
        pillCy = bestFree.y;
      } else if (bestFallback && bestFallback.area < overlapArea(origX, origY)) {
        pillCx = bestFallback.x;
        pillCy = bestFallback.y;
      }
    }
  }

  // Hard invariant: never render an off-screen compass banner over the character in the middle of the screen
  if (overlapsSingleRect(pillCx, pillCy, hw + 6, hh + 6, heroSafeRect)) {
    return null;
  }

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

export interface CenteredTopHudLane {
  /** Viewport X pixel where `.hud-center-stack` is centered (`left` paired with `translateX(-50%)`) */
  centerX: number;
  /** Maximum width around `centerX` guaranteed clear of both left HUD strip and right minimap */
  maxWidth: number;
  /** Left safe boundary in viewport pixels */
  laneLeft: number;
  /** Right safe boundary in viewport pixels */
  laneRight: number;
}

/**
 * Places the top HUD stack (`#tutorial-tracker`, target pill, banners) at exact 50% viewport center
 * whenever it fits between the top-left Menu+HP/MP strip and the top-right minimap.
 * On narrower landscape phones (or with Dynamic Island / XL minimap), nudges minimally inside
 * `[laneLeft, laneRight]` and caps `maxWidth` symmetrically around `centerX` so no child ever
 * overlaps the player vitals or minimap.
 */
export function computeCenteredTopHudLane(params: {
  viewW: number;
  leftObstructionRight: number;
  rightObstructionLeft: number;
  preferredWidth: number;
  gapPx?: number;
  minWidth?: number;
}): CenteredTopHudLane {
  const { viewW, leftObstructionRight, rightObstructionLeft, preferredWidth } = params;
  const gap = Math.max(4, params.gapPx ?? 8);
  const minW = Math.max(120, params.minWidth ?? 160);

  const laneLeft = Math.max(gap, Math.ceil(leftObstructionRight + gap));
  const laneRight = Math.min(viewW - gap, Math.floor(rightObstructionLeft - gap));
  const rawLaneWidth = laneRight - laneLeft;

  if (rawLaneWidth <= minW) {
    const maxWidth = Math.max(120, Math.min(viewW - gap * 2, Math.max(rawLaneWidth, minW)));
    const rawCenter = (laneLeft + laneRight) / 2;
    const centerX = Math.round(
      Math.max(gap + maxWidth / 2, Math.min(viewW - gap - maxWidth / 2, rawCenter))
    );
    return {
      centerX,
      maxWidth: Math.round(maxWidth),
      laneLeft,
      laneRight
    };
  }

  const boxWidth = Math.min(preferredWidth, rawLaneWidth);
  const idealLeft = (viewW - boxWidth) / 2;
  const clampedLeft = Math.max(laneLeft, Math.min(laneRight - boxWidth, idealLeft));
  const centerX = Math.round(clampedLeft + boxWidth / 2);
  // Symmetric max width around centerX guarantees every child inside `.hud-center-stack`
  // stays cleanly inside `[laneLeft, laneRight]` with zero corner overlap even on odd pixel widths.
  const symmetricLimit = Math.floor(2 * Math.min(centerX - laneLeft, laneRight - centerX));
  const maxWidth = Math.max(120, Math.min(rawLaneWidth, symmetricLimit));

  return {
    centerX,
    maxWidth: Math.round(maxWidth),
    laneLeft,
    laneRight
  };
}

export interface SafeViewportInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface FloatingBoxAnchor {
  xRatio: number;
  yRatio: number;
  anchorX: 'left' | 'right';
  anchorY: 'top' | 'bottom';
}

export function computeClampedFloatingBox(params: {
  left: number;
  top: number;
  width: number;
  height: number;
  viewW: number;
  viewH: number;
  insets?: Partial<SafeViewportInsets>;
  padPx?: number;
}): { left: number; top: number } {
  const pad = Math.max(0, params.padPx ?? 6);
  const safeLeft = Math.max(0, params.insets?.left ?? 0);
  const safeRight = Math.max(0, params.insets?.right ?? 0);
  const safeTop = Math.max(0, params.insets?.top ?? 0);
  const safeBottom = Math.max(0, params.insets?.bottom ?? 0);

  const minLeft = pad + safeLeft;
  const minTop = pad + safeTop;
  const maxLeft = Math.max(minLeft, params.viewW - params.width - pad - safeRight);
  const maxTop = Math.max(minTop, params.viewH - params.height - pad - safeBottom);

  return {
    left: Math.round(Math.max(minLeft, Math.min(maxLeft, params.left))),
    top: Math.round(Math.max(minTop, Math.min(maxTop, params.top)))
  };
}

export function encodeFloatingBoxAnchor(params: {
  left: number;
  top: number;
  width: number;
  height: number;
  viewW: number;
  viewH: number;
  insets?: Partial<SafeViewportInsets>;
  padPx?: number;
}): FloatingBoxAnchor {
  const pad = Math.max(0, params.padPx ?? 6);
  const safeLeft = Math.max(0, params.insets?.left ?? 0);
  const safeRight = Math.max(0, params.insets?.right ?? 0);
  const safeTop = Math.max(0, params.insets?.top ?? 0);
  const safeBottom = Math.max(0, params.insets?.bottom ?? 0);

  const minLeft = pad + safeLeft;
  const minTop = pad + safeTop;
  const maxLeft = Math.max(minLeft, params.viewW - params.width - pad - safeRight);
  const maxTop = Math.max(minTop, params.viewH - params.height - pad - safeBottom);
  const spanX = Math.max(0, maxLeft - minLeft);
  const spanY = Math.max(0, maxTop - minTop);

  const clamped = computeClampedFloatingBox(params);
  const xRatio = spanX > 0 ? Math.max(0, Math.min(1, (clamped.left - minLeft) / spanX)) : 0;
  const yRatio = spanY > 0 ? Math.max(0, Math.min(1, (clamped.top - minTop) / spanY)) : 0;

  return {
    xRatio: Number(xRatio.toFixed(4)),
    yRatio: Number(yRatio.toFixed(4)),
    anchorX: clamped.left + params.width * 0.5 > params.viewW * 0.5 ? 'right' : 'left',
    anchorY: clamped.top + params.height * 0.5 > params.viewH * 0.5 ? 'bottom' : 'top'
  };
}

export function projectFloatingBoxFromAnchor(params: {
  anchor: FloatingBoxAnchor;
  width: number;
  height: number;
  viewW: number;
  viewH: number;
  insets?: Partial<SafeViewportInsets>;
  padPx?: number;
}): { left: number; top: number } {
  const pad = Math.max(0, params.padPx ?? 6);
  const safeLeft = Math.max(0, params.insets?.left ?? 0);
  const safeRight = Math.max(0, params.insets?.right ?? 0);
  const safeTop = Math.max(0, params.insets?.top ?? 0);
  const safeBottom = Math.max(0, params.insets?.bottom ?? 0);

  const minLeft = pad + safeLeft;
  const minTop = pad + safeTop;
  const maxLeft = Math.max(minLeft, params.viewW - params.width - pad - safeRight);
  const maxTop = Math.max(minTop, params.viewH - params.height - pad - safeBottom);
  const rx = Number.isFinite(params.anchor.xRatio) ? Math.max(0, Math.min(1, params.anchor.xRatio)) : 0;
  const ry = Number.isFinite(params.anchor.yRatio) ? Math.max(0, Math.min(1, params.anchor.yRatio)) : 0;

  return {
    left: Math.round(minLeft + rx * (maxLeft - minLeft)),
    top: Math.round(minTop + ry * (maxTop - minTop))
  };
}

/**
 * Keeps a dragged HUD box intuitively anchored when its size changes (e.g. expanding/collapsing
 * `#hud-chat-box`): boxes docked in the bottom half grow upward and collapse back down; boxes in
 * the right half grow leftward; always strictly clamped inside the safe viewport.
 */
export function repositionFloatingBoxOnSizeChange(params: {
  prevLeft: number;
  prevTop: number;
  prevWidth: number;
  prevHeight: number;
  nextWidth: number;
  nextHeight: number;
  anchorX: 'left' | 'right';
  anchorY: 'top' | 'bottom';
  viewW: number;
  viewH: number;
  insets?: Partial<SafeViewportInsets>;
  padPx?: number;
}): { left: number; top: number } {
  const rawLeft =
    params.anchorX === 'right'
      ? params.prevLeft + params.prevWidth - params.nextWidth
      : params.prevLeft;
  const rawTop =
    params.anchorY === 'bottom'
      ? params.prevTop + params.prevHeight - params.nextHeight
      : params.prevTop;
  return computeClampedFloatingBox({
    left: rawLeft,
    top: rawTop,
    width: params.nextWidth,
    height: params.nextHeight,
    viewW: params.viewW,
    viewH: params.viewH,
    insets: params.insets,
    padPx: params.padPx
  });
}

