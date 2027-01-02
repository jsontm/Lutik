import { describe, expect, it } from 'vitest';
import { LAIR_BLUEPRINTS, LAIR_PARENT_ZONE, getRegionForZoneId } from '@lutik/shared';
import { clampCameraPosition, computeResourceLabelAlpha } from '../layoutMode';
import { resolveZoneTrackId } from '../music';
import { findNextZoneHop } from '../navigation';

describe('Living World Client — Hero-Centered Camera Overscroll, Proximity Resource Labels & Lair Routing', () => {
  it('keeps the hero centered all the way into map corners and edges so characters never walk underneath HUD panels', () => {
    const mapPxW = 2448; // 68 tiles * 36px (Whispering Meadows)
    const mapPxH = 1656; // 46 tiles * 36px
    const viewW = 1024;
    const viewH = 640;

    // Top-left corner: hero walks all the way to (1, 1) -> camera stays centered on hero (overscrolling onto backdrop)
    const nw = clampCameraPosition({ rawX: 36, rawY: 36, mapPxW, mapPxH, viewW, viewH });
    expect(nw.x).toBe(36);
    expect(nw.y).toBe(36);

    // Bottom-right corner: hero walks all the way to far SE edge -> camera stays centered on hero
    const se = clampCameraPosition({ rawX: mapPxW - 20, rawY: mapPxH - 20, mapPxW, mapPxH, viewW, viewH });
    expect(se.x).toBe(mapPxW - 20);
    expect(se.y).toBe(mapPxH - 20);

    // Interior mid-map: hero stays centered
    const mid = clampCameraPosition({ rawX: 1200, rawY: 820, mapPxW, mapPxH, viewW, viewH });
    expect(mid.x).toBe(1200);
    expect(mid.y).toBe(820);

    // Small interior room: hero also stays centered near corners so they never hide under mobile/desktop HUD
    const small = clampCameraPosition({ rawX: 100, rawY: 80, mapPxW: 560, mapPxH: 420, viewW: 1280, viewH: 800 });
    expect(small.x).toBe(100);
    expect(small.y).toBe(80);

    // Out-of-bounds raw coordinates still clamp safely inside [0, mapPxW] x [0, mapPxH]
    const oob = clampCameraPosition({ rawX: -120, rawY: mapPxH + 250, mapPxW, mapPxH, viewW, viewH });
    expect(oob.x).toBe(0);
    expect(oob.y).toBe(mapPxH);
  });

  it('reveals resource labels smoothly on proximity, hover, or active interaction while hiding them afar and during fishing', () => {
    // Far away & idle -> completely hidden
    expect(
      computeResourceLabelAlpha({
        distTiles: 8.0,
        isHovered: false,
        isInteracting: false,
        isHidden: false
      })
    ).toBe(0);

    // Walking right up close -> crisp full opacity
    expect(
      computeResourceLabelAlpha({
        distTiles: 2.1,
        isHovered: false,
        isInteracting: false,
        isHidden: false
      })
    ).toBe(1);

    // Mid-range fade zone -> smooth partial alpha
    const midAlpha = computeResourceLabelAlpha({
      distTiles: 3.8,
      isHovered: false,
      isInteracting: false,
      isHidden: false
    });
    expect(midAlpha).toBeGreaterThan(0.3);
    expect(midAlpha).toBeLessThan(0.7);

    // Hovering from afar reveals label cleanly
    expect(
      computeResourceLabelAlpha({
        distTiles: 10,
        isHovered: true,
        isInteracting: false,
        isHidden: false
      })
    ).toBe(1);

    // Active fishing keeps fishing spot label hidden so animation stays crystal clear
    expect(
      computeResourceLabelAlpha({
        distTiles: 1.0,
        isHovered: true,
        isInteracting: true,
        isHidden: true
      })
    ).toBe(0);
  });

  it('routes navigation compass, World Map region lookup, and ambient soundtracks seamlessly for all 13 micro-lairs', () => {
    expect(Object.keys(LAIR_BLUEPRINTS).length).toBe(13);

    // Routing into a lair from Valenhold steps through parent zone first, then straight into the lair
    expect(findNextZoneHop('valenhold', 'lair_mill_cellar')).toBe('meadows');
    expect(findNextZoneHop('meadows', 'lair_mill_cellar')).toBe('lair_mill_cellar');
    expect(findNextZoneHop('lair_mill_cellar', 'valenhold')).toBe('meadows');
    expect(findNextZoneHop('lair_prospector_shaft', 'ironpeak')).toBe('ironpeak');
    // Era 2 lair routing
    expect(findNextZoneHop('goblin_outpost', 'lair_goblin_war_tunnel')).toBe('lair_goblin_war_tunnel');
    expect(findNextZoneHop('ironfang_timberlands', 'lair_ironfang_mine')).toBe('lair_ironfang_mine');
    expect(findNextZoneHop('sunken_catacombs', 'lair_bone_reliquary')).toBe('lair_bone_reliquary');

    for (const lairId of Object.keys(LAIR_BLUEPRINTS)) {
      const parentId = LAIR_PARENT_ZONE[lairId];
      expect(parentId, `${lairId} has parent overworld zone`).toBeTruthy();
      expect(getRegionForZoneId(lairId).id).toBe(getRegionForZoneId(parentId).id);
      expect(resolveZoneTrackId(lairId)).toBeTruthy();
    }
  });
});
