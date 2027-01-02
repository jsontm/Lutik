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
  TUTORIAL_GROVE_BLUEPRINT,
  TUTORIAL_ISLAND_BLUEPRINT,
  isBoxWalkable,
  QUEST_CONTINUATION_OPENERS,
  QUEST_CONVERSATION_SCRIPTS,
  QUEST_LIST,
  type ServerMessage
} from '@lutik/shared';

describe('Two-Sided RPG NPC Conversations, First-Meeting Intros & Active Quest Dialogues', () => {
  it('hydrates personalized hero name & class across Valenhold first-meeting intros and active Era 1 story dialogues', () => {
    const hero = createNewPlayer('Pooh', 'knight', { startOnTutorial: true, skipTutorial: true });
    const bram = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_merchant')!;
    expect(bram).toBeDefined();

    // Pass 1A Open Valenhold Arrival: Bram offers a warm non-quest first-meeting service greeting (zero forced MSQ!)
    const bramWelcome = buildServiceFirstMeetingDialogue(hero, bram);
    expect(bramWelcome).not.toBeNull();
    expect(bramWelcome!.isFirstMeeting).toBe(true);
    expect(bramWelcome!.introBeats?.length).toBeGreaterThanOrEqual(1);
    expect(bramWelcome!.introBeats![0].text).toContain('Pooh');
    expect(bramWelcome!.introBeats![0].replies?.length).toBeGreaterThanOrEqual(2);

    // Active Era 1 OSRS quest giver (Baker Hilda in Hilda's Hearth & Bakery) carries rich personalized intro + accept conversation
    const hilda = INTERIOR_BLUEPRINTS.valenhold_bakery.map.npcs.find((n) => n.id === 'npc_baker_hilda')!;
    const dlg = buildNpcDialogue(hero, hilda);
    expect(dlg).not.toBeNull();
    expect(dlg!.isFirstMeeting).toBe(true);
    expect(dlg!.introBeats?.length).toBeGreaterThanOrEqual(1);
    expect(dlg!.introBeats![0].text).toContain('Pooh');
    expect(dlg!.introBeats![0].replies?.length).toBeGreaterThanOrEqual(2);
    expect(dlg!.chatBeats?.length).toBeGreaterThanOrEqual(1);

    const grainChoice = dlg!.choices.find((c) => c.action === 'accept_quest' && c.questId === 'quest_osrs_missing_grain_ledger');
    expect(grainChoice).toBeDefined();
    expect(grainChoice!.conversation?.length).toBeGreaterThanOrEqual(1);
    expect(grainChoice!.conversation![0].text).toContain('Pooh');
    expect(grainChoice!.conversation![0].replies?.length).toBeGreaterThanOrEqual(2);

    // Chat option is offered alongside Quests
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

    // 1. Meet Baker Hilda inside Hilda's Bakery (quest-offering NPC: standing west -> hero turns right & gets npc_dialogue firstMeeting!)
    player.zoneId = 'valenhold_bakery';
    const hilda = INTERIOR_BLUEPRINTS.valenhold_bakery.map.npcs.find((n) => n.id === 'npc_baker_hilda')!;
    player.x = hilda.x - 1;
    player.y = hilda.y;
    player.dir = 'left';
    msgs.length = 0;

    world.handleMessage(player.id, { type: 'interact_npc', npcId: hilda.id }, 1000);
    expect(player.dir).toBe('right');

    const firstDlg = msgs.find((m) => m.type === 'npc_dialogue');
    expect(firstDlg && firstDlg.type === 'npc_dialogue' && firstDlg.payload.isFirstMeeting).toBe(true);

    // Mark Hilda met -> saved on player.metNpcIds -> repeat visit skips intro beats cleanly!
    world.handleMessage(player.id, { type: 'mark_npc_met', npcId: hilda.id }, 1100);
    expect(player.metNpcIds).toContain(hilda.id);

    msgs.length = 0;
    world.handleMessage(player.id, { type: 'interact_npc', npcId: hilda.id }, 1200);
    const secondDlg = msgs.find((m) => m.type === 'npc_dialogue');
    expect(secondDlg && secondDlg.type === 'npc_dialogue' && secondDlg.payload.isFirstMeeting).toBe(false);
    expect(secondDlg && secondDlg.type === 'npc_dialogue' && secondDlg.payload.introBeats).toBeUndefined();

    // 2. Service NPCs (Bram & Clerk Aurelia): emit BOTH npc_open AND firstMeetingDialogue on first visit!
    player.zoneId = 'valenhold';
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

  it('guarantees rich two-sided dialogue when starting, working through, advancing, and completing ALL active quests in QUEST_LIST', () => {
    const hero = createNewPlayer('Pooh', 'knight', { startOnTutorial: true, skipTutorial: true });
    hero.level = 6;
    hero.metNpcIds = ['npc_baker_hilda', 'npc_blacksmith', 'npc_slayer'];

    // 1. Missing Grain Ledger at Baker Hilda: Start Quest MUST carry interactive two-sided dialogue!
    const hilda = INTERIOR_BLUEPRINTS.valenhold_bakery.map.npcs.find((n) => n.id === 'npc_baker_hilda')!;
    const hildaDlg = buildNpcDialogue(hero, hilda);
    expect(hildaDlg).not.toBeNull();
    const startLedger = hildaDlg!.choices.find((c) => c.action === 'accept_quest' && c.questId === 'quest_osrs_missing_grain_ledger');
    expect(startLedger).toBeDefined();
    expect(startLedger!.conversation?.length).toBeGreaterThanOrEqual(1);
    expect(startLedger!.conversation![0].text).toContain('Pooh');
    expect(startLedger!.conversation![0].replies?.length).toBeGreaterThanOrEqual(2);

    // 2. While working through Tempered Steel & Briar Fangs (stage 2: 3/25 Briarwood kills), Orin offers an interactive mid-quest check-in!
    const orin = INTERIOR_BLUEPRINTS.valenhold_forge.map.npcs.find((n) => n.id === 'npc_blacksmith')!;
    hero.quests = hero.quests ?? {};
    hero.quests.quest_msq_03_forge_and_fang = { status: 'in_progress', stage: 2, counters: { clear_briarwood: 3 } };
    const progressDlg = buildNpcDialogue(hero, orin);
    const askProgress = progressDlg!.choices.find((c) => c.action === 'chat' && c.id === 'prog_quest_msq_03_forge_and_fang');
    expect(askProgress).toBeDefined();
    expect(askProgress!.conversation?.some((b) => b.speaker === 'player')).toBe(true);
    expect(askProgress!.conversation?.some((b) => b.speaker === 'npc' && b.text.includes('3/25'))).toBe(true);

    // 3. Stage 3 (Vex final turn-in) carries full two-sided exchanges!
    hero.quests.quest_msq_03_forge_and_fang = { status: 'in_progress', stage: 3, counters: {} };
    const vex = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_slayer')!;
    const turnInVex = buildNpcDialogue(hero, vex)!.choices.find(
      (c) => c.action === 'advance_quest' && c.questId === 'quest_msq_03_forge_and_fang'
    );
    expect(turnInVex?.conversation?.some((b) => b.speaker === 'player')).toBe(true);
    expect(turnInVex?.conversation?.some((b) => b.speaker === 'npc' && (b.replies?.length ?? 0) >= 2)).toBe(true);

    // 4. Exhaustive guarantee across ALL 31 active quests in QUEST_LIST: 100% HANDCRAFTED (zero generic fallback needed!)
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
      quest_msq_03_forge_and_fang: { status: 'in_progress', stage: 3, counters: {} }
    };

    // First time meeting Slayer Master Vex while ready to turn in Tempered Steel & Briar Fangs (stage 3: report_vex)
    const vex = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_slayer')!;
    const dlg = buildNpcDialogue(hero, vex);
    expect(dlg).not.toBeNull();
    expect(dlg!.isFirstMeeting).toBe(true);
    const introReplies = dlg!.introBeats?.[0]?.replies ?? [];
    expect(introReplies.length).toBeGreaterThanOrEqual(2);

    // First reply is the chained turn-in reply pointing directly to the matching choice!
    const chained = introReplies[0];
    expect(chained.tone).toBe('turnin');
    expect(chained.followUpChoiceId).toBe('adv_quest_msq_03_forge_and_fang_report_vex');
    const targetChoice = dlg!.choices.find((c) => c.id === chained.followUpChoiceId);
    expect(targetChoice?.action).toBe('advance_quest');
    expect(targetChoice?.badge).toContain('Tempered Steel & Briar Fangs');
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
      quest_starlight_cove: { status: 'completed', stage: 3 }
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

  it("features Barnaby's Boathouse with Dockhand Finn, valid portals, and live Rod Pool fishing off Mirrorlake Pier", async () => {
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

    // 2. End-to-end Mirrorlake flow: enter Barnaby's Boathouse, exit to Mirrorlake Shores, buy wooden rod freely (no retired tool gate!), and cast live!
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const player = await world.addPlayer('Helios', 'knight', (m) => msgs.push(m));
    player.gold = 300;
    player.discoveredZones = ['valenhold', 'mirrorlake'];

    world.handleMessage(player.id, { type: 'fast_travel', targetZoneId: 'mirrorlake' }, 1000);
    // Enter and exit Barnaby's Boathouse cleanly
    player.x = enterPortal!.x;
    player.y = enterPortal!.y;
    world.handleMessage(player.id, { type: 'use_portal', portalId: enterPortal!.id }, 1200);
    expect(player.zoneId).toBe('mirrorlake_boathouse');

    player.x = exitPortal!.x;
    player.y = exitPortal!.y;
    world.handleMessage(player.id, { type: 'use_portal', portalId: exitPortal!.id }, 1400);
    expect(player.zoneId).toBe('mirrorlake');

    // Buy Ash Fishing Pole at Barnaby's shop & cast at East Pier Rod Pool right away!
    const barnaby = mirrorlake.npcs.find((n) => n.id === 'npc_angler')!;
    player.x = barnaby.x;
    player.y = barnaby.y + 1;
    world.handleMessage(player.id, { type: 'buy_item', templateId: 'wooden_fishing_pole' }, 1450);
    expect(player.inventory.some((i) => i.templateId === 'wooden_fishing_pole')).toBe(true);

    const rodSpot = mirrorlake.resourceNodes!.find((n) => n.id === 'fish_mirror_shallow_1')!;
    player.x = rodSpot.x - 1;
    player.y = rodSpot.y + 1;
    msgs.length = 0;
    world.handleMessage(player.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_1' }, 1500);
    const fishStart = msgs.find((m) => m.type === 'fishing_start');
    expect(fishStart && fishStart.type === 'fishing_start' && fishStart.session.toolTemplateId).toBe('wooden_fishing_pole');
  });

  it('provides session-memory continuations, topic-specific reactions, progression-aware chats, zero duplicate sibling replies, and zero stale quest numbers', () => {
    const hero = createNewPlayer('Helios', 'knight', { startOnTutorial: true, skipTutorial: true });
    hero.level = 5;
    hero.metNpcIds = [];

    // 1. Orin in Valenhold Forge on first meeting: has afterIntroGreeting different from cold greeting AND topicContinuations for 'smith' vs 'upgrade'!
    const orin = INTERIOR_BLUEPRINTS.valenhold_forge.map.npcs.find((n) => n.id === 'npc_blacksmith')!;
    const orinDlg = buildNpcDialogue(hero, orin)!;
    expect(orinDlg).not.toBeNull();
    expect(orinDlg.afterIntroGreeting).toBeTruthy();
    expect(orinDlg.afterIntroGreeting).not.toBe(orinDlg.greeting);
    const forgedChoice = orinDlg.choices.find((c) => c.action === 'accept_quest' && c.questId === 'quest_era1_forged_for_briar')!;
    expect(forgedChoice).toBeDefined();
    expect(forgedChoice.continuationConversation?.length).toBeGreaterThanOrEqual(1);
    expect(forgedChoice.continuationConversation![0].text).not.toBe(forgedChoice.conversation![0].text);
    expect(forgedChoice.topicContinuations?.smith?.[0].text).toBeTruthy();
    expect(forgedChoice.topicContinuations?.upgrade?.[0].text).toBeTruthy();
    expect(forgedChoice.topicContinuations!.smith[0].text).not.toBe(forgedChoice.topicContinuations!.upgrade[0].text);

    // 2. Starfall Reed on first meeting weaves accept_quest cleanly AND reacts distinctly to 'fish' vs 'cook' topics!
    const tutHero = createNewPlayer('Helios', 'knight', { startOnTutorial: true });
    tutHero.quests = {
      quest_tut_01_awakening: { status: 'completed', stage: 3 },
      quest_tut_02_training_yard: { status: 'completed', stage: 7 }
    };
    const reed = TUTORIAL_GROVE_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_angler')!;
    const reedDlg = buildNpcDialogue(tutHero, reed)!;
    expect(reedDlg.introBeats?.[0].replies?.[0].tone).toBe('quest');
    expect(reedDlg.introBeats?.[0].replies?.[0].followUpChoiceId).toBe('acc_quest_tut_03_grove_survival');

    // 3. Audit EVERY NPC script and EVERY quest script: ZERO duplicate sibling npcReaction strings!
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

    // 4. Anti-staleness regression audit across Era 1, Job Trials, and Frontier quests
    const flatten = (key: string) =>
      (QUEST_CONVERSATION_SCRIPTS[key] ?? [])
        .flatMap((b) => [b.text, ...(b.replies?.flatMap((r) => [r.label, r.playerLine, r.npcReaction, r.npcFollowUp ?? '']) ?? [])])
        .join(' ');

    expect(flatten('accept:quest_msq_03_forge_and_fang')).toContain('25');
    expect(flatten('accept:quest_msq_03_forge_and_fang')).not.toContain('8 frenzied');
    expect(flatten('accept:quest_msq_04_goblin_front')).toContain('35');
    expect(flatten('accept:quest_msq_04_goblin_front')).toContain('6');
    expect(flatten('accept:quest_first_job_trial')).toContain('Briarwood Thicket');
    expect(flatten('accept:quest_first_job_trial')).not.toContain('Ashen Ruins');
    expect(flatten('accept:quest_second_job_trial')).toContain('Goblin Outpost');
    expect(flatten('accept:quest_second_job_trial')).toContain('Sunken Catacombs');
    expect(flatten('accept:quest_second_job_trial')).not.toContain('Sunscorched Dunes');
    expect(flatten('stage:quest_msq_04_goblin_front:deliver_crates_bram')).toContain('Sunken Sanctum');
    expect(flatten('stage:quest_msq_05_crypt_expedition:report_lyra_msq')).toContain('Abyssal Archlich');
  });

  it('adapts Valenhold first-meeting intros for tutorial skippers vs Starfall graduates cleanly', () => {
    const skipper = createNewPlayer('SkipRunner', 'knight', { startOnTutorial: true, skipTutorial: true });
    skipper.metNpcIds = [];

    const bram = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_merchant')!;
    const lyra = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_pq')!;

    const bramSkipDlg = buildServiceFirstMeetingDialogue(skipper, bram)!;
    expect(bramSkipDlg).not.toBeNull();
    expect(bramSkipDlg.introBeats?.[0]?.text.toLowerCase()).not.toContain('salt spray');

    const lyraSkipDlg = buildServiceFirstMeetingDialogue(skipper, lyra)!;
    expect(lyraSkipDlg).not.toBeNull();
    expect(lyraSkipDlg.introBeats?.[0]?.text).not.toContain('Elder Lyra');

    // Starfall graduate still receives warm Elder Lyra callback
    const grad = createNewPlayer('StarGrad', 'knight', { startOnTutorial: true });
    grad.tutorial = { completed: true, skipped: false, step: 'depart' };
    grad.metNpcIds = [];
    const lyraGradDlg = buildServiceFirstMeetingDialogue(grad, lyra)!;
    expect(lyraGradDlg).not.toBeNull();
    expect(lyraGradDlg.introBeats?.[0]?.text).toContain('Elder Lyra');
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

  it('gives Starfall Ch. 1–6 grounded storm-recovery, 3-bench workshop & Harbor Task Board stories with zero stale potion/quickslot copy', () => {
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

    // Ch. 4 Bramwell explains the 2 core Starfall benches (Anvil & Fletching & Woodcraft Bench + wooden Runed Oak Staff)
    const ch4Bramwell = flattenScript('stage:quest_tut_04_copper_and_anvil:meet_smith_bramwell');
    expect(ch4Bramwell).toContain('Anvil');
    expect(ch4Bramwell).toContain('Fletching & Woodcraft Bench');
    expect(ch4Bramwell).toContain('Runed Oak Staff');

    // Ch. 5 Mystic Talia hands ready Sapphire Mana Potions & Elixir of Might for the Ruin Glade Proving Ground (Herblore & Enchanting unlock on mainland)
    const ch5Accept = flattenScript('accept:quest_tut_05_herbs_and_runes');
    expect(ch5Accept).toContain('ward-stones');
    expect(ch5Accept).toContain('Sapphire Mana Potions');
    expect(ch5Accept).toContain('Elixir of Might');
    expect(ch5Accept).toContain('Starfall Beetles');
    expect(ch5Accept).not.toContain('Trial of Forged Bronze');
    expect(ch5Accept).not.toContain('Runic Altar');

    const ch5Report = flattenScript('stage:quest_tut_05_herbs_and_runes:report_talia');
    expect(ch5Report).toContain('reef-fog');
    expect(ch5Report).toContain('Herbalist Maren');
    expect(ch5Report).toContain('Archmage Selene');
    expect(ch5Report).toContain('Clerk Pippa');
    expect(ch5Report).not.toContain('Four armored Beetles and three Moss Wisps cleared');

    // Ch. 6 Voss ties into Maren's Shop, Harbor Task Board & stolen storm-sextant
    const ch6Accept = flattenScript('accept:quest_tut_06_harbor_trial');
    expect(ch6Accept).toContain('sextant');
    expect(ch6Accept).toContain("Maren's Shop");
    expect(ch6Accept).toContain('Harbor Task Board');
    const ch6Maren = flattenScript('stage:quest_tut_06_harbor_trial:visit_harbor_merchant');
    expect(ch6Maren).toContain('Reef-Washed Silver Goblet');
    expect(ch6Maren).toContain('Sell tab');
    expect(ch6Maren).toContain('Buyback');
  });

  it('keeps first-meeting quest prompts spoiler-free with natural hero bridges, coherent continuations, and zero stale copy across all 38 quests', () => {
    const allNpcs = [
      ...Object.values(OVERWORLD_BLUEPRINTS).flatMap((z) => z.map.npcs),
      ...Object.values(INTERIOR_BLUEPRINTS).flatMap((z) => z.map.npcs),
      ...TUTORIAL_ISLAND_BLUEPRINT.map.npcs,
      ...TUTORIAL_GROVE_BLUEPRINT.map.npcs
    ];
    const npcById = new Map(allNpcs.map((n) => [n.id, n]));

    // 1. Audit EVERY active quest that starts from a real NPC with a first-meeting script
    for (const quest of QUEST_LIST) {
      const startNpcId =
        quest.startNpcId === 'npc_job_instructor' ? 'npc_instructor_knight' : quest.startNpcId;
      const npc = npcById.get(startNpcId);
      if (!npc || !NPC_CHARACTER_SCRIPTS[npc.id]) continue;

      const hero = createNewPlayer('WizzyMindBomb', 'wizard', {
        startOnTutorial: Boolean(quest.isTutorialQuest),
        skipTutorial: !quest.isTutorialQuest
      });
      hero.level = Math.max(quest.requirements?.minLevel ?? 1, 5);
      hero.metNpcIds = [];
      hero.quests = {};
      for (const reqId of quest.requirements?.completedQuests ?? []) {
        hero.quests[reqId] = { status: 'completed', stage: 99 };
      }
      if (quest.requirements?.minQuestPoints) {
        for (const other of QUEST_LIST) {
          if (other.id !== quest.id && !other.isTutorialQuest) {
            hero.quests[other.id] = { status: 'completed', stage: 99 };
          }
        }
      }
      if (quest.requirements?.skills) {
        for (const [sk, lv] of Object.entries(quest.requirements.skills)) {
          const rec = hero.skills[sk as keyof typeof hero.skills];
          if (rec && typeof lv === 'number') rec.level = Math.max(rec.level, lv);
        }
      }

      const dlg = buildNpcDialogue(hero, npc);
      if (!dlg || !dlg.introBeats?.length) continue;

      const offerChoice = dlg.choices.find((c) => c.action === 'accept_quest' && c.questId === quest.id);
      if (!offerChoice) continue;

      if (!quest.isTutorialQuest) {
        expect(offerChoice.label, `${quest.id} menu label should not prematurely accept`).toBe(
          `Ask about: ${quest.name}`
        );
        expect(offerChoice.isTutorialChoice).toBe(false);
      } else {
        expect(offerChoice.isTutorialChoice).toBe(true);
      }

      const firstOfferReply = dlg.introBeats[0].replies?.find((r) => r.followUpChoiceId === offerChoice.id);
      if (firstOfferReply) {
        expect(
          firstOfferReply.playerLine.trim().length,
          `${quest.id} first-meeting quest reply must speak a hero bridge line`
        ).toBeGreaterThan(10);
        if (!quest.isTutorialQuest) {
          expect(firstOfferReply.label).toBe(`Ask about: ${quest.name}`);
          expect(firstOfferReply.label).not.toMatch(/^(Accept|Start Quest|Begin)/i);
        }
        const npcAlreadyKnewName = dlg.introBeats[0].text.includes(hero.name);
        if (!npcAlreadyKnewName) {
          expect(
            firstOfferReply.playerLine,
            `${quest.id} (${npc.id}) hero bridge must introduce ${hero.name} when NPC intro did not know their name`
          ).toContain(hero.name);
        }
      }
    }

    // 2. Spot-check Sister Elara (IMG_2273 repro) & Baker Hilda OSRS quest first meetings
    const wiz = createNewPlayer('WizzyMindBomb', 'wizard', { startOnTutorial: true, skipTutorial: true });
    wiz.level = 5;
    wiz.metNpcIds = [];

    const elara = npcById.get('npc_healer')!;
    const elaraDlg = buildNpcDialogue(wiz, elara)!;
    const elaraOffer = elaraDlg.introBeats![0].replies![0];
    expect(elaraOffer.label).toBe('Ask about: Crystals of Slime Crack');
    expect(elaraOffer.playerLine).toContain('WizzyMindBomb');
    expect(elaraOffer.playerLine).toContain('Sister Elara');

    const hilda = npcById.get('npc_baker_hilda')!;
    const hildaDlg = buildNpcDialogue(wiz, hilda)!;
    const hildaOffer = hildaDlg.introBeats![0].replies![0];
    expect(hildaOffer.label).toBe('Ask about: The Missing Grain Ledger');
    expect(hildaOffer.label).not.toContain('track down your grain ledger');
    expect(hildaOffer.playerLine).not.toContain('ledger');

    // 3. Generic QUEST_CONTINUATION_OPENERS must never hallucinate undiscussed topics or repeat cold welcomes
    for (const [key, opener] of Object.entries(QUEST_CONTINUATION_OPENERS)) {
      expect(opener, `Generic continuation ${key} should not hallucinate a prior topic`).not.toMatch(
        /^(Speaking of|Now about those|As for the)\b/i
      );
      expect(opener, `Generic continuation ${key} should not repeat a cold welcome`).not.toMatch(
        /^(Welcome (to|into)|Hello, kind traveler)\b/i
      );
    }

    // 4. Zero stale Pass 1A / Pass A / Pass B references anywhere in NPC or quest scripts
    const allDialogueCorpus = [
      ...Object.values(NPC_CHARACTER_SCRIPTS).flatMap((s) => [
        s.afterIntroGreeting ?? '',
        ...s.firstMeeting.flatMap((b) => [b.text, ...(b.replies?.flatMap((r) => [r.label, r.playerLine, r.npcReaction, r.npcFollowUp ?? '']) ?? [])]),
        ...s.casualChat.flatMap((b) => [b.text, ...(b.replies?.flatMap((r) => [r.label, r.playerLine, r.npcReaction, r.npcFollowUp ?? '']) ?? [])])
      ]),
      ...Object.values(QUEST_CONVERSATION_SCRIPTS).flatMap((beats) =>
        beats.flatMap((b) => [b.text, ...(b.replies?.flatMap((r) => [r.label, r.playerLine, r.npcReaction, r.npcFollowUp ?? '']) ?? [])])
      ),
      ...Object.values(QUEST_CONTINUATION_OPENERS)
    ].join('\n');

    for (const stale of ['three stations', 'three benches', 'three-bench', 'my herb beds', 'Valenhold Pier', "Torin's ore", 'Runic Altar']) {
      expect(allDialogueCorpus, `Stale phrase "${stale}" still present in dialogue scripts`).not.toContain(stale);
    }
  });
});



