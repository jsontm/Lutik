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
import {
  clampCombatClusterOffset,
  formatClusterCopyText,
  formatClusterOffsetBadge,
  getCombatClusterBounds,
  getMovementSlotsBounds
} from '../hudClusterPosition';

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

  it('places independent #movement-thumb-group & #hud-movement-mover in HUD HTML with enlarged 50px landscape Movement Slots and clean mover clearance', () => {
    const html = readFileSync(resolve(clientRoot, 'index.html'), 'utf8');
    const css = readFileSync(resolve(clientRoot, 'src/style.css'), 'utf8');

    expect(html).toContain('id="movement-slots"');
    expect(html).toContain('id="combat-thumb-group"');
    expect(html).toContain('id="movement-thumb-group"');
    expect(html).toContain('id="hud-cluster-mover"');
    expect(html).toContain('id="hud-movement-mover"');
    expect(html).toContain('id="btn-cluster-copy"');
    expect(css).toContain('#game-screen.is-left-handed .radial-movement-slots');
    expect(css).toContain('#game-screen.is-left-handed .combat-thumb-group');
    expect(css).toContain('#game-screen.is-left-handed .movement-thumb-group');

    // Inspect mobile landscape block (max-height: 500px) to verify enlarged 50px Move Slots and clean clearance for both mover pills
    const landscapeIdx = css.indexOf('Ergonomic landscape mobile thumb arc with dedicated right-side Movement Slots');
    expect(landscapeIdx).toBeGreaterThan(-1);
    const landscapeSlice = css.slice(landscapeIdx, landscapeIdx + 3400);

    const parseProp = (selector: string, prop: 'right' | 'bottom' | 'width' | 'height'): number => {
      const m = landscapeSlice.match(new RegExp(`\\.${selector}\\s*\\{[^}]*${prop}:\\s*(\\d+)px`));
      expect(m, `Missing ${prop} for .${selector}`).not.toBeNull();
      return Number(m![1]);
    };

    const moverRight = parseProp('hud-cluster-mover', 'right');
    const moverBottom = parseProp('hud-cluster-mover', 'bottom');
    const moveMoverBottom = parseProp('hud-movement-mover', 'bottom');
    const moveMoverHeight = parseProp('hud-movement-mover', 'height');
    const mainRight = parseProp('auto-attack-btn', 'right');
    const mainBottom = parseProp('auto-attack-btn', 'bottom');
    const mainHeight = parseProp('auto-attack-btn', 'height');
    const moveSize = parseProp('movement-slot-btn', 'height');
    const move0Right = parseProp('movement-slot-0', 'right');
    const move0Bottom = parseProp('movement-slot-0', 'bottom');
    const move1Right = parseProp('movement-slot-1', 'right');
    const move1Bottom = parseProp('movement-slot-1', 'bottom');
    const slot1Bottom = parseProp('radial-slot-1', 'bottom');
    const slot2Right = parseProp('radial-slot-2', 'right');
    const hpFlaskBottom = parseProp('side-flask-btn\\.flask-hp', 'bottom');

    // Enlarged 50px movement orbs stay cleanly right of Main Attack with breathing room
    expect(moveSize).toBe(50);
    expect(mainRight).toBeGreaterThanOrEqual(60);
    expect(mainRight).toBeLessThanOrEqual(70);
    expect(move0Right + moveSize).toBeLessThanOrEqual(mainRight - 4);
    expect(move1Right + moveSize).toBeLessThanOrEqual(mainRight - 4);
    // Regular action bar slots stay strictly to the left of Main Attack
    expect(slot2Right).toBeGreaterThan(mainRight + 68);

    // Combat mover bar hovers cleanly above radial-slot-1 (52px tall) and left of the 40px HP flask
    expect(moverRight).toBeGreaterThanOrEqual(52);
    expect(moverBottom).toBeGreaterThanOrEqual(slot1Bottom + 56);

    // Movement mover pill sits cleanly between movement-slot-1 top and the HP flask bottom
    expect(moveMoverBottom).toBeGreaterThanOrEqual(move1Bottom + moveSize + 5);
    expect(moveMoverBottom + moveMoverHeight).toBeLessThanOrEqual(hpFlaskBottom - 6);

    // Move 0 and Move 1 stay safely above bottom edge, never overlap each other, and hug Main Attack's vertical center
    expect(move0Bottom).toBeGreaterThanOrEqual(4);
    expect(move1Bottom).toBeGreaterThan(move0Bottom + moveSize);
    const mainMidBottom = mainBottom + mainHeight / 2;
    const moveMeetBottom = (move0Bottom + moveSize + move1Bottom) / 2;
    expect(Math.abs(moveMeetBottom - mainMidBottom)).toBeLessThanOrEqual(6);
  });

  it('clamps draggable combat cluster and movement slots offsets safely and formats readable Copy & badge strings', () => {
    const bounds = getCombatClusterBounds(844, 390);
    expect(bounds.minLeft).toBe(-40);
    expect(bounds.maxLeft).toBeGreaterThanOrEqual(120);
    expect(bounds.minUp).toBe(-12);
    expect(bounds.maxUp).toBeGreaterThanOrEqual(80);

    const moveBounds = getMovementSlotsBounds(844, 390);
    expect(moveBounds.minLeft).toBe(-6);
    expect(moveBounds.maxLeft).toBeGreaterThanOrEqual(200);
    expect(moveBounds.minUp).toBe(-2);
    expect(moveBounds.maxUp).toBeGreaterThanOrEqual(120);

    expect(clampCombatClusterOffset({ left: 999, up: -50 }, bounds)).toEqual({
      left: bounds.maxLeft,
      up: bounds.minUp
    });
    expect(clampCombatClusterOffset({ left: 14.6, up: 6.2 }, moveBounds)).toEqual({
      left: 15,
      up: 6
    });
    expect(clampCombatClusterOffset({ left: Number.NaN, up: undefined }, bounds)).toEqual({
      left: 0,
      up: 0
    });

    expect(formatClusterOffsetBadge({ left: 0, up: 0 })).toBe('Combat');
    expect(formatClusterOffsetBadge({ left: 0, up: 0 }, 'Moves')).toBe('Moves');
    expect(formatClusterOffsetBadge({ left: 18, up: 12 })).toBe('L18 U12');
    expect(formatClusterOffsetBadge({ left: -6, up: -2 }, 'Moves')).toBe('R6 D2');

    const copied = formatClusterCopyText({
      offset: { left: 18, up: 12 },
      movementOffset: { left: 6, up: 10 },
      mainRight: 82,
      mainBottom: 29,
      move0Right: 14,
      move0Bottom: 14,
      move1Right: 14,
      move1Bottom: 68,
      moveSize: 50,
      viewportWidth: 844,
      viewportHeight: 390
    });
    expect(copied).toBe(
      'Lutik HUD Position: Combat left +18px, up +12px | Moves left +6px, up +10px (Main right:82px bottom:29px | Move1 right:14px bottom:14px | Move2 right:14px bottom:68px | MoveSize 50px | 844x390)'
    );
  });
});

