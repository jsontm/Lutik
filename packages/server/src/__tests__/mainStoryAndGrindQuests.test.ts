import { describe, expect, it } from 'vitest';
import {
  applyQuestEvent,
  buildNpcDialogue,
  buildServiceFirstMeetingDialogue,
  createItemInstance,
  GameWorld,
  generateId,
  getNpcQuestMarkerDetail,
  getQuestProgress,
  getQuestStatus,
  INTERIOR_BLUEPRINTS,
  isQuestRetired,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  QUEST_DEFINITIONS,
  QUEST_LIST,
  STARTER_MAIN_STORY_QUEST_ID,
  type ServerMessage
} from '@lutik/shared';

describe('Era 1 Open Valenhold Arrival, De-Chaptered Adventures & Task Board Migration', () => {
  it('lands tutorial skippers openly at Valenhold Haven with zero forced arrival/tour quests and Bram warm non-quest greeting', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1);
    const msgs: ServerMessage[] = [];

    // 1. Mid-tutorial skip from Starfall Isle -> lands openly in Valenhold (no forced Ch. 1 or tour quest!)
    const skipHero = await world.addPlayer('SkipStory', 'knight', (m) => msgs.push(m), { startOnTutorial: true });
    expect(isQuestRetired(STARTER_MAIN_STORY_QUEST_ID)).toBe(true);
    expect(getQuestStatus(skipHero, STARTER_MAIN_STORY_QUEST_ID)).toBe('not_started');

    world.handleMessage(skipHero.id, { type: 'tutorial_skip' }, 1000);
    expect(skipHero.zoneId).toBe('valenhold');
    expect(getQuestStatus(skipHero, STARTER_MAIN_STORY_QUEST_ID)).toBe('not_started');
    expect(skipHero.pinnedQuestId).toBeNull();

    // Bram has no forced MSQ/tour rail (only his optional Novice Farming unlock quest) and keeps a warm first-meeting greeting!
    const bram = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_merchant')!;
    const bramDlg = buildNpcDialogue(skipHero, bram);
    expect(bramDlg?.choices.every((c) => c.questId !== STARTER_MAIN_STORY_QUEST_ID)).toBe(true);
    expect(bramDlg?.choices.some((c) => c.questId === 'quest_unlock_farming')).toBe(true);
    const bramWelcome = buildServiceFirstMeetingDialogue(skipHero, bram);
    expect(bramWelcome).not.toBeNull();
    expect(bramWelcome!.introBeats?.[0]?.text).toContain('SkipStory');

    // 2. Creation-time skipTutorial -> also lands openly in Valenhold with no forced pinned quest
    const createdSkipped = await world.addPlayer('InstantHero', 'ranger', () => {}, {
      startOnTutorial: true,
      skipTutorial: true
    });
    expect(createdSkipped.zoneId).toBe('valenhold');
    expect(getQuestStatus(createdSkipped, STARTER_MAIN_STORY_QUEST_ID)).toBe('not_started');
    expect(createdSkipped.pinnedQuestId).toBeNull();
  });

  it('runs the de-chaptered Era 1 & Era 2 adventures cleanly (Tempered Steel & Briar Fangs -> Goblin Warband -> Trial of the Sunken Sanctum)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('CampaignHero', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    hero.gold = 2000;
    hero.inventory.push(createItemInstance('starlight_stone', { id: generateId(), quantity: 10 }));

    let t = 2000;
    const talkTo = (npcId: string, action: 'accept_quest' | 'advance_quest', questId: string, zoneId: string) => {
      const bp = OVERWORLD_BLUEPRINTS[zoneId] ?? INTERIOR_BLUEPRINTS[zoneId];
      const npc = bp.map.npcs.find((n) => n.id === npcId)!;
      expect(npc, `Missing NPC ${npcId} in ${zoneId}`).toBeTruthy();
      hero.zoneId = zoneId;
      hero.x = npc.x;
      hero.y = npc.y + 1;
      t += 100;
      world.handleMessage(hero.id, { type: 'quest_dialogue_action', npcId, action, questId }, t);
    };

    // === ERA 1 ADVENTURE: Tempered Steel & Briar Fangs (de-chaptered standalone adventure at Lv. 6, no retired prerequisites!) ===
    expect(QUEST_DEFINITIONS.quest_msq_03_forge_and_fang.storyLine).toBe('side');
    hero.level = Math.max(hero.level, 6);
    talkTo('npc_blacksmith', 'accept_quest', 'quest_msq_03_forge_and_fang', 'valenhold_forge');
    expect(getQuestProgress(hero, 'quest_msq_03_forge_and_fang').stage).toBe(0);

    // Upgrade equipped weapon at Orin's Forge -> advances stage 0 ('temper_gear') to stage 1 ('enter_briarwood')!
    const weaponId = hero.equipment.weapon!.id;
    t += 100;
    world.handleMessage(hero.id, { type: 'upgrade_item', itemId: weaponId, useSafeCharm: false }, t);
    expect(hero.equipment.weapon!.upgradeLevel).toBe(1);
    expect(getQuestProgress(hero, 'quest_msq_03_forge_and_fang').stage).toBe(1);

    // Enter Briarwood Thicket & defeat 25 monsters
    applyQuestEvent(hero, { kind: 'zone_entered', zoneId: 'briarwood_thicket' });
    expect(getQuestProgress(hero, 'quest_msq_03_forge_and_fang').stage).toBe(2);
    for (let i = 0; i < 25; i++) {
      applyQuestEvent(hero, { kind: 'monster_kill', monsterTemplateId: 'timber_wolf', zoneId: 'briarwood_thicket' });
    }
    expect(getQuestProgress(hero, 'quest_msq_03_forge_and_fang').stage).toBe(3);

    talkTo('npc_slayer', 'advance_quest', 'quest_msq_03_forge_and_fang', 'valenhold');
    expect(getQuestStatus(hero, 'quest_msq_03_forge_and_fang')).toBe('completed');

    // === ERA 2 ADVENTURE: Breaking the Goblin Warband ===
    hero.level = Math.max(hero.level, 20);
    talkTo('npc_slayer', 'accept_quest', 'quest_msq_04_goblin_front', 'valenhold');
    for (let i = 0; i < 35; i++) {
      applyQuestEvent(hero, { kind: 'monster_kill', monsterTemplateId: 'goblin_raider', zoneId: 'goblin_outpost' });
    }
    expect(getQuestProgress(hero, 'quest_msq_04_goblin_front').stage).toBe(1);
    hero.questItems = [
      ...(hero.questItems ?? []),
      {
        id: 'quest_stolen_supply_crate',
        templateId: 'quest_stolen_supply_crate',
        questId: 'quest_msq_04_goblin_front',
        name: 'Valenhold Supply Crate',
        description: 'Crate',
        icon: 'log',
        quantity: 6
      }
    ];
    talkTo('npc_merchant', 'advance_quest', 'quest_msq_04_goblin_front', 'valenhold');
    expect(getQuestStatus(hero, 'quest_msq_04_goblin_front')).toBe('completed');

    // === ERA 2 FINALE: Trial of the Sunken Sanctum ===
    hero.level = Math.max(hero.level, 28);
    talkTo('npc_pq', 'accept_quest', 'quest_msq_05_crypt_expedition', 'valenhold');
    for (let i = 0; i < 30; i++) {
      applyQuestEvent(hero, { kind: 'monster_kill', monsterTemplateId: 'skeleton_swordsman', zoneId: 'sunken_catacombs' });
    }
    expect(getQuestProgress(hero, 'quest_msq_05_crypt_expedition').stage).toBe(1);

    // Wrong PQ does not complete Sunken Sanctum objective; right PQ ('sunken_sanctum') advances to stage 2!
    applyQuestEvent(hero, { kind: 'pq_completed', pqId: 'sunlit_temple' });
    expect(getQuestProgress(hero, 'quest_msq_05_crypt_expedition').stage).toBe(1);
    applyQuestEvent(hero, { kind: 'pq_completed', pqId: 'sunken_sanctum' });
    expect(getQuestProgress(hero, 'quest_msq_05_crypt_expedition').stage).toBe(2);

    talkTo('npc_pq', 'advance_quest', 'quest_msq_05_crypt_expedition', 'valenhold');
    expect(getQuestStatus(hero, 'quest_msq_05_crypt_expedition')).toBe('completed');
    expect(hero.inventory.some((i) => i.templateId === 'pq_guardian_ring')).toBe(true);
  });

  it('retires legacy Hunt quests off QUEST_LIST and hosts repeatable & local work cleanly on Town Task Boards', async () => {
    expect(isQuestRetired('quest_side_meadow_slime_cull')).toBe(true);
    expect(QUEST_LIST.some((q) => q.isGrindHunt)).toBe(false);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1);
    const hero = await world.addPlayer('BoardHero', 'ranger', () => {});

    const board = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'board_valenhold')!;
    hero.x = board.x;
    hero.y = board.y + 1;

    // Accept Bram's East-Gate Slime Patrol Local Request directly on Valenhold Task Board
    world.handleMessage(
      hero.id,
      { type: 'board_accept_contract', boardId: 'board_valenhold', contractId: 'vh_req_east_gate_slimes' },
      1000
    );
    expect(hero.townBoard?.activeContracts.some((c) => c.templateId === 'vh_req_east_gate_slimes' && c.isLocalRequest)).toBe(true);
  });

  it('keeps Valenhold merchants & Task Boards free of retired MSQ/Hunt quest markers while surfacing active OSRS quests', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1);
    const hero = await world.addPlayer('MarkerHero', 'knight', () => {}, {
      startOnTutorial: true,
      skipTutorial: true
    });

    // Bram has NO forced Ch. 1 MSQ or Hunt clutter on arrival (only his optional Novice Farming unlock quest!)
    expect(getNpcQuestMarkerDetail(hero, 'npc_merchant')).toEqual({
      kind: 'available',
      storyLine: 'side',
      questId: 'quest_unlock_farming'
    });

    // Valenhold Task Board has NO legacy Hunt quest marker (Local Requests & Dailies live in the Board UI)
    expect(getNpcQuestMarkerDetail(hero, 'board_valenhold')).toBeNull();

    // Active Era 1 OSRS quest givers carry clean 'available' adventure markers!
    expect(getNpcQuestMarkerDetail(hero, 'npc_baker_hilda')).toEqual({
      kind: 'available',
      storyLine: 'side',
      questId: 'quest_osrs_missing_grain_ledger'
    });
    expect(getNpcQuestMarkerDetail(hero, 'npc_librarian')).toEqual({
      kind: 'available',
      storyLine: 'side',
      questId: 'quest_osrs_whispers_in_stacks'
    });
  });
});
