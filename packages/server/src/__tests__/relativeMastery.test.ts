import { describe, expect, it } from 'vitest';
import {
  computeEffectiveMasteryDelta,
  computeFishingMasteryProfile,
  computeGatherMasteryProfile,
  computeGatherSwingIntervalMs,
  createItemInstance,
  GameWorld,
  getCookingBurnChance,
  getSkillGuide,
  INTERIOR_BLUEPRINTS,
  MemoryCharacterStore,
  MINING_ORE_TIERS,
  OVERWORLD_BLUEPRINTS,
  rollGatherIntervalJitter,
  rollTreeLogReserve,
  WOODCUTTING_TREE_TIERS,
  type ServerMessage
} from '@lutik/shared';

describe('Lv.1–200 Relative Mastery Curve (Struggle -> Improve -> Master -> Struggle at Next Tier)', () => {
  it('makes Lv.1 fishing slow, suspenseful, and low-catch (~31–34%), Lv.20 fast & 100% reliable on Lv.1 fish, and clumsy again on Lv.20 fish', () => {
    // 1. Lv.1 rookie with Tier 1 rod at Lv.1 spot: Novice, patient waits (~10.8–19.2s), ~32% overall catch!
    const rookieAtLv1 = computeFishingMasteryProfile({
      fishingLevel: 1,
      spotReqLevel: 1,
      toolTier: 1,
      fishDifficulty: 0.35,
      toolStyle: 'rod'
    });
    expect(rookieAtLv1.mastery.band).toBe('novice');
    expect(rookieAtLv1.minWaitMs).toBeGreaterThanOrEqual(10_000);
    expect(rookieAtLv1.spreadWaitMs).toBeGreaterThanOrEqual(8000);
    expect(rookieAtLv1.noBiteChance).toBeGreaterThanOrEqual(0.35);
    expect(rookieAtLv1.snagChancePct).toBeLessThanOrEqual(65);
    expect(rookieAtLv1.escapeChance).toBeGreaterThanOrEqual(0.42);
    expect(rookieAtLv1.reelSuccessPct).toBeLessThanOrEqual(58);
    expect(rookieAtLv1.catchChancePct).toBeLessThanOrEqual(36);
    expect(rookieAtLv1.catchChancePct).toBeGreaterThanOrEqual(28);
    expect(rookieAtLv1.reelDurationMs).toBeGreaterThanOrEqual(4600);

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

  it('scales Woodcutting, Mining & Cooking relative to content reqLevel with consistent brisk swings, slow Novice yield, and huge Master payoff', () => {
    // At Δ=0: Herblore/generic swings slowly (1.95x), while BOTH Woodcutting & Mining swing at a consistent ~1.00s rhythm with slow Novice breakthrough chance
    const rookieGenericSpeed = computeGatherSwingIntervalMs(1000, 10, 10, 1);
    const rookieOakChopRhythm = computeGatherSwingIntervalMs(
      WOODCUTTING_TREE_TIERS.oak_tree.baseChopMs,
      1,
      1,
      1,
      'woodcutting'
    );
    const rookieCopperMineRhythm = computeGatherSwingIntervalMs(
      MINING_ORE_TIERS.copper_vein.baseMineMs,
      1,
      1,
      1,
      'mining'
    );
    const rookieTreeMastery = computeGatherMasteryProfile('woodcutting', 10, 1, 10);
    const rookieMineMastery = computeGatherMasteryProfile('mining', 10, 1, 10);
    expect(rookieGenericSpeed).toBeGreaterThanOrEqual(1900);
    expect(rookieOakChopRhythm).toBeGreaterThanOrEqual(900);
    expect(rookieOakChopRhythm).toBeLessThanOrEqual(1060);
    expect(rookieCopperMineRhythm).toBeGreaterThanOrEqual(900);
    expect(rookieCopperMineRhythm).toBeLessThanOrEqual(1060);
    expect(rookieTreeMastery.mastery.band).toBe('novice');
    expect(rookieTreeMastery.glanceChance).toBeGreaterThanOrEqual(0.92);
    expect(rookieTreeMastery.cleanHitPct).toBeLessThanOrEqual(8);
    expect(rookieMineMastery.mastery.band).toBe('novice');
    expect(rookieMineMastery.glanceChance).toBeGreaterThanOrEqual(0.86);
    expect(rookieMineMastery.cleanHitPct).toBeLessThanOrEqual(14);

    // Consistent zero-jitter tempo between swings for both Woodcutting & Mining (no awkward overhead pauses!)
    expect(rollGatherIntervalJitter(rookieCopperMineRhythm, 'glance', () => 0.05, 'mining')).toBe(
      rookieCopperMineRhythm
    );
    expect(rollGatherIntervalJitter(rookieCopperMineRhythm, 'heavy', () => 0.95, 'mining')).toBe(
      rookieCopperMineRhythm
    );
    expect(rollGatherIntervalJitter(rookieOakChopRhythm, 'glance', () => 0.05, 'woodcutting')).toBe(
      rookieOakChopRhythm
    );
    expect(rollGatherIntervalJitter(rookieOakChopRhythm, 'heavy', () => 0.95, 'woodcutting')).toBe(
      rookieOakChopRhythm
    );

    // At Master (Δ=22..24): snappier ~0.70s swings & ~5% minimal glances (95% clean cuts/cracks!)
    const masterGenericSpeed = computeGatherSwingIntervalMs(1000, 32, 10, 1);
    const masterOakChopRhythm = computeGatherSwingIntervalMs(
      WOODCUTTING_TREE_TIERS.oak_tree.baseChopMs,
      25,
      1,
      1,
      'woodcutting'
    );
    const masterCopperMineRhythm = computeGatherSwingIntervalMs(
      MINING_ORE_TIERS.copper_vein.baseMineMs,
      25,
      1,
      1,
      'mining'
    );
    const masterTreeMastery = computeGatherMasteryProfile('woodcutting', 32, 1, 10);
    const masterMineMastery = computeGatherMasteryProfile('mining', 32, 1, 10);
    expect(masterGenericSpeed).toBeLessThan(rookieGenericSpeed * 0.35);
    expect(masterOakChopRhythm).toBeLessThan(rookieOakChopRhythm * 0.75);
    expect(masterCopperMineRhythm).toBeLessThan(rookieCopperMineRhythm * 0.75);
    expect(masterTreeMastery.mastery.band).toBe('master');
    expect(masterTreeMastery.glanceChance).toBeLessThanOrEqual(0.06);
    expect(masterTreeMastery.heavyChance).toBeGreaterThanOrEqual(0.34);
    expect(masterMineMastery.mastery.band).toBe('master');
    expect(masterMineMastery.glanceChance).toBeLessThanOrEqual(0.06);
    expect(masterMineMastery.heavyChance).toBeGreaterThanOrEqual(0.34);

    // Cooking burn curve: 44% at Δ=0 on Tier-1 campfires, improved by Kitchen Tier, light 15% on Tutorial Island, 0% mastered / Starlight Cove
    expect(getCookingBurnChance(10, 10, 'valenhold', false, 1)).toBe(0.44);
    expect(getCookingBurnChance(10, 10, 'valenhold', false, 3)).toBeLessThan(0.32);
    expect(getCookingBurnChance(28, 10, 'valenhold', false, 1)).toBe(0);
    expect(getCookingBurnChance(1, 1, 'tutorial_grove', false, 2)).toBe(0.15);
    expect(getCookingBurnChance(6, 1, 'tutorial_grove', false, 2)).toBe(0);
    expect(getCookingBurnChance(1, 1, 'starlight_cove', false, 1)).toBe(0);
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
    hero.x = rodSpot.x - 1;
    hero.y = rodSpot.y + 1;

    // Cast #1: Lv.1 with rng=0.05 -> Stage 1 willMissBite = true -> missed snag + Learning XP!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: rodSpot.id }, 1000);
    const start1 = msgs.find((m) => m.type === 'fishing_start') as Extract<ServerMessage, { type: 'fishing_start' }>;
    expect(start1).toBeDefined();
    expect(start1.session.masteryBand).toBe('novice');
    expect(start1.session.willMissBite).toBe(true);
    expect(start1.session.willEscape).toBe(false);
    expect(start1.session.biteDelayMs).toBeGreaterThanOrEqual(5000);
    expect(start1.session.catchChancePct).toBeLessThanOrEqual(58);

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
    // RNG = 0.42 clears Perch noBiteChance (~0.389) so a fish hooks, then triggers escapeChance (~0.459)!
    const world = new GameWorld(store, () => 0.42);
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
    hero.x = rodSpot.x - 1;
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

  it('yields 1 log on starter Oak Trees, scales to standing multi-log harvests on stronger trees, and grants Learning XP on glancing blows', async () => {
    const store = new MemoryCharacterStore();
    // RNG = 0.94 lands clean Woodcutting hits (> 0.92 Novice chip rate, < 0.97 heavyChance) with no bonus double log!
    const world = new GameWorld(store, () => 0.94);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('ChillLumberjack', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    hero.skills.woodcutting.level = 1;
    hero.skills.woodcutting.xp = 0;
    hero.toolBelt = {
      axe: createItemInstance('iron_hatchet', { id: 'axe_1' })
    };

    // 1. Starter Oak Tree (Lv.1) in Valenhold Park: brisk consistent axe rhythm (~1.00s) with slow Novice log-split rate (6%)!
    const oakNode = OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes!.find((n) => n.kind === 'tree')!;
    hero.x = oakNode.x - 1;
    hero.y = oakNode.y;

    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: oakNode.id }, 1000);
    const initOakState = msgs.find((m) => m.type === 'woodcut_state') as Extract<ServerMessage, { type: 'woodcut_state' }>;
    expect(initOakState?.session?.maxHp).toBe(1);
    expect(initOakState?.session?.chopIntervalMs).toBeGreaterThanOrEqual(900);
    expect(initOakState?.session?.chopIntervalMs).toBeLessThanOrEqual(1060);
    expect(initOakState?.session?.cleanHitPct).toBeLessThanOrEqual(8);

    // First clean swing lands after Tool Belt draw + brief windup (~1.3s) and fells the starter tree cleanly!
    world.tick(2600);
    expect(hero.activeSkill).toBeNull();
    expect(hero.resourcePouches?.log?.oak_log ?? 0).toBe(1);
    expect(hero.skills.woodcutting.xp).toBeGreaterThanOrEqual(20);

    // 2. Stronger tree (Weeping Willow, Lv.25 in Whisperwood Grove): holds 3–5 logs, harvests while standing!
    hero.x = 34;
    hero.y = 1;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_whisperwood' }, 3000);
    expect(hero.zoneId).toBe('whisperwood');
    hero.skills.woodcutting.level = 25;
    hero.skills.woodcutting.xp = 0;
    hero.skills.woodcutting.xpToNext = 5000;
    const willowNode = OVERWORLD_BLUEPRINTS.whisperwood.map.resourceNodes!.find((n) => n.tierId === 'willow_tree')!;
    hero.x = willowNode.x - 1;
    hero.y = willowNode.y;

    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: willowNode.id }, 3500);
    const initWillowState = msgs.find((m) => m.type === 'woodcut_state') as Extract<ServerMessage, { type: 'woodcut_state' }>;
    const initialWillowLogs = initWillowState?.session?.maxHp ?? 0;
    expect(initialWillowLogs).toBeGreaterThanOrEqual(3);
    expect(initialWillowLogs).toBeLessThanOrEqual(5);
    expect(initWillowState?.session?.chopIntervalMs).toBeGreaterThanOrEqual(950);
    expect(initWillowState?.session?.chopIntervalMs).toBeLessThanOrEqual(1150);

    // First clean swing: harvests +1 Willow Log while the tree STILL stands at (initialWillowLogs - 1)!
    msgs.length = 0;
    world.tick(5200);
    const afterFirst = msgs.find((m) => m.type === 'woodcut_state') as Extract<ServerMessage, { type: 'woodcut_state' }>;
    expect(afterFirst?.session?.hp).toBe(initialWillowLogs - 1);
    expect(hero.activeSkill).toBe('woodcutting');
    expect(hero.resourcePouches?.log?.willow_log ?? 0).toBe(1);
    expect(hero.skills.woodcutting.xp).toBeGreaterThanOrEqual(90);

    // Staying AFK harvests the remaining logs before finally felling the willow!
    for (let t = 5700; t <= 35_000 && hero.activeSkill === 'woodcutting'; t += 500) {
      world.tick(t);
    }
    expect(hero.activeSkill).toBeNull();
    expect(hero.resourcePouches?.log?.willow_log ?? 0).toBe(initialWillowLogs);

    // 3. Separate chipping-blow check: RNG = 0.05 chips bark on a brisk swing, grants light Learning XP, and keeps 1-log Oak intact!
    const glanceWorld = new GameWorld(new MemoryCharacterStore(), () => 0.05);
    const gMsgs: ServerMessage[] = [];
    const rookie = await glanceWorld.addPlayer('KnottyRookie', 'knight', (m) => gMsgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    rookie.skills.woodcutting.level = 1;
    rookie.skills.woodcutting.xp = 0;
    rookie.toolBelt = {
      axe: createItemInstance('iron_hatchet', { id: 'axe_2' })
    };
    rookie.x = oakNode.x - 1;
    rookie.y = oakNode.y;
    gMsgs.length = 0;
    glanceWorld.handleMessage(rookie.id, { type: 'interact_node', nodeId: oakNode.id }, 1000);
    const glanceInit = gMsgs.find((m) => m.type === 'woodcut_state') as Extract<ServerMessage, { type: 'woodcut_state' }>;
    expect(glanceInit?.session?.maxHp).toBe(1);
    gMsgs.length = 0;
    glanceWorld.tick(2600);
    const glanceState = gMsgs.find((m) => m.type === 'woodcut_state') as Extract<ServerMessage, { type: 'woodcut_state' }>;
    expect(glanceState?.session?.lastHitOutcome).toBe('glance');
    expect(glanceState?.session?.hp).toBe(1);
    expect(rookie.resourcePouches?.log?.oak_log ?? 0).toBe(0);
    expect(rookie.skills.woodcutting.xp).toBeGreaterThan(0);
  });

  it('scales standing tree log reserves strictly across all 5 tiers from 1-log Oak up to 7–10-log Ashen Ironwood', () => {
    const orderedTiers = ['oak_tree', 'birch_tree', 'willow_tree', 'elderwood_tree', 'ashen_tree'] as const;
    const expectedRanges: Record<(typeof orderedTiers)[number], [number, number]> = {
      oak_tree: [1, 1],
      birch_tree: [2, 3],
      willow_tree: [3, 5],
      elderwood_tree: [5, 7],
      ashen_tree: [7, 10]
    };

    let prevMin = 0;
    let prevMax = 0;
    for (const tierId of orderedTiers) {
      const def = WOODCUTTING_TREE_TIERS[tierId];
      const [expMin, expMax] = expectedRanges[tierId];
      expect(def.minLogs).toBe(expMin);
      expect(def.maxLogs).toBe(expMax);
      expect(def.minLogs).toBeGreaterThan(prevMin);
      expect(def.maxLogs).toBeGreaterThan(prevMax);
      prevMin = def.minLogs;
      prevMax = def.maxLogs;

      expect(rollTreeLogReserve(def, () => 0)).toBe(expMin);
      expect(rollTreeLogReserve(def, () => 0.9999)).toBe(expMax);
      for (let i = 0; i <= 20; i++) {
        const rolled = rollTreeLogReserve(def, () => i / 20);
        expect(rolled).toBeGreaterThanOrEqual(expMin);
        expect(rolled).toBeLessThanOrEqual(expMax);
      }
    }

    const wcGuide = getSkillGuide('woodcutting');
    const oakEntry = wcGuide.entries.find((e) => e.name === 'Oak Tree');
    const birchEntry = wcGuide.entries.find((e) => e.name === 'Silver Birch');
    const ashenEntry = wcGuide.entries.find((e) => e.name === 'Ashen Ironwood');
    expect(oakEntry?.detail).toContain('1 Oak Log per tree');
    expect(birchEntry?.detail).toContain('2–3 Silver Birch Logs per tree');
    expect(ashenEntry?.detail).toContain('7–10 Ashen Ironwood Logs per tree');
  });

  it('produces stackable Charred Food (burnt_food) in 1 bag slot with Learning XP and burnt haul telemetry when dishes burn', async () => {
    const store = new MemoryCharacterStore();
    // Low RNG (0.05) triggers cooking burn on Lv.1 Grilled Silver Perch (~38% burn at Valenhold Hearth)!
    const world = new GameWorld(store, () => 0.05);
    const msgs: ServerMessage[] = [];
    const chef = await world.addPlayer('SmokyChef', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    chef.skills.cooking.level = 1;
    chef.skills.cooking.xp = 0;

    const bakeryFire = INTERIOR_BLUEPRINTS.valenhold_bakery.map.resourceNodes!.find((n) => n.kind === 'campfire')!;
    chef.zoneId = 'valenhold_bakery';
    chef.x = bakeryFire.x;
    chef.y = bakeryFire.y + 1;
    chef.inventory.push(createItemInstance('raw_perch', { id: 'bp1', quantity: 1 }));
    chef.inventory.push(createItemInstance('raw_perch', { id: 'bp2', quantity: 1 }));
    chef.inventory.push(createItemInstance('oak_log', { id: 'bl1', quantity: 1 }));
    chef.inventory.push(createItemInstance('oak_log', { id: 'bl2', quantity: 1 }));
    const grilledBefore = chef.inventory
      .filter((i) => i.templateId === 'grilled_perch')
      .reduce((sum, i) => sum + i.quantity, 0);

    msgs.length = 0;
    let t = 2000;
    world.handleMessage(chef.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 2 }, t);
    expect(chef.activeSkill).toBe('cooking');

    for (let step = 0; step < 6 && chef.activeSkill === 'cooking' && typeof chef.skillAnimUntil === 'number'; step++) {
      t = chef.skillAnimUntil + 25;
      world.tick(t);
    }

    expect(chef.activeSkill).toBeNull();
    const grilledAfter = chef.inventory
      .filter((i) => i.templateId === 'grilled_perch')
      .reduce((sum, i) => sum + i.quantity, 0);
    expect(grilledAfter).toBe(grilledBefore);
    // Both burns stack cleanly into 1 single Charred Food slot (zero bag clutter!)
    const burntSlots = chef.inventory.filter((i) => i.templateId === 'burnt_food');
    expect(burntSlots).toHaveLength(1);
    expect(burntSlots[0].quantity).toBe(2);
    expect(burntSlots[0].name).toBe('Charred Food');
    expect(chef.skills.cooking.xp).toBeGreaterThan(0);

    const burntHauls = msgs.filter(
      (m): m is Extract<ServerMessage, { type: 'skill_haul' }> =>
        m.type === 'skill_haul' && m.haul.skill === 'cooking' && (m.haul.burntQuantity ?? 0) > 0
    );
    expect(burntHauls).toHaveLength(2);
  });
});
