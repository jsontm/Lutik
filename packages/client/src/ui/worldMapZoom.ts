import {
  WORLD_MAP_REGION_MAP,
  WORLD_MAP_REGION_POLYGONS,
  WORLD_MAP_REGIONS,
  WORLD_MAP_ZONE_MAP,
  type WorldMapRegionDef,
  type WorldMapZoneDef
} from '@lutik/shared';

export type AtlasLayerId = 'continent' | 'region' | 'zone';

export const ATLAS_NATIVE_W = 1312;
export const ATLAS_NATIVE_H = 720;
export const ATLAS_NATIVE_ASPECT = ATLAS_NATIVE_W / ATLAS_NATIVE_H;

/** Resting minimum zoom (full map fitted inside the fullscreen viewport). */
export const MIN_REST_SCALE = 1;
/** Elastic pinch-out floor (feels responsive like iOS Photos before triggering zoom-out or springing back). */
export const MIN_ELASTIC_SCALE = 0.65;
/** Deepest inspection zoom on Layer 3 (Live Zone Map). */
export const MAX_ZONE_SCALE = 3.6;

/** Continuous pinch / wheel threshold to dynamically drill from World (Continent) -> Territory (Region). */
export const ENTER_REGION_SCALE = 3.0;
/** Continuous pinch / wheel threshold to dynamically drill from Territory (Region) -> Live Zone Map. */
export const ENTER_ZONE_SCALE = 3.15;
/** Continuous pinch / wheel threshold to dynamically zoom back out to the parent layer. */
export const EXIT_LAYER_SCALE = 0.78;

/** Clicking the − button when at or near fit scale steps cleanly out to the parent layer. */
export const BUTTON_EXIT_THRESHOLD = 1.12;
/** Multiplier per + / − zoom button click. */
export const BUTTON_ZOOM_STEP = 1.42;

/** Hysteresis landing scales for continuous gestures so boundary oscillation cannot occur. */
export const REGION_LANDING_SCALE_FROM_WORLD = 1.08;
export const ZONE_LANDING_SCALE_FROM_REGION = 1.06;
export const REGION_LANDING_SCALE_FROM_ZONE = 1.65;
export const WORLD_LANDING_SCALE_FROM_REGION = 1.6;

/** Short upper caps during transition cooldown so rapid pinches stay controlled. */
export const MAX_CONTINENT_PRE_SWAP_SCALE = 3.35;
export const MAX_REGION_PRE_SWAP_SCALE = 3.5;

export interface FittedCanvasSize {
  baseW: number;
  baseH: number;
}

export interface MapCameraState {
  scale: number;
  fx: number;
  fy: number;
}

export interface MapCameraTransform {
  tx: number;
  ty: number;
  pinScale: number;
  canPanX: boolean;
  canPanY: boolean;
}

