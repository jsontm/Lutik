import { describe, expect, it } from 'vitest';
import {
  computeEffectiveMasteryDelta,
  computeFishingMasteryProfile,
  computeGatherMasteryProfile,
  computeGatherSwingIntervalMs,
  createItemInstance,
  GameWorld,
  getCookingBurnChance,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  type ServerMessage
} from '@lutik/shared';

describe('Lv.1–200 Relative Mastery Curve (Struggle -> Improve -> Master -> Struggle at Next Tier)', () => {
  it('makes Lv.1 fishing slow, suspenseful, and low-catch (~38%), Lv.20 fast & 100% reliable on Lv.1 fish, and clumsy again on Lv.20 fish', () => {
    // 1. Lv.1 rookie with Tier 1 rod at Lv.1 spot: Novice, slow suspenseful wait, real no-bite + slip risk!
    const rookieAtLv1 = computeFishingMasteryProfile({
      fishingLevel: 1,
      spotReqLevel: 1,
      toolTier: 1,
      fishDifficulty: 0.35,
      toolStyle: 'rod'
    });
    expect(rookieAtLv1.mastery.band).toBe('novice');
    expect(rookieAtLv1.minWaitMs).toBeGreaterThanOrEqual(7000);
    expect(rookieAtLv1.spreadWaitMs).toBeGreaterThanOrEqual(5500);
    expect(rookieAtLv1.noBiteChance).toBeGreaterThanOrEqual(0.3);
    expect(rookieAtLv1.snagChancePct).toBeLessThanOrEqual(70);
    expect(rookieAtLv1.escapeChance).toBeGreaterThanOrEqual(0.4);
    expect(rookieAtLv1.reelSuccessPct).toBeLessThanOrEqual(60);
    expect(rookieAtLv1.catchChancePct).toBeLessThanOrEqual(42);
    expect(rookieAtLv1.catchChancePct).toBeGreaterThanOrEqual(32);
    expect(rookieAtLv1.reelDurationMs).toBeGreaterThanOrEqual(3500);

    // 2. Lv.20 veteran returning to Lv.1 spot: Master, snappy wait, 0% missed snags, 0% escape, 100% catch!
    const vetAtLv1 = computeFishingMasteryProfile({
      fishingLevel: 20,
      spotReqLevel: 1,
      toolTier: 1,
      fishDifficulty: 0.35,
      toolStyle: 'rod'
    });
    expect(vetAtLv1.mastery.band).toBe('master');
    expect(vetAtLv1.minWaitMs).toBeLessThan(rookieAtLv1.minWaitMs * 0.4);
    expect(vetAtLv1.noBiteChance).toBe(0);
    expect(vetAtLv1.snagChancePct).toBe(100);
    expect(vetAtLv1.escapeChance).toBe(0);
    expect(vetAtLv1.reelSuccessPct).toBe(100);
    expect(vetAtLv1.catchChancePct).toBe(100);
    expect(vetAtLv1.reelDurationMs).toBeLessThan(rookieAtLv1.reelDurationMs * 0.55);

    // 3. Same Lv.20 veteran stepping up to a brand-new Lv.20 spot: back to Novice struggle!
    const vetAtLv20 = computeFishingMasteryProfile({
      fishingLevel: 20,
      spotReqLevel: 20,
      toolTier: 1,
      fishDifficulty: 0.35,
      toolStyle: 'rod'
    });
    expect(vetAtLv20.mastery.band).toBe('novice');
    expect(vetAtLv20.minWaitMs).toBe(rookieAtLv1.minWaitMs);
    expect(vetAtLv20.noBiteChance).toBe(rookieAtLv1.noBiteChance);
    expect(vetAtLv20.escapeChance).toBe(rookieAtLv1.escapeChance);
    expect(vetAtLv20.catchChancePct).toBe(rookieAtLv1.catchChancePct);

    // 4. Upgrading tool tier (T1 -> T3) immediately grants +7 virtual mastery levels!
    const betterTool = computeFishingMasteryProfile({
      fishingLevel: 20,
      spotReqLevel: 20,
      toolTier: 3,
      fishDifficulty: 0.35,
      toolStyle: 'rod'
    });
    expect(betterTool.mastery.band).toBe('learning');
    expect(betterTool.noBiteChance).toBeLessThan(vetAtLv20.noBiteChance);
    expect(betterTool.escapeChance).toBeLessThan(vetAtLv20.escapeChance);
    expect(betterTool.catchChancePct).toBeGreaterThan(vetAtLv20.catchChancePct + 15);
    expect(betterTool.minWaitMs).toBeLessThan(vetAtLv20.minWaitMs);
  });

  it('scales Woodcutting, Mining & Cooking relative to content reqLevel with deliberate Novice pace and huge Master payoff', () => {
    // At Lv.10 on a Lv.10 tree/ore (Δ=0): deliberate 1.65x slow swings & high Novice glancing blows
    const rookieTreeSpeed = computeGatherSwingIntervalMs(1000, 10, 10, 1);
    const rookieTreeMastery = computeGatherMasteryProfile('woodcutting', 10, 1, 10);
    const rookieMineMastery = computeGatherMasteryProfile('mining', 10, 1, 10);
    expect(rookieTreeSpeed).toBeGreaterThanOrEqual(1600);
    expect(rookieTreeMastery.mastery.band).toBe('novice');
    expect(rookieTreeMastery.glanceChance).toBeGreaterThanOrEqual(0.6);
    expect(rookieMineMastery.glanceChance).toBeGreaterThanOrEqual(0.64);

    // At Lv.32 on that same Lv.10 tree (Δ=22): >3x faster buttery swings & ~5% minimal glances
    const masterTreeSpeed = computeGatherSwingIntervalMs(1000, 32, 10, 1);
    const masterTreeMastery = computeGatherMasteryProfile('woodcutting', 32, 1, 10);
    expect(masterTreeSpeed).toBeLessThan(rookieTreeSpeed * 0.35);
    expect(masterTreeMastery.mastery.band).toBe('master');
    expect(masterTreeMastery.glanceChance).toBeLessThanOrEqual(0.06);
    expect(masterTreeMastery.heavyChance).toBeGreaterThanOrEqual(0.34);

    // Cooking burn curve: high at Δ=0, improved by Kitchen Tier, 0% once mastered
    expect(getCookingBurnChance(10, 10, 'valenhold', false, 1)).toBe(0.42);
    expect(getCookingBurnChance(10, 10, 'valenhold', false, 3)).toBeLessThan(0.32);
    expect(getCookingBurnChance(28, 10, 'valenhold', false, 1)).toBe(0);
    expect(computeEffectiveMasteryDelta(10, 10, 1).band).toBe('novice');
    expect(computeEffectiveMasteryDelta(28, 10, 1).band).toBe('master');
  });

  it('handles Stage 1 missed snags with Learning XP and enforces the 3-consecutive-miss anti-frustration cap', async () => {
    const store = new MemoryCharacterStore();
    // Fixed low RNG (0.05) triggers Stage 1 missed snag whenever noBiteChance > 0.05!
    const world = new GameWorld(store, () => 0.05);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('NoviceAngler', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    hero.skills.fishing.level = 1;
    hero.skills.fishing.xp = 0;
    hero.toolBelt = {
      fish_rod: createItemInstance('wooden_fishing_pole', { id: 'rod_1' })
    };

    // Travel to Mirrorlake Shores Rod Pool (Lv.1)
    hero.x = 1;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_mirrorlake' }, 500);
    const rodSpot = OVERWORLD_BLUEPRINTS.mirrorlake.map.resourceNodes!.find((n) => n.tierId === 'shallow_fish')!;
    hero.x = rodSpot.x;
    hero.y = rodSpot.y + 1;

    // Cast #1: Lv.1 with rng=0.05 -> Stage 1 willMissBite = true -> missed snag + Learning XP!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: rodSpot.id }, 1000);
    const start1 = msgs.find((m) => m.type === 'fishing_start') as Extract<ServerMessage, { type: 'fishing_start' }>;
    expect(start1).toBeDefined();
    expect(start1.session.masteryBand).toBe('novice');
    expect(start1.session.willMissBite).toBe(true);
    expect(start1.session.willEscape).toBe(false);
    expect(start1.session.biteDelayMs).toBeGreaterThanOrEqual(7000);
    expect(start1.session.catchChancePct).toBeLessThanOrEqual(42);

    msgs.length = 0;
    world.handleMessage(
      hero.id,
      { type: 'fishing_resolve', sessionId: start1.session.sessionId, success: false, autoRoll: true },
      9000
    );
    const end1 = msgs.find((m) => m.type === 'fishing_end') as Extract<ServerMessage, { type: 'fishing_end' }>;
    expect(end1.reason).toBe('missed');
    expect(end1.xp ?? 0).toBeGreaterThan(0);
    expect(hero.skills.fishing.xp).toBeGreaterThan(0);

    // Cast #2 & #3: 2nd and 3rd consecutive missed snags
    for (let i = 2; i <= 3; i++) {
      msgs.length = 0;
      world.handleMessage(hero.id, { type: 'interact_node', nodeId: rodSpot.id }, i * 10000);
      const startN = msgs.find((m) => m.type === 'fishing_start') as Extract<ServerMessage, { type: 'fishing_start' }>;
      expect(startN.session.willMissBite).toBe(true);
      world.handleMessage(
        hero.id,
        { type: 'fishing_resolve', sessionId: startN.session.sessionId, success: false, autoRoll: true },
        i * 10000 + 8000
      );
    }

    // Cast #4: Anti-frustration 3-miss pity cap guarantees 4th cast snags AND lands!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: rodSpot.id }, 40000);
    const start4 = msgs.find((m) => m.type === 'fishing_start') as Extract<ServerMessage, { type: 'fishing_start' }>;
    expect(start4.session.willMissBite).toBe(false);
    expect(start4.session.willEscape).toBe(false);
    msgs.length = 0;
    world.handleMessage(
      hero.id,
      { type: 'fishing_resolve', sessionId: start4.session.sessionId, success: true, autoRoll: true },
      49000
    );
    const end4 = msgs.find((m) => m.type === 'fishing_end') as Extract<ServerMessage, { type: 'fishing_end' }>;
    expect(end4.reason).toBe('caught');
  });

  it('handles Stage 2 mid-fight escapes separately from missed snags and grants higher Learning XP', async () => {
    const store = new MemoryCharacterStore();
    // RNG = 0.36 clears Perch noBiteChance (~0.319) so a fish hooks, then triggers escapeChance (~0.425)!
    const world = new GameWorld(store, () => 0.36);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('HookedSlip', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    hero.skills.fishing.level = 1;
    hero.skills.fishing.xp = 0;
    hero.toolBelt = {
      fish_rod: createItemInstance('wooden_fishing_pole', { id: 'rod_2' })
    };

    hero.x = 1;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_mirrorlake' }, 500);
    const rodSpot = OVERWORLD_BLUEPRINTS.mirrorlake.map.resourceNodes!.find((n) => n.tierId === 'shallow_fish')!;
    hero.x = rodSpot.x;
    hero.y = rodSpot.y + 1;

    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: rodSpot.id }, 1000);
    const start = msgs.find((m) => m.type === 'fishing_start') as Extract<ServerMessage, { type: 'fishing_start' }>;
    expect(start).toBeDefined();
    expect(start.session.willMissBite).toBe(false);
    expect(start.session.willEscape).toBe(true);

    msgs.length = 0;
    world.handleMessage(
      hero.id,
      { type: 'fishing_resolve', sessionId: start.session.sessionId, success: false, autoRoll: true },
      11000
    );
    const end = msgs.find((m) => m.type === 'fishing_end') as Extract<ServerMessage, { type: 'fishing_end' }>;
    expect(end.reason).toBe('escaped');
    expect(end.xp ?? 0).toBeGreaterThanOrEqual(4);
  });
});
