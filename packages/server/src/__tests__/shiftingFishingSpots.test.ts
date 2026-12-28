import { describe, expect, it } from 'vitest';
import {
  computeFishingSpotMoveCandidates,
  createItemInstance,
  findBestResourceGatherSpot,
  FISHING_SPOT_EXTRA_CATCHES,
  FISHING_SPOT_MIN_CATCHES,
  FISHING_SPOT_MOVE_MIN_MS,
  FISHING_SPOT_MOVE_SPREAD_MS,
  FISHING_SPOT_ROAM_RADIUS,
  GameWorld,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  TUTORIAL_BLUEPRINTS,
  type ResourceNodeState,
  type ServerMessage
} from '@lutik/shared';

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

describe('Shifting fishing spots', () => {
  it('computes strictly valid, shoreline-reachable water candidates for every fishing spot in the world', () => {
    const allBlueprints = [
      ...Object.entries(OVERWORLD_BLUEPRINTS),
      ...Object.entries(TUTORIAL_BLUEPRINTS)
    ];

    const candidateCounts = new Map<string, number>();

    for (const [zoneId, bp] of allBlueprints) {
      const spots = (bp.map.resourceNodes ?? []).filter((n) => n.kind === 'fishing_spot');
      for (const spot of spots) {
        const ox = Math.round(spot.x);
        const oy = Math.round(spot.y);
        const originTile = bp.map.tiles[oy]?.[ox];
        expect(
          originTile === 'water' || originTile === 'lava_crack',
          `${zoneId}:${spot.id} origin (${ox},${oy}) should be liquid, got ${originTile}`
        ).toBe(true);

        const candidates = computeFishingSpotMoveCandidates(bp.map, ox, oy, FISHING_SPOT_ROAM_RADIUS);
        expect(candidates.length).toBeGreaterThanOrEqual(1);
        candidateCounts.set(spot.id, candidates.length);

        for (const c of candidates) {
          const tile = bp.map.tiles[c.y]?.[c.x];
          expect(
            tile,
            `${zoneId}:${spot.id} candidate (${c.x},${c.y}) must match origin liquid tile ${originTile}`
          ).toBe(originTile);

          const shore = findBestResourceGatherSpot(
            bp.map,
            { kind: 'fishing_spot', x: c.x, y: c.y },
            c.x,
            c.y
          );
          expect(
            shore,
            `${zoneId}:${spot.id} candidate (${c.x},${c.y}) must have an adjacent walkable shoreline tile`
          ).not.toBeNull();
        }
      }
    }

    // Key ponds, piers, and streams across tutorial and mainland must visibly roam (>= 3 shoreline spots)
    for (const spotId of [
      'fish_valenhold_pond',
      'tut_fish_net_1',
      'fish_mirror_shallow_1',
      'fish_mirror_shallow_2',
      'fish_mirror_cove_1',
      'fish_meadow_brook_1',
      'fish_dunes_oasis',
      'fish_sunbrook_fly_1'
    ]) {
      expect(
        candidateCounts.get(spotId) ?? 0,
        `${spotId} should have multiple shoreline roam tiles`
      ).toBeGreaterThanOrEqual(3);
    }
  });

  it('shifts a fishing spot to a new water tile in the same pond after 4-7 catches and syncs delta snapshots', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, makeSeededRng(42));
    const msgs: ServerMessage[] = [];
    let latestNodes: ResourceNodeState[] = [];

    const hero = await world.addPlayer(
      'AnglerOne',
      'knight',
      (m) => {
        msgs.push(m);
        if (m.type === 'state' && m.snapshot.resourceNodes) {
          latestNodes = m.snapshot.resourceNodes;
        }
      },
      { startOnTutorial: true, skipTutorial: true }
    );
    hero.skills.fishing.level = 15;
    hero.toolBelt = {
      ...hero.toolBelt,
      fish_rod: createItemInstance('wooden_fishing_pole', { id: 'rod_shift_1' })
    };

    const valenholdMap = OVERWORLD_BLUEPRINTS.valenhold.map;
    const origSpot = valenholdMap.resourceNodes!.find((n) => n.id === 'fish_valenhold_pond')!;
    const startX = origSpot.x;
    const startY = origSpot.y;

    const shore = findBestResourceGatherSpot(valenholdMap, origSpot, origSpot.x, origSpot.y)!;
    hero.x = shore.x;
    hero.y = shore.y;

    let t = 5_000;
    let movedOnCatch = -1;
    let movedX = startX;
    let movedY = startY;

    const maxCatches = FISHING_SPOT_MIN_CATCHES + FISHING_SPOT_EXTRA_CATCHES;
    for (let i = 1; i <= maxCatches; i++) {
      msgs.length = 0;
      t += 300;
      world.handleMessage(hero.id, { type: 'interact_node', nodeId: origSpot.id }, t);
      const startMsg = msgs.find(
        (m): m is Extract<ServerMessage, { type: 'fishing_start' }> => m.type === 'fishing_start'
      );
      expect(startMsg, `Expected fishing_start on catch ${i}`).toBeTruthy();

      t += 2_000;
      world.handleMessage(
        hero.id,
        { type: 'fishing_resolve', sessionId: startMsg!.session.sessionId, success: true, perfect: false },
        t
      );
      t += 100;
      world.tick(t);

      const endMsg = msgs.find(
        (m): m is Extract<ServerMessage, { type: 'fishing_end' }> => m.type === 'fishing_end'
      );
      expect(endMsg?.reason).toBe('caught');

      const liveNode = latestNodes.find((n) => n.id === origSpot.id);
      expect(liveNode).toBeTruthy();

      if (endMsg?.spotMoved) {
        movedOnCatch = i;
        movedX = liveNode!.x;
        movedY = liveNode!.y;

        // Verify friendly shift toast and SHOAL MOVED splash were sent
        const shiftToast = msgs.find(
          (m): m is Extract<ServerMessage, { type: 'toast' }> =>
            m.type === 'toast' && m.text.includes('shifted')
        );
        expect(shiftToast).toBeTruthy();
        const moveSplash = msgs.some(
          (m) =>
            m.type === 'effects' &&
            m.events.some((ev) => ev.kind === 'splash' && ev.text === 'SHOAL MOVED!')
        );
        expect(moveSplash).toBe(true);
        break;
      }
    }

    expect(movedOnCatch).toBeGreaterThanOrEqual(FISHING_SPOT_MIN_CATCHES);
    expect(movedOnCatch).toBeLessThanOrEqual(maxCatches);
    expect(movedX !== startX || movedY !== startY).toBe(true);
    expect(valenholdMap.tiles[movedY]?.[movedX]).toBe('water');

    // Moving to the new shoreline tile lets the player keep fishing the same spot cleanly
    const newShore = findBestResourceGatherSpot(
      valenholdMap,
      { kind: 'fishing_spot', x: movedX, y: movedY },
      movedX,
      movedY
    );
    expect(newShore).not.toBeNull();
    hero.x = newShore!.x;
    hero.y = newShore!.y;
    msgs.length = 0;
    t += 300;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: origSpot.id }, t);
    const recastStart = msgs.find(
      (m): m is Extract<ServerMessage, { type: 'fishing_start' }> => m.type === 'fishing_start'
    );
    expect(recastStart).toBeTruthy();
    expect(hero.skillTargetX).toBe(movedX);
    expect(hero.skillTargetY).toBe(movedY);
  });

  it('naturally relocates a fishing spot on timer, cancels active anglers cleanly, and avoids stacking', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, makeSeededRng(1337));
    const msgs: ServerMessage[] = [];
    let latestNodes: ResourceNodeState[] = [];

    const hero = await world.addPlayer(
      'LakeWatcher',
      'ranger',
      (m) => {
        msgs.push(m);
        if (m.type === 'state' && m.snapshot.resourceNodes) {
          latestNodes = m.snapshot.resourceNodes;
        }
      },
      { startOnTutorial: true, skipTutorial: true }
    );
    hero.skills.fishing.level = 10;
    hero.toolBelt = {
      ...hero.toolBelt,
      fish_rod: createItemInstance('wooden_fishing_pole', { id: 'rod_shift_2' })
    };

    // Walk west portal from Valenhold -> Mirrorlake Shores
    hero.x = 1;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_mirrorlake' }, 10_000);
    expect(hero.zoneId).toBe('mirrorlake');

    const mirrorMap = OVERWORLD_BLUEPRINTS.mirrorlake.map;
    const rodSpot = mirrorMap.resourceNodes!.find((n) => n.id === 'fish_mirror_shallow_1')!;
    const shore = findBestResourceGatherSpot(mirrorMap, rodSpot, rodSpot.x, rodSpot.y)!;
    hero.x = shore.x;
    hero.y = shore.y;

    let t = 10_200;
    // Arm timers with an initial tick, then start fishing
    world.tick(t);
    msgs.length = 0;
    t += 200;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: rodSpot.id }, t);
    expect(hero.activeSkill).toBe('fishing');

    // Advance past the max roaming interval so the natural timer shifts the shoal mid-cast
    msgs.length = 0;
    t += FISHING_SPOT_MOVE_MIN_MS + FISHING_SPOT_MOVE_SPREAD_MS + 5_000;
    world.tick(t);

    const movedEnd = msgs.find(
      (m): m is Extract<ServerMessage, { type: 'fishing_end' }> =>
        m.type === 'fishing_end' && m.reason === 'moved'
    );
    expect(movedEnd).toBeTruthy();
    expect(hero.activeSkill).toBeNull();

    const updatedSpot = latestNodes.find((n) => n.id === rodSpot.id)!;
    expect(updatedSpot.x !== rodSpot.x || updatedSpot.y !== rodSpot.y).toBe(true);
    expect(mirrorMap.tiles[updatedSpot.y]?.[updatedSpot.x]).toBe('water');

    // Ensure no two fishing spots in Mirrorlake ever stacked onto the same tile
    const lakeSpots = latestNodes.filter((n) => n.kind === 'fishing_spot');
    const seenCoords = new Set(lakeSpots.map((s) => `${s.x},${s.y}`));
    expect(seenCoords.size).toBe(lakeSpots.length);
  });
});
