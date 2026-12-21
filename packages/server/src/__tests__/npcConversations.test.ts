import { describe, expect, it } from 'vitest';
import {
  buildNpcDialogue,
  buildServiceFirstMeetingDialogue,
  createNewPlayer,
  GameWorld,
  MemoryCharacterStore,
  NPC_CHARACTER_SCRIPTS,
  OVERWORLD_BLUEPRINTS,
  INTERIOR_BLUEPRINTS,
  QUEST_CONVERSATION_SCRIPTS,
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
});
