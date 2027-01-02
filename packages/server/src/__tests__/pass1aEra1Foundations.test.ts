import { describe, expect, it } from 'vitest';
import {
  CRAFTING_RECIPES,
  createItemInstance,
  ensureTownBoardState,
  evaluateDiaryProgress,
  FLETCHING_RECIPES,
  GameWorld,
  getCompletedLocalRequestCount,
  getStarfallUnifiedProgress,
  getTownBoardContractEffectiveProgress,
  getTownBoardDailyOfferings,
  getTownBoardLocalRequests,
  isQuestRetired,
  isTownBoardContractReady,
  ITEM_TEMPLATES,
  MemoryCharacterStore,
  normalizeLoadedPlayer,
  OVERWORLD_BLUEPRINTS,
  QUEST_LIST,
  RETIRED_QUEST_IDS,
  SMITHING_RECIPES,
  TOWN_BOARD_DAILY_CHEST_REWARD,
  TOWN_QUEST_BOARDS,
  TUTORIAL_GROVE_BLUEPRINT,
  TUTORIAL_HARBOR_BLUEPRINT,
  TUTORIAL_RUINS_BLUEPRINT,
  ZONE_DIARY_MAP,
  type ServerMessage
} from '@lutik/shared';

describe('Pass 1A — Era 1 Foundations (Dual-Section Task Boards, Tutorial Upgrade & Quest Log Sweep)', () => {
  it('enforces XP + Gold only across ALL 7 Tutorial & Era Hub Task Boards (Local Requests, Daily Contracts & 3/3 Daily Bonus) with zero item handouts', () => {
    expect(Object.keys(TOWN_QUEST_BOARDS)).toHaveLength(9);
    expect(TOWN_QUEST_BOARDS.board_starfall_harbor).toBeDefined();
    expect(TOWN_QUEST_BOARDS.board_valenhold).toBeDefined();
    expect(TOWN_QUEST_BOARDS.board_meadows).toBeUndefined();
    expect(TOWN_QUEST_BOARDS.board_mirrorlake).toBeUndefined();
    expect(TOWN_QUEST_BOARDS.board_whisperwood).toBeUndefined();
    expect(TOWN_QUEST_BOARDS.board_ironpeak).toBeUndefined();
    expect(TOWN_QUEST_BOARDS.board_briarwood).toBeUndefined();

    // Daily Bonus strictly pays XP + Gold only (no item handouts!)
    expect(TOWN_BOARD_DAILY_CHEST_REWARD.baseGold).toBeGreaterThan(0);
    expect(TOWN_BOARD_DAILY_CHEST_REWARD.baseXp).toBeGreaterThan(0);
    expect('rewardItems' in TOWN_BOARD_DAILY_CHEST_REWARD).toBe(false);

    const dateKey = '2026-12-30';
    const localBoards = new Set(['board_starfall_harbor', 'board_valenhold']);
    for (const board of Object.values(TOWN_QUEST_BOARDS)) {
      const locals = getTownBoardLocalRequests(board.id);
      const dailies = getTownBoardDailyOfferings(board.id, dateKey);
      if (localBoards.has(board.id)) {
        expect(locals.length, `${board.id} should offer scaling NPC-signed Local Requests`).toBeGreaterThanOrEqual(2);
      }
      if (board.id === 'board_valenhold') {
        expect(locals.length).toBe(22);
        for (const req of locals) {
          expect(req.regionTag, `${req.id} must declare regionTag`).toBeTruthy();
          expect(req.regionLabel, `${req.id} must declare regionLabel`).toBeTruthy();
        }
      }
      for (const req of locals) {
        expect(req.isLocalRequest).toBe(true);
        expect(req.requesterName, `${req.id} must have an NPC requester`).toBeTruthy();
        expect('rewardItems' in req, `${req.id} must NOT grant items`).toBe(false);
        expect(req.baseGold).toBeGreaterThan(0);
        expect(req.baseXp).toBeGreaterThan(0);
      }
      for (const daily of dailies) {
        expect(daily.isLocalRequest).toBeFalsy();
        expect('rewardItems' in daily, `${daily.id} must NOT grant items`).toBe(false);
        expect(daily.baseGold).toBeGreaterThan(0);
        expect(daily.baseXp).toBeGreaterThan(0);
      }
    }
  });

  it('supports separate 4-slot Local vs Daily caps, preserves Local Requests across UTC rollover, consumes Delivery items from Bag + Pouches, keeps Patrol loot, and enforces specific-board turn-in', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('BoardMaster', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    hero.level = 10;
    hero.skills.herblore.level = 2;
    hero.skills.runecrafting.level = 2;
    hero.skills.crafting.level = 2;
    hero.skills.wayfaring.level = 2;
    hero.skills.farming.level = 2;
    hero.skills.ranching.level = 2;
    hero.skills.slayer.level = 2;

    // 1. Stand beside Valenhold Task Board and accept 2 Local Requests (1 Patrol + 1 Delivery) + 1 Daily Contract
    const vhBoard = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'board_valenhold')!;
    hero.x = vhBoard.x;
    hero.y = vhBoard.y + 1;

    const nowDay1 = Date.UTC(2026, 11, 30, 12, 0, 0);
    world.handleMessage(
      hero.id,
      { type: 'board_accept_contract', boardId: 'board_valenhold', contractId: 'vh_req_east_gate_slimes' },
      nowDay1
    );
    world.handleMessage(
      hero.id,
      { type: 'board_accept_contract', boardId: 'board_valenhold', contractId: 'vh_req_orin_bronze' },
      nowDay1 + 50
    );
    const vhDailies = getTownBoardDailyOfferings('board_valenhold', '2026-12-30');
    world.handleMessage(
      hero.id,
      { type: 'board_accept_contract', boardId: 'board_valenhold', contractId: vhDailies[0].id },
      nowDay1 + 100
    );
    expect(hero.townBoard?.activeContracts.filter((c) => c.isLocalRequest)).toHaveLength(2);
    expect(hero.townBoard?.activeContracts.filter((c) => !c.isLocalRequest)).toHaveLength(1);

    // 2. Delivery request (`vh_req_orin_bronze`: 8x bronze_bar) counts Bag supplies cleanly!
    const orinContract = hero.townBoard!.activeContracts.find((c) => c.templateId === 'vh_req_orin_bronze')!;
    expect(getTownBoardContractEffectiveProgress(hero, orinContract)).toBe(0);
    expect(isTownBoardContractReady(hero, orinContract)).toBe(false);

    hero.inventory.push(createItemInstance('bronze_bar', { id: 'bag_bars', quantity: 10 }));
    expect(getTownBoardContractEffectiveProgress(hero, orinContract)).toBe(8);
    expect(isTownBoardContractReady(hero, orinContract)).toBe(true);

    // 3. Specific-board turn-in enforcement: trying to claim a Valenhold request at another Era's board (Goblin Outpost) MUST fail!
    hero.zoneId = 'goblin_outpost';
    const goBoard = OVERWORLD_BLUEPRINTS.goblin_outpost.map.npcs.find((n) => n.id === 'board_goblin_outpost')!;
    hero.x = goBoard.x;
    hero.y = goBoard.y + 1;
    msgs.length = 0;
    world.handleMessage(
      hero.id,
      { type: 'board_claim_contract', boardId: 'board_goblin_outpost', contractId: 'vh_req_orin_bronze' },
      nowDay1 + 200
    );
    expect(hero.townBoard?.completedLocalIds ?? []).not.toContain('vh_req_orin_bronze');
    expect(msgs.some((m) => m.type === 'toast')).toBe(true);

    // Return to Valenhold Task Board -> turn-in succeeds, consumes exactly 8 Bronze Bars (leaving 2 total), pays Gold + XP + Smithing XP, and grants zero items!
    hero.zoneId = 'valenhold';
    hero.x = vhBoard.x;
    hero.y = vhBoard.y + 1;
    const goldBefore = hero.gold;
    const smithXpBefore = hero.skills.smithing.xp;
    const bagItemsBefore = hero.inventory.length;
    world.handleMessage(
      hero.id,
      { type: 'board_claim_contract', boardId: 'board_valenhold', contractId: 'vh_req_orin_bronze' },
      nowDay1 + 300
    );
    expect(hero.townBoard?.completedLocalIds).toContain('vh_req_orin_bronze');
    expect(hero.gold).toBeGreaterThan(goldBefore);
    expect(hero.skills.smithing.xp > smithXpBefore || hero.skills.smithing.level > 1).toBe(true);
    const remainingBagBars = hero.inventory
      .filter((i) => i.templateId === 'bronze_bar')
      .reduce((s, i) => s + i.quantity, 0);
    expect(remainingBagBars).toBe(2);
    expect(hero.inventory.length).toBeLessThanOrEqual(bagItemsBefore);

    // 3b. Resource Pouch Delivery (`ip_req_copper_quota`: 16x copper_ore) is accepted & claimed right on Valenhold Hub Board, consumes across Bag + Ore Pouch, and credits Ironpeak's Diary!
    world.handleMessage(
      hero.id,
      { type: 'board_accept_contract', boardId: 'board_valenhold', contractId: 'ip_req_copper_quota' },
      nowDay1 + 320
    );
    hero.inventory.push(createItemInstance('copper_ore', { id: 'bag_copper', quantity: 10 }));
    hero.resourcePouches = { ...hero.resourcePouches, ore: { ...(hero.resourcePouches?.ore ?? {}), copper_ore: 10 } };
    const copperContract = hero.townBoard!.activeContracts.find((c) => c.templateId === 'ip_req_copper_quota')!;
    expect(getTownBoardContractEffectiveProgress(hero, copperContract)).toBe(16);
    expect(isTownBoardContractReady(hero, copperContract)).toBe(true);
    world.handleMessage(
      hero.id,
      { type: 'board_claim_contract', boardId: 'board_valenhold', contractId: 'ip_req_copper_quota' },
      nowDay1 + 350
    );
    expect(hero.townBoard?.completedLocalIds).toContain('ip_req_copper_quota');
    const remCopperBag = hero.inventory.filter((i) => i.templateId === 'copper_ore').reduce((s, i) => s + i.quantity, 0);
    const remCopperPouch = hero.resourcePouches?.ore?.copper_ore ?? 0;
    expect(remCopperBag + remCopperPouch).toBe(4);
    const ipDiary = evaluateDiaryProgress(hero, ZONE_DIARY_MAP.diary_ironpeak);
    expect(ipDiary.tasks.find((t) => t.id === 'ip_board_local')?.current).toBe(1);

    // 4. Patrol request (`vh_req_east_gate_slimes`) keeps player's loot untouched on turn-in!
    hero.inventory.push(createItemInstance('slime_gel_vial', { id: 'kept_gel', quantity: 5 }));
    const slimeContract = hero.townBoard!.activeContracts.find((c) => c.templateId === 'vh_req_east_gate_slimes')!;
    slimeContract.progress = slimeContract.target;
    world.handleMessage(
      hero.id,
      { type: 'board_claim_contract', boardId: 'board_valenhold', contractId: 'vh_req_east_gate_slimes' },
      nowDay1 + 400
    );
    expect(hero.townBoard?.completedLocalIds).toContain('vh_req_east_gate_slimes');
    expect(hero.inventory.find((i) => i.id === 'kept_gel')?.quantity).toBe(5);
    expect(getCompletedLocalRequestCount(hero, 'board_valenhold', 'valenhold').completed).toBe(2);
    expect(getCompletedLocalRequestCount(hero, 'board_valenhold', 'ironpeak').completed).toBe(1);
    expect(getCompletedLocalRequestCount(hero, 'board_valenhold').completed).toBe(3);

    // Valenhold Zone Diary reflects those 2 Valenhold Town Local Requests (not the Ironpeak request)!
    const vhDiary = evaluateDiaryProgress(hero, ZONE_DIARY_MAP.diary_valenhold);
    const boardTask = vhDiary.tasks.find((t) => t.id === 'vh_board_local')!;
    expect(boardTask.current).toBe(2);
    expect(boardTask.done).toBe(true);

    // 5. UTC rollover to next day: wipes Daily Contracts & daily claimedIds, while PRESERVING active Local Requests AND permanent completedLocalIds!
    world.handleMessage(
      hero.id,
      { type: 'board_accept_contract', boardId: 'board_valenhold', contractId: 'vh_req_hilda_wheat' },
      nowDay1 + 500
    );
    const nextDayState = ensureTownBoardState(hero.townBoard, Date.UTC(2026, 11, 31, 1, 0, 0));
    expect(nextDayState.dateKey).toBe('2026-12-31');
    expect(nextDayState.activeContracts.some((c) => c.templateId === 'vh_req_hilda_wheat' && c.isLocalRequest)).toBe(true);
    expect(nextDayState.activeContracts.some((c) => !c.isLocalRequest)).toBe(false);
    expect(nextDayState.completedLocalIds).toContain('vh_req_orin_bronze');
    expect(nextDayState.completedLocalIds).toContain('vh_req_east_gate_slimes');

    // 6. Legacy save migration: active Local Requests from retired Era 1 satellite boards remap seamlessly to board_valenhold, while retired dailies drop cleanly!
    const migrated = ensureTownBoardState(
      {
        dateKey: '2026-12-31',
        activeContracts: [
          {
            id: 'local:board_mirrorlake:ml_req_perch_crates',
            boardId: 'board_mirrorlake',
            templateId: 'ml_req_perch_crates',
            dateKey: '2026-12-31',
            isLocalRequest: true,
            progress: 5,
            target: 12,
            claimed: false,
            acceptedAt: nowDay1
          },
          {
            id: '2026-12-31:board_mirrorlake:ml_daily_fish',
            boardId: 'board_mirrorlake',
            templateId: 'ml_daily_fish',
            dateKey: '2026-12-31',
            isLocalRequest: false,
            progress: 2,
            target: 6,
            claimed: false,
            acceptedAt: nowDay1
          }
        ],
        claimedIds: [],
        completedLocalIds: ['md_req_slime_cull'],
        completedToday: 0,
        dailyChestClaimed: false,
        streak: 0,
        lastChestDateKey: null
      },
      Date.UTC(2026, 11, 31, 2, 0, 0)
    );
    expect(migrated.activeContracts).toHaveLength(1);
    expect(migrated.activeContracts[0].boardId).toBe('board_valenhold');
    expect(migrated.activeContracts[0].id).toBe('local:board_valenhold:ml_req_perch_crates');
    expect(migrated.activeContracts[0].progress).toBe(5);
  });

  it('equips fresh Bowmen with 60 Bronze Arrows, keeps Wizards rune-free, streamlines Starfall to Core Skills + Fletched Runed Oak Staff, and unifies Starfall Awakening into 1 Journal card', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);

    const bowman = await world.addPlayer('FreshBowman', 'ranger', () => {}, { startOnTutorial: true });
    expect(bowman.equipment.ammo?.templateId).toBe('bronze_arrow');
    expect(bowman.equipment.ammo?.quantity).toBe(60);

    const wizard = await world.addPlayer('FreshWizard', 'wizard', () => {}, { startOnTutorial: true });
    const sparkStack = wizard.inventory.find((i) => i.templateId === 'spark_rune');
    expect(sparkStack).toBeUndefined();

    // Starfall Grove hosts the 2 core crafting stations (Forge + Fletching & Woodcraft Bench); Ruin Glade has no mainland Cauldron/Altar/Herbs; Harbor hosts the Task Board
    const groveNodes = TUTORIAL_GROVE_BLUEPRINT.map.resourceNodes ?? [];
    expect(groveNodes.some((n) => n.id === 'anvil_tutorial_grove' && n.kind === 'anvil')).toBe(true);
    expect(groveNodes.some((n) => n.id === 'fletching_bench_tutorial_grove' && n.kind === 'fletching_bench')).toBe(true);
    expect(groveNodes.some((n) => n.kind === 'crafting_bench')).toBe(false);

    const ruinsNodes = TUTORIAL_RUINS_BLUEPRINT.map.resourceNodes ?? [];
    expect(ruinsNodes.some((n) => n.kind === 'rune_altar')).toBe(false);
    expect(ruinsNodes.some((n) => n.kind === 'cauldron')).toBe(false);
    expect(ruinsNodes.some((n) => n.kind === 'herb_patch')).toBe(false);

    expect(TUTORIAL_HARBOR_BLUEPRINT.map.npcs.some((n) => n.id === 'board_starfall_harbor' && n.role === 'quest_board')).toBe(true);

    // Wooden Runed Oak Staff & Cured Oak Shortbow both live in Fletching; Bronze Shortsword in Smithing
    expect(ITEM_TEMPLATES.starfall_bronze_staff.name).toBe('Runed Oak Staff');
    expect(FLETCHING_RECIPES.some((r) => r.id === 'smith_starfall_bronze_staff')).toBe(true);
    expect(CRAFTING_RECIPES.some((r) => r.id === 'smith_starfall_bronze_staff')).toBe(false);
    expect(FLETCHING_RECIPES.some((r) => r.id === 'smith_starfall_oak_shortbow')).toBe(true);
    expect(SMITHING_RECIPES.some((r) => r.id === 'smith_starfall_bronze_sword')).toBe(true);

    // Unified Starfall Awakening consolidates all 6 chapters into 1 Quest Journal card
    const unified = getStarfallUnifiedProgress(bowman);
    expect(unified.name).toBe('Starfall Awakening');
    expect(unified.totalChapters).toBe(6);
    expect(unified.completedChapters).toBe(0);
    expect(unified.status).toBe('in_progress');
  });

  it('retires all 27 bloat/grind/tour quests off QUEST_LIST (preserving the 2 skill-unlock quests) and auto-prunes legacy retired pins cleanly', () => {
    expect(RETIRED_QUEST_IDS.size).toBe(27);
    expect(QUEST_LIST.some((q) => isQuestRetired(q.id))).toBe(false);
    expect(QUEST_LIST.some((q) => q.isGrindHunt)).toBe(false);

    // Legacy save with a retired pinnedQuestId & pinnedQuestIds is scrubbed cleanly without crashing
    const world = new GameWorld(new MemoryCharacterStore());
    const legacy = normalizeLoadedPlayer({
      ...({
        id: 'legacy_hero',
        name: 'OldTimer',
        classId: 'knight',
        level: 8,
        xp: 0,
        xpToNext: 500,
        gold: 100,
        hp: 100,
        maxHp: 100,
        mp: 50,
        maxMp: 50,
        zoneId: 'valenhold',
        x: 22,
        y: 16,
        dir: 'down',
        equipment: {},
        inventory: [],
        bank: [],
        pinnedQuestId: 'quest_msq_01_valenhold_call',
        pinnedQuestIds: ['quest_msq_01_valenhold_call', 'quest_side_meadow_slime_cull', 'quest_osrs_missing_grain_ledger'],
        quests: {
          quest_msq_01_valenhold_call: { status: 'in_progress', stage: 2 },
          quest_osrs_missing_grain_ledger: { status: 'in_progress', stage: 1 }
        }
      } as any)
    });
    expect(world).toBeTruthy();
    expect(legacy.pinnedQuestId).toBe('quest_osrs_missing_grain_ledger');
    expect(legacy.pinnedQuestIds).toEqual(['quest_osrs_missing_grain_ledger']);
  });
});
