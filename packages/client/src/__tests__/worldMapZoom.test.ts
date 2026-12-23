import { describe, expect, it } from 'vitest';
import { OVERWORLD_BLUEPRINTS, WORLD_MAP_REGIONS, WORLD_MAP_REGION_MAP, WORLD_MAP_ZONE_MAP } from '@lutik/shared';
import {
  ATLAS_NATIVE_ASPECT,
  BUTTON_EXIT_THRESHOLD,
  ENTER_REGION_SCALE,
  ENTER_ZONE_SCALE,
  EXIT_LAYER_SCALE,
  MIN_REST_SCALE,
  REGION_LANDING_SCALE_FROM_WORLD,
  REGION_LANDING_SCALE_FROM_ZONE,
  WORLD_LANDING_SCALE_FROM_REGION,
  ZONE_LANDING_SCALE_FROM_REGION,
  applyIncrementalPanStep,
  clampMapCamera,
  computeCameraTransform,
  computeCrossfadeFrame,
  computeFittedCanvasSize,
  createTouchGestureState,
  mapContinentFocusToRegionFocus,
  mapNormToStagePoint,
  pickRegionForContinentPoint,
  pickZoneForRegionPoint,
  reconcileTouchGestureState,
  resolveSemanticZoomTransition,
  stagePointToMapNorm,
  zoomCameraAtAnchor
} from '../ui/worldMapZoom';
import {
  ZONE_CANVAS_H,
  ZONE_CANVAS_W,
  clusterMonsterSpawns,
  renderContinentMapBackdrop,
  renderRegionalMapBackdrop
} from '../ui/worldMapArt';

const VALID_ZONES = new Set(Object.keys(OVERWORLD_BLUEPRINTS));