export interface SemanticZoomTransition {
  nextLayer: AtlasLayerId;
  nextRegionId: string;
  nextZoneId: string;
  nextScale: number;
  nextFocusX: number;
  nextFocusY: number;
  direction: 'in' | 'out';
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/**
 * Computes the largest aspect-locked `1312:720` base canvas that fits cleanly inside the
 * fullscreen viewport stage (`stageW × stageH`). As zoom increases above 1.0, the canvas
 * expands freely across the entire fullscreen stage in both axes.
 */
export function computeFittedCanvasSize(
  stageW: number,
  stageH: number,
  aspect = ATLAS_NATIVE_ASPECT
): FittedCanvasSize {
  const safeW = Math.max(1, stageW);
  const safeH = Math.max(1, stageH);
  const stageAspect = safeW / safeH;
  if (stageAspect >= aspect) {
    return { baseW: safeH * aspect, baseH: safeH };
  }
  return { baseW: safeW, baseH: safeW / aspect };
}

function applyRubberBand(value: number, min: number, max: number, maxElastic: number): number {
  if (value >= min && value <= max) return value;
  if (maxElastic <= 0) return clamp(value, min, max);
  const over = value < min ? min - value : value - max;
  const damped = maxElastic * (1 - Math.exp(-over / maxElastic));
  return value < min ? min - damped : max + damped;
}

/**
 * Clamps (or softly rubber-bands during active touch drag/pinch) normalized map focus `(fx, fy)`
 * and zoom `scale` relative to the fullscreen stage dimensions.
 */
export function clampMapCamera(
  stageW: number,
  stageH: number,
  baseW: number,
  baseH: number,
  scale: number,
  fx: number,
  fy: number,
  opts: { allowElastic?: boolean; minScale?: number; maxScale?: number } = {}
): MapCameraState {
  const allowElastic = Boolean(opts.allowElastic);
  const minScale = opts.minScale ?? (allowElastic ? MIN_ELASTIC_SCALE : MIN_REST_SCALE);
  const maxScale = opts.maxScale ?? MAX_ZONE_SCALE;
  const s = clamp(Number.isFinite(scale) ? scale : 1, minScale, maxScale);
  const rawFx = Number.isFinite(fx) ? fx : 0.5;
  const rawFy = Number.isFinite(fy) ? fy : 0.5;

  const scaledW = Math.max(1, baseW * s);
  const scaledH = Math.max(1, baseH * s);

  let minFx = 0.5;
  let maxFx = 0.5;
  if (scaledW > stageW + 0.5) {
    const halfX = (stageW * 0.5) / scaledW;
    minFx = halfX;
    maxFx = 1 - halfX;
  }

  let minFy = 0.5;
  let maxFy = 0.5;
  if (scaledH > stageH + 0.5) {
    const halfY = (stageH * 0.5) / scaledH;
    minFy = halfY;
    maxFy = 1 - halfY;
  }

  if (allowElastic) {
    const elasticX = Math.min(0.16, (stageW * 0.14) / scaledW);
    const elasticY = Math.min(0.16, (stageH * 0.14) / scaledH);
    return {
      scale: s,
      fx: applyRubberBand(rawFx, minFx, maxFx, elasticX),
      fy: applyRubberBand(rawFy, minFy, maxFy, elasticY)
    };
  }

  return {
    scale: s,
    fx: clamp(rawFx, minFx, maxFx),
    fy: clamp(rawFy, minFy, maxFy)
  };
}

/**
 * Computes GPU `translate3d(tx, ty, 0) scale(scale)` offsets and subtle pin counter-scaling
 * so map markers stay crisp and readable across all zoom levels.
 */
export function computeCameraTransform(
  stageW: number,
  stageH: number,
  baseW: number,
  baseH: number,
  scale: number,
  fx: number,
  fy: number
): MapCameraTransform {
  const scaledW = baseW * scale;
  const scaledH = baseH * scale;
  const tx = stageW * 0.5 - fx * scaledW;
  const ty = stageH * 0.5 - fy * scaledH;
  const pinScale = clamp(1 / Math.pow(Math.max(0.75, scale), 0.72), 0.46, 1.06);
  return {
    tx,
    ty,
    pinScale,
    canPanX: scaledW > stageW + 1,
    canPanY: scaledH > stageH + 1
  };
}

/**
 * Converts a point `(vx, vy)` inside the fullscreen stage into normalized map coordinates `(mx, my)` in `[0..1]`.
 */
export function stagePointToMapNorm(
  stageW: number,
  stageH: number,
  baseW: number,
  baseH: number,
  scale: number,
  fx: number,
  fy: number,
  vx: number,
  vy: number
): { mx: number; my: number } {
  const { tx, ty } = computeCameraTransform(stageW, stageH, baseW, baseH, scale, fx, fy);
  const mx = (vx - tx) / Math.max(1, baseW * scale);
  const my = (vy - ty) / Math.max(1, baseH * scale);
  return { mx, my };
}

/**
 * Projects a normalized map coordinate `(mx, my)` in `[0..1]` into crisp screen-space
 * stage pixel coordinates `(vx, vy)` so map markers render at native 1:1 resolution without
 * CSS custom property subtree style recalculations.
 */
export function mapNormToStagePoint(
  tx: number,
  ty: number,
  baseW: number,
  baseH: number,
  scale: number,
  mx: number,
  my: number
): { vx: number; vy: number } {
  return {
    vx: tx + mx * baseW * scale,
    vy: ty + my * baseH * scale
  };
}

export interface CrossfadeFrame {
  outgoingScale: number;
  outgoingOpacity: number;
  incomingScale: number;
  incomingOpacity: number;
  pinOpacity: number;
}

/**
 * Evaluates one frame of the dual-layer optical zoom cross-dissolve between map tiers
 * (World <-> Territory <-> Zone). Both outgoing and incoming layers glide smoothly in the
 * same optical zoom direction while crossfading opacity so transitions feel continuous rather
 * than a hard cut.
 */
export function computeCrossfadeFrame(params: {
  progress: number;
  direction: 'in' | 'out';
  outgoingStartScale: number;
  incomingTargetScale: number;
  isLivePinch: boolean;
}): CrossfadeFrame {
  const t = clamp(params.progress, 0, 1);
  // Smooth cubic ease-out for silky velocity decay
  const ease = 1 - Math.pow(1 - t, 3);
  // Smoothstep for gentle non-linear opacity dissolve (no harsh brightness dip)
  const smoothAlpha = t * t * (3 - 2 * t);

  const outEndFactor = params.direction === 'in' ? 1.24 : 0.8;
  const outgoingScale = params.outgoingStartScale * (1 + (outEndFactor - 1) * ease);
  // Incoming renders above outgoing: keeping outgoing opaque through the midpoint prevents
  // Porter-Duff dark stage bleed-through while still fading any wider outgoing edges cleanly out.
  const outgoingOpacity = clamp(1 - Math.max(0, (t - 0.5) / 0.5), 0, 1);

  const inStartFactor = params.direction === 'in' ? 0.86 : 1.18;
  const incomingScale = params.isLivePinch
    ? params.incomingTargetScale
    : params.incomingTargetScale * (inStartFactor + (1 - inStartFactor) * ease);
  const incomingOpacity = clamp(smoothAlpha, 0, 1);
  const pinOpacity = clamp((t - 0.16) / 0.84, 0, 1);

  return {
    outgoingScale,
    outgoingOpacity,
    incomingScale,
    incomingOpacity,
    pinOpacity
  };
}

/**
 * Computes the next camera focus `(fx, fy)` when zooming to `nextScale` anchored at stage point `(vx, vy)`,
 * keeping the map point `(anchorMx, anchorMy)` pinned cleanly beneath the cursor or pinch midpoint.
 */
export function zoomCameraAtAnchor(
  stageW: number,
  stageH: number,
  baseW: number,
  baseH: number,
  anchorMx: number,
  anchorMy: number,
  nextScale: number,
  vx: number,
  vy: number
): MapCameraState {
  const safeScale = Math.max(0.1, nextScale);
  const nextTx = vx - anchorMx * baseW * safeScale;
  const nextTy = vy - anchorMy * baseH * safeScale;
  const nextFx = (stageW * 0.5 - nextTx) / Math.max(1, baseW * safeScale);
  const nextFy = (stageH * 0.5 - nextTy) / Math.max(1, baseH * safeScale);
  return { scale: safeScale, fx: nextFx, fy: nextFy };
}

/**
 * Standard ray-casting point-in-polygon test in native continent pixel coordinates (`1312×720`).
 */
export function pointInPolygon(x: number, y: number, poly: ReadonlyArray<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i]![0];
    const yi = poly[i]![1];
    const xj = poly[j]![0];
    const yj = poly[j]![1];
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-9) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

