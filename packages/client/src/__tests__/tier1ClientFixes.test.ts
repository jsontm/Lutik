import { beforeAll, describe, expect, it } from 'vitest';
import {
  getParentOverworldZone,
  getRegionForZoneId,
  INTERIOR_PARENT_ZONE,
  isBuildingInteriorZone,
  isInteriorZone,
  ITEM_TEMPLATES,
  LAIR_BLUEPRINTS,
  LAIR_PARENT_ZONE,
  OVERWORLD_BLUEPRINTS,
  ZONE_METADATA
} from '@lutik/shared';
import { findNextZoneHop } from '../navigation';
import { getItemSpriteCanvas } from '../itemSprites';

interface MockCanvas extends HTMLCanvasElement {
  __pixels: Uint8ClampedArray;
}

function parseColor(color: string): [number, number, number, number] {
  const hex = color.trim();
  if (hex.startsWith('#')) {
    const clean = hex.slice(1);
    if (clean.length === 3) {
      return [
        parseInt(clean[0] + clean[0], 16),
        parseInt(clean[1] + clean[1], 16),
        parseInt(clean[2] + clean[2], 16),
        255
      ];
    }
    if (clean.length === 6) {
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16),
        255
      ];
    }
  }
  const rgba = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(hex);
  if (rgba) {
    return [
      Math.round(Number(rgba[1])),
      Math.round(Number(rgba[2])),
      Math.round(Number(rgba[3])),
      rgba[4] !== undefined ? Math.round(Number(rgba[4]) * 255) : 255
    ];
  }
  return [128, 128, 128, 255];
}

function createMockCanvas(): MockCanvas {
  let width = 24;
  let height = 24;
  let pixels = new Uint8ClampedArray(width * height * 4);

  const canvas = {
    get width() {
      return width;
    },
    set width(v: number) {
      width = Math.max(0, Math.floor(v));
      pixels = new Uint8ClampedArray(width * height * 4);
    },
    get height() {
      return height;
    },
    set height(v: number) {
      height = Math.max(0, Math.floor(v));
      pixels = new Uint8ClampedArray(width * height * 4);
    },
    get __pixels() {
      return pixels;
    },
    getContext() {
      const ctx = {
        fillStyle: '#000000',
        imageSmoothingEnabled: false,
        fillRect(x: number, y: number, w: number, h: number) {
          const [r, g, b, a] = parseColor(String(ctx.fillStyle));
          const x0 = Math.max(0, Math.floor(x));
          const y0 = Math.max(0, Math.floor(y));
          const x1 = Math.min(width, Math.floor(x + w));
          const y1 = Math.min(height, Math.floor(y + h));
          for (let py = y0; py < y1; py++) {
            for (let px = x0; px < x1; px++) {
              const idx = (py * width + px) * 4;
              pixels[idx] = r;
              pixels[idx + 1] = g;
              pixels[idx + 2] = b;
              pixels[idx + 3] = a;
            }
          }
        },
        clearRect(x: number, y: number, w: number, h: number) {
          const x0 = Math.max(0, Math.floor(x));
          const y0 = Math.max(0, Math.floor(y));
          const x1 = Math.min(width, Math.floor(x + w));
          const y1 = Math.min(height, Math.floor(y + h));
          for (let py = y0; py < y1; py++) {
            for (let px = x0; px < x1; px++) {
              const idx = (py * width + px) * 4;
              pixels[idx] = 0;
              pixels[idx + 1] = 0;
              pixels[idx + 2] = 0;
              pixels[idx + 3] = 0;
            }
          }
        },
        getImageData(_x: number, _y: number, _w: number, _h: number) {
          return { width, height, data: new Uint8ClampedArray(pixels) };
        },
        putImageData(img: { data: Uint8ClampedArray }) {
          pixels.set(img.data);
        }
      };
      return ctx;
    },
    toDataURL() {
      return `data:image/mock;pixels=${Array.from(pixels).join(',')}`;
    }
  };
  return canvas as unknown as MockCanvas;
}

function bitmapSignature(canvas: HTMLCanvasElement): string {
  const mock = canvas as MockCanvas;
  return Array.from(mock.__pixels).join(',');
}

beforeAll(() => {
  if (typeof globalThis.document === 'undefined') {
    (globalThis as unknown as { document: unknown }).document = {
      createElement: (tag: string) => {
        if (tag === 'canvas') return createMockCanvas();
        return {};
      }
    };
  }
});