describe('Fullscreen World Map Camera & Dynamic Semantic Zoom', () => {
  it('computes exact aspect-locked fitted base canvas across desktop, landscape iPhone, and portrait iPhone', () => {
    const desktop = computeFittedCanvasSize(1280, 720);
    expect(desktop.baseW).toBeCloseTo(1280, 1);
    expect(desktop.baseW / desktop.baseH).toBeCloseTo(ATLAS_NATIVE_ASPECT, 4);

    const landscapePhone = computeFittedCanvasSize(844, 390);
    expect(landscapePhone.baseH).toBeCloseTo(390, 1);
    expect(landscapePhone.baseW / landscapePhone.baseH).toBeCloseTo(ATLAS_NATIVE_ASPECT, 4);

    const portraitPhone = computeFittedCanvasSize(390, 844);
    expect(portraitPhone.baseW).toBeCloseTo(390, 1);
    expect(portraitPhone.baseW / portraitPhone.baseH).toBeCloseTo(ATLAS_NATIVE_ASPECT, 4);
  });

  it('keeps the exact map coordinate anchored under fingers or cursor during pinch / wheel zoom', () => {
    const stageW = 1280;
    const stageH = 720;
    const { baseW, baseH } = computeFittedCanvasSize(stageW, stageH);

    // Start at scale 1.2 centered near (0.4, 0.55)
    const startScale = 1.2;
    const startFx = 0.4;
    const startFy = 0.55;
    const cursorX = 880;
    const cursorY = 230;

    const before = stagePointToMapNorm(stageW, stageH, baseW, baseH, startScale, startFx, startFy, cursorX, cursorY);
    const zoomed = zoomCameraAtAnchor(stageW, stageH, baseW, baseH, before.mx, before.my, 1.75, cursorX, cursorY);
    const after = stagePointToMapNorm(
      stageW,
      stageH,
      baseW,
      baseH,
      zoomed.scale,
      zoomed.fx,
      zoomed.fy,
      cursorX,
      cursorY
    );

    expect(after.mx).toBeCloseTo(before.mx, 4);
    expect(after.my).toBeCloseTo(before.my, 4);
  });

  it('projects normalized map coordinates into exact 1:1 screen-space stage pixels as the inverse of stagePointToMapNorm', () => {
    const stageW = 844;
    const stageH = 390;
    const { baseW, baseH } = computeFittedCanvasSize(stageW, stageH);
    const scale = 1.65;
    const fx = 0.37;
    const fy = 0.62;
    const tf = computeCameraTransform(stageW, stageH, baseW, baseH, scale, fx, fy);

    const pinMx = 0.44;
    const pinMy = 0.565;
    const stagePt = mapNormToStagePoint(tf.tx, tf.ty, baseW, baseH, scale, pinMx, pinMy);
    const roundTrip = stagePointToMapNorm(stageW, stageH, baseW, baseH, scale, fx, fy, stagePt.vx, stagePt.vy);

    expect(roundTrip.mx).toBeCloseTo(pinMx, 6);
    expect(roundTrip.my).toBeCloseTo(pinMy, 6);
  });

  it('computes dip-free optical zoom cross-dissolve frames for zoom-in, zoom-out, and live pinch', () => {
    const zIn0 = computeCrossfadeFrame({
      progress: 0,
      direction: 'in',
      outgoingStartScale: 1.72,
      incomingTargetScale: 1.06,
      isLivePinch: false
    });
    const zInMid = computeCrossfadeFrame({
      progress: 0.5,
      direction: 'in',
      outgoingStartScale: 1.72,
      incomingTargetScale: 1.06,
      isLivePinch: false
    });
    const zIn1 = computeCrossfadeFrame({
      progress: 1,
      direction: 'in',
      outgoingStartScale: 1.72,
      incomingTargetScale: 1.06,
      isLivePinch: false
    });

    // Zoom-in: outgoing continues scaling up while incoming glides smoothly up to target scale
    expect(zIn0.outgoingOpacity).toBe(1);
    expect(zIn0.incomingOpacity).toBe(0);
    expect(zInMid.outgoingScale).toBeGreaterThan(zIn0.outgoingScale);
    expect(zInMid.incomingScale).toBeGreaterThan(zIn0.incomingScale);
    // Porter-Duff midpoint coverage stays 100% (zero dark flash)
    const midCoverage = zInMid.incomingOpacity + (1 - zInMid.incomingOpacity) * zInMid.outgoingOpacity;
    expect(midCoverage).toBeCloseTo(1, 5);
    expect(zIn1.outgoingOpacity).toBe(0);
    expect(zIn1.incomingOpacity).toBe(1);
    expect(zIn1.pinOpacity).toBe(1);
    expect(zIn1.incomingScale).toBeCloseTo(1.06, 5);

    // Zoom-out: outgoing shrinks while incoming glides down to target scale
    const zOut0 = computeCrossfadeFrame({
      progress: 0,
      direction: 'out',
      outgoingStartScale: 0.89,
      incomingTargetScale: 1.3,
      isLivePinch: false
    });
    const zOut1 = computeCrossfadeFrame({
      progress: 1,
      direction: 'out',
      outgoingStartScale: 0.89,
      incomingTargetScale: 1.3,
      isLivePinch: false
    });
    expect(zOut0.incomingScale).toBeGreaterThan(zOut1.incomingScale);
    expect(zOut1.outgoingScale).toBeLessThan(zOut0.outgoingScale);

    // Live 2-finger pinch keeps incoming scale locked directly to the user's fingers
    const livePinch = computeCrossfadeFrame({
      progress: 0.25,
      direction: 'in',
      outgoingStartScale: 1.72,
      incomingTargetScale: 1.18,
      isLivePinch: true
    });
    expect(livePinch.incomingScale).toBe(1.18);
  });

  it('clamps pan cleanly at rest and applies bounded elastic rubber-banding during active touch drag', () => {
    const stageW = 1280;
    const stageH = 720;
    const { baseW, baseH } = computeFittedCanvasSize(stageW, stageH);

    const rest = clampMapCamera(stageW, stageH, baseW, baseH, 1.6, -0.5, 1.8, { allowElastic: false });
    const halfX = (stageW * 0.5) / (baseW * 1.6);
    const halfY = (stageH * 0.5) / (baseH * 1.6);
    expect(rest.fx).toBeCloseTo(halfX, 5);
    expect(rest.fy).toBeCloseTo(1 - halfY, 5);

    const elastic = clampMapCamera(stageW, stageH, baseW, baseH, 1.6, -0.5, 1.8, { allowElastic: true });
    expect(elastic.fx).toBeLessThan(rest.fx);
    expect(elastic.fx).toBeGreaterThan(rest.fx - 0.17);
    expect(elastic.fy).toBeGreaterThan(rest.fy);
    expect(elastic.fy).toBeLessThan(rest.fy + 0.17);

    const tf = computeCameraTransform(stageW, stageH, baseW, baseH, 2.0, 0.5, 0.5);
    expect(tf.canPanX).toBe(true);
    expect(tf.canPanY).toBe(true);
    expect(tf.pinScale).toBeLessThan(1);
    expect(tf.pinScale).toBeGreaterThanOrEqual(0.46);
  });

  it('resolves exact Continent territories via territory polygons when zooming in from World Map', () => {
    // Heartlands center
    expect(pickRegionForContinentPoint(0.5, 0.48).id).toBe('heartland_valleys');
    // Northwest snow mountains
    expect(pickRegionForContinentPoint(0.22, 0.18).id).toBe('frostpeak_reaches');
    // Northeast volcanic caldera
    expect(pickRegionForContinentPoint(0.76, 0.18).id).toBe('obsidian_caldera');
    // Southeast desert
    expect(pickRegionForContinentPoint(0.82, 0.82).id).toBe('sunscorched_desert');
    // Southwest lunar sea
    expect(pickRegionForContinentPoint(0.16, 0.72).id).toBe('starlight_sea');
  });

  it('dynamically transitions World -> Territory -> Zone only after deep zoom-in (relaxed thresholds)', () => {
    expect(ENTER_REGION_SCALE).toBeGreaterThanOrEqual(2.8);
    expect(ENTER_ZONE_SCALE).toBeGreaterThanOrEqual(3.0);
    expect(EXIT_LAYER_SCALE).toBeLessThanOrEqual(0.82);

    // Generous zoom on World Map (e.g. 2.5x) stays on Continent instead of prematurely switching
    expect(
      resolveSemanticZoomTransition({
        layer: 'continent',
        regionId: 'heartland_valleys',
        zoneId: 'valenhold',
        scale: 2.5,
        focusX: 0.76,
        focusY: 0.18,
        trigger: 'continuous',
        validZoneIds: VALID_ZONES
      })
    ).toBeNull();

    // Below threshold: stays on Continent
    expect(
      resolveSemanticZoomTransition({
        layer: 'continent',
        regionId: 'heartland_valleys',
        zoneId: 'valenhold',
        scale: ENTER_REGION_SCALE - 0.05,
        focusX: 0.76,
        focusY: 0.18,
        trigger: 'continuous',
        validZoneIds: VALID_ZONES
      })
    ).toBeNull();

    // Past threshold over Obsidian Caldera: dynamically swaps into Obsidian Caldera territory
    const toRegion = resolveSemanticZoomTransition({
      layer: 'continent',
      regionId: 'heartland_valleys',
      zoneId: 'valenhold',
      scale: ENTER_REGION_SCALE + 0.02,
      focusX: 0.76,
      focusY: 0.18,
      trigger: 'continuous',
      validZoneIds: VALID_ZONES
    });
    expect(toRegion).not.toBeNull();
    expect(toRegion!.nextLayer).toBe('region');
    expect(toRegion!.nextRegionId).toBe('obsidian_caldera');
    expect(toRegion!.nextScale).toBe(REGION_LANDING_SCALE_FROM_WORLD);
    expect(toRegion!.direction).toBe('in');
    // Landing scale sits comfortably above EXIT_LAYER_SCALE so there is zero oscillation
    expect(toRegion!.nextScale).toBeGreaterThan(EXIT_LAYER_SCALE + 0.2);

    // Generous zoom on Territory Map (e.g. 2.6x) stays on Region so players can pan & read closely
    const mirror = WORLD_MAP_ZONE_MAP.mirrorlake!;
    expect(
      resolveSemanticZoomTransition({
        layer: 'region',
        regionId: 'heartland_valleys',
        zoneId: 'valenhold',
        scale: 2.6,
        focusX: mirror.regionX / 100,
        focusY: mirror.regionY / 100,
        trigger: 'continuous',
        validZoneIds: VALID_ZONES
      })
    ).toBeNull();

    // Zooming deeply past ENTER_ZONE_SCALE over Mirrorlake transitions into live Mirrorlake zone map
    const toZone = resolveSemanticZoomTransition({
      layer: 'region',
      regionId: 'heartland_valleys',
      zoneId: 'valenhold',
      scale: ENTER_ZONE_SCALE + 0.04,
      focusX: mirror.regionX / 100,
      focusY: mirror.regionY / 100,
      trigger: 'continuous',
      validZoneIds: VALID_ZONES
    });
    expect(toZone).not.toBeNull();
    expect(toZone!.nextLayer).toBe('zone');
    expect(toZone!.nextZoneId).toBe('mirrorlake');
    expect(toZone!.nextScale).toBe(ZONE_LANDING_SCALE_FROM_REGION);
    expect(toZone!.direction).toBe('in');
  });

  it('dynamically transitions Zone -> Territory -> World when continuously zooming out, with hysteresis', () => {
    // Mild elastic pinch-out (0.85x) stays on current map instead of prematurely exiting
    expect(
      resolveSemanticZoomTransition({
        layer: 'zone',
        regionId: 'heartland_valleys',
        zoneId: 'meadows',
        scale: 0.85,
        focusX: 0.5,
        focusY: 0.5,
        trigger: 'continuous',
        validZoneIds: VALID_ZONES
      })
    ).toBeNull();

    const toRegion = resolveSemanticZoomTransition({
      layer: 'zone',
      regionId: 'heartland_valleys',
      zoneId: 'meadows',
      scale: EXIT_LAYER_SCALE - 0.01,
      focusX: 0.5,
      focusY: 0.5,
      trigger: 'continuous',
      validZoneIds: VALID_ZONES
    });
    expect(toRegion).not.toBeNull();
    expect(toRegion!.nextLayer).toBe('region');
    expect(toRegion!.nextRegionId).toBe('heartland_valleys');
    expect(toRegion!.nextScale).toBe(REGION_LANDING_SCALE_FROM_ZONE);
    expect(toRegion!.nextScale).toBeLessThan(ENTER_ZONE_SCALE - 0.25);
    expect(toRegion!.direction).toBe('out');

    const toContinent = resolveSemanticZoomTransition({
      layer: 'region',
      regionId: 'frostpeak_reaches',
      zoneId: 'frostpeak_summit',
      scale: EXIT_LAYER_SCALE - 0.01,
      focusX: 0.5,
      focusY: 0.5,
      trigger: 'continuous',
      validZoneIds: VALID_ZONES
    });
    expect(toContinent).not.toBeNull();
    expect(toContinent!.nextLayer).toBe('continent');
    expect(toContinent!.nextScale).toBe(WORLD_LANDING_SCALE_FROM_REGION);
    expect(toContinent!.nextScale).toBeLessThan(ENTER_REGION_SCALE - 0.25);
    expect(toContinent!.direction).toBe('out');

    // Continent has no parent layer
    expect(
      resolveSemanticZoomTransition({
        layer: 'continent',
        regionId: 'heartland_valleys',
        zoneId: 'valenhold',
        scale: 0.75,
        focusX: 0.5,
        focusY: 0.5,
        trigger: 'continuous',
        validZoneIds: VALID_ZONES
      })
    ).toBeNull();
  });

  it('steps cleanly across World <-> Territory <-> Zone using + and − buttons', () => {
    const stepOutToWorld = resolveSemanticZoomTransition({
      layer: 'region',
      regionId: 'heartland_valleys',
      zoneId: 'valenhold',
      scale: BUTTON_EXIT_THRESHOLD - 0.05,
      focusX: 0.5,
      focusY: 0.5,
      trigger: 'button_out',
      validZoneIds: VALID_ZONES
    });
    expect(stepOutToWorld?.nextLayer).toBe('continent');
    expect(stepOutToWorld?.nextScale).toBe(MIN_REST_SCALE);

    const stepInToRegion = resolveSemanticZoomTransition({
      layer: 'continent',
      regionId: 'heartland_valleys',
      zoneId: 'valenhold',
      scale: ENTER_REGION_SCALE + 0.1,
      focusX: 0.49,
      focusY: 0.47,
      trigger: 'button_in',
      validZoneIds: VALID_ZONES
    });
    expect(stepInToRegion?.nextLayer).toBe('region');
    expect(stepInToRegion?.nextRegionId).toBe('heartland_valleys');
    expect(stepInToRegion?.nextScale).toBe(MIN_REST_SCALE);

    const stepInToZone = resolveSemanticZoomTransition({
      layer: 'region',
      regionId: 'heartland_valleys',
      zoneId: 'valenhold',
      scale: ENTER_ZONE_SCALE + 0.1,
      focusX: 0.44,
      focusY: 0.565,
      trigger: 'button_in',
      currentZoneId: 'valenhold',
      validZoneIds: VALID_ZONES
    });
    expect(stepInToZone?.nextLayer).toBe('zone');
    expect(stepInToZone?.nextZoneId).toBe('valenhold');
    expect(stepInToZone?.nextScale).toBe(MIN_REST_SCALE);
  });

  it('projects continent focal points accurately into cropBox and bespoke territories', () => {
    const frostpeak = WORLD_MAP_REGION_MAP.frostpeak_reaches!;
    const fpFocus = mapContinentFocusToRegionFocus(frostpeak, 0.21, 0.2);
    expect(fpFocus.fx).toBeCloseTo((21 - frostpeak.cropBox!.x0) / frostpeak.cropBox!.span, 2);
    expect(fpFocus.fy).toBeCloseTo((20 - frostpeak.cropBox!.y0) / frostpeak.cropBox!.span, 2);

    const heartland = WORLD_MAP_REGION_MAP.heartland_valleys!;
    const picked = pickZoneForRegionPoint(heartland, 0.705, 0.575, { validZoneIds: VALID_ZONES });
    expect(picked.id).toBe('meadows');
  });

  it('emits ZERO SVG dotted line overlays on Continent and all 7 Regional map backdrops', () => {
    const discovered = new Set(Object.keys(WORLD_MAP_ZONE_MAP));
    const continentHtml = renderContinentMapBackdrop(discovered, 'heartland_valleys', null);
    expect(continentHtml).not.toContain('worldmap-trails-svg');
    expect(continentHtml).not.toContain('wm-trail-edge');
    expect(continentHtml).not.toContain('wm-trail-dot');
    expect(continentHtml).not.toContain('stroke-dasharray');

    for (const region of WORLD_MAP_REGIONS) {
      const regionHtml = renderRegionalMapBackdrop(region, discovered, region.zoneIds[0] ?? null);
      expect(regionHtml).not.toContain('worldmap-trails-svg');
      expect(regionHtml).not.toContain('wm-trail-edge');
      expect(regionHtml).not.toContain('wm-trail-dot');
      expect(regionHtml).not.toContain('stroke-dasharray');
    }
  });

  it('guarantees 1-finger touch ALWAYS resolves to pan (never stuck in pinch) across pinch -> partial lift -> full lift -> pan', () => {
    let state = createTouchGestureState();
    expect(state.mode).toBe('idle');

    // 1 finger down -> pan
    state = reconcileTouchGestureState(state, [{ id: 1, x: 200, y: 200 }]);
    expect(state.mode).toBe('pan');
    expect(state.dragTouchId).toBe(1);
    expect(state.pinchIds).toBeNull();
    expect(state.reanchored).toBe(true);

    // Same finger moves -> pan without re-anchoring
    state = reconcileTouchGestureState(state, [{ id: 1, x: 225, y: 210 }]);
    expect(state.mode).toBe('pan');
    expect(state.reanchored).toBe(false);

    // 2nd finger joins -> pinch (reanchored)
    state = reconcileTouchGestureState(state, [
      { id: 1, x: 225, y: 210 },
      { id: 2, x: 350, y: 260 }
    ]);
    expect(state.mode).toBe('pinch');
    expect(state.pinchIds).toEqual([1, 2]);
    expect(state.dragTouchId).toBeNull();
    expect(state.reanchored).toBe(true);

    // Pinch continues with same pair -> pinch without re-anchoring
    state = reconcileTouchGestureState(state, [
      { id: 1, x: 180, y: 190 },
      { id: 2, x: 420, y: 290 }
    ]);
    expect(state.mode).toBe('pinch');
    expect(state.reanchored).toBe(false);

    // 1st finger lifts while 2nd stays down -> IMMEDIATELY exits pinch into pan on finger 2
    state = reconcileTouchGestureState(state, [{ id: 2, x: 420, y: 290 }]);
    expect(state.mode).toBe('pan');
    expect(state.dragTouchId).toBe(2);
    expect(state.pinchIds).toBeNull();
    expect(state.reanchored).toBe(true);

    // Remaining finger drags -> stays pan (NEVER reverts to pinch!)
    state = reconcileTouchGestureState(state, [{ id: 2, x: 460, y: 315 }]);
    expect(state.mode).toBe('pan');
    expect(state.pinchIds).toBeNull();
    expect(state.reanchored).toBe(false);

    // Both fingers lifted -> idle
    state = reconcileTouchGestureState(state, []);
    expect(state.mode).toBe('idle');
    expect(state.dragTouchId).toBeNull();
    expect(state.pinchIds).toBeNull();

    // Brand new single finger placed after pinch -> MUST be pan, never pinch
    state = reconcileTouchGestureState(state, [{ id: 9, x: 300, y: 300 }]);
    expect(state.mode).toBe('pan');
    expect(state.dragTouchId).toBe(9);
    expect(state.pinchIds).toBeNull();
    expect(state.reanchored).toBe(true);

    // 3 fingers down then 1st lifts -> re-anchors cleanly onto remaining pair [10, 11]
    state = reconcileTouchGestureState(state, [
      { id: 9, x: 300, y: 300 },
      { id: 10, x: 400, y: 300 },
      { id: 11, x: 500, y: 350 }
    ]);
    expect(state.mode).toBe('pinch');
    expect(state.pinchIds).toEqual([9, 10]);

    state = reconcileTouchGestureState(state, [
      { id: 10, x: 405, y: 305 },
      { id: 11, x: 505, y: 355 }
    ]);
    expect(state.mode).toBe('pinch');
    expect(state.pinchIds).toEqual([10, 11]);
    expect(state.reanchored).toBe(true);
  });

  it('applies 1:1 incremental panning inside bounds, 0.32x edge resistance outward, and immediate 1:1 pull-back on reversal', () => {
    const stageW = 1280;
    const stageH = 720;
    const { baseW, baseH } = computeFittedCanvasSize(stageW, stageH);
    const scale = 2.0;

    // Inside bounds: exact 1:1 movement (-dx / (baseW * scale))
    const inside = applyIncrementalPanStep(stageW, stageH, baseW, baseH, scale, 0.5, 0.5, -128, 72);
    expect(inside.fx).toBeCloseTo(0.5 + 128 / (baseW * scale), 6);
    expect(inside.fy).toBeCloseTo(0.5 - 72 / (baseH * scale), 6);

    // Past left edge (minFx = 0.25 at scale 2.0): pushing further left damps by 0.32x
    const pastLeft = 0.22;
    const pushFurther = applyIncrementalPanStep(stageW, stageH, baseW, baseH, scale, pastLeft, 0.5, 100, 0);
    expect(pushFurther.fx).toBeCloseTo(pastLeft - (100 / (baseW * scale)) * 0.32, 6);

    // Reversing back right from overscroll responds immediately at 1:1 (zero deadzone)
    const pullBack = applyIncrementalPanStep(stageW, stageH, baseW, baseH, scale, pastLeft, 0.5, -100, 0);
    expect(pullBack.fx).toBeCloseTo(pastLeft + 100 / (baseW * scale), 6);
  });

  it('clusters monster spawns into readable hunting grounds for the high-res fullscreen Zone Map', () => {
    expect(ZONE_CANVAS_W).toBeGreaterThanOrEqual(1600);
    expect(ZONE_CANVAS_W / ZONE_CANVAS_H).toBeCloseTo(ATLAS_NATIVE_ASPECT, 4);

    const meadowsSpawns = OVERWORLD_BLUEPRINTS.meadows?.spawns ?? [];
    const clusters = clusterMonsterSpawns(meadowsSpawns);
    expect(clusters.length).toBeGreaterThanOrEqual(2);
    expect(clusters.every((c) => c.name.length > 0 && c.level >= 1 && c.count >= 1)).toBe(true);

    // Distant spawns of the same monster template stay separated into distinct hunting grounds
    const synthetic = clusterMonsterSpawns([
      { templateId: 'slime', x: 5, y: 5 },
      { templateId: 'slime', x: 8, y: 7 },
      { templateId: 'slime', x: 42, y: 30 }
    ]);
    expect(synthetic).toHaveLength(2);
    expect(synthetic[0]!.count).toBe(2);
    expect(synthetic[0]!.cx).toBeCloseTo(6.5, 4);
    expect(synthetic[1]!.count).toBe(1);
    expect(synthetic[1]!.cx).toBeCloseTo(42, 4);
  });
});