/**
 * Picks which Continent Region corresponds to a normalized focal point `(mx, my)` on the World Map.
 * Uses exact touching territory polygons first, falling back to nearest region centroid for sea margins.
 */
export function pickRegionForContinentPoint(
  mx: number,
  my: number,
  fallbackRegionId?: string | null
): WorldMapRegionDef {
  const px = clamp(mx, 0, 1) * ATLAS_NATIVE_W;
  const py = clamp(my, 0, 1) * ATLAS_NATIVE_H;

  for (const reg of WORLD_MAP_REGIONS) {
    const poly = WORLD_MAP_REGION_POLYGONS[reg.id];
    if (poly && poly.length >= 3 && pointInPolygon(px, py, poly)) {
      return reg;
    }
  }

  let best = (fallbackRegionId && WORLD_MAP_REGION_MAP[fallbackRegionId]) || WORLD_MAP_REGIONS[0]!;
  let bestDistSq = Number.POSITIVE_INFINITY;
  for (const reg of WORLD_MAP_REGIONS) {
    const dx = reg.continentX / 100 - mx;
    const dy = reg.continentY / 100 - my;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      best = reg;
    }
  }
  return best;
}

/**
 * Projects a normalized focal point `(mx, my)` on the Continent map into the matching
 * normalized focal point `(fx, fy)` inside the entered Region map so zooming feels spatially continuous.
 */