describe('Tier 1 Client Fixes — Item Sprites', () => {
  it('renders dedicated non-Starlight-Stone pixel art for every non-stone item in ITEM_TEMPLATES', () => {
    const starlightSig = bitmapSignature(getItemSpriteCanvas('starlight_stone'));
    const unintendedFallbacks: string[] = [];

    for (const [id, tpl] of Object.entries(ITEM_TEMPLATES)) {
      if (id === 'starlight_stone' || tpl.icon === 'stone' || tpl.icon === 'starlight_stone') {
        continue;
      }
      const sig = bitmapSignature(getItemSpriteCanvas(id));
      if (sig === starlightSig) {
        unintendedFallbacks.push(`${id} (icon=${tpl.icon})`);
      }
    }

    expect(unintendedFallbacks).toEqual([]);
  });

  it('gives previously unmapped potions, offhands, tools, bars, and quest drops distinct silhouettes', () => {
    const sig = (id: string) => bitmapSignature(getItemSpriteCanvas(id));

    // Practice cast net renders as a cast net, not a wooden pole
    expect(sig('starfall_practice_net')).toBe(sig('small_cast_net'));
    expect(sig('starfall_practice_net')).not.toBe(sig('wooden_fishing_pole'));

    // Tiered HP/MP potions are visually distinct across tiers
    expect(sig('greater_health_potion')).not.toBe(sig('health_potion'));
    expect(sig('supreme_health_potion')).not.toBe(sig('greater_health_potion'));
    expect(sig('greater_mana_potion')).not.toBe(sig('mana_potion'));
    expect(sig('supreme_mana_potion')).not.toBe(sig('greater_mana_potion'));

    // Offhands & tools
    expect(sig('runic_grimoire')).not.toBe(sig('oak_buckler'));
    expect(sig('gale_quiver')).not.toBe(sig('oak_buckler'));
    expect(sig('gale_quiver')).not.toBe(sig('runic_grimoire'));
    expect(sig('obsidian_pickaxe')).not.toBe(sig('bronze_pickaxe'));

    // High-tier bars & dishes
    expect(sig('magma_bar')).not.toBe(sig('bronze_bar'));
    expect(sig('obsidian_bar')).not.toBe(sig('magma_bar'));
    expect(sig('cinderfish_feast')).not.toBe(sig('grilled_perch'));

    // Boss core & quest drops
    expect(sig('blightwood_heartcore')).not.toBe(sig('quest_caldera_ember_core'));
    expect(sig('slime_gel_vial')).not.toBe(sig('quest_meadow_slime_gel'));
    expect(sig('spider_silk_spool')).not.toBe(sig('quest_waxed_twine'));
    expect(sig('quest_hatchet_head')).not.toBe(sig('quest_pick_head'));
  });
});

describe('Tier 1 Client Fixes — Systemic Interiors & Layer 3 Lair Pins', () => {
  it('resolves mirrorlake_boathouse and every building/lair interior to its canonical overworld parent', () => {
    expect(isInteriorZone('mirrorlake_boathouse')).toBe(true);
    expect(isBuildingInteriorZone('mirrorlake_boathouse')).toBe(true);
    expect(getParentOverworldZone('mirrorlake_boathouse')).toBe('mirrorlake');
    expect(getRegionForZoneId('mirrorlake_boathouse').id).toBe('heartland_valleys');

    // Navigation routes cleanly out of and into Mirrorlake Boathouse
    expect(findNextZoneHop('mirrorlake_boathouse', 'valenhold')).toBe('mirrorlake');
    expect(findNextZoneHop('valenhold', 'mirrorlake_boathouse')).toBe('mirrorlake');
    expect(findNextZoneHop('mirrorlake', 'mirrorlake_boathouse')).toBe('mirrorlake_boathouse');

    // Every mapped building interior exists in ZONE_METADATA and points to an overworld zone
    for (const [interiorId, parentId] of Object.entries(INTERIOR_PARENT_ZONE)) {
      expect(ZONE_METADATA[interiorId]).toBeDefined();
      expect(OVERWORLD_BLUEPRINTS[parentId]).toBeDefined();
      expect(isInteriorZone(interiorId)).toBe(true);
      expect(isBuildingInteriorZone(interiorId)).toBe(true);
      expect(getParentOverworldZone(interiorId)).toBe(parentId);
    }
  });

  it('ensures every lair in LAIR_BLUEPRINTS has a matching style=lair entrance portal on its parent overworld zone', () => {
    const lairIds = Object.keys(LAIR_BLUEPRINTS);
    expect(lairIds.length).toBeGreaterThanOrEqual(7);

    for (const lairId of lairIds) {
      const parentId = LAIR_PARENT_ZONE[lairId];
      expect(parentId).toBeDefined();
      expect(isInteriorZone(lairId)).toBe(true);
      expect(isBuildingInteriorZone(lairId)).toBe(false);
      expect(getParentOverworldZone(lairId)).toBe(parentId);

      const parentMap = OVERWORLD_BLUEPRINTS[parentId]?.map;
      expect(parentMap).toBeDefined();
      const entrancePortal = parentMap!.portals.find(
        (p) => p.style === 'lair' && p.targetZoneId === lairId
      );
      expect(entrancePortal, `Missing style=lair entrance portal in ${parentId} for ${lairId}`).toBeDefined();
    }
  });
});
