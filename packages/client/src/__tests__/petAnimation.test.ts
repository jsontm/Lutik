import { PET_LIST, type PetId } from '@lutik/shared';
import { describe, expect, it } from 'vitest';
import {
  getPetLocomotionKind,
  PET_POSES,
  PET_SPRITE_SPECS,
  resolvePetRenderState,
  stepPetTrailState,
  type PetTrailState
} from '../petSprites';

describe('Articulated Companion Pet Sprites & Species-Accurate Locomotion', () => {
  it('defines all 14 companion pets with valid 24x20 articulated frames and complete palettes across all 7 poses', () => {
    expect(PET_LIST.length).toBe(14);
    for (const def of PET_LIST) {
      const spec = PET_SPRITE_SPECS[def.id];
      expect(spec, `Missing PET_SPRITE_SPECS for ${def.id}`).toBeDefined();

      for (const pose of PET_POSES) {
        const rows = spec.frames[pose];
        expect(rows, `Missing pose ${pose} for ${def.id}`).toBeDefined();
        expect(rows.length, `${def.id}:${pose} must have 20 rows`).toBe(20);
        for (let r = 0; r < rows.length; r++) {
          expect(rows[r].length, `${def.id}:${pose} row ${r} must be 24 chars`).toBe(24);
          for (let c = 0; c < rows[r].length; c++) {
            const ch = rows[r][c];
            if (ch !== '.') {
              expect(
                spec.palette[ch],
                `${def.id}:${pose} (${c},${r}) uses unknown palette char '${ch}'`
              ).toBeDefined();
            }
          }
        }
      }

      // Every pet must have distinct idle/walk silhouettes so movement visibly articulates
      expect(spec.frames.idle0.join('\n')).not.toBe(spec.frames.idle1.join('\n'));
      expect(spec.frames.walk0.join('\n')).not.toBe(spec.frames.walk1.join('\n'));
    }
  });

  it('keeps Valen Pup and all grounded quadrupeds firmly planted on row 18 with zero sine-wave bounce', () => {
    const quadrupeds: PetId[] = [
      'valen_pup',
      'wheaten_terrier',
      'balinese_cat',
      'orange_cat',
      'cornish_rex',
      'hearth_fox',
      'timber_beaver'
    ];

    for (const petId of quadrupeds) {
      expect(getPetLocomotionKind(petId)).toBe('quadruped');
      const spec = PET_SPRITE_SPECS[petId];
      // Grounded paws sit on row 18 (row 19 reserved for bottom 1px outline)
      expect(spec.frames.idle0[18].replace(/\./g, '').length).toBeGreaterThan(0);
      expect(spec.frames.walk0[18].replace(/\./g, '').length).toBeGreaterThan(0);
      expect(spec.frames.walk2[18].replace(/\./g, '').length).toBeGreaterThan(0);

      // Walking cycles through articulated walk0..walk3 with ZERO artificial vertical lift!
      const walkingPoses = new Set<string>();
      for (let d = 0; d < 2.0; d += 0.12) {
        const trail: PetTrailState = {
          x: 10 + d,
          y: 10,
          faceLeft: false,
          walkDist: d,
          moving: true,
          heelSide: -1
        };
        const res = resolvePetRenderState(petId, trail, 1000, {
          isPlayerIdleLong: false,
          isExcited: false
        });
        expect(res.liftPx).toBe(0);
        expect(res.shadowScale).toBe(1);
        walkingPoses.add(res.pose);
      }
      expect(walkingPoses.has('walk0')).toBe(true);
      expect(walkingPoses.has('walk1')).toBe(true);
      expect(walkingPoses.has('walk2')).toBe(true);
      expect(walkingPoses.has('walk3')).toBe(true);

      // Idle wags tail / breathes calmly with ZERO bounce, then curls into dedicated sleep pose when resting
      const idleTrail: PetTrailState = {
        x: 10,
        y: 10,
        faceLeft: false,
        walkDist: 3.2,
        moving: false,
        heelSide: -1
      };
      const idleA = resolvePetRenderState(petId, idleTrail, 0, { isPlayerIdleLong: false, isExcited: false });
      const idleB = resolvePetRenderState(petId, idleTrail, 450, { isPlayerIdleLong: false, isExcited: false });
      expect(idleA.liftPx).toBe(0);
      expect(idleB.liftPx).toBe(0);
      expect(idleA.pose).toBe('idle0');
      expect(idleB.pose).toBe('idle1');

      const nap = resolvePetRenderState(petId, idleTrail, 2000, { isPlayerIdleLong: true, isExcited: false });
      expect(nap.pose).toBe('sleep');
      expect(nap.liftPx).toBe(0);
    }
  });

  it('steers follower pets naturally at heel without whipping across the hero during in-place turns', () => {
    let trail = stepPetTrailState(undefined, 15, 20, 'right', 0.016);
    expect(trail.moving).toBe(false);
    expect(trail.x).toBeLessThan(15);

    // Turning left/right in place (e.g. while harvesting or idling) keeps Valen Pup calmly planted!
    const afterPivotL = stepPetTrailState(trail, 15, 20, 'left', 0.05);
    expect(afterPivotL.moving).toBe(false);
    expect(afterPivotL.x).toBe(trail.x);

    const afterPivotR = stepPetTrailState(afterPivotL, 15, 20, 'right', 0.05);
    expect(afterPivotR.moving).toBe(false);
    expect(afterPivotR.x).toBe(trail.x);

    // Walking 3 tiles east causes Valen Pup to trot smoothly to heel and then plant paws once caught up
    let movedAny = false;
    for (let i = 0; i < 60; i++) {
      trail = stepPetTrailState(trail, 18, 20, 'right', 0.05);
      if (trail.moving) movedAny = true;
    }
    expect(movedAny).toBe(true);
    expect(trail.walkDist).toBeGreaterThan(2.0);
    expect(trail.moving).toBe(false);
    expect(trail.faceLeft).toBe(false);
    expect(Math.hypot(trail.x - (18 - 0.86), trail.y - 20.14)).toBeLessThan(0.2);
  });

  it('drives species-specific locomotion for frogs (hop arc), owls (perch vs flight), wading birds, bipeds, and floating familiars', () => {
    const movingTrail: PetTrailState = { x: 8, y: 8, faceLeft: false, walkDist: 0.25, moving: true, heelSide: -1 };
    const idleTrail: PetTrailState = { x: 8, y: 8, faceLeft: false, walkDist: 0.25, moving: false, heelSide: -1 };

    // Dewdrop Frog: real mid-air hop arc while moving, grounded ribbit sit when stopped
    const frogMidAir = resolvePetRenderState('dewdrop_frog', movingTrail, 1000, {
      isPlayerIdleLong: false,
      isExcited: false
    });
    expect(frogMidAir.pose).toBe('walk2');
    expect(frogMidAir.liftPx).toBeGreaterThan(3);
    const frogIdle = resolvePetRenderState('dewdrop_frog', idleTrail, 500, {
      isPlayerIdleLong: false,
      isExcited: false
    });
    expect(frogIdle.liftPx).toBe(0);

    // Astral Rune Owl: aloft wing-flapping while following, grounded perch while idle
    const owlFly = resolvePetRenderState('rune_owl', movingTrail, 1000, {
      isPlayerIdleLong: false,
      isExcited: false
    });
    expect(owlFly.liftPx).toBeGreaterThan(3);
    expect(owlFly.pose.startsWith('walk')).toBe(true);
    const owlPerch = resolvePetRenderState('rune_owl', idleTrail, 1000, {
      isPlayerIdleLong: false,
      isExcited: false
    });
    expect(owlPerch.liftPx).toBe(0);
    expect(owlPerch.pose.startsWith('idle')).toBe(true);

    // Quarry Golem & Silver Heron: grounded strides (liftPx === 0)
    expect(
      resolvePetRenderState('quarry_golem', movingTrail, 1000, { isPlayerIdleLong: false, isExcited: false }).liftPx
    ).toBe(0);
    expect(
      resolvePetRenderState('silver_heron', movingTrail, 1000, { isPlayerIdleLong: false, isExcited: false }).liftPx
    ).toBe(0);

    // Floating familiars hover smoothly above ground
    for (const flier of ['mini_rift_fiend', 'slayer_imp', 'forge_sprite'] as PetId[]) {
      const hover = resolvePetRenderState(flier, idleTrail, 1000, { isPlayerIdleLong: false, isExcited: false });
      expect(hover.liftPx).toBeGreaterThan(1);
    }
  });
});
