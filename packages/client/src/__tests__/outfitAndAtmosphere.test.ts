import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ITEM_TEMPLATES } from '@lutik/shared';
import { describe, expect, it } from 'vitest';
import { hasDedicatedGearVisual } from '../characterSprites';

describe('Round 2 Native 48px Outfits & Subtle World Atmosphere', () => {
  it('gives every wearable armor, helm, cape, boots, and gloves item in ITEM_TEMPLATES a dedicated 48px visual', () => {
    const slots = ['armor', 'helm', 'cape', 'boots', 'gloves'] as const;
    const missing: string[] = [];
    const counts: Record<(typeof slots)[number], number> = {
      armor: 0,
      helm: 0,
      cape: 0,
      boots: 0,
      gloves: 0
    };

    for (const tpl of Object.values(ITEM_TEMPLATES)) {
      if (
        tpl.slot === 'armor' ||
        tpl.slot === 'helm' ||
        tpl.slot === 'cape' ||
        tpl.slot === 'boots' ||
        tpl.slot === 'gloves'
      ) {
        counts[tpl.slot] += 1;
        if (!hasDedicatedGearVisual(tpl.slot, tpl.id)) {
          missing.push(`${tpl.slot}:${tpl.id}`);
        }
      }
    }

    expect(counts.armor).toBeGreaterThanOrEqual(19);
    expect(counts.helm).toBeGreaterThanOrEqual(20);
    expect(counts.cape).toBeGreaterThanOrEqual(27);
    expect(counts.boots).toBeGreaterThanOrEqual(12);
    expect(counts.gloves).toBeGreaterThanOrEqual(14);
    expect(missing).toEqual([]);
  });

  it('wires subtle street lamp halos, brazier embers, and biome daylight atmosphere into renderer.ts', () => {
    const rendererSrc = readFileSync(resolve(__dirname, '../renderer.ts'), 'utf8');
    expect(rendererSrc).toContain('street_lamp_ground');
    expect(rendererSrc).toContain('street_lamp_head');
    expect(rendererSrc).toContain('drawSubtleDaylightAtmosphere');
    expect(rendererSrc).toContain('day_emerald_pool');
  });

  it('gives all Starfall and Era 1 forged weapons, bronze buckler, and loaned/field gathering tools bespoke 48px sprites & icons', () => {
    const charSrc = readFileSync(resolve(__dirname, '../characterSprites.ts'), 'utf8');
    const itemSrc = readFileSync(resolve(__dirname, '../itemSprites.ts'), 'utf8');
    const fishSrc = readFileSync(resolve(__dirname, '../fishingAnimation.ts'), 'utf8');

    for (const id of [
      'starfall_bronze_sword',
      'forged_bronze_broadsword',
      'starfall_oak_shortbow',
      'silkstrung_oak_bow',
      'starfall_bronze_staff',
      'sunleaf_channeler_staff',
      'bronze_traveler_buckler',
      'heartwood_greatsword',
      'heartwood_warbow',
      'heartwood_runestaff',
      'starfall_practice_net',
      'starfall_practice_hatchet',
      'starfall_practice_pickaxe',
      'starfall_practice_shears',
      'bronze_shears',
      'iron_shears',
      'mithril_shears',
      'starlight_shears',
      'obsidian_shears',
      'barnaby_driftwood_rod',
      'rowan_field_hatchet',
      'torin_prospector_pick'
    ]) {
      expect(charSrc, `characterSprites.ts must explicitly support ${id}`).toContain(`'${id}'`);
      expect(itemSrc, `itemSprites.ts must explicitly support ${id}`).toContain(`'${id}'`);
    }

    expect(fishSrc).toContain("'barnaby_driftwood_rod'");
    expect(fishSrc).toContain("'starfall_practice_net'");
  });
});

