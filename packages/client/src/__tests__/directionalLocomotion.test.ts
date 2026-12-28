import { MOUNT_LIST, type MountId } from '@lutik/shared';
import { describe, expect, it } from 'vitest';
import { getPoseMetrics, PLAYER_WALK_POSES } from '../characterSprites';
import {
  aimDegToView5,
  dir4ToFacing8,
  FACING8_ORDER,
  FACING8_VECTORS,
  facing8ToView5,
  resolveFacing8,
  SPRITE_VIEWS_5,
  stepSmoothFacing8,
  updateEntityFacingTracker
} from '../directionalFacing';
import { BESPOKE_DIRECTIONAL_MONSTERS } from '../monsterDirectionalSprites';
import { getMountFrameRows, getMountSeatLayout, type MountStrideFrame } from '../mountSprites';
import { resolvePetSpriteView } from '../petSprites';

describe('8-Directional Facing, Hysteresis, Smooth Turning & 5-View Sprite Architecture', () => {
  it('maps all 8 compass vectors to their exact Facing8 octant and 5-view perspective + flipX', () => {
    for (const dir of FACING8_ORDER) {
      const vec = FACING8_VECTORS[dir];
      expect(resolveFacing8(vec.x, vec.y)).toBe(dir);
    }

    expect(facing8ToView5('S')).toEqual({ facing: 'S', view: 'down', flipX: false, aimDeg: 90 });
    expect(facing8ToView5('SE')).toEqual({ facing: 'SE', view: 'down_diag', flipX: false, aimDeg: 45 });
    expect(facing8ToView5('E')).toEqual({ facing: 'E', view: 'side', flipX: false, aimDeg: 0 });
    expect(facing8ToView5('NE')).toEqual({ facing: 'NE', view: 'up_diag', flipX: false, aimDeg: -45 });
    expect(facing8ToView5('N')).toEqual({ facing: 'N', view: 'up', flipX: false, aimDeg: -90 });
    expect(facing8ToView5('NW')).toEqual({ facing: 'NW', view: 'up_diag', flipX: true, aimDeg: -45 });
    expect(facing8ToView5('W')).toEqual({ facing: 'W', view: 'side', flipX: true, aimDeg: 0 });
    expect(facing8ToView5('SW')).toEqual({ facing: 'SW', view: 'down_diag', flipX: true, aimDeg: 45 });

    expect(dir4ToFacing8('up')).toBe('N');
    expect(dir4ToFacing8('down')).toBe('S');
    expect(dir4ToFacing8('left')).toBe('W');
    expect(dir4ToFacing8('right')).toBe('E');
  });

  it('prevents boundary flicker near 22.5-degree octant edges via angular hysteresis deadband', () => {
    // At 26 deg (3.5 deg past the 22.5 deg E/SE boundary), holding prev='E' stays steady on 'E'
    const rad26 = (26 * Math.PI) / 180;
    expect(resolveFacing8(Math.cos(rad26), Math.sin(rad26), 'E', 8)).toBe('E');
    // At 34 deg (> 22.5 + 8 = 30.5 deg), cleanly transitions to 'SE'
    const rad34 = (34 * Math.PI) / 180;
    expect(resolveFacing8(Math.cos(rad34), Math.sin(rad34), 'E', 8)).toBe('SE');
    // And once on 'SE', drifting back to 19 deg stays steady on 'SE'
    const rad19 = (19 * Math.PI) / 180;
    expect(resolveFacing8(Math.cos(rad19), Math.sin(rad19), 'SE', 8)).toBe('SE');
  });

  it('pivots creatures smoothly through intermediate octants on 180-degree reversals while responding immediately on <= 90-degree turns', () => {
    // <= 90 deg responds immediately
    const quick = stepSmoothFacing8('E', 'S', 1000, 995, 50);
    expect(quick.facing).toBe('S');

    // 180 deg reversal steps cleanly through a perpendicular silhouette before completing
    const mid = stepSmoothFacing8('E', 'W', 1100, 1000, 50);
    expect(mid.facing === 'S' || mid.facing === 'N').toBe(true);
    const done = stepSmoothFacing8(mid.facing, 'W', 1160, mid.steppedAtMs, 50);
    expect(done.facing).toBe('W');

    // Tracker preserves velocity direction across frames
    const t0 = updateEntityFacingTracker(undefined, 1, -1, 'right', 1000);
    expect(t0.desired).toBe('NE');
    expect(t0.visual).toBe('NE');
    const t1 = updateEntityFacingTracker(t0, 0, 0, 'right', 1050);
    expect(t1.visual).toBe('NE');
  });

  it('provides 8-frame zero-waddle hero walk poses and all 5 perspective views in characterSprites', () => {
    expect(PLAYER_WALK_POSES).toEqual([
      'strideL',
      'downL',
      'passL',
      'highL',
      'strideR',
      'downR',
      'passR',
      'highR'
    ]);

    for (const pose of PLAYER_WALK_POSES) {
      for (const deg of [-90, -45, 0, 45, 90]) {
        const pm = getPoseMetrics(pose, deg, false);
        expect(pm.shiftX, `${pose}@${deg} must stay horizontally steady with zero waddle`).toBe(0);
        expect(pm.view).toBe(aimDegToView5(deg));
      }
    }

    expect(getPoseMetrics('idle', -90, false).isBackView).toBe(true);
    expect(getPoseMetrics('idle', -45, false).isBackDiag).toBe(true);
    expect(getPoseMetrics('idle', 0, false).view).toBe('side');
    expect(getPoseMetrics('idle', 45, false).isFrontDiag).toBe(true);
    expect(getPoseMetrics('idle', 90, false).isFrontView).toBe(true);
  });

  it('resolves all 8 pet facings to exact 5-view perspectives and flip flags', () => {
    expect(resolvePetSpriteView('down', false, false)).toEqual({ view: 'down', flipX: false });
    expect(resolvePetSpriteView('down_right', false, false)).toEqual({ view: 'down_diag', flipX: false });
    expect(resolvePetSpriteView('right', false, false)).toEqual({ view: 'side', flipX: false });
    expect(resolvePetSpriteView('up_right', false, false)).toEqual({ view: 'up_diag', flipX: false });
    expect(resolvePetSpriteView('up', false, false)).toEqual({ view: 'up', flipX: false });
    expect(resolvePetSpriteView('up_left', false, true)).toEqual({ view: 'up_diag', flipX: true });
    expect(resolvePetSpriteView('left', false, true)).toEqual({ view: 'side', flipX: true });
    expect(resolvePetSpriteView('down_left', false, true)).toEqual({ view: 'down_diag', flipX: true });
    expect(resolvePetSpriteView('up', true, true)).toEqual({ view: 'side', flipX: true });
  });

  it('defines crisp 24x18 sprites across all 5 views and 4 stride frames for all 8 mounts with directional rider layering', () => {
    expect(MOUNT_LIST.length).toBe(8);
    const frames: MountStrideFrame[] = [0, 1, 2, 3];
    for (const def of MOUNT_LIST) {
      const id: MountId = def.id;
      const viewSignatures = new Set<string>();
      for (const view of SPRITE_VIEWS_5) {
        const f0 = getMountFrameRows(id, 0, view);
        const f2 = getMountFrameRows(id, 2, view);
        expect(f0.length, `${id}:${view} must have 18 rows`).toBe(18);
        for (const row of f0) {
          expect(row.length, `${id}:${view} row must be 24 chars`).toBe(24);
        }
        viewSignatures.add(f0.join('\n'));
        // Every view animates across the 4-frame gallop/flight/glide cycle
        const frameSet = new Set(frames.map((fr) => getMountFrameRows(id, fr, view).join('\n')));
        expect(frameSet.size, `${id}:${view} must animate across stride frames`).toBeGreaterThanOrEqual(2);
        void f2;
      }
      // All 5 views (down, down_diag, side, up_diag, up) must be visually distinct!
      expect(viewSignatures.size, `${id} must have 5 distinct directional views`).toBe(5);

      // North / NE / NW back views draw hero in front of the mount; side draws mount head framing hero
      expect(getMountSeatLayout(id, 'up').riderInFront).toBe(true);
      expect(getMountSeatLayout(id, 'up_diag').riderInFront).toBe(true);
      expect(getMountSeatLayout(id, 'side').riderInFront).toBe(false);
    }
  });

  it('covers all Era 1 and core world monster archetypes with bespoke 5-view directional sprites', () => {
    const requiredCore = [
      'slime',
      'slime_crystal',
      'boar',
      'wolf',
      'spider',
      'sand_crab',
      'king_crab',
      'beetle',
      'goblin',
      'skeleton',
      'golem',
      'imp'
    ];
    for (const key of requiredCore) {
      expect(BESPOKE_DIRECTIONAL_MONSTERS).toContain(key);
    }
  });

  it('keeps 3/4 diagonal walk poses compact and upright across all 8 stride frames (no K-slanted leg splay)', () => {
    // Verify diagonal view pose metrics stay centered with zero horizontal waddle across SE/SW/NE/NW
    for (const deg of [45, -45]) {
      for (const pose of PLAYER_WALK_POSES) {
        const pm = getPoseMetrics(pose, deg, false);
        expect(pm.shiftX).toBe(0);
        expect(pm.view).toBe(deg === 45 ? 'down_diag' : 'up_diag');
      }
    }
  });
});