export function mapContinentFocusToRegionFocus(
  region: WorldMapRegionDef,
  mx: number,
  my: number
): { fx: number; fy: number } {
  if (region.cropBox) {
    const { x0, y0, span } = region.cropBox;
    const fx = (mx * 100 - x0) / Math.max(1, span);
    const fy = (my * 100 - y0) / Math.max(1, span);
    return {
      fx: clamp(fx, 0.14, 0.86),
      fy: clamp(fy, 0.14, 0.86)
    };
  }

  // Regions with bespoke artwork (e.g. Heartland Valleys): inverse-distance blend of member zones
  const zones = region.zoneIds
    .map((id) => WORLD_MAP_ZONE_MAP[id])
    .filter((z): z is WorldMapZoneDef => Boolean(z));
  if (zones.length === 0) return { fx: 0.5, fy: 0.5 };

  let bestZone = zones[0]!;
  let bestDistSq = Number.POSITIVE_INFINITY;
  for (const z of zones) {
    const dx = z.mapX / 100 - mx;
    const dy = z.mapY / 100 - my;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestZone = z;
    }
  }
  return {
    fx: clamp(bestZone.regionX / 100, 0.16, 0.84),
    fy: clamp(bestZone.regionY / 100, 0.16, 0.84)
  };
}

/**
 * Picks which Zone inside a Region to drill into when zooming past the Region -> Zone threshold.
 */
export function pickZoneForRegionPoint(
  region: WorldMapRegionDef,
  mx: number,
  my: number,
  opts: { preferredZoneId?: string | null; validZoneIds?: ReadonlySet<string> } = {}
): WorldMapZoneDef {
  const candidates = region.zoneIds
    .map((id) => WORLD_MAP_ZONE_MAP[id])
    .filter((z): z is WorldMapZoneDef => Boolean(z && (!opts.validZoneIds || opts.validZoneIds.has(z.id))));
  const pool = candidates.length > 0
    ? candidates
    : region.zoneIds.map((id) => WORLD_MAP_ZONE_MAP[id]).filter((z): z is WorldMapZoneDef => Boolean(z));

  let best = pool[0] ?? WORLD_MAP_ZONE_MAP.valenhold!;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const z of pool) {
    const dx = z.regionX / 100 - mx;
    const dy = z.regionY / 100 - my;
    let score = Math.hypot(dx, dy);
    // Gentle bias when the user explicitly tapped a zone pin and then clicked '+'
    if (opts.preferredZoneId && z.id === opts.preferredZoneId) {
      score -= 0.045;
    }
    if (score < bestScore) {
      bestScore = score;
      best = z;
    }
  }
  return best;
}

/**
 * Resolves whether the current zoom scale & focal point should dynamically transition between
 * Layer 1 (Continent), Layer 2 (Territory/Region), and Layer 3 (Live Zone Map).
 */
