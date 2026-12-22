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
  it('makes Lv.1 fishing slow & escape-prone, Lv.20 fast & 100% reliable on Lv.1 fish, and clumsy again on Lv.20 fish', () => {
    // 1. Lv.1 rookie with Tier 1 rod at Lv.1 spot: Novice, slow wait, high slip risk!
    const rookieAtLv1 = computeFishingMasteryProfile({
      fishingLevel: 1,
      spotReqLevel: 1,
      toolTier: 1,
      fishDifficulty: 0.35,
      toolStyle: 'rod'
    });
    expect(rookieAtLv1.mastery.band).toBe('novice');
    expect(rookieAtLv1.minWaitMs).toBeGreaterThanOrEqual(5000);
    expect(rookieAtLv1.escapeChance).toBeGreaterThanOrEqual(0.34);
    expect(rookieAtLv1.reelDurationMs).toBeGreaterThanOrEqual(2700);

    // 2. Lv.20 veteran returning to Lv.1 spot: Master, fast snappy wait, 0% escape!
    const vetAtLv1 = computeFishingMasteryProfile({
      fishingLevel: 20,
      spotReqLevel: 1,
      toolTier: 1,
      fishDifficulty: 0.35,
      toolStyle: 'rod'
    });
    expect(vetAtLv1.mastery.band).toBe('master');
    expect(vetAtLv1.minWaitMs).toBeLessThan(rookieAtLv1.minWaitMs * 0.45);
    expect(vetAtLv1.escapeChance).toBe(0);
    expect(vetAtLv1.catchChancePct).toBe(100);
    expect(vetAtLv1.reelDurationMs).toBeLessThan(rookieAtLv1.reelDurationMs * 0.65);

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
    expect(vetAtLv20.escapeChance).toBe(rookieAtLv1.escapeChance);

    // 4. Upgrading tool tier (T1 -> T3) immediately grants +7 virtual mastery levels!
    const betterTool = computeFishingMasteryProfile({
      fishingLevel: 20,
      spotReqLevel: 20,
      toolTier: 3,
      fishDifficulty: 0.35,
      toolStyle: 'rod'
    });
    expect(betterTool.mastery.band).toBe('learning');
    expect(betterTool.escapeChance).toBeLessThan(vetAtLv20.escapeChance);
    expect(betterTool.minWaitMs).toBeLessThan(vetAtLv20.minWaitMs);
  });

  it('scales Woodcutting, Mining & Cooking relative to content reqLevel rather than flat total level', () => {
    // At Lv.10 on a Lv.10 tree (Δ=0): slow clumsy swings & ~50% glancing blows
    const rookieTreeSpeed = computeGatherSwingIntervalMs(1000, 10, 10, 1);
    const rookieTreeMastery = computeGatherMasteryProfile('woodcutting', 10, 1, 10);
    expect(rookieTreeSpeed).toBeGreaterThanOrEqual(1250);
    expect(rookieTreeMastery.mastery.band).toBe('novice');
    expect(rookieTreeMastery.glanceChance).toBeGreaterThanOrEqual(0.48);

    // At Lv.30 on that same Lv.10 tree (Δ=20): fast buttery swings & ~6% minimal glances
    const masterTreeSpeed = computeGatherSwingIntervalMs(1000, 30, 10, 1);
    const masterTreeMastery = computeGatherMasteryProfile('woodcutting', 30, 1, 10);
    expect(masterTreeSpeed).toBeLessThan(rookieTreeSpeed * 0.55);
    expect(masterTreeMastery.mastery.band).toBe('master');
    expect(masterTreeMastery.glanceChance).toBeLessThanOrEqual(0.08);
    expect(masterTreeMastery.heavyChance).toBeGreaterThanOrEqual(0.3);

    // Cooking burn curve: high at Δ=0, improved by Kitchen Tier, 0% once mastered
    expect(getCookingBurnChance(10, 10, 'valenhold', false, 1)).toBe(0.42);
    expect(getCookingBurnChance(10, 10, 'valenhold', false, 3)).toBeLessThan(0.32);
    expect(getCookingBurnChance(28, 10, 'valenhold', false, 1)).toBe(0);
    expect(computeEffectiveMasteryDelta(10, 10, 1).band).toBe('novice');
    expect(computeEffectiveMasteryDelta(28, 10, 1).band).toBe('master');
  });

  it('grants Learning XP when a fish slips away at Lv.1 and enforces the 2-consecutive-escape anti-frustration cap', async () => {
    const store = new MemoryCharacterStore();
    // Fixed low RNG (0.05) triggers escape rolls whenever escapeChance > 0.05!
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

    // Cast #1: Lv.1 with rng=0.05 -> willEscape = true -> slips away + awards Learning XP!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: rodSpot.id }, 1000);
    const start1 = msgs.find((m) => m.type === 'fishing_start') as Extract<ServerMessage, { type: 'fishing_start' }>;
    expect(start1).toBeDefined();
    expect(start1.session.masteryBand).toBe('novice');
    expect(start1.session.willEscape).toBe(true);
    expect(start1.session.biteDelayMs).toBeGreaterThanOrEqual(5000);

    msgs.length = 0;
    world.handleMessage(
      hero.id,
      { type: 'fishing_resolve', sessionId: start1.session.sessionId, success: false, autoRoll: true },
      7000
    );
    const end1 = msgs.find((m) => m.type === 'fishing_end') as Extract<ServerMessage, { type: 'fishing_end' }>;
    expect(end1.reason).toBe('escaped');
    expect((end1.xp ?? 0)).toBeGreaterThan(0);
    expect(hero.skills.fishing.xp).toBeGreaterThan(0);

    // Cast #2: 2nd consecutive escape
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: rodSpot.id }, 8000);
    const start2 = msgs.find((m) => m.type === 'fishing_start') as Extract<ServerMessage, { type: 'fishing_start' }>;
    expect(start2.session.willEscape).toBe(true);
    world.handleMessage(
      hero.id,
      { type: 'fishing_resolve', sessionId: start2.session.sessionId, success: false, autoRoll: true },
      14000
    );

    // Cast #3: Anti-frustration pity cap guarantees 3rd bite will NOT escape!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: rodSpot.id }, 15000);
    const start3 = msgs.find((m) => m.type === 'fishing_start') as Extract<ServerMessage, { type: 'fishing_start' }>;
    expect(start3.session.willEscape).toBe(false);
    msgs.length = 0;
    world.handleMessage(
      hero.id,
      { type: 'fishing_resolve', sessionId: start3.session.sessionId, success: true, autoRoll: true },
      21000
    );
    const end3 = msgs.find((m) => m.type === 'fishing_end') as Extract<ServerMessage, { type: 'fishing_end' }>;
    expect(end3.reason).toBe('caught');
  });
});
