import { describe, expect, it } from 'vitest';
import {
  INTERIOR_BLUEPRINTS,
  INTERIOR_PROPS,
  OVERWORLD_BLUEPRINTS,
  TUTORIAL_BLUEPRINTS,
  isBoxWalkable,
  type ZoneMapData
} from '@lutik/shared';
import { resolveInteriorArchitectureTheme } from '../interiorArchitecture';
import {
  LIVING_SANCTUARY_PETS,
  LIVING_WORLD_ACTORS,
  getLivingActorsForZone,
  getLivingSanctuaryPetsForZone
} from '../livingTownAndInteriors';

function lookupMap(zoneId: string): ZoneMapData {
  const bp =
    OVERWORLD_BLUEPRINTS[zoneId] ??
    INTERIOR_BLUEPRINTS[zoneId] ??
    TUTORIAL_BLUEPRINTS[zoneId];
  if (!bp) {
    throw new Error(`Unknown zoneId referenced by living actor: ${zoneId}`);
  }
  return bp.map;
}

describe('Bespoke Building Interiors, Road-Following Town Guards & Bustling Civilians', () => {
  it('assigns a bespoke architectural interior theme and active working life to every enterable building', () => {
    const expectedBuildings = [
      'valenhold_bank',
      'valenhold_shop',
      'valenhold_library',
      'valenhold_pet_sanctuary',
      'valenhold_salon',
      'valenhold_sanctuary',
      'valenhold_hall',
      'valenhold_forge',
      'valenhold_bakery',
      'valenhold_wizard_tower',
      'valenhold_knight_fortress',
      'valenhold_archery_tower',
      'mirrorlake_boathouse',
      'meadows_old_mill'
    ];
    for (const id of expectedBuildings) {
      expect(resolveInteriorArchitectureTheme(id), `Missing interior architecture theme for ${id}`).not.toBeNull();
      const actors = getLivingActorsForZone(id, 4000, 0.35, 0);
      expect(actors.length, `Expected living workers/patrons inside ${id}`).toBeGreaterThanOrEqual(1);
    }
    // Briarwood Ruined Chapel is a haunted combat interior with its own bespoke chapel architecture
    expect(resolveInteriorArchitectureTheme('briarwood_chapel')).toBe('ruined_chapel');
    // Micro-lairs stay subterranean cave/cellar rooms rather than paneled civic buildings
    expect(resolveInteriorArchitectureTheme('lair_slime_crack')).toBeNull();
    expect(resolveInteriorArchitectureTheme('guild_hall_abc')).toBe('guild_hall');
  });

  it('guarantees every town guard, civilian, and interior worker walks 100% obstacle-free and outdoor Valenhold routes strictly stay on paved stone roads or piers', () => {
    const violations: string[] = [];
    for (const actor of LIVING_WORLD_ACTORS) {
      const map = lookupMap(actor.zoneId);
      expect(actor.stops.length, `${actor.id} must have >= 2 stops`).toBeGreaterThanOrEqual(2);

      for (let i = 0; i < actor.stops.length; i++) {
        const a = actor.stops[i];
        const b = actor.stops[(i + 1) % actor.stops.length];
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        const steps = Math.max(1, Math.ceil(dist / 0.2));
        for (let s = 0; s <= steps; s++) {
          const frac = s / steps;
          const x = a.x + (b.x - a.x) * frac;
          const y = a.y + (b.y - a.y) * frac;
          if (!isBoxWalkable(map, x, y)) {
            violations.push(
              `${actor.id} (${actor.zoneId}) clipped obstacle at (${x.toFixed(2)}, ${y.toFixed(2)}) seg ${i}->${(i + 1) % actor.stops.length}`
            );
            break;
          }

          // Outdoor Valenhold guards & civilians MUST follow paved stone roads or wooden harbor piers (never cutting through grass!)
          if (actor.zoneId === 'valenhold') {
            const footTileX = Math.floor(x + 0.5);
            const footTileY = Math.floor(y + 0.81);
            const tile = map.tiles[footTileY]?.[footTileX];
            if (tile !== 'stone' && tile !== 'bridge') {
              violations.push(
                `${actor.id} strayed onto '${tile}' at tile (${footTileX},${footTileY}) pos (${x.toFixed(2)},${y.toFixed(2)}) seg ${i}->${(i + 1) % actor.stops.length}`
              );
              break;
            }
          }
        }
      }
    }
    expect(violations, violations.join('\n')).toEqual([]);
  });

  it('keeps all 6 animated Pet Sanctuary companions inside sunlit grass playpens and activates guard lanterns & day/night bustle schedules', () => {
    const petMap = INTERIOR_BLUEPRINTS.valenhold_pet_sanctuary.map;
    const pets = getLivingSanctuaryPetsForZone('valenhold_pet_sanctuary', 3000);
    expect(pets.length).toBeGreaterThanOrEqual(6);

    for (const spec of LIVING_SANCTUARY_PETS) {
      for (const stop of spec.stops) {
        const tx = Math.floor(stop.x + 0.5);
        const ty = Math.floor(stop.y + 0.5);
        expect(
          petMap.tiles[ty]?.[tx],
          `Sanctuary pet ${spec.id} stop (${stop.x},${stop.y}) should stay in grass playpen`
        ).toBe('grass');
      }
    }

    // Midday Valenhold has full bustling civilians + 4 path-following guards without night lanterns
    const middayActors = getLivingActorsForZone('valenhold', 8000, 0.35, 0);
    const middayGuards = middayActors.filter((a) => a.spec.kind === 'guard');
    const middayCivs = middayActors.filter((a) => a.spec.kind === 'civilian');
    expect(middayGuards.length).toBe(4);
    expect(middayCivs.length).toBeGreaterThanOrEqual(10);
    expect(middayGuards.every((g) => !g.carriesLantern)).toBe(true);
    expect(middayCivs.some((c) => c.companionPetState?.petId === 'valen_pup')).toBe(true);

    // Late-night Valenhold keeps all 4 watch guards carrying glowing lanterns while daytime-only shoppers head home
    const nightActors = getLivingActorsForZone('valenhold', 8000, 0.88, 0.9);
    const nightGuards = nightActors.filter((a) => a.spec.kind === 'guard');
    const nightCivs = nightActors.filter((a) => a.spec.kind === 'civilian');
    expect(nightGuards.length).toBe(4);
    expect(nightGuards.every((g) => g.carriesLantern)).toBe(true);
    expect(nightCivs.length).toBeLessThan(middayCivs.length);
  });

  it('staffs Valenhold Royal Bank with tailored bank tellers (zero armored knights behind counter), continuous velvet queue railings, and clean separation from Vaultkeeper Cedric', () => {
    const bankMap = INTERIOR_BLUEPRINTS.valenhold_bank.map;
    const cedric = bankMap.npcs.find((n) => n.id === 'npc_banker')!;
    expect(cedric).toBeDefined();

    const bankActors = LIVING_WORLD_ACTORS.filter((a) => a.zoneId === 'valenhold_bank');
    // Zero armed knights/guards pacing behind the bank counter!
    expect(bankActors.some((a) => a.kind === 'guard')).toBe(false);
    expect(bankActors.some((a) => a.equipped.armor === 'squire_hauberk' || a.equipped.armor === 'initiate_robe')).toBe(false);

    const bankWorkers = bankActors.filter((a) => a.kind === 'worker');
    expect(bankWorkers.length).toBeGreaterThanOrEqual(2);
    for (const worker of bankWorkers) {
      expect(worker.equipped.armor).toMatch(/^npc_uniform_bank_/);
      // Verify no worker stop ever stacks on top of Vaultkeeper Cedric
      for (const stop of worker.stops) {
        expect(
          Math.hypot(stop.x - cedric.x, stop.y - cedric.y),
          `Bank worker ${worker.id} stop (${stop.x},${stop.y}) too close to Cedric (${cedric.x},${cedric.y})`
        ).toBeGreaterThanOrEqual(1.1);
      }
    }

    // Continuous modular velvet rope queue lanes + active teller stations + VIP service counter
    const bankProps = INTERIOR_PROPS.valenhold_bank;
    expect(bankProps.filter((p) => p.kind === 'velvet_rope_v').length).toBeGreaterThanOrEqual(4);
    expect(bankProps.filter((p) => p.kind === 'velvet_rope_h').length).toBeGreaterThanOrEqual(4);
    expect(bankProps.filter((p) => p.kind === 'velvet_post').length).toBeGreaterThanOrEqual(8);
    expect(bankProps.filter((p) => p.kind === 'bank_teller_station').length).toBeGreaterThanOrEqual(2);
    expect(bankProps.filter((p) => p.kind === 'bank_service_counter').length).toBeGreaterThanOrEqual(2);
  });
});
