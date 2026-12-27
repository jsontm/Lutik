import { PET_LIST, type PetId } from '@lutik/shared';
import { describe, expect, it } from 'vitest';
import {
  getPetFrameRows,
  getPetLocomotionKind,
  PET_DIRECTIONAL_FRAMES,
  PET_POSES,
  PET_SPRITE_SPECS,
  PET_SPRITE_VIEWS,
  resolvePetRenderState,
  stepPetTrailState,
  type PetTrailState
} from '../petSprites';

describe('Articulated Companion Pet Sprites & 4-Directional Locomotion', () => {
  it('defines all 14 companion pets with valid 24x20 articulated frames and complete palettes across all 3 views (side, down, up) and 7 poses', () => {
    expect(PET_LIST.length).toBe(14);
    for (const def of PET_LIST) {
      const spec = PET_SPRITE_SPECS[def.id];
      expect(spec, `Missing PET_SPRITE_SPECS for ${def.id}`).toBeDefined();
      expect(PET_DIRECTIONAL_FRAMES[def.id], `Missing directional frames for ${def.id}`).toBeDefined();

      for (const view of PET_SPRITE_VIEWS) {
        for (const pose of PET_POSES) {
          const rows = getPetFrameRows(def.id, pose, view);
          expect(rows, `Missing ${def.id}:${view}:${pose}`).toBeDefined();
          expect(rows.length, `${def.id}:${view}:${pose} must have 20 rows`).toBe(20);
          for (let r = 0; r < rows.length; r++) {
            expect(rows[r].length, `${def.id}:${view}:${pose} row ${r} must be 24 chars`).toBe(24);
            for (let c = 0; c < rows[r].length; c++) {
              const ch = rows[r][c];
              if (ch !== '.') {
                expect(
                  spec.palette[ch],
                  `${def.id}:${view}:${pose} (${c},${r}) uses unknown palette char '${ch}'`
                ).toBeDefined();
              }
            }
          }
        }

        // Every view must articulate between idle frames and walk frames
        expect(getPetFrameRows(def.id, 'idle0', view).join('\n')).not.toBe(
          getPetFrameRows(def.id, 'idle1', view).join('\n')
        );
        expect(getPetFrameRows(def.id, 'walk0', view).join('\n')).not.toBe(
          getPetFrameRows(def.id, 'walk1', view).join('\n')
        );
      }

      // Every pet must have visually distinct Front (down) vs Back (up) sprites so walking North vs South reads clearly!
      expect(
        getPetFrameRows(def.id, 'idle0', 'down').join('\n'),
        `${def.id} down and up views must differ`
      ).not.toBe(getPetFrameRows(def.id, 'idle0', 'up').join('\n'));
      expect(
        getPetFrameRows(def.id, 'walk0', 'down').join('\n'),
        `${def.id} down and up walk0 must differ`
      ).not.toBe(getPetFrameRows(def.id, 'walk0', 'up').join('\n'));
    }
  });

  it('keeps Valen Pup and all grounded quadrupeds firmly planted on row 18 across side, down, and up views with zero sine-wave bounce', () => {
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

      // Grounded paws sit on row 18 across ALL 3 views (side, down, up)
      for (const view of PET_SPRITE_VIEWS) {
        expect(getPetFrameRows(petId, 'idle0', view)[18].replace(/\./g, '').length).toBeGreaterThan(0);
        expect(getPetFrameRows(petId, 'walk0', view)[18].replace(/\./g, '').length).toBeGreaterThan(0);
        expect(getPetFrameRows(petId, 'walk2', view)[18].replace(/\./g, '').length).toBeGreaterThan(0);
      }

      // Grounded quadrupeds also have distinct side vs front vs back silhouettes
      expect(getPetFrameRows(petId, 'idle0', 'side').join('\n')).not.toBe(
        getPetFrameRows(petId, 'idle0', 'down').join('\n')
      );
      expect(getPetFrameRows(petId, 'idle0', 'side').join('\n')).not.toBe(
        getPetFrameRows(petId, 'idle0', 'up').join('\n')
      );

      // Walking cycles through articulated walk0..walk3 with ZERO artificial vertical lift!
      const walkingPoses = new Set<string>();
      for (let d = 0; d < 2.0; d += 0.12) {
        const trail: PetTrailState = {
          x: 10 + d,
          y: 10,
          dir: 'right',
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
        dir: 'down',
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

  it('steers follower pets smoothly in all 4 directions (North, South, East, West) without whipping during in-place turns', () => {
    let trail = stepPetTrailState(undefined, 15, 20, 'right', 0.016);
    expect(trail.moving).toBe(false);
    expect(trail.x).toBeLessThan(15);
    expect(trail.dir).toBe('right');

    // Turning in place keeps Valen Pup calmly planted!
    const afterPivotL = stepPetTrailState(trail, 15, 20, 'left', 0.05);
    expect(afterPivotL.moving).toBe(false);
    expect(afterPivotL.x).toBe(trail.x);

    const afterPivotUp = stepPetTrailState(afterPivotL, 15, 20, 'up', 0.05);
    expect(afterPivotUp.moving).toBe(false);
    expect(afterPivotUp.x).toBe(trail.x);

    // 1. Walking East -> faces 'right' and settles to west heel
    let movedAny = false;
    for (let i = 0; i < 60; i++) {
      trail = stepPetTrailState(trail, 18, 20, 'right', 0.05);
      if (trail.moving) movedAny = true;
    }
    expect(movedAny).toBe(true);
    expect(trail.walkDist).toBeGreaterThan(2.0);
    expect(trail.moving).toBe(false);
    expect(trail.dir).toBe('right');
    expect(trail.faceLeft).toBe(false);
    expect(Math.hypot(trail.x - (18 - 0.86), trail.y - 20.14)).toBeLessThan(0.2);

    // 2. Walking North -> faces 'up' and trails behind the hero's heels (south of hero)
    let sawUpWhileMoving = false;
    for (let i = 0; i < 60; i++) {
      trail = stepPetTrailState(trail, 18, 16, 'up', 0.05);
      if (trail.moving && trail.dir === 'up') sawUpWhileMoving = true;
    }
    expect(sawUpWhileMoving).toBe(true);
    expect(trail.dir).toBe('up');
    expect(trail.y).toBeGreaterThan(16.4);

    // 3. Walking South -> faces 'down' toward camera and trails behind (north of hero)
    let sawDownWhileMoving = false;
    for (let i = 0; i < 60; i++) {
      trail = stepPetTrailState(trail, 18, 21, 'down', 0.05);
      if (trail.moving && trail.dir === 'down') sawDownWhileMoving = true;
    }
    expect(sawDownWhileMoving).toBe(true);
    expect(trail.dir).toBe('down');
    expect(trail.y).toBeLessThan(20.6);

    // 4. Walking West -> faces 'left' and settles to east heel
    let sawLeftWhileMoving = false;
    for (let i = 0; i < 60; i++) {
      trail = stepPetTrailState(trail, 13, 21, 'left', 0.05);
      if (trail.moving && trail.dir === 'left') sawLeftWhileMoving = true;
    }
    expect(sawLeftWhileMoving).toBe(true);
    expect(trail.dir).toBe('left');
    expect(trail.faceLeft).toBe(true);
    expect(trail.x).toBeGreaterThan(13.4);
  });

  it('drives species-specific locomotion for frogs (hop arc), owls (perch vs flight), wading birds, bipeds, and floating familiars', () => {
    const movingTrail: PetTrailState = {
      x: 8,
      y: 8,
      dir: 'down',
      faceLeft: false,
      walkDist: 0.25,
      moving: true,
      heelSide: -1
    };
    const idleTrail: PetTrailState = {
      x: 8,
      y: 8,
      dir: 'up',
      faceLeft: false,
      walkDist: 0.25,
      moving: false,
      heelSide: -1
    };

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

  it('steers follower pets in all 4 diagonal headings (NE, SE, SW, NW) with distinct 3/4 diagonal sprites', () => {
    // Every pet has distinct 3/4 front (down_diag) vs 3/4 back (up_diag) views
    for (const def of PET_LIST) {
      expect(
        getPetFrameRows(def.id, 'idle0', 'down_diag').join('\n'),
        `${def.id} down_diag and up_diag idle0 must differ`
      ).not.toBe(getPetFrameRows(def.id, 'idle0', 'up_diag').join('\n'));
      expect(
        getPetFrameRows(def.id, 'walk0', 'down_diag').join('\n'),
        `${def.id} down_diag and side walk0 must differ`
      ).not.toBe(getPetFrameRows(def.id, 'walk0', 'side').join('\n'));
    }

    let trail = stepPetTrailState(undefined, 10, 10, 'right', 0.016);

    // 1. Diagonal NE (+3, -3) -> faces 'up_right'
    let sawNE = false;
    for (let i = 0; i < 60; i++) {
      trail = stepPetTrailState(trail, 13, 7, 'up_right', 0.05);
      if (trail.moving && trail.dir === 'up_right') sawNE = true;
    }
    expect(sawNE).toBe(true);
    expect(trail.dir).toBe('up_right');

    // 2. Diagonal SE (+3, +3) -> faces 'down_right'
    let sawSE = false;
    for (let i = 0; i < 60; i++) {
      trail = stepPetTrailState(trail, 16, 10, 'down_right', 0.05);
      if (trail.moving && trail.dir === 'down_right') sawSE = true;
    }
    expect(sawSE).toBe(true);
    expect(trail.dir).toBe('down_right');

    // 3. Diagonal SW (-3, +3) -> faces 'down_left'
    let sawSW = false;
    for (let i = 0; i < 60; i++) {
      trail = stepPetTrailState(trail, 13, 13, 'down_left', 0.05);
      if (trail.moving && trail.dir === 'down_left') sawSW = true;
    }
    expect(sawSW).toBe(true);
    expect(trail.dir).toBe('down_left');

    // 4. Diagonal NW (-3, -3) -> faces 'up_left'
    let sawNW = false;
    for (let i = 0; i < 60; i++) {
      trail = stepPetTrailState(trail, 10, 10, 'up_left', 0.05);
      if (trail.moving && trail.dir === 'up_left') sawNW = true;
    }
    expect(sawNW).toBe(true);
    expect(trail.dir).toBe('up_left');
  });

  it('preserves breed-accurate facial masks, markings, and legs for all 3 cats on diagonal views', () => {
    // 1. Balinese Cat: dark seal/black facial mask ('d' & 'k') + sapphire blue eyes ('e' & 'E') on down_diag face,
    //    plus silky cream upper legs ('c') with dark seal stockings ('d') rather than solid brown legs.
    const baliDiag = getPetFrameRows('balinese_cat', 'idle0', 'down_diag');
    const baliFace = baliDiag.slice(5, 9).join('');
    expect(baliFace).toContain('d');
    expect(baliFace).toContain('k');
    expect(baliFace).toContain('e');
    expect(baliFace).toContain('E');
    expect(baliDiag[15]).toContain('c');
    expect(baliDiag[18]).toContain('d');

    // 2. Orange Cat: tabby stripes ('s'), pink inner ears/nose ('p'), green eyes ('g'), and white bib/mittens ('w')
    const orangeDiag = getPetFrameRows('orange_cat', 'idle0', 'down_diag');
    const orangeHead = orangeDiag.slice(3, 9).join('');
    expect(orangeHead).toContain('s');
    expect(orangeHead).toContain('p');
    expect(orangeHead).toContain('g');
    expect(orangeHead).toContain('w');
    expect(orangeDiag[18]).toContain('w');

    // 3. Cornish Rex: tall bat ears starting on row 1 with warm tan inner ears ('a'), chartreuse eyes ('y'),
    //    and crisp white tuxedo muzzle/chest/paws ('w')
    const cornishDiag = getPetFrameRows('cornish_rex', 'idle0', 'down_diag');
    expect(cornishDiag[1]).toContain('B');
    const cornishHead = cornishDiag.slice(1, 11).join('');
    expect(cornishHead).toContain('a');
    expect(cornishHead).toContain('y');
    expect(cornishHead).toContain('w');
    expect(cornishDiag[18]).toContain('w');
  });
});

