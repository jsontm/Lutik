import { describe, expect, it } from 'vitest';
import {
  buildNpcDialogue,
  buildQuestAcceptConversation,
  buildQuestStageConversation,
  buildServiceFirstMeetingDialogue,
  createNewPlayer,
  GameWorld,
  MemoryCharacterStore,
  NPC_CHARACTER_SCRIPTS,
  OVERWORLD_BLUEPRINTS,
  INTERIOR_BLUEPRINTS,
  TUTORIAL_ISLAND_BLUEPRINT,
  isBoxWalkable,
  QUEST_CONVERSATION_SCRIPTS,
  QUEST_LIST,
  type ServerMessage
} from '@lutik/shared';

describe('Two-Sided RPG NPC Conversations, First-Meeting Intros & Ch. 1–5 Story Dialogues', () => {
  it('hydrates personalized hero name & class across Valenhold first-meeting intros and Ch. 1–5 story dialogues', () => {
    const hero = createNewPlayer('Pooh', 'knight', { startOnTutorial: true, skipTutorial: true });
    const bram = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_merchant')!;
    expect(bram).toBeDefined();

    // First meeting with Bram includes personal intro beats with real player reply options + Ch. 1 story conversation
    const dlg = buildNpcDialogue(hero, bram);
    expect(dlg).not.toBeNull();
    expect(dlg!.isFirstMeeting).toBe(true);
    expect(dlg!.introBeats?.length).toBeGreaterThanOrEqual(1);
    expect(dlg!.introBeats![0].text).toContain('Pooh');
    expect(dlg!.introBeats![0].replies?.length).toBeGreaterThanOrEqual(2);
    expect(dlg!.chatBeats?.length).toBeGreaterThanOrEqual(1);

    // Ch. 1 Stage 0 (meet_bram) carries a two-sided interactive story conversation
    const ch1Choice = dlg!.choices.find((c) => c.action === 'advance_quest' && c.questId === 'quest_msq_01_valenhold_call');
    expect(ch1Choice).toBeDefined();
    expect(ch1Choice!.conversation?.length).toBeGreaterThanOrEqual(1);
    expect(ch1Choice!.conversation![0].text).toContain('Pooh');
    expect(ch1Choice!.conversation![0].replies?.length).toBeGreaterThanOrEqual(2);

    // Chat option is offered alongside Shop & Quests
    const chatChoice = dlg!.choices.find((c) => c.action === 'chat');
    expect(chatChoice).toBeDefined();
    expect(chatChoice!.conversation?.length).toBeGreaterThanOrEqual(1);

    // Every registered Valenhold / Heartland NPC script has valid non-empty intros & casual chat
    expect(Object.keys(NPC_CHARACTER_SCRIPTS).length).toBeGreaterThanOrEqual(16);
    for (const [npcId, script] of Object.entries(NPC_CHARACTER_SCRIPTS)) {
      expect(script.firstMeeting.length, `${npcId} intro missing`).toBeGreaterThanOrEqual(1);
      expect(script.firstMeeting[0].replies?.length ?? 0, `${npcId} intro needs player replies`).toBeGreaterThanOrEqual(2);
      expect(script.casualChat.length, `${npcId} casual chat missing`).toBeGreaterThanOrEqual(1);
    }
    expect(Object.keys(QUEST_CONVERSATION_SCRIPTS).length).toBeGreaterThanOrEqual(10);
  });

  it('persists mark_npc_met, turns hero toward the NPC, and attaches firstMeetingDialogue on first-time service NPC visits without breaking npc_open', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store);
    const msgs: ServerMessage[] = [];
    const player = await world.addPlayer('HeroOne', 'wizard', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });

    // 1. Meet Bram for the first time (standing west of Bram -> hero should turn right!)
    const bram = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_merchant')!;
    player.x = bram.x - 1;
    player.y = bram.y;
    player.dir = 'left';
    msgs.length = 0;

    world.handleMessage(player.id, { type: 'interact_npc', npcId: bram.id }, 1000);
    expect(player.dir).toBe('right');

    const firstDlg = msgs.find((m) => m.type === 'npc_dialogue');
    expect(firstDlg && firstDlg.type === 'npc_dialogue' && firstDlg.payload.isFirstMeeting).toBe(true);

    // Mark Bram met -> saved on player.metNpcIds -> repeat visit skips intro beats cleanly!
    world.handleMessage(player.id, { type: 'mark_npc_met', npcId: bram.id }, 1100);
    expect(player.metNpcIds).toContain(bram.id);

    msgs.length = 0;
    world.handleMessage(player.id, { type: 'interact_npc', npcId: bram.id }, 1200);
    const secondDlg = msgs.find((m) => m.type === 'npc_dialogue');
    expect(secondDlg && secondDlg.type === 'npc_dialogue' && secondDlg.payload.isFirstMeeting).toBe(false);
    expect(secondDlg && secondDlg.type === 'npc_dialogue' && secondDlg.payload.introBeats).toBeUndefined();

    // 2. Service-only NPC (Clerk Aurelia at Grand Exchange): emits BOTH npc_open AND firstMeetingDialogue on first visit!
    const aurelia = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_exchange')!;
    player.x = aurelia.x;
    player.y = aurelia.y + 1;
    msgs.length = 0;

    world.handleMessage(player.id, { type: 'interact_npc', npcId: aurelia.id }, 1400);
    expect(player.dir).toBe('up');
    const openMsg = msgs.find((m) => m.type === 'npc_open');
    expect(openMsg && openMsg.type === 'npc_open').toBe(true);
    if (openMsg && openMsg.type === 'npc_open') {
      expect(openMsg.firstMeetingDialogue?.isFirstMeeting).toBe(true);
      expect(openMsg.firstMeetingDialogue?.autoOpenService).toBe(true);
      expect(openMsg.firstMeetingDialogue?.introBeats?.[0].text).toContain('HeroOne');
    }

    // After marking Aurelia met, repeat visit opens Grand Exchange directly with no firstMeetingDialogue!
    world.handleMessage(player.id, { type: 'mark_npc_met', npcId: aurelia.id }, 1500);
    msgs.length = 0;
    world.handleMessage(player.id, { type: 'interact_npc', npcId: aurelia.id }, 1600);
    const repeatOpen = msgs.find((m) => m.type === 'npc_open');
    expect(repeatOpen && repeatOpen.type === 'npc_open' && repeatOpen.firstMeetingDialogue).toBeUndefined();

    // Also verify Vaultkeeper Cedric standalone service dialogue helper
    const cedric = INTERIOR_BLUEPRINTS.valenhold_bank.map.npcs.find((n) => n.id === 'npc_banker')!;
    const cedricIntro = buildServiceFirstMeetingDialogue(player, cedric);
    expect(cedricIntro?.isFirstMeeting).toBe(true);
    expect(cedricIntro?.introBeats?.[0].text).toContain('Vaultkeeper Cedric');
  });

  it('guarantees rich two-sided dialogue when starting, working through, advancing, and completing ALL 30 quests (including Line & Lure)', () => {
    const hero = createNewPlayer('Pooh', 'knight', { startOnTutorial: true, skipTutorial: true });
    hero.metNpcIds = ['npc_angler', 'npc_merchant'];

    // 1. Line & Lure at Old Barnaby: Start Quest MUST carry interactive two-sided dialogue explaining what is needed!
    const barnaby = OVERWORLD_BLUEPRINTS.mirrorlake.map.npcs.find((n) => n.id === 'npc_angler')!;
    const barnabyDlg = buildNpcDialogue(hero, barnaby);
    expect(barnabyDlg).not.toBeNull();
    const startLure = barnabyDlg!.choices.find((c) => c.action === 'accept_quest' && c.questId === 'quest_line_and_lure');
    expect(startLure).toBeDefined();
    expect(startLure!.conversation?.length).toBeGreaterThanOrEqual(1);
    expect(startLure!.conversation![0].text).toContain('Pooh');
    expect(startLure!.conversation![0].text).toContain('Emerald Slimes');
    expect(startLure!.conversation![0].replies?.length).toBeGreaterThanOrEqual(2);

    // 2. While working through Line & Lure (stage 0: 1/12 slimes), Barnaby offers an interactive mid-quest check-in conversation!
    hero.quests = hero.quests ?? {};
    hero.quests.quest_line_and_lure = { status: 'in_progress', stage: 0, counters: { slimes: 1 } };
    const progressDlg = buildNpcDialogue(hero, barnaby);
    const askLure = progressDlg!.choices.find((c) => c.action === 'chat' && c.id === 'prog_quest_line_and_lure');
    expect(askLure).toBeDefined();
    expect(askLure!.conversation?.some((b) => b.speaker === 'player')).toBe(true);
    expect(askLure!.conversation?.some((b) => b.speaker === 'npc' && b.text.includes('1/12'))).toBe(true);

    // 3. Stage 1 (Bram waxed twine) & Stage 2 (Barnaby final turn-in) both have full 2-sided exchanges!
    hero.quests.quest_line_and_lure = { status: 'in_progress', stage: 1, counters: {} };
    const bram = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_merchant')!;
    const bramLure = buildNpcDialogue(hero, bram)!.choices.find(
      (c) => c.action === 'advance_quest' && c.questId === 'quest_line_and_lure'
    );
    expect(bramLure?.conversation?.some((b) => b.speaker === 'player')).toBe(true);
    expect(bramLure?.conversation?.some((b) => b.speaker === 'npc')).toBe(true);

    hero.quests.quest_line_and_lure = { status: 'in_progress', stage: 2, counters: {} };
    const turnInLure = buildNpcDialogue(hero, barnaby)!.choices.find(
      (c) => c.action === 'advance_quest' && c.questId === 'quest_line_and_lure'
    );
    expect(turnInLure?.conversation?.some((b) => b.speaker === 'player')).toBe(true);
    expect(turnInLure?.conversation?.some((b) => b.speaker === 'npc' && (b.replies?.length ?? 0) >= 2)).toBe(true);

    // 4. Exhaustive guarantee across ALL 30 quests in QUEST_LIST: 100% HANDCRAFTED (zero generic fallback needed!)
    expect(Object.keys(NPC_CHARACTER_SCRIPTS).length).toBeGreaterThanOrEqual(18);
    expect(QUEST_LIST.length).toBeGreaterThanOrEqual(30);
    for (const quest of QUEST_LIST) {
      expect(QUEST_CONVERSATION_SCRIPTS[`accept:${quest.id}`], `Missing handcrafted accept script for ${quest.id}`).toBeDefined();
      const acceptBeats = buildQuestAcceptConversation(hero, quest);
      expect(acceptBeats.length, `Missing accept dialogue for ${quest.id}`).toBeGreaterThanOrEqual(1);
      expect(acceptBeats[0].replies?.length ?? 0, `Missing player reply on accept for ${quest.id}`).toBeGreaterThanOrEqual(1);

      for (let i = 0; i < quest.stages.length; i++) {
        const stage = quest.stages[i];
        if (stage.objective.kind === 'talk_npc' || stage.objective.kind === 'deliver_item') {
          expect(
            QUEST_CONVERSATION_SCRIPTS[`stage:${quest.id}:${stage.id}`],
            `Missing handcrafted stage script for ${quest.id}:${stage.id}`
          ).toBeDefined();
          const isFinal = i >= quest.stages.length - 1;
          const stageBeats = buildQuestStageConversation(hero, quest, stage, isFinal);
          expect(stageBeats.length, `Missing stage dialogue for ${quest.id}:${stage.id}`).toBeGreaterThanOrEqual(1);
          const hasHeroVoice = stageBeats.some((b) => b.speaker === 'player' || (b.replies?.length ?? 0) > 0);
          const hasNpcVoice = stageBeats.some((b) => b.speaker === 'npc');
          expect(hasHeroVoice, `Missing hero voice/replies for ${quest.id}:${stage.id}`).toBe(true);
          expect(hasNpcVoice, `Missing NPC line for ${quest.id}:${stage.id}`).toBe(true);
        }
      }
    }
  });

  it('weaves active ready quest steps directly into first-meeting intro replies and prevents duplicate healer popups', async () => {
    const hero = createNewPlayer('Pooh', 'knight', { startOnTutorial: true, skipTutorial: true });
    hero.metNpcIds = [];
    hero.quests = {
      quest_msq_02_tools_of_trade: { status: 'in_progress', stage: 0, counters: {} }
    };

    // First time meeting Old Barnaby while on Ch. 2 "Tools of the Trade" (stage 0: meet_barnaby)
    const barnaby = OVERWORLD_BLUEPRINTS.mirrorlake.map.npcs.find((n) => n.id === 'npc_angler')!;
    const dlg = buildNpcDialogue(hero, barnaby);
    expect(dlg).not.toBeNull();
    expect(dlg!.isFirstMeeting).toBe(true);
    const introReplies = dlg!.introBeats?.[0]?.replies ?? [];
    expect(introReplies.length).toBeGreaterThanOrEqual(2);

    // First reply is the chained Main Story quest reply pointing directly to the matching choice!
    const chained = introReplies[0];
    expect(chained.tone).toBe('turnin');
    expect(chained.badge).toBe('Main Story');
    expect(chained.followUpChoiceId).toBe('adv_quest_msq_02_tools_of_trade_meet_barnaby');
    const targetChoice = dlg!.choices.find((c) => c.id === chained.followUpChoiceId);
    expect(targetChoice?.action).toBe('advance_quest');
    expect(targetChoice?.badge).toContain('Tools of the Realm');
    expect(targetChoice?.conversation?.length).toBeGreaterThanOrEqual(2);

    // Casual first-meeting intro reply still remains available below the quest reply
    expect(introReplies.some((r) => !r.followUpChoiceId && r.playerLine.length > 0)).toBe(true);

    // Healer first-meeting (Sister Elara) without quests does NOT autoOpenService again after healing
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store);
    const msgs: ServerMessage[] = [];
    const traveler = await world.addPlayer('HealerGuest', 'ranger', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    traveler.metNpcIds = [];
    traveler.quests = {
      quest_msq_01_valenhold_call: { status: 'in_progress', stage: 0, counters: {} }
    };
    const elara = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_healer')!;
    traveler.x = elara.x;
    traveler.y = elara.y + 1;
    msgs.length = 0;

    world.handleMessage(traveler.id, { type: 'interact_npc', npcId: elara.id }, 2000);
    const healerDlg = msgs.find((m) => m.type === 'npc_dialogue');
    expect(healerDlg && healerDlg.type === 'npc_dialogue').toBe(true);
    if (healerDlg && healerDlg.type === 'npc_dialogue') {
      expect(healerDlg.payload.isFirstMeeting).toBe(true);
      expect(healerDlg.payload.autoOpenService).toBe(false);
      expect(healerDlg.payload.choices.every((c) => c.action === 'close')).toBe(true);
    }
  });

  it("features Barnaby's Boathouse with Dockhand Finn, interactive back-and-forth choices on every Ch. 2 stage, and live Driftwood Rod fishing", async () => {
    // 1. Barnaby's Boathouse interior & bidirectional Mirrorlake doorway portals are valid & walkable
    const mirrorlake = OVERWORLD_BLUEPRINTS.mirrorlake.map;
    const boathouse = INTERIOR_BLUEPRINTS.mirrorlake_boathouse?.map;
    expect(boathouse).toBeDefined();
    expect(isBoxWalkable(boathouse!, boathouse!.spawnX, boathouse!.spawnY)).toBe(true);
    const enterPortal = mirrorlake.portals.find((p) => p.targetZoneId === 'mirrorlake_boathouse');
    const exitPortal = boathouse!.portals.find((p) => p.targetZoneId === 'mirrorlake');
    expect(enterPortal).toBeDefined();
    expect(exitPortal).toBeDefined();
    expect(isBoxWalkable(mirrorlake, exitPortal!.targetX, exitPortal!.targetY)).toBe(true);

    const finn = boathouse!.npcs.find((n) => n.id === 'npc_finn_boathouse');
    expect(finn).toBeDefined();
    expect(NPC_CHARACTER_SCRIPTS.npc_finn_boathouse?.firstMeeting.length).toBeGreaterThanOrEqual(1);
    expect(NPC_CHARACTER_SCRIPTS.npc_finn_boathouse?.casualChat.length).toBeGreaterThanOrEqual(1);

    // 2. Every single talk/deliver stage of Ch. 2 has real interactive back-and-forth choices (no flat 2-line wiki dumps!)
    const ch2 = QUEST_LIST.find((q) => q.id === 'quest_msq_02_tools_of_trade')!;
    const hero = createNewPlayer('Helios', 'knight', { startOnTutorial: true, skipTutorial: true });
    const interactiveStages = ch2.stages.filter(
      (s) => s.objective.kind === 'talk_npc' || s.objective.kind === 'deliver_item'
    );
    expect(interactiveStages.length).toBe(8);
    for (let i = 0; i < ch2.stages.length; i++) {
      const stage = ch2.stages[i];
      if (stage.objective.kind !== 'talk_npc' && stage.objective.kind !== 'deliver_item') continue;
      const beats = buildQuestStageConversation(hero, ch2, stage, i >= ch2.stages.length - 1);
      const replyCount = beats.reduce((sum, b) => sum + (b.replies?.length ?? 0), 0);
      expect(replyCount, `Ch. 2 stage ${stage.id} must have >= 2 player dialogue choices`).toBeGreaterThanOrEqual(2);
    }

    // 3. End-to-end Mirrorlake flow: Barnaby -> Finn inside Boathouse -> auto-belts Driftwood Rod -> live Rod Pool cast works immediately!
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const player = await world.addPlayer('Helios', 'knight', (m) => msgs.push(m));
    player.quests = {
      quest_msq_01_valenhold_call: { status: 'completed', stage: 3, counters: {} },
      quest_msq_02_tools_of_trade: { status: 'in_progress', stage: 0, counters: {} }
    };
    player.discoveredZones = ['valenhold', 'mirrorlake'];

    // Talk to Barnaby on Mirrorlake Pier
    world.handleMessage(player.id, { type: 'fast_travel', targetZoneId: 'mirrorlake' }, 1000);
    const barnaby = mirrorlake.npcs.find((n) => n.id === 'npc_angler')!;
    player.x = barnaby.x;
    player.y = barnaby.y + 1;
    world.handleMessage(
      player.id,
      { type: 'quest_dialogue_action', npcId: 'npc_angler', action: 'advance_quest', questId: 'quest_msq_02_tools_of_trade' },
      1100
    );
    expect(player.quests.quest_msq_02_tools_of_trade.stage).toBe(1);

    // Step through Barnaby's Boathouse door and talk to Dockhand Finn -> receives Barnaby's Driftwood Rod on Tool Belt!
    player.x = enterPortal!.x;
    player.y = enterPortal!.y;
    world.handleMessage(player.id, { type: 'use_portal', portalId: enterPortal!.id }, 1200);
    expect(player.zoneId).toBe('mirrorlake_boathouse');
    player.x = finn!.x;
    player.y = finn!.y + 1;
    world.handleMessage(
      player.id,
      { type: 'quest_dialogue_action', npcId: 'npc_finn_boathouse', action: 'advance_quest', questId: 'quest_msq_02_tools_of_trade' },
      1300
    );
    expect(player.toolBelt?.fish_rod?.templateId).toBe('barnaby_driftwood_rod');
    expect(player.quests.quest_msq_02_tools_of_trade.stage).toBe(2);

    // Exit back onto Mirrorlake Shores and cast at East Pier Rod Pool right away using Barnaby's Driftwood Rod!
    player.x = exitPortal!.x;
    player.y = exitPortal!.y;
    world.handleMessage(player.id, { type: 'use_portal', portalId: exitPortal!.id }, 1400);
    expect(player.zoneId).toBe('mirrorlake');
    player.x = 20;
    player.y = 10;
    msgs.length = 0;
    world.handleMessage(player.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_1' }, 1500);
    const fishStart = msgs.find((m) => m.type === 'fishing_start');
    expect(fishStart && fishStart.type === 'fishing_start' && fishStart.session.toolTemplateId).toBe('barnaby_driftwood_rod');
  });

  it('provides session-memory continuations, topic-specific reactions, progression-aware chats, zero duplicate sibling replies, and zero stale quest numbers', () => {
    const hero = createNewPlayer('Helios', 'knight', { startOnTutorial: true, skipTutorial: true });
    hero.metNpcIds = [];

    // 1. Bram on first meeting: menu has afterIntroGreeting different from cold greeting, AND Ch. 1 has topicContinuations for 'town' vs 'work'!
    const bram = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_merchant')!;
    const bramDlg = buildNpcDialogue(hero, bram)!;
    expect(bramDlg.afterIntroGreeting).toBeTruthy();
    expect(bramDlg.afterIntroGreeting).not.toBe(bramDlg.greeting);
    const bramCh1 = bramDlg.choices.find((c) => c.action === 'advance_quest' && c.questId === 'quest_msq_01_valenhold_call')!;
    expect(bramCh1.continuationConversation?.length).toBeGreaterThanOrEqual(1);
    expect(bramCh1.continuationConversation![0].text).not.toBe(bramCh1.conversation![0].text);
    expect(bramCh1.topicContinuations?.town?.[0].text).toBeTruthy();
    expect(bramCh1.topicContinuations?.work?.[0].text).toBeTruthy();
    expect(bramCh1.topicContinuations!.town[0].text).not.toBe(bramCh1.topicContinuations!.work[0].text);

    // 2. Old Barnaby on first meeting with Line & Lure available: weaves accept_quest cleanly AND reacts distinctly to 'fish' vs 'cook'!
    const barnaby = OVERWORLD_BLUEPRINTS.mirrorlake.map.npcs.find((n) => n.id === 'npc_angler')!;
    const barnabyDlg = buildNpcDialogue(hero, barnaby)!;
    expect(barnabyDlg.introBeats?.[0].replies?.[0].tone).toBe('quest');
    expect(barnabyDlg.introBeats?.[0].replies?.[0].followUpChoiceId).toBe('acc_quest_line_and_lure');
    const lureChoice = barnabyDlg.choices.find((c) => c.id === 'acc_quest_line_and_lure')!;
    expect(lureChoice.topicContinuations?.fish?.[0].text).toBeTruthy();
    expect(lureChoice.topicContinuations?.cook?.[0].text).toBeTruthy();
    expect(lureChoice.topicContinuations!.fish[0].text).not.toBe(lureChoice.topicContinuations!.cook[0].text);
    expect(lureChoice.topicContinuations!.cook[0].text.toLowerCase()).toContain('hearth');

    // 3. Progression-aware casual chats update once Main Story chapters are completed!
    const earlyChatText = bramDlg.chatBeats?.[0]?.text ?? '';
    const progressedHero = createNewPlayer('Helios', 'knight', { startOnTutorial: true, skipTutorial: true });
    progressedHero.quests = {
      ...(progressedHero.quests ?? {}),
      quest_msq_01_valenhold_call: { status: 'completed', stage: 6 },
      quest_msq_04_goblin_front: { status: 'completed', stage: 2 }
    };
    const laterDlg = buildNpcDialogue(progressedHero, bram);
    if (laterDlg?.chatBeats?.[0]) {
      expect(laterDlg.chatBeats[0].text).not.toBe(earlyChatText);
    }

    // 4. Audit EVERY NPC script and EVERY quest script: ZERO duplicate sibling npcReaction strings!
    const checkBeatsUniqueReactions = (label: string, beats: Array<{ replies?: Array<{ npcReaction: string }> }>) => {
      for (const beat of beats) {
        if (!beat.replies || beat.replies.length < 2) continue;
        const reactions = beat.replies.map((r) => r.npcReaction.trim()).filter(Boolean);
        const unique = new Set(reactions);
        expect(unique.size, `${label} has duplicate sibling npcReaction`).toBe(reactions.length);
      }
    };
    for (const [npcId, script] of Object.entries(NPC_CHARACTER_SCRIPTS)) {
      checkBeatsUniqueReactions(`npc:${npcId}:firstMeeting`, script.firstMeeting);
      checkBeatsUniqueReactions(`npc:${npcId}:casualChat`, script.casualChat);
    }
    for (const [key, beats] of Object.entries(QUEST_CONVERSATION_SCRIPTS)) {
      checkBeatsUniqueReactions(`quest:${key}`, beats);
    }
    // Even the synthetic fallback for unknown quests must produce distinct sibling reactions
    const fallbackBeats = buildQuestAcceptConversation(hero, {
      id: 'synthetic_test_quest',
      name: 'Test Errand',
      acceptDialogue: { greeting: 'Need a quick hand.', acceptedReply: 'Go knock it out!' },
      stages: [{ objectiveLabel: 'Gather 3 apples' }]
    });
    checkBeatsUniqueReactions('fallback_accept', fallbackBeats);

    // 5. Anti-staleness regression audit across Era 1, Job Trials, and Frontier quests
    const flatten = (key: string) =>
      (QUEST_CONVERSATION_SCRIPTS[key] ?? [])
        .flatMap((b) => [b.text, ...(b.replies?.flatMap((r) => [r.label, r.playerLine, r.npcReaction, r.npcFollowUp ?? '']) ?? [])])
        .join(' ');

    expect(flatten('stage:quest_msq_01_valenhold_call:deliver_gel_elara')).toContain('6');
    expect(flatten('stage:quest_msq_01_valenhold_call:deliver_gel_elara')).not.toContain('3 fresh Meadow Slime Cores');
    expect(flatten('accept:quest_msq_03_forge_and_fang')).toContain('25');
    expect(flatten('accept:quest_msq_03_forge_and_fang')).not.toContain('8 frenzied');
    expect(flatten('accept:quest_msq_04_goblin_front')).toContain('35');
    expect(flatten('accept:quest_msq_04_goblin_front')).toContain('6');
    expect(flatten('accept:quest_first_job_trial')).toContain('Briarwood Thicket');
    expect(flatten('accept:quest_first_job_trial')).not.toContain('Ashen Ruins');
    expect(flatten('accept:quest_second_job_trial')).toContain('Goblin Outpost');
    expect(flatten('accept:quest_second_job_trial')).toContain('Sunken Catacombs');
    expect(flatten('accept:quest_second_job_trial')).not.toContain('Sunscorched Dunes');
    expect(flatten('accept:quest_goblin_raiders')).toContain('Cutthroat Bandana');
    expect(flatten('accept:quest_goblin_raiders')).not.toContain('Briarstalker Hood');
    expect(flatten('accept:quest_side_meadow_slime_cull')).toContain('25');
    expect(flatten('accept:quest_side_boar_tusk_bounty')).toContain('30');
    expect(flatten('accept:quest_side_boar_tusk_bounty')).toContain('10');
    expect(flatten('accept:quest_side_briarwood_purge')).toContain('40');
    expect(flatten('accept:quest_side_goblin_warfront_cull')).toContain('50');
    expect(flatten('accept:quest_side_catacomb_crusade')).toContain('60');
    expect(flatten('stage:quest_msq_03_forge_and_fang:report_vex')).toContain('Chapter 5');
    expect(flatten('stage:quest_msq_04_goblin_front:deliver_crates_bram')).toContain('Sunken Sanctum');
    expect(flatten('stage:quest_msq_05_crypt_expedition:report_lyra_msq')).toContain('Abyssal Archlich');
  });

  it('adapts Valenhold intros/tour for tutorial skippers and acknowledges Ch. 2 field tools on Guild tool quests', () => {
    const skipper = createNewPlayer('SkipRunner', 'knight', { startOnTutorial: true, skipTutorial: true });
    skipper.metNpcIds = [];

    const bram = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_merchant')!;
    const lyra = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_pq')!;
    const orin = INTERIOR_BLUEPRINTS.valenhold_forge.map.npcs.find((n) => n.id === 'npc_blacksmith')!;

    const bramSkipDlg = buildNpcDialogue(skipper, bram)!;
    expect(bramSkipDlg.introBeats?.[0]?.text.toLowerCase()).not.toContain('salt spray');

    const lyraSkipDlg = buildNpcDialogue(skipper, lyra)!;
    expect(lyraSkipDlg.introBeats?.[0]?.text).not.toContain('Elder Lyra');
    const tourSkipChoice = lyraSkipDlg.choices.find((c) => c.id === 'acc_quest_valenhold_grand_tour')!;
    expect(tourSkipChoice.conversation?.[0]?.text).not.toContain('Elder Lyra');

    skipper.quests = {
      ...(skipper.quests ?? {}),
      quest_valenhold_grand_tour: { status: 'in_progress', stage: 2, counters: {} }
    };
    const orinTourSkip = buildNpcDialogue(skipper, orin)!;
    const orinStep = orinTourSkip.choices.find((c) => c.questId === 'quest_valenhold_grand_tour')!;
    expect(orinStep.conversation?.map((b) => b.text).join(' ')).not.toContain('Bramwell');

    // Starfall graduate still receives warm Elder Lyra & Bramwell callbacks
    const grad = createNewPlayer('StarGrad', 'knight', { startOnTutorial: true });
    grad.tutorial = { completed: true, skipped: false, step: 'depart' };
    grad.metNpcIds = [];
    const lyraGradDlg = buildNpcDialogue(grad, lyra)!;
    expect(lyraGradDlg.introBeats?.[0]?.text).toContain('Elder Lyra');

    // Ch. 2 field tools are explicitly acknowledged when offering Line & Lure, Woodsman's Edge, and Pick & Spark
    const ch2Hero = createNewPlayer('Surveyor', 'ranger', { startOnTutorial: true, skipTutorial: true });
    ch2Hero.quests = { quest_msq_02_tools_of_trade: { status: 'completed', stage: 11 } };
    const barnaby = OVERWORLD_BLUEPRINTS.mirrorlake.map.npcs.find((n) => n.id === 'npc_angler')!;
    const rowan = OVERWORLD_BLUEPRINTS.whisperwood.map.npcs.find((n) => n.id === 'npc_woodsman')!;
    const torin = OVERWORLD_BLUEPRINTS.ironpeak.map.npcs.find((n) => n.id === 'npc_miner')!;

    const lureAfterCh2 = buildNpcDialogue(ch2Hero, barnaby)!.choices.find((c) => c.id === 'acc_quest_line_and_lure')!;
    expect(lureAfterCh2.conversation?.[0]?.text).toContain('Driftwood Rod');
    expect(lureAfterCh2.continuationConversation?.[0]?.text).toContain('Driftwood Rod');

    const woodAfterCh2 = buildNpcDialogue(ch2Hero, rowan)!.choices.find((c) => c.id === 'acc_quest_woodsmans_edge')!;
    expect(woodAfterCh2.conversation?.[0]?.text).toContain('Field Hatchet');

    const pickAfterCh2 = buildNpcDialogue(ch2Hero, torin)!.choices.find((c) => c.id === 'acc_quest_pick_and_spark')!;
    expect(pickAfterCh2.conversation?.[0]?.text).toContain('Prospector Pick');
  });

  it('keeps NPC quest-accept dialogue choices concise without text reward walls in choice.hint', () => {
    const hero = createNewPlayer('GarrickRecruit', 'knight', { startOnTutorial: true });
    hero.quests = {
      quest_tut_01_awakening: { status: 'completed', stage: 2 }
    };
    const garrick = TUTORIAL_ISLAND_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_captain')!;
    const dlg = buildNpcDialogue(hero, garrick);
    expect(dlg).not.toBeNull();
    const acceptChoice = dlg!.choices.find((c) => c.action === 'accept_quest');
    expect(acceptChoice).toBeDefined();
    expect(acceptChoice!.label).toBe('Begin Combat Training');
    expect(acceptChoice!.hint).toBeUndefined();
  });

  it('gives Starfall Ch. 1–6 grounded storm-recovery & crop-protection stories with zero stale potion/quickslot copy', () => {
    const flattenScript = (key: string) =>
      (QUEST_CONVERSATION_SCRIPTS[key] ?? [])
        .flatMap((b) => [b.text, ...(b.replies?.flatMap((r) => [r.label, r.playerLine, r.npcReaction, r.npcFollowUp ?? '']) ?? [])])
        .join(' ');

    // Ch. 1 Lyra no longer references removed Crimson Potions
    expect(flattenScript('stage:quest_tut_01_awakening:report_lyra_gear')).not.toContain('Crimson Potions');

    // Ch. 2 Garrick grounds Tidepool Cove in the Dawnrunner's stranded supply casks
    expect(flattenScript('accept:quest_tut_02_training_yard').toLowerCase()).toContain('supply casks');

    // Ch. 3 Pip teaches Food Quickslot (Q) — never stale "Q or E"
    expect(flattenScript('stage:quest_tut_03_grove_survival:meet_cook_pip')).toContain('Quickslot (Q)');
    expect(flattenScript('stage:quest_tut_03_grove_survival:meet_cook_pip')).not.toContain('Q or E');

    // Ch. 5 Mystic Talia has real crop-protection & cracked ward-stone stakes plus Herblore/MP(E)/Elixir(Bag)
    const ch5Accept = flattenScript('accept:quest_tut_05_herbs_and_runes');
    expect(ch5Accept).toContain('Sunleaf');
    expect(ch5Accept).toContain('ward-stones');
    expect(ch5Accept).toContain('Sapphire Mana Potions');
    expect(ch5Accept).toContain('Elixir of Might');
    expect(ch5Accept).not.toContain('Trial of Forged Bronze');

    const ch5Report = flattenScript('stage:quest_tut_05_herbs_and_runes:report_talia');
    expect(ch5Report).toContain('Sunleaf');
    expect(ch5Report).toContain('reef-fog');
    expect(ch5Report).toContain('violet chill');
    expect(ch5Report).not.toContain('Four armored Beetles and three Moss Wisps cleared');

    // Ch. 6 Voss ties into Talia's cleared fog, Harbor Town Square / Maren's Town Shop, Reef Hatchlings & stolen storm-sextant
    const ch6Accept = flattenScript('accept:quest_tut_06_harbor_trial');
    expect(ch6Accept).toContain('sextant');
    expect(ch6Accept).toContain('Shopkeeper Maren');
    expect(ch6Accept).toContain('Reef Hatchlings');
    const ch6Maren = flattenScript('stage:quest_tut_06_harbor_trial:visit_harbor_merchant');
    expect(ch6Maren).toContain('Reef-Washed Silver Goblet');
    expect(ch6Maren).toContain('Sell tab');
    expect(ch6Maren).toContain('Buyback');
  });
});


