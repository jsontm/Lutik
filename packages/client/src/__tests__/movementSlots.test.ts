import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ACTION_BAR_SLOTS,
  clampMovementDistanceRatio,
  createNewPlayer,
  getDefaultActionBars,
  getDefaultMovementSlots,
  isValidActionBarSlot,
  MOVEMENT_PULL_MIN_RATIO,
  normalizeActionBars
} from '@lutik/shared';

const clientRoot = resolve(__dirname, '../..');

describe('Unified 5-Slot Customizable Action Bars & Pull-Distance Aiming', () => {
  it('starts Beginners with Step only in bottom-right Slot 4 (left Slot 2 open), allows any ability/item in all 5 slots, and migrates legacy 3-slot saves', () => {
    expect(ACTION_BAR_SLOTS).toBe(5);

    // Beginner Lv.1 default: Pebble (Slot 1), OPEN (Slot 2), Patch (Slot 3), Step (Slot 4 bottom-right), OPEN (Slot 5)
    // Bar 2 starts completely open (5 empty slots)
    const begBars = getDefaultActionBars('ranger', 1, undefined, null, 0);
    expect(begBars).toEqual([
      ['beginner_pebble_toss', '', 'beginner_quick_patch', 'beginner_nimble_step', ''],
      ['', '', '', '', '']
    ]);
    // Step appears exactly once across Bar 1 (never duplicated on left + right)
    expect(begBars[0].filter((id) => id === 'beginner_nimble_step')).toHaveLength(1);

    // Class default bottom-right dodge slot for 1st/2nd jobs leaves upper-right Slot 5 open
    expect(getDefaultMovementSlots('knight', 2, null, 0)).toEqual(['beginner_nimble_step', '']);
    expect(getDefaultMovementSlots('knight', 15, null, 1)).toEqual(['beginner_nimble_step', '']);
    expect(getDefaultMovementSlots('ranger', 15, null, 1)).toEqual(['ranger_dodge_roll', '']);
    expect(getDefaultMovementSlots('ranger', 35, 'sniper', 2)).toEqual(['ranger_dodge_roll', '']);
    expect(getDefaultMovementSlots('wizard', 15, null, 1)).toEqual(['wizard_blink', '']);

    // 1st Job defaults also avoid duplicating class dodge in left arc
    const wizBars = getDefaultActionBars('wizard', 15, undefined, null, 1);
    expect(wizBars[0]).toEqual(['wizard_arcane_bolt', '', 'wizard_frost_nova', 'wizard_blink', '']);
    const bowBars = getDefaultActionBars('ranger', 15, undefined, null, 1);
    expect(bowBars[0]).toEqual(['ranger_piercing_shot', '', 'ranger_volley', 'ranger_dodge_roll', '']);

    // All 5 action bar slots accept ANY unlocked offensive, defensive, utility, movement, or consumable entry
    expect(isValidActionBarSlot('beginner_nimble_step', 'wizard', 15, null, 1)).toBe(true);
    expect(isValidActionBarSlot('wizard_blink', 'wizard', 15, null, 1)).toBe(true);
    expect(isValidActionBarSlot('wizard_arcane_bolt', 'wizard', 15, null, 1)).toBe(true);
    expect(isValidActionBarSlot('wizard_mana_barrier', 'wizard', 15, null, 1)).toBe(true);
    expect(isValidActionBarSlot('item:health_potion', 'wizard', 15, null, 1)).toBe(true);
    expect(isValidActionBarSlot('knight_shield_block', 'knight', 15, null, 1)).toBe(true);
    expect(isValidActionBarSlot('knight_shield_block', 'wizard', 15, null, 1)).toBe(false);

    // Legacy 3-slot + movementSlots save migrates cleanly to 5-slot bars and deduplicates legacy Beginner Step
    const legacyBeginner = createNewPlayer('LegacyNewbie', 'knight');
    legacyBeginner.actionBars = [
      ['beginner_pebble_toss', 'beginner_nimble_step', 'beginner_quick_patch'],
      ['', '', '']
    ];
    legacyBeginner.movementSlots = ['beginner_nimble_step', ''];
    normalizeActionBars(legacyBeginner);
    expect(legacyBeginner.actionBars).toEqual([
      ['beginner_pebble_toss', '', 'beginner_quick_patch', 'beginner_nimble_step', ''],
      ['', '', '', '', '']
    ]);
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

