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
});
