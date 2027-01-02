import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  MAX_CONTINENT_PRE_SWAP_SCALE,
  MAX_ZONE_SCALE,
  MIN_ELASTIC_SCALE,
  MIN_REST_SCALE,
  PINCH_OVER_MAX_ELASTIC,
  PINCH_UNDER_MIN_ELASTIC,
  RELEASE_STEP_IN_FACTOR,
  RELEASE_STEP_OUT_SCALE,
  WHEEL_LIMIT_STEP_DELTA,
  accumulateWheelLimitPush,
  resolveReleaseLayerStep,
  rubberBandScale,
  unbandScale
} from '../ui/worldMapZoom';
import { focusWorldMapCurrentZone, modalUiState, resetWorldMapViewOnClose } from '../ui/modalShared';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('World Map predictable zoom (no mid-gesture tier swaps)', () => {
  it('passes scales inside [min, max] through untouched', () => {
    for (const s of [1, 1.4, 2.2, 3.35]) {
      expect(rubberBandScale(s, MIN_REST_SCALE, MAX_CONTINENT_PRE_SWAP_SCALE)).toBe(s);
    }
  });

  it('rubber-bands softly and monotonically past both limits without ever exceeding the elastic room', () => {
    const max = MAX_CONTINENT_PRE_SWAP_SCALE;
    let prev = max;
    for (let raw = max + 0.1; raw < max * 3; raw += 0.25) {
      const b = rubberBandScale(raw, MIN_REST_SCALE, max);
      expect(b).toBeGreaterThan(prev);
      expect(b).toBeLessThan(max * (1 + PINCH_OVER_MAX_ELASTIC));
      prev = b;
    }
    let prevLow = MIN_REST_SCALE;
    for (let raw = 0.95; raw > 0.05; raw -= 0.1) {
      const b = rubberBandScale(raw, MIN_REST_SCALE, max);
      expect(b).toBeLessThan(prevLow);
      expect(b).toBeGreaterThan(MIN_REST_SCALE - PINCH_UNDER_MIN_ELASTIC);
      // Never below the pump's elastic clamp, so the camera never snaps while fingers are down
      expect(b).toBeGreaterThanOrEqual(MIN_ELASTIC_SCALE);
      prevLow = b;
    }
  });

  it('unbandScale is the exact inverse so re-anchoring a stretched pinch never jumps', () => {
    for (const raw of [0.4, 0.7, 0.9, 1, 2, 3.6, 4, 5]) {
      const banded = rubberBandScale(raw, MIN_REST_SCALE, MAX_ZONE_SCALE);
      expect(unbandScale(banded, MIN_REST_SCALE, MAX_ZONE_SCALE)).toBeCloseTo(raw, 6);
    }
  });

  it('only steps tiers on release when clearly past a limit, and never beyond the deepest/widest tier', () => {
    const max = MAX_CONTINENT_PRE_SWAP_SCALE;
    // Inside the comfortable range: never a tier change
    expect(resolveReleaseLayerStep('continent', 1, max)).toBeNull();
    expect(resolveReleaseLayerStep('region', 2.4, max)).toBeNull();
    expect(resolveReleaseLayerStep('zone', 3.6, MAX_ZONE_SCALE)).toBeNull();
    // Slight overshoot springs back rather than swapping
    expect(resolveReleaseLayerStep('region', 0.95, max)).toBeNull();
    expect(resolveReleaseLayerStep('continent', max * 1.02, max)).toBeNull();
    // Clear pull past the edge steps exactly one tier
    expect(resolveReleaseLayerStep('region', RELEASE_STEP_OUT_SCALE - 0.02, max)).toBe('out');
    expect(resolveReleaseLayerStep('zone', RELEASE_STEP_OUT_SCALE - 0.02, max)).toBe('out');
    expect(resolveReleaseLayerStep('continent', max * RELEASE_STEP_IN_FACTOR + 0.05, max)).toBe('in');
    expect(resolveReleaseLayerStep('region', max * RELEASE_STEP_IN_FACTOR + 0.05, max)).toBe('in');
    // Edges of the atlas
    expect(resolveReleaseLayerStep('continent', 0.7, max)).toBeNull();
    expect(resolveReleaseLayerStep('zone', MAX_ZONE_SCALE * 1.2, MAX_ZONE_SCALE)).toBeNull();
  });

  it('a pinch can actually reach the release-step thresholds through the rubber band', () => {
    const max = MAX_CONTINENT_PRE_SWAP_SCALE;
    expect(rubberBandScale(0.6, MIN_REST_SCALE, max)).toBeLessThan(RELEASE_STEP_OUT_SCALE);
    expect(rubberBandScale(max * 1.4, MIN_REST_SCALE, max)).toBeGreaterThan(max * RELEASE_STEP_IN_FACTOR);
  });

  it('wheel only steps a tier after a sustained push against the limit, and resets on reversal', () => {
    let acc = 0;
    let step: 'in' | 'out' | null = null;
    // Scrolling out while at fit on a sub-tier accumulates
    ({ accum: acc, step } = accumulateWheelLimitPush(acc, 100, true, false));
    expect(step).toBeNull();
    expect(acc).toBe(100);
    // Reversal (or not being at the limit) resets
    ({ accum: acc, step } = accumulateWheelLimitPush(acc, -30, true, false));
    expect(acc).toBe(0);
    expect(step).toBeNull();
    // Sustained push crosses the threshold exactly once
    for (let i = 0; i < 10 && !step; i++) {
      ({ accum: acc, step } = accumulateWheelLimitPush(acc, 40, true, false));
    }
    expect(step).toBe('out');
    expect(acc).toBe(0);
    // Pushing in against the max steps in
    acc = 0;
    step = null;
    ({ accum: acc, step } = accumulateWheelLimitPush(acc, -(WHEEL_LIMIT_STEP_DELTA + 1), false, true));
    expect(step).toBe('in');
    // Not at a limit: nothing accumulates
    expect(accumulateWheelLimitPush(0, 500, false, false)).toEqual({ accum: 0, step: null });
  });

  it('opens direct Zone Map on minimap tap (overworld, interiors, lairs & raids) while Menu defaults to Continent overview', () => {
    resetWorldMapViewOnClose();
    expect(modalUiState.worldMapLayer).toBeNull();

    // Overworld zone -> opens Zone Map directly for that specific zone
    focusWorldMapCurrentZone('meadows');
    expect(modalUiState.worldMapLayer).toBe('zone');
    expect(modalUiState.worldMapZoneViewId).toBe('meadows');
    expect(modalUiState.worldMapRegionId).toBe('heartland_valleys');
    expect(modalUiState.worldMapZoom).toBe(1);

    // Era 3 safe hub interior -> resolves cleanly to parent overworld Zone Map (vanguard_camp)
    focusWorldMapCurrentZone('vanguard_foundry');
    expect(modalUiState.worldMapLayer).toBe('zone');
    expect(modalUiState.worldMapZoneViewId).toBe('vanguard_camp');
    expect(modalUiState.worldMapRegionId).toBe('ashen_borderlands');

    // Era 3 hidden micro-lair -> resolves cleanly to parent overworld Zone Map (ashen_citadel)
    focusWorldMapCurrentZone('lair_ash_reliquary');
    expect(modalUiState.worldMapLayer).toBe('zone');
    expect(modalUiState.worldMapZoneViewId).toBe('ashen_citadel');
    expect(modalUiState.worldMapRegionId).toBe('ashen_borderlands');

    // Instanced 8-player Raid -> resolves cleanly to ashen_citadel Zone Map
    focusWorldMapCurrentZone('pq_ashen_citadel_raid_abc123_s2');
    expect(modalUiState.worldMapLayer).toBe('zone');
    expect(modalUiState.worldMapZoneViewId).toBe('ashen_citadel');

    // Closing resets worldMapLayer to null so opening from the Menu defaults to Continent (all territories)
    resetWorldMapViewOnClose();
    expect(modalUiState.worldMapLayer).toBeNull();
    const atlasSrc = readFileSync(resolve(__dirname, '../ui/modalPanels/atlasPanel.ts'), 'utf8');
    expect(atlasSrc).toContain("modalUiState.worldMapLayer = 'continent';");
  });
});
