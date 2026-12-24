import { describe, expect, it } from 'vitest';
import {
  applyTownBoardEvent,
  ensureTownBoardState,
  findPath,
  GameWorld,
  getQuestStatus,
  getTownBoardDailyOfferings,
  getTownBoardReadyCount,
  isTileWalkable,
  MAX_ACTIVE_TOWN_BOARD_CONTRACTS,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  QUEST_LIST,
  TOWN_BOARD_DAILY_CHEST_TARGET,
  TOWN_BOARD_LIST,
  TOWN_QUEST_BOARDS,
  ZONE_METADATA,
  type ServerMessage
} from '@lutik/shared';

describe('Town Quest Boards — Regional Daily Contracts & Hunt Warrants', () => {
  it('places all 6 Town & Frontier Quest Boards on walkable, A*-reachable tiles synced with ZONE_METADATA', () => {
    expect(TOWN_BOARD_LIST.length).toBe(6);

    for (const board of TOWN_BOARD_LIST) {
      const bp = OVERWORLD_BLUEPRINTS[board.zoneId];
      expect(bp, `Missing blueprint for ${board.zoneId}`).toBeDefined();

      const npc = bp.map.npcs.find((n) => n.id === board.id && n.role === 'quest_board');
      expect(npc, `Missing quest_board NPC ${board.id} in ${board.zoneId}`).toBeDefined();
      expect(isTileWalkable(bp.map, npc!.x, npc!.y), `${board.id} must stand on walkable tile`).toBe(true);

      const path = findPath(bp.map, bp.map.spawnX, bp.map.spawnY, npc!.x, npc!.y);
      expect(path.length, `${board.id} must be reachable from zone spawn`).toBeGreaterThan(0);

      const meta = ZONE_METADATA[board.zoneId];
      expect(meta?.npcs.some((n) => n.id === board.id && n.role === 'quest_board')).toBe(true);

      // Every Town Quest Board hosts at least 1 permanent regional Hunt Warrant
      const boardHunts = QUEST_LIST.filter((q) => q.startNpcId === board.id && q.isGrindHunt);
      expect(boardHunts.length, `${board.id} should host at least 1 regional Hunt Quest`).toBeGreaterThanOrEqual(1);
    }
  });

  it('rotates 3 varied daily contracts per board per UTC day (1 combat, 1 trophy, 1 resource/commission)', () => {
    for (const board of TOWN_BOARD_LIST) {
      const dayA = getTownBoardDailyOfferings(board.id, '2026-12-23');
      expect(dayA.length).toBe(3);
      expect(dayA.map((c) => c.slot)).toEqual(['combat', 'trophy', 'resource']);
      expect(new Set(dayA.map((c) => c.id)).size).toBe(3);

      // Verify rotation changes offerings across a week of UTC dates
      const seenCombos = new Set<string>();
      for (let d = 1; d <= 14; d++) {
        const key = `2026-12-${String(d).padStart(2, '0')}`;
        const picks = getTownBoardDailyOfferings(board.id, key);
        seenCombos.add(picks.map((c) => c.id).join('|'));
      }
      expect(seenCombos.size, `${board.id} daily contracts should vary across days`).toBeGreaterThan(1);
    }
  });

  it('lightens town NPC quest clutter by keeping all bulk grind hunts on Town Quest Boards instead of character NPCs', () => {
    const grindHunts = QUEST_LIST.filter((q) => q.isGrindHunt);
    expect(grindHunts.length).toBeGreaterThanOrEqual(10);
    for (const hunt of grindHunts) {
      expect(
        Boolean(TOWN_QUEST_BOARDS[hunt.startNpcId]),
        `Hunt quest ${hunt.id} should be hosted on a Town Quest Board, not ${hunt.startNpcId}`
      ).toBe(true);
    }
  });

  it('supports end-to-end interacting, accepting daily contracts, live progress, claiming scaled rewards + skill XP, and 3/3 Daily Board Chest', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1); // deterministic low roll guarantees trophy drops
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('BoardHero', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });

    const fixedNow = Date.UTC(2026, 11, 23, 12, 0, 0);
    const boardNpc = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'board_valenhold')!;
    hero.x = boardNpc.x;
    hero.y = boardNpc.y + 1;

    // 1. Interacting with a Town Quest Board sends npc_open directly (no character dialogue popup)
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_npc', npcId: 'board_valenhold' }, fixedNow);
    expect(msgs.some((m) => m.type === 'npc_open' && m.npc.id === 'board_valenhold')).toBe(true);
    expect(msgs.some((m) => m.type === 'npc_dialogue')).toBe(false);

    // 2. Accept all 3 daily contracts posted on Valenhold Quest Board today
    const state = ensureTownBoardState(hero.townBoard, fixedNow);
    const offerings = getTownBoardDailyOfferings('board_valenhold', state.dateKey);
    expect(offerings.length).toBe(3);

    for (const tpl of offerings) {
      world.handleMessage(
        hero.id,
        { type: 'board_accept_contract', boardId: 'board_valenhold', contractId: tpl.id },
        fixedNow + 100
      );
    }
    expect(hero.townBoard!.activeContracts.length).toBe(3);

    // 3. Advance all 3 accepted contracts via matching combat, trophy & gathering/crafting events
    for (const tpl of offerings) {
      for (let i = 0; i < tpl.target + 2; i++) {
        if (tpl.kind === 'slay_monsters' || tpl.kind === 'lair_sweep' || tpl.kind === 'gather_trophy') {
          applyTownBoardEvent(
            hero,
            {
              kind: 'monster_kill',
              monsterTemplateId: tpl.monsterTemplateIds?.[0] ?? 'emerald_slime',
              zoneId: tpl.zoneIds?.[0] ?? 'meadows',
              rng: () => 0.1
            },
            fixedNow + 200
          );
        } else if (tpl.kind === 'gather_fish') {
          applyTownBoardEvent(hero, { kind: 'fish_caught', zoneId: tpl.zoneIds?.[0] ?? 'mirrorlake' }, fixedNow + 200);
        } else if (tpl.kind === 'chop_tree') {
          applyTownBoardEvent(hero, { kind: 'tree_chopped', zoneId: tpl.zoneIds?.[0] ?? 'whisperwood' }, fixedNow + 200);
        } else if (tpl.kind === 'mine_ore') {
          applyTownBoardEvent(hero, { kind: 'ore_mined', zoneId: tpl.zoneIds?.[0] ?? 'ironpeak' }, fixedNow + 200);
        } else if (tpl.kind === 'gather_herb') {
          applyTownBoardEvent(hero, { kind: 'herb_gathered', zoneId: tpl.zoneIds?.[0] ?? 'meadows' }, fixedNow + 200);
        } else if (tpl.kind === 'gather_essence') {
          applyTownBoardEvent(hero, { kind: 'essence_gathered', zoneId: tpl.zoneIds?.[0] ?? 'ironpeak_depths' }, fixedNow + 200);
        } else if (tpl.kind === 'cook_recipe') {
          applyTownBoardEvent(hero, { kind: 'recipe_cooked' }, fixedNow + 200);
        } else if (tpl.kind === 'smith_recipe') {
          applyTownBoardEvent(hero, { kind: 'item_smithed' }, fixedNow + 200);
        } else if (tpl.kind === 'brew_elixir') {
          applyTownBoardEvent(hero, { kind: 'elixir_brewed' }, fixedNow + 200);
        } else if (tpl.kind === 'craft_rune') {
          applyTownBoardEvent(hero, { kind: 'rune_crafted' }, fixedNow + 200);
        }
      }
    }

    const ready = getTownBoardReadyCount(hero, 'board_valenhold', fixedNow + 300);
    expect(ready.turninReady).toBe(3);

    // 4. Claim all 3 contracts at Valenhold Quest Board -> gold, XP, and completedToday reach 3/3!
    const goldBefore = hero.gold;
    for (const tpl of offerings) {
      world.handleMessage(
        hero.id,
        { type: 'board_claim_contract', boardId: 'board_valenhold', contractId: tpl.id },
        fixedNow + 400
      );
    }
    expect(hero.gold).toBeGreaterThan(goldBefore);
    expect(hero.townBoard!.activeContracts.length).toBe(0);
    expect(hero.townBoard!.completedToday).toBe(TOWN_BOARD_DAILY_CHEST_TARGET);
    expect(getTownBoardReadyCount(hero, 'board_valenhold', fixedNow + 450).chestReady).toBe(true);

    // 5. Claim the 3/3 Daily Town Board Bonus Chest -> streak increments + Starlight Stones & Waystone Runes awarded!
    const goldBeforeChest = hero.gold;
    world.handleMessage(hero.id, { type: 'board_claim_daily_chest' }, fixedNow + 500);
    expect(hero.townBoard!.dailyChestClaimed).toBe(true);
    expect(hero.townBoard!.streak).toBe(1);
    expect(hero.gold).toBeGreaterThan(goldBeforeChest);
    expect(hero.inventory.some((i) => i.templateId === 'starlight_stone')).toBe(true);
    expect(hero.inventory.some((i) => i.templateId === 'waystone_rune')).toBe(true);
  });

  it('enforces the active contract cap (4/4), supports abandoning contracts, and lets regional Hunt Warrants run directly from boards', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1);
    const hero = await world.addPlayer('CapHero', 'ranger', () => {});
    const fixedNow = Date.UTC(2026, 11, 23, 14, 0, 0);

    // Accept 3 from Valenhold Board
    const vhBoard = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'board_valenhold')!;
    hero.zoneId = 'valenhold';
    hero.x = vhBoard.x;
    hero.y = vhBoard.y + 1;
    const vhOfferings = getTownBoardDailyOfferings('board_valenhold', '2026-12-23');
    for (const tpl of vhOfferings) {
      world.handleMessage(hero.id, { type: 'board_accept_contract', boardId: 'board_valenhold', contractId: tpl.id }, fixedNow);
    }
    expect(hero.townBoard!.activeContracts.length).toBe(3);

    // Travel to Whispering Meadows Hunter Post: accept 1st (hits 4/4 cap), 2nd is blocked until abandoning one!
    const meadowsBoard = OVERWORLD_BLUEPRINTS.meadows.map.npcs.find((n) => n.id === 'board_meadows')!;
    hero.zoneId = 'meadows';
    hero.x = meadowsBoard.x;
    hero.y = meadowsBoard.y + 1;
    const meadowsOfferings = getTownBoardDailyOfferings('board_meadows', '2026-12-23');

    world.handleMessage(hero.id, { type: 'board_accept_contract', boardId: 'board_meadows', contractId: meadowsOfferings[0].id }, fixedNow + 10);
    expect(hero.townBoard!.activeContracts.length).toBe(MAX_ACTIVE_TOWN_BOARD_CONTRACTS);

    world.handleMessage(hero.id, { type: 'board_accept_contract', boardId: 'board_meadows', contractId: meadowsOfferings[1].id }, fixedNow + 20);
    expect(hero.townBoard!.activeContracts.length).toBe(MAX_ACTIVE_TOWN_BOARD_CONTRACTS);

    // Abandon one contract -> frees a slot immediately!
    const toAbandon = hero.townBoard!.activeContracts[0].id;
    world.handleMessage(hero.id, { type: 'board_abandon_contract', contractId: toAbandon }, fixedNow + 30);
    expect(hero.townBoard!.activeContracts.length).toBe(MAX_ACTIVE_TOWN_BOARD_CONTRACTS - 1);

    // Accept Meadows' permanent regional Hunt Warrant right from the board
    hero.level = Math.max(hero.level, 5);
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'board_meadows', action: 'accept_quest', questId: 'quest_side_boar_tusk_bounty' },
      fixedNow + 40
    );
    expect(getQuestStatus(hero, 'quest_side_boar_tusk_bounty')).toBe('in_progress');
  });
});
