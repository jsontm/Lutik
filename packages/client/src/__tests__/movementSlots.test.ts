import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  clampMovementDistanceRatio,
  getDefaultMovementSlots,
  isMovementSlotSpell,
  MOVEMENT_PULL_MIN_RATIO,
  SPELLS
} from '@lutik/shared';

const clientRoot = resolve(__dirname, '../..');

describe('Dedicated Right-Side Movement Slots & Pull-Distance Aiming', () => {
  it('assigns sensible class defaults and classifies mobility/evasion skills cleanly', () => {
    expect(getDefaultMovementSlots('knight', 2, null, 0)).toEqual(['beginner_nimble_step', '']);
    expect(getDefaultMovementSlots('knight', 15, null, 1)).toEqual([
      'beginner_nimble_step',
      'knight_shield_block'
    ]);
    expect(getDefaultMovementSlots('ranger', 15, null, 1)).toEqual([
      'ranger_dodge_roll',
      'beginner_nimble_step'
    ]);
    expect(getDefaultMovementSlots('ranger', 35, 'sniper', 2)).toEqual([
      'ranger_dodge_roll',
      'ranger_shadowstep'
    ]);
    expect(getDefaultMovementSlots('wizard', 15, null, 1)).toEqual([
      'wizard_blink',
      'beginner_nimble_step'
    ]);

    expect(isMovementSlotSpell(SPELLS.beginner_nimble_step)).toBe(true);
    expect(isMovementSlotSpell(SPELLS.ranger_dodge_roll)).toBe(true);
    expect(isMovementSlotSpell(SPELLS.wizard_blink)).toBe(true);
    expect(isMovementSlotSpell(SPELLS.knight_shield_block)).toBe(true);
    expect(isMovementSlotSpell(SPELLS.knight_radiant_cleave)).toBe(false);
    expect(isMovementSlotSpell(SPELLS.wizard_arcane_bolt)).toBe(false);
  });

  it('clamps variable movement pull distance ratios safely while defaulting quick-taps to full range', () => {
    expect(clampMovementDistanceRatio(undefined)).toBe(1);
    expect(clampMovementDistanceRatio(NaN)).toBe(1);
    expect(clampMovementDistanceRatio(0.05)).toBe(MOVEMENT_PULL_MIN_RATIO);
    expect(clampMovementDistanceRatio(0.55)).toBe(0.55);
    expect(clampMovementDistanceRatio(1.4)).toBe(1);
  });

  it('places #movement-slots in HUD HTML and positions right-side Movement Slots strictly right of Main Attack in landscape CSS', () => {
    const html = readFileSync(resolve(clientRoot, 'index.html'), 'utf8');
    const css = readFileSync(resolve(clientRoot, 'src/style.css'), 'utf8');

    expect(html).toContain('id="movement-slots"');
    expect(css).toContain('#game-screen.is-left-handed .radial-movement-slots');

    // Inspect mobile landscape block (max-height: 500px) to guarantee movement slots sit strictly right of Main Attack
    const landscapeIdx = css.indexOf('Ergonomic landscape mobile thumb arc with dedicated right-side Movement Slots');
    expect(landscapeIdx).toBeGreaterThan(-1);
    const landscapeSlice = css.slice(landscapeIdx, landscapeIdx + 2400);

    const parseRight = (selector: string): number => {
      const m = landscapeSlice.match(new RegExp(`\\.${selector}\\s*\\{[^}]*right:\\s*(\\d+)px`));
      expect(m, `Missing right offset for .${selector}`).not.toBeNull();
      return Number(m![1]);
    };

    const mainRight = parseRight('auto-attack-btn');
    const move0Right = parseRight('movement-slot-0');
    const move1Right = parseRight('movement-slot-1');
    const slot2Right = parseRight('radial-slot-2');

    // Keep Main Attack close to the natural right-thumb zone while clearing 46px right-hugging Move Slots!
    expect(mainRight).toBeLessThanOrEqual(56);
    expect(move0Right).toBeLessThanOrEqual(mainRight - 46);
    expect(move1Right).toBeLessThanOrEqual(mainRight - 46);
    // Regular action bar slots stay strictly to the left of Main Attack
    expect(slot2Right).toBeGreaterThan(mainRight + 68);
  });
});
