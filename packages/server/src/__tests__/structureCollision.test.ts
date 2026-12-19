import {
  getPlayerFootBox,
  getSolidTileCollider,
  getZoneBlueprintById,
  isBoxWalkable,
  isPointInPortal,
  moveContinuous
} from '@lutik/shared';
import { describe, expect, it } from 'vitest';

describe('Foot-Anchored Structure Collision Boxes (Trees, Fountains, Cottages & Borders)', () => {
  it('lets heroes walk cleanly in front of and behind Valenhold park trees while blocking the real trunk & sealing adjacent seams', () => {
    const vh = getZoneBlueprintById('valenhold')!.map;
    // Park trees right beside Adventurers' Hall: [25, 2] and [26, 2] (the exact trees from user screenshot!)
    const leftTree = getSolidTileCollider(vh, 25, 2)!;
    const rightTree = getSolidTileCollider(vh, 26, 2)!;
    expect(leftTree).toEqual({ minX: 25.24, maxX: 26, minY: 2.56, maxY: 2.94 });
    expect(rightTree).toEqual({ minX: 26, maxX: 26.76, minY: 2.56, maxY: 2.94 });

    // 1. Walking RIGHT directly in front of the trees (y = 2.75 -> boots on grass below roots!) has ZERO invisible wall!
    let pos = { x: 24.2, y: 2.75 };
    for (let i = 0; i < 40; i++) {
      pos = moveContinuous(vh, pos.x, pos.y, 1, 0, 0.05);
    }
    expect(pos.x).toBeGreaterThan(27.0);
    expect(pos.y).toBeCloseTo(2.75, 2);

    // Even brushing right against the roots (y = 2.35 -> boots at y=3.31) walks smoothly past!
    expect(isBoxWalkable(vh, 25.2, 2.35)).toBe(true);
    expect(isBoxWalkable(vh, 26.0, 2.35)).toBe(true);

    // 2. Walking directly into the actual tree trunk (y = 2.05 -> boots at 2.71..3.01) stops tightly at the bark!
    let hitTrunk = { x: 24.0, y: 2.05 };
    for (let i = 0; i < 25; i++) {
      hitTrunk = moveContinuous(vh, hitTrunk.x, hitTrunk.y, 1, 0, 0.05);
    }
    expect(hitTrunk.x).toBeGreaterThan(24.35);
    expect(hitTrunk.x).toBeLessThanOrEqual(24.75);

    // 3. Walking cleanly BEHIND the tree trunks under the leafy canopy (y = 1.55 -> boots at 2.21..2.51) works!
    expect(isBoxWalkable(vh, 25.0, 1.55)).toBe(true);
    expect(isBoxWalkable(vh, 26.0, 1.55)).toBe(true);

    // 4. Shared seam between paired trees [25, 2] & [26, 2] is sealed (cannot squeeze vertically between them!)
    expect(isBoxWalkable(vh, 25.5, 2.05)).toBe(false);

    // 5. Outer vertical tree border (x = 0) seals vertically so no one can ever leak off-map!
    expect(isBoxWalkable(vh, 0.0, 5.2)).toBe(false);
    expect(isBoxWalkable(vh, 0.0, 5.5)).toBe(false);
    expect(isBoxWalkable(vh, 0.0, 5.8)).toBe(false);
  });

  it('matches Valenhold Fountain basin rim closely so players walk smoothly around front, back & sides', () => {
    const vh = getZoneBlueprintById('valenhold')!.map;
    // Central Fountain Plaza basin at (21, 15) and (22, 15)
    const fLeft = getSolidTileCollider(vh, 21, 15)!;
    const fRight = getSolidTileCollider(vh, 22, 15)!;
    expect(fLeft).toEqual({ minX: 21.08, maxX: 22, minY: 15.2, maxY: 15.86 });
    expect(fRight).toEqual({ minX: 22, maxX: 22.92, minY: 15.2, maxY: 15.86 });

    // Walking right in front of the fountain (y = 15.25 -> boots at 16.21) glides cleanly across!
    let front = { x: 20.0, y: 15.25 };
    for (let i = 0; i < 40; i++) {
      front = moveContinuous(vh, front.x, front.y, 1, 0, 0.05);
    }
    expect(front.x).toBeGreaterThan(23.0);

    // Walking right behind the fountain (y = 14.20 -> boots at 15.16) glides cleanly behind!
    let back = { x: 20.0, y: 14.2 };
    for (let i = 0; i < 40; i++) {
      back = moveContinuous(vh, back.x, back.y, 1, 0, 0.05);
    }
    expect(back.x).toBeGreaterThan(23.0);

    // Trying to walk straight into the water basin (y = 14.70) is blocked cleanly at the stone lip!
    expect(isBoxWalkable(vh, 21.0, 14.7)).toBe(false);
    expect(isBoxWalkable(vh, 21.5, 14.7)).toBe(false);
    expect(isBoxWalkable(vh, 22.0, 14.7)).toBe(false);
  });

  it('aligns Valenhold cottages & north doors with player boots and keeps 1-tile fishing jetties walkable', () => {
    const vh = getZoneBlueprintById('valenhold')!.map;
    // Adventurers' Hall: x = 20..22, y = 3..4, door portal at x = 21, y = 5
    expect(isBoxWalkable(vh, 21.0, 4.35)).toBe(true); // Boots right on front doorstep!
    expect(isBoxWalkable(vh, 21.0, 2.15)).toBe(true); // Boots tucked cleanly behind thatched roof!
    expect(isBoxWalkable(vh, 21.0, 3.6)).toBe(false); // Inside solid cottage hall blocked!

    const hallDoor = vh.portals.find((p) => p.id === 'portal_enter_valenhold_hall')!;
    expect(isPointInPortal(21.0, 4.35, hallDoor)).toBe(true); // Stepping on doorstep triggers door!
    expect(isPointInPortal(21.0, 6.0, hallDoor)).toBe(false); // Exit landing stays safely outside door!

    // 1-tile Valenhold fishing jetty (bridge at (9, 25) surrounded by water) remains 100% walkable!
    const foot = getPlayerFootBox(9, 25);
    expect(foot.minX).toBeGreaterThan(9);
    expect(foot.maxX).toBeLessThan(10);
    expect(foot.minY).toBeGreaterThan(25);
    expect(foot.maxY).toBeLessThan(26);
    expect(isBoxWalkable(vh, 9, 25)).toBe(true);
  });
});