export function resolveSemanticZoomTransition(params: {
  layer: AtlasLayerId;
  regionId: string;
  zoneId: string;
  scale: number;
  focusX: number;
  focusY: number;
  trigger: 'continuous' | 'button_in' | 'button_out';
  selectedRegionId?: string | null;
  selectedZoneId?: string | null;
  currentZoneId?: string | null;
  validZoneIds?: ReadonlySet<string>;
}): SemanticZoomTransition | null {
  const {
    layer,
    regionId,
    zoneId,
    scale,
    focusX,
    focusY,
    trigger,
    selectedRegionId,
    selectedZoneId,
    currentZoneId,
    validZoneIds
  } = params;

  const activeRegion = WORLD_MAP_REGION_MAP[regionId] ?? WORLD_MAP_REGIONS[0]!;
  const activeZone = WORLD_MAP_ZONE_MAP[zoneId] ?? WORLD_MAP_ZONE_MAP[activeRegion.zoneIds[0] ?? 'valenhold']!;

  // ── Zooming IN ──
  if (trigger === 'continuous' || trigger === 'button_in') {
    if (layer === 'continent' && scale >= ENTER_REGION_SCALE) {
      const targetReg =
        trigger === 'button_in' && selectedRegionId && WORLD_MAP_REGION_MAP[selectedRegionId]
          ? WORLD_MAP_REGION_MAP[selectedRegionId]!
          : pickRegionForContinentPoint(focusX, focusY, regionId);
      const regionFocus =
        trigger === 'button_in'
          ? { fx: 0.5, fy: 0.5 }
          : mapContinentFocusToRegionFocus(targetReg, focusX, focusY);
      const nextZone =
        (currentZoneId && targetReg.zoneIds.includes(currentZoneId) ? currentZoneId : null) ??
        targetReg.zoneIds.find((id) => !validZoneIds || validZoneIds.has(id)) ??
        targetReg.zoneIds[0] ??
        'valenhold';
      return {
        nextLayer: 'region',
        nextRegionId: targetReg.id,
        nextZoneId: nextZone,
        nextScale: trigger === 'button_in' ? MIN_REST_SCALE : REGION_LANDING_SCALE_FROM_WORLD,
        nextFocusX: regionFocus.fx,
        nextFocusY: regionFocus.fy,
        direction: 'in'
      };
    }

    if (layer === 'region' && scale >= ENTER_ZONE_SCALE) {
      const preferred = selectedZoneId && activeRegion.zoneIds.includes(selectedZoneId)
        ? selectedZoneId
        : currentZoneId && activeRegion.zoneIds.includes(currentZoneId)
          ? currentZoneId
          : null;
      const targetZone = pickZoneForRegionPoint(activeRegion, focusX, focusY, {
        preferredZoneId: trigger === 'button_in' ? preferred : null,
        validZoneIds
      });
      return {
        nextLayer: 'zone',
        nextRegionId: activeRegion.id,
        nextZoneId: targetZone.id,
        nextScale: trigger === 'button_in' ? MIN_REST_SCALE : ZONE_LANDING_SCALE_FROM_REGION,
        nextFocusX: 0.5,
        nextFocusY: 0.5,
        direction: 'in'
      };
    }
  }

  // ── Zooming OUT ──
  if (trigger === 'continuous' || trigger === 'button_out') {
    const wantsOut =
      trigger === 'button_out' ? scale <= BUTTON_EXIT_THRESHOLD : scale <= EXIT_LAYER_SCALE;
    if (!wantsOut) return null;

    if (layer === 'zone') {
      return {
        nextLayer: 'region',
        nextRegionId: activeRegion.id,
        nextZoneId: activeZone.id,
        nextScale: trigger === 'button_out' ? MIN_REST_SCALE : REGION_LANDING_SCALE_FROM_ZONE,
        nextFocusX: trigger === 'button_out' ? 0.5 : clamp(activeZone.regionX / 100, 0.14, 0.86),
        nextFocusY: trigger === 'button_out' ? 0.5 : clamp(activeZone.regionY / 100, 0.14, 0.86),
        direction: 'out'
      };
    }

    if (layer === 'region') {
      return {
        nextLayer: 'continent',
        nextRegionId: activeRegion.id,
        nextZoneId: activeZone.id,
        nextScale: trigger === 'button_out' ? MIN_REST_SCALE : WORLD_LANDING_SCALE_FROM_REGION,
        nextFocusX: trigger === 'button_out' ? 0.5 : clamp(activeRegion.continentX / 100, 0.14, 0.86),
        nextFocusY: trigger === 'button_out' ? 0.5 : clamp(activeRegion.continentY / 100, 0.14, 0.86),
        direction: 'out'
      };
    }
  }

  return null;
}

