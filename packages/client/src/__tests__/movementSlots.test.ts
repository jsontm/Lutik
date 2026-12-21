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
  it('assigns sensible class defaults and allows strictly movement abilities in Movement Slots', () => {
    expect(getDefaultMovementSlots('knight', 2, null, 0)).toEqual(['beginner_nimble_step', '']);
    expect(getDefaultMovementSlots('knight', 15, null, 1)).toEqual(['beginner_nimble_step', '']);
    expect(getDefaultMovementSlots('ranger', 15, null, 1)).toEqual([
      'ranger_dodge_roll',
      'beginner_nimble_step'
    ]);
    expect(getDefaultMovementSlots('ranger', 35, 'sniper', 2)).toEqual([
      'ranger_dodge_roll',
      'beginner_nimble_step'
    ]);
    expect(getDefaultMovementSlots('wizard', 15, null, 1)).toEqual([
      'wizard_blink',
      'beginner_nimble_step'
    ]);

    // Strictly movement abilities (Step, Roll, Arcane Blink) qualify
    expect(isMovementSlotSpell(SPELLS.beginner_nimble_step)).toBe(true);
    expect(isMovementSlotSpell(SPELLS.ranger_dodge_roll)).toBe(true);
    expect(isMovementSlotSpell(SPELLS.wizard_blink)).toBe(true);

    // Defensive, buff, and offensive spells must NOT qualify for Movement Slots
    expect(isMovementSlotSpell(SPELLS.knight_shield_block)).toBe(false);
    expect(isMovementSlotSpell(SPELLS.wizard_mana_barrier)).toBe(false);
    expect(isMovementSlotSpell(SPELLS.ranger_shadowstep)).toBe(false);
    expect(isMovementSlotSpell(SPELLS.ranger_wind_haste)).toBe(false);
    expect(isMovementSlotSpell(SPELLS.warden_shadow_veil)).toBe(false);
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

  it('removes temporary customization tabs and locks exact user-tuned landscape combat & 50px Movement Slot coordinates', () => {
    const html = readFileSync(resolve(clientRoot, 'index.html'), 'utf8');
    const css = readFileSync(resolve(clientRoot, 'src/style.css'), 'utf8');

    expect(html).toContain('id="movement-slots"');
    expect(html).not.toContain('id="hud-cluster-mover"');
    expect(html).not.toContain('id="hud-movement-mover"');
    expect(html).not.toContain('id="btn-cluster-copy"');
    expect(css).toContain('#game-screen.is-left-handed .radial-movement-slots');
    expect(css).not.toContain('.hud-cluster-mover');
    expect(css).not.toContain('.hud-movement-mover');

    // Inspect mobile landscape block (max-height: 500px) to guarantee exact locked-in coordinates
    const landscapeIdx = css.indexOf('Ergonomic landscape mobile thumb arc with dedicated right-side Movement Slots');
    expect(landscapeIdx).toBeGreaterThan(-1);
    const landscapeSlice = css.slice(landscapeIdx, landscapeIdx + 2800);

    const parseProp = (selector: string, prop: 'right' | 'bottom' | 'width' | 'height'): number => {
      const m = landscapeSlice.match(new RegExp(`\\.${selector}\\s*\\{[^}]*${prop}:\\s*(\\d+)px`));
      expect(m, `Missing ${prop} for .${selector}`).not.toBeNull();
      return Number(m![1]);
    };

    const mainRight = parseProp('auto-attack-btn', 'right');
    const mainBottom = parseProp('auto-attack-btn', 'bottom');
    const moveSize = parseProp('movement-slot-btn', 'height');
    const move0Right = parseProp('movement-slot-0', 'right');
    const move0Bottom = parseProp('movement-slot-0', 'bottom');
    const move1Right = parseProp('movement-slot-1', 'right');
    const move1Bottom = parseProp('movement-slot-1', 'bottom');
    const slot0Right = parseProp('radial-slot-0', 'right');
    const slot0Bottom = parseProp('radial-slot-0', 'bottom');
    const slot1Right = parseProp('radial-slot-1', 'right');
    const slot1Bottom = parseProp('radial-slot-1', 'bottom');
    const slot2Right = parseProp('radial-slot-2', 'right');
    const slot2Bottom = parseProp('radial-slot-2', 'bottom');
    const hpFlaskBottom = parseProp('side-flask-btn\\.flask-hp', 'bottom');

    // Exact locked-in user coordinates (Main right:68 bottom:15 | Move1 right:5 bottom:19 | Move2 right:5 bottom:73 | MoveSize 50px)
    expect(mainRight).toBe(68);
    expect(mainBottom).toBe(15);
    expect(moveSize).toBe(50);
    expect(move0Right).toBe(5);
    expect(move0Bottom).toBe(19);
    expect(move1Right).toBe(5);
    expect(move1Bottom).toBe(73);

    // Clockwise ability arc: Slot 1 (Left) -> Slot 2 (NW) -> Slot 3 (North)
    expect(slot0Right).toBeGreaterThan(mainRight + 68);
    expect(slot0Bottom).toBeLessThan(slot1Bottom);
    expect(slot1Bottom).toBeLessThan(slot2Bottom);
    expect(slot0Right).toBeGreaterThan(slot1Right);
    expect(slot1Right).toBeGreaterThan(slot2Right);

    // Zero overlap with Main Attack, regular Action Bar slots, each other, and HP Flask
    expect(move0Right + moveSize).toBeLessThanOrEqual(mainRight - 10);
    expect(move1Right + moveSize).toBeLessThanOrEqual(mainRight - 10);
    expect(move1Bottom).toBeGreaterThan(move0Bottom + moveSize);
    expect(move1Bottom + moveSize).toBeLessThanOrEqual(hpFlaskBottom - 20);
  });
});

