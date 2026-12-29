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
    expect(act3.buttonLabel).toContain('Step Ashore in Valenhold');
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

  it('moors the Valenhold Caravel strictly in open water broadside beside both Starfall and Valenhold piers', () => {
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
    expect(starfallMap.tiles[boatPortal.y][boatPortal.x]).toBe('bridge');

    const valenholdMap = OVERWORLD_BLUEPRINTS.valenhold.map;
    // Valenhold ship berth north of pier (x=2..7, y=25..27) must be 100% open blue water
    for (let y = 25; y <= 27; y++) {
      for (let x = 2; x <= 7; x++) {
        expect(valenholdMap.tiles[y][x], `Valenhold ship berth (${x},${y}) must be water`).toBe('water');
      }
    }
    // Valenhold wooden pier runs cleanly south of the moored ship (x=3..9, y=28..29) meeting stone quay at x=10
    for (let y = 28; y <= 29; y++) {
      for (let x = 3; x <= 9; x++) {
        expect(valenholdMap.tiles[y][x], `Valenhold Harbor Pier (${x},${y}) must be bridge`).toBe('bridge');
      }
      expect(valenholdMap.tiles[y][10], `Valenhold Stone Seawall (${10},${y}) must be stone`).toBe('stone');
    }
    expect(valenholdMap.tiles[VALENHOLD_HARBOR_SPAWN.y][VALENHOLD_HARBOR_SPAWN.x]).toBe('bridge');
    expect(valenholdMap.tiles[VALENHOLD_HARBOR_SPAWN.y][2]).toBe('water');
    // Valenhold Harbor Quay includes the grand harbor gateway archway into town
    expect(VALENHOLD_PROPS.some((p) => p.kind === 'harbor_pier_arch')).toBe(true);
  });
});