export interface TouchPointSnapshot {
  id: number;
  x: number;
  y: number;
}

export type TouchGestureMode = 'idle' | 'pan' | 'pinch';

export interface TouchGestureState {
  mode: TouchGestureMode;
  dragTouchId: number | null;
  pinchIds: [number, number] | null;
  /** True whenever finger count or active finger IDs changed so caller re-anchors without a jump */
  reanchored: boolean;
}

export function createTouchGestureState(): TouchGestureState {
  return {
    mode: 'idle',
    dragTouchId: null,
    pinchIds: null,
    reanchored: false
  };
}

/**
 * Reconciles the World Map touch gesture mode purely from the OS-authoritative `TouchEvent.touches`
 * list so ghost touches can never accumulate across finger lifts or DOM layer swaps:
 * - 0 fingers -> always `idle`
 * - 1 finger  -> always `pan` (never `pinch`, guaranteeing 1-finger drags cannot zoom)
 * - 2+ fingers -> `pinch`, re-anchoring cleanly whenever the active pair of touch IDs changes
 */
export function reconcileTouchGestureState(
  prev: TouchGestureState,
  touches: readonly TouchPointSnapshot[]
): TouchGestureState {
  if (touches.length === 0) {
    return {
      mode: 'idle',
      dragTouchId: null,
      pinchIds: null,
      reanchored: prev.mode !== 'idle'
    };
  }
  if (touches.length === 1) {
    const t0 = touches[0]!;
    const reanchored = prev.mode !== 'pan' || prev.dragTouchId !== t0.id;
    return {
      mode: 'pan',
      dragTouchId: t0.id,
      pinchIds: null,
      reanchored
    };
  }
  const t0 = touches[0]!;
  const t1 = touches[1]!;
  const samePair =
    prev.mode === 'pinch' &&
    prev.pinchIds !== null &&
    prev.pinchIds[0] === t0.id &&
    prev.pinchIds[1] === t1.id;
  return {
    mode: 'pinch',
    dragTouchId: null,
    pinchIds: [t0.id, t1.id],
    reanchored: !samePair
  };
}

/**
 * Applies one incremental screen-space drag step `(stepDx, stepDy)` to normalized map focus `(fx, fy)`
 * without ever altering `scale`. Applies tactile rubber-band resistance only when pushing *further*
 * past an edge, so pulling back toward the map responds 1:1 immediately with zero deadzone.
 */
export function applyIncrementalPanStep(
  stageW: number,
  stageH: number,
  baseW: number,
  baseH: number,
  scale: number,
  fx: number,
  fy: number,
  stepDx: number,
  stepDy: number
): { fx: number; fy: number } {
  const scaledW = Math.max(1, baseW * scale);
  const scaledH = Math.max(1, baseH * scale);

  let minFx = 0.5;
  let maxFx = 0.5;
  if (scaledW > stageW + 0.5) {
    const halfX = (stageW * 0.5) / scaledW;
    minFx = halfX;
    maxFx = 1 - halfX;
  }

  let minFy = 0.5;
  let maxFy = 0.5;
  if (scaledH > stageH + 0.5) {
    const halfY = (stageH * 0.5) / scaledH;
    minFy = halfY;
    maxFy = 1 - halfY;
  }

  let dfx = -stepDx / scaledW;
  let dfy = -stepDy / scaledH;

  if ((fx < minFx && dfx < 0) || (fx > maxFx && dfx > 0) || minFx === maxFx) {
    dfx *= 0.32;
  }
  if ((fy < minFy && dfy < 0) || (fy > maxFy && dfy > 0) || minFy === maxFy) {
    dfy *= 0.32;
  }

  const elasticX = Math.min(0.16, (stageW * 0.14) / scaledW);
  const elasticY = Math.min(0.16, (stageH * 0.14) / scaledH);

  return {
    fx: clamp(fx + dfx, minFx - elasticX, maxFx + elasticX),
    fy: clamp(fy + dfy, minFy - elasticY, maxFy + elasticY)
  };
}

