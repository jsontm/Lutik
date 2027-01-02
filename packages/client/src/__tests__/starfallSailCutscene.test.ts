import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  OVERWORLD_BLUEPRINTS,
  TUTORIAL_HARBOR_BLUEPRINT,
  VALENHOLD_HARBOR_SPAWN,
  VALENHOLD_PROPS
} from '@lutik/shared';
import { buildStarfallSailBeat, computeSailStageResolution } from '../starfallSailCutscene';

describe('Starfall → Valenhold Interactive Voyage Sequence & Moored Harbor Berths', () => {
  it('builds a 3-act class-tailored interactive voyage with branching Voss dialogue', () => {
    const knight = { name: 'Rowan', classId: 'knight' as const };
    const ranger = { name: 'Faye', classId: 'ranger' as const };
    const wizard = { name: 'Orla', classId: 'wizard' as const };

    const act1 = buildStarfallSailBeat('act1_cast_off', knight, 'eager');
    expect(act1.sceneMode).toBe('depart');
    expect(act1.stepLabel).toBe('1 / 3');
    expect(act1.speakerName).toBe('Harbormaster Voss');
    expect(act1.body).toContain('Rowan');
    expect(act1.body).toContain('Starfall Isle');
    expect(act1.choices?.map((c) => c.id)).toEqual(['eager', 'grateful']);

    const act2Eager = buildStarfallSailBeat('act2_sapphire_strait', knight, 'eager');
    const act2Grateful = buildStarfallSailBeat('act2_sapphire_strait', knight, 'grateful');
    expect(act2Eager.sceneMode).toBe('strait');
    expect(act2Eager.stepLabel).toBe('2 / 3');
    expect(act2Eager.body).toContain("Knight's Fortress");
    expect(act2Grateful.body).toContain('Lyra and Maren');
    expect(act2Eager.body).not.toBe(act2Grateful.body);

    expect(buildStarfallSailBeat('act2_sapphire_strait', ranger, 'eager').body).toContain('Ranger');
    expect(buildStarfallSailBeat('act2_sapphire_strait', wizard, 'eager').body).toContain('Sapphire Spire');

    const act3 = buildStarfallSailBeat('act3_valenhold_dock', wizard, 'grateful');
    expect(act3.sceneMode).toBe('arrive');
    expect(act3.stepLabel).toBe('3 / 3');
    expect(act3.body).toContain('Orla');
    expect(act3.body).toContain('Quartermaster Bram');
    expect(act3.buttonLabel).toContain('Step Ashore at Mirrorlake Harbor');
  });

  it('computes 1:1 square-pixel logical stage dimensions across mobile landscape, portrait, and desktop', () => {
    const viewports = [
      { label: 'phone-landscape', w: 844, h: 291 },
      { label: 'phone-portrait', w: 390, h: 631 },
      { label: 'desktop', w: 1280, h: 628 }
    ];
    for (const vp of viewports) {
      const res = computeSailStageResolution(vp.w, vp.h);
      expect(res.width, `${vp.label} logical width`).toBeGreaterThanOrEqual(210);
      expect(res.height, `${vp.label} logical height`).toBeGreaterThanOrEqual(150);
      const stageAspect = vp.w / vp.h;
      const canvasAspect = res.width / res.height;
      // Uniform pixel scale keeps canvas aspect within 2% of physical stage aspect (zero stretch/squash)
      expect(Math.abs(canvasAspect - stageAspect) / stageAspect, `${vp.label} aspect ratio`).toBeLessThan(0.02);
    }
  });

  it('separates the voyage canvas stage from the docked dialogue bar and provides a Hide Text toggle', () => {
    const html = readFileSync(resolve(__dirname, '../../index.html'), 'utf8');
    expect(html).toContain('id="starfall-sail-stage"');
    expect(html).toContain('id="starfall-sail-dock"');
    expect(html).toContain('id="btn-starfall-sail-toggle-text"');
    expect(html.indexOf('id="starfall-sail-stage"')).toBeLessThan(html.indexOf('id="starfall-sail-dock"'));
  });

  it('moors the Mainland Caravel strictly in open water broadside beside both Starfall and Mirrorlake Harbor piers while keeping Valenhold landlocked', () => {
    const starfallMap = TUTORIAL_HARBOR_BLUEPRINT.map;
    // Starfall ship berth north of pier (x=28..33, y=11..13) must be 100% open blue water (never planks under hull!)
    for (let y = 11; y <= 13; y++) {
      for (let x = 28; x <= 33; x++) {
        expect(starfallMap.tiles[y][x], `Starfall ship berth (${x},${y}) must be water`).toBe('water');
      }
    }
    // Starfall wooden pier runs cleanly south of the moored ship (x=27..32, y=14..15)
    for (let y = 14; y <= 15; y++) {
      for (let x = 27; x <= 32; x++) {
        expect(starfallMap.tiles[y][x], `Starfall East Pier (${x},${y}) must be bridge`).toBe('bridge');
      }
    }
    const boatPortal = starfallMap.portals.find((p) => p.id === 'portal_tutorial_to_valenhold')!;
    expect(boatPortal).toBeTruthy();
    expect(boatPortal.targetZoneId).toBe('mirrorlake');
    expect(starfallMap.tiles[boatPortal.y][boatPortal.x]).toBe('bridge');

    const mirrorlakeMap = OVERWORLD_BLUEPRINTS.mirrorlake.map;
    // Mirrorlake ship berth north of pier (x=22..27, y=15..17) must be 100% open blue water
    for (let y = 15; y <= 17; y++) {
      for (let x = 22; x <= 27; x++) {
        expect(mirrorlakeMap.tiles[y][x], `Mirrorlake ship berth (${x},${y}) must be water`).toBe('water');
      }
    }
    // Mirrorlake wooden harbor pier runs cleanly south of the moored ship (x=23..33, y=18..19) meeting east harbor road at x=34
    for (let y = 18; y <= 19; y++) {
      for (let x = 23; x <= 33; x++) {
        expect(mirrorlakeMap.tiles[y][x], `Mirrorlake Harbor Pier (${x},${y}) must be bridge`).toBe('bridge');
      }
      expect(mirrorlakeMap.tiles[y][34], `Mirrorlake Harbor Road (${34},${y}) must be path`).toBe('path');
    }
    expect(mirrorlakeMap.tiles[VALENHOLD_HARBOR_SPAWN.y][VALENHOLD_HARBOR_SPAWN.x]).toBe('bridge');
    // Mirrorlake western sea channel opens cleanly out to Sapphire Strait
    expect(mirrorlakeMap.tiles[22][0]).toBe('water');
    expect(mirrorlakeMap.tiles[22][2]).toBe('water');

    // Valenhold Haven is landlocked — SW corner hosts the Homestead Quarter (grass/path, zero ocean harbor!)
    const valenholdMap = OVERWORLD_BLUEPRINTS.valenhold.map;
    expect(valenholdMap.tiles[28][3]).toBe('grass');
    expect(valenholdMap.tiles[24][3]).toBe('grass');
    expect(VALENHOLD_PROPS.some((p) => p.kind === 'harbor_pier_arch')).toBe(false);
  });
});
