import { describe, expect, it } from 'vitest';
import {
  createNewPlayer,
  ensureDailyBountiesState,
  ensureTownBoardState,
  GameWorld,
  getTownBoardDailyOfferings,
  getTrackedQuestIds,
  makeBoardTrackId,
  makeBountyTrackId,
  makeTownBoardContractKey,
  MAX_TRACKED_QUESTS,
  MemoryCharacterStore,
  normalizeLoadedPlayer,
  OVERWORLD_BLUEPRINTS,
  SLAYER_TRACK_ID,
  type ServerMessage
} from '@lutik/shared';

describe('Multi-Quest & Daily Objective Tracker (up to 4 slots)', () => {
  it('auto-tracks accepted Town Board daily contracts, enforces the 4-slot cap, supports focus & single unpin, and auto-prunes on claim/abandon', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.42);
    const nowMs = Date.UTC(2026, 11, 28, 12, 0, 0);
    const messages: ServerMessage[] = [];
    const hero = await world.addPlayer('DailyGrinder', 'knight', (m) => messages.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    hero.level = 12;
    hero.zoneId = 'valenhold';
    const boardNpc = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'board_valenhold')!;
    hero.x = boardNpc.x;
    hero.y = boardNpc.y + 1;
    // Clear starter main story pin so we can test all 4 slots cleanly from scratch
    hero.pinnedQuestId = null;
    hero.pinnedQuestIds = [];

    const tb = ensureTownBoardState(hero.townBoard, nowMs);
    const offerings = getTownBoardDailyOfferings('board_valenhold', tb.dateKey);
    expect(offerings.length).toBeGreaterThanOrEqual(3);

    // 1. Accept 3 daily contracts from Valenhold Quest Board -> all 3 auto-track on HUD!
    for (let i = 0; i < 3; i++) {
      world.handleMessage(
        hero.id,
        { type: 'board_accept_contract', boardId: 'board_valenhold', contractId: offerings[i].id },
        nowMs + i * 10
      );
    }
    const key0 = makeTownBoardContractKey(tb.dateKey, 'board_valenhold', offerings[0].id);
    const key1 = makeTownBoardContractKey(tb.dateKey, 'board_valenhold', offerings[1].id);
    const key2 = makeTownBoardContractKey(tb.dateKey, 'board_valenhold', offerings[2].id);
    expect(getTrackedQuestIds(hero)).toEqual([
      makeBoardTrackId(key0),
      makeBoardTrackId(key1),
      makeBoardTrackId(key2)
    ]);
    expect(hero.pinnedQuestId).toBe(makeBoardTrackId(key0));

    // 2. Pin an active Slayer task into slot 4 -> now full at 4/4!
    hero.slayerTask = {
      monsterTemplateId: 'wild_boar',
      monsterName: 'Wild Boar',
      zoneId: 'meadows',
      zoneName: 'Whispering Meadows',
      required: 10,
      killed: 3,
      assignedAt: nowMs
    };
    world.handleMessage(hero.id, { type: 'pin_quest', questId: SLAYER_TRACK_ID }, nowMs + 100);
    expect(getTrackedQuestIds(hero)).toHaveLength(MAX_TRACKED_QUESTS);
    expect(getTrackedQuestIds(hero)[3]).toBe(SLAYER_TRACK_ID);

    // 3. Attempting to pin a 5th entry (a Daily Bounty) is rejected cleanly with a warning toast
    hero.dailyBounties = ensureDailyBountiesState(hero.dailyBounties, nowMs);
    const firstBountyId = hero.dailyBounties.tasks[0].id;
    messages.length = 0;
    world.handleMessage(
      hero.id,
      { type: 'pin_quest', questId: makeBountyTrackId(firstBountyId) },
      nowMs + 150
    );
    expect(getTrackedQuestIds(hero)).toHaveLength(MAX_TRACKED_QUESTS);
    expect(getTrackedQuestIds(hero)).not.toContain(makeBountyTrackId(firstBountyId));
    expect(
      messages.some((m) => m.type === 'toast' && m.tone === 'warning' && m.text.includes('4/4'))
    ).toBe(true);

    // 4. Focus slot 3 (Slayer) -> promotes to lead slot 0 (pinnedQuestId) without dropping the other 3
    world.handleMessage(
      hero.id,
      { type: 'pin_quest', questId: SLAYER_TRACK_ID, action: 'focus' },
      nowMs + 200
    );
    expect(hero.pinnedQuestId).toBe(SLAYER_TRACK_ID);
    expect(getTrackedQuestIds(hero)).toEqual([
      SLAYER_TRACK_ID,
      makeBoardTrackId(key0),
      makeBoardTrackId(key1),
      makeBoardTrackId(key2)
    ]);

    // 5. Unpin just contract #1 -> drops only that slot, leaving 3/4, now Daily Bounty fits into slot 4!
    world.handleMessage(
      hero.id,
      { type: 'pin_quest', questId: makeBoardTrackId(key1), action: 'unpin' },
      nowMs + 250
    );
    expect(getTrackedQuestIds(hero)).toEqual([
      SLAYER_TRACK_ID,
      makeBoardTrackId(key0),
      makeBoardTrackId(key2)
    ]);
    world.handleMessage(
      hero.id,
      { type: 'pin_quest', questId: makeBountyTrackId(firstBountyId) },
      nowMs + 300
    );
    expect(getTrackedQuestIds(hero)).toContain(makeBountyTrackId(firstBountyId));

    // 6. Claiming contract #0 and abandoning contract #2 auto-removes both from the tracker
    const c0 = hero.townBoard!.activeContracts.find((c) => c.id === key0)!;
    c0.progress = c0.target;
    world.handleMessage(
      hero.id,
      { type: 'board_claim_contract', boardId: 'board_valenhold', contractId: offerings[0].id },
      nowMs + 350
    );
    expect(getTrackedQuestIds(hero)).not.toContain(makeBoardTrackId(key0));

    world.handleMessage(
      hero.id,
      { type: 'board_abandon_contract', contractId: key2 },
      nowMs + 400
    );
    expect(getTrackedQuestIds(hero)).not.toContain(makeBoardTrackId(key2));
    expect(getTrackedQuestIds(hero)).toEqual([SLAYER_TRACK_ID, makeBountyTrackId(firstBountyId)]);
  });

  it('migrates legacy single pinnedQuestId saves cleanly into pinnedQuestIds and prunes retired quests during normalization', () => {
    const legacy = createNewPlayer('OldSave', 'ranger', { skipTutorial: true });
    legacy.pinnedQuestId = 'quest_osrs_missing_grain_ledger';
    delete legacy.pinnedQuestIds;

    const normalized = normalizeLoadedPlayer(legacy);
    expect(normalized.pinnedQuestIds).toEqual(['quest_osrs_missing_grain_ledger']);
    expect(normalized.pinnedQuestId).toBe('quest_osrs_missing_grain_ledger');

    // Retired legacy MSQ pin auto-prunes cleanly on load
    const retiredLegacy = createNewPlayer('RetiredSave', 'ranger', { skipTutorial: true });
    retiredLegacy.pinnedQuestId = 'quest_msq_01_valenhold_call';
    delete retiredLegacy.pinnedQuestIds;
    const pruned = normalizeLoadedPlayer(retiredLegacy);
    expect(pruned.pinnedQuestIds).toEqual([]);
    expect(pruned.pinnedQuestId).toBeNull();
  });
});