// ── Predictable "release past the edge" layer navigation ──
// Pinch / wheel only ever zoom the CURRENT map tier. Layer swaps never fire mid-gesture (that is what
// made the map feel like it "got caught"). Instead, pulling past a zoom limit rubber-bands softly,
// shows a hint, and the swap happens only when the fingers lift (or the wheel keeps pushing).

/** How far (fraction of the layer max) a pinch may stretch past the max before it fully resists. */
export const PINCH_OVER_MAX_ELASTIC = 0.2;
/** How far below fit (1.0) a pinch may squeeze before it fully resists. */
export const PINCH_UNDER_MIN_ELASTIC = 0.34;
/** Releasing a pinch below this scale steps OUT to the parent tier. */
export const RELEASE_STEP_OUT_SCALE = 0.86;
/** Releasing a pinch above `layerMax × this` steps IN to the child tier. */
export const RELEASE_STEP_IN_FACTOR = 1.07;
/** Accumulated wheel delta (px) pushed against a zoom limit before the wheel steps a tier. */
export const WHEEL_LIMIT_STEP_DELTA = 220;

/**
 * Applies smooth exponential resistance once a raw pinch scale passes `[min, max]`, so limits feel
 * like a soft wall instead of a hard stop (and never jump).
 */
export function rubberBandScale(
  raw: number,
  min: number,
  max: number,
  underElastic = PINCH_UNDER_MIN_ELASTIC,
  overElasticFrac = PINCH_OVER_MAX_ELASTIC
): number {
  const v = Number.isFinite(raw) ? raw : min;
  if (v >= min && v <= max) return v;
  if (v < min) {
    const over = min - v;
    return min - underElastic * (1 - Math.exp(-over / Math.max(1e-6, underElastic)));
  }
  const room = max * overElasticFrac;
  const over = v - max;
  return max + room * (1 - Math.exp(-over / Math.max(1e-6, room)));
}

/** Exact inverse of {@link rubberBandScale}: recovers the raw (un-resisted) scale for a banded value. */
export function unbandScale(
  banded: number,
  min: number,
  max: number,
  underElastic = PINCH_UNDER_MIN_ELASTIC,
  overElasticFrac = PINCH_OVER_MAX_ELASTIC
): number {
  const v = Number.isFinite(banded) ? banded : min;
  if (v >= min && v <= max) return v;
  if (v < min) {
    const frac = Math.min(0.999, (min - v) / Math.max(1e-6, underElastic));
    return min + underElastic * Math.log(1 - frac);
  }
  const room = max * overElasticFrac;
  const frac = Math.min(0.999, (v - max) / Math.max(1e-6, room));
  return max - room * Math.log(1 - frac);
}

/**
 * Decides whether a released gesture at `scale` should step a map tier. Zone is the deepest tier
 * (never steps in) and Continent the widest (never steps out).
 */
export function resolveReleaseLayerStep(layer: AtlasLayerId, scale: number, layerMax: number): 'in' | 'out' | null {
  if (scale < RELEASE_STEP_OUT_SCALE && layer !== 'continent') return 'out';
  if (scale > layerMax * RELEASE_STEP_IN_FACTOR && layer !== 'zone') return 'in';
  return null;
}

/**
 * Accumulates wheel pushes against a zoom limit. Returns the new accumulator and whether it crossed
 * the step threshold. Pushing the other way (or not being at a limit) resets the accumulator.
 */
export function accumulateWheelLimitPush(
  prevAccum: number,
  deltaY: number,
  atMin: boolean,
  atMax: boolean
): { accum: number; step: 'in' | 'out' | null } {
  let accum = prevAccum;
  if (deltaY > 0 && atMin) {
    accum = accum >= 0 ? accum + deltaY : deltaY;
  } else if (deltaY < 0 && atMax) {
    accum = accum <= 0 ? accum + deltaY : deltaY;
  } else {
    return { accum: 0, step: null };
  }
  if (accum >= WHEEL_LIMIT_STEP_DELTA) return { accum: 0, step: 'out' };
  if (accum <= -WHEEL_LIMIT_STEP_DELTA) return { accum: 0, step: 'in' };
  return { accum, step: null };
}

