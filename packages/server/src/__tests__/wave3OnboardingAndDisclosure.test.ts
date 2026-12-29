import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildNpcDialogue,
  CLASS_DEFS,
  createNewPlayer,
  GameWorld,
  getQuestProgress,
  getQuestStatus,
  MemoryCharacterStore,
  NPC_CHARACTER_SCRIPTS,
  OVERWORLD_BLUEPRINTS,
  PQ_DEFINITIONS,
  QUEST_CONVERSATION_SCRIPTS,
  QUEST_DEFINITIONS,
  TUTORIAL_HARBOR_BLUEPRINT,
  TUTORIAL_HARBOR_ZONE_ID,
  type ServerMessage
} from '@lutik/shared';

const repoRoot = resolve(__dirname, '../../../../');

describe('Wave 3 — Onboarding, Mid-Starfall Skip, Dialogue Pacing & Tour De-Duplication', () => {
  it('grants the Skipper Starter Kit (class starter armor, 3x Grilled Perch on Q, 2x Sapphire Potion on E) on character creation skip AND mid-Starfall skip', async () => {
    // 1. Skip at character creation for all 3 classes
    for (const classId of ['knight', 'ranger', 'wizard'] as const) {
      const hero = createNewPlayer(`Skip${classId}`, classId, { startOnTutorial: true, skipTutorial: true });
      expect(hero.zoneId).toBe('valenhold');
      expect(hero.tutorial?.completed).toBe(true);
      expect(hero.tutorial?.skipped).toBe(true);
      expect(hero.equipment.armor?.templateId).toBe(CLASS_DEFS[classId].starterArmorId);

      const perch = hero.inventory.find((i) => i.templateId === 'grilled_perch');
      const mana = hero.inventory.find((i) => i.templateId === 'mana_potion');
      expect(perch?.quantity).toBeGreaterThanOrEqual(3);
      expect(mana?.quantity).toBeGreaterThanOrEqual(2);
      expect(hero.quickConsumables?.[0]).toBe('grilled_perch');
      expect(hero.quickConsumables?.[1]).toBe('mana_potion');
    }

    // 2. Mid-Starfall skip via tutorial_skip message lands in Valenhold with the full starter kit
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    const msgs: ServerMessage[] = [];
    const midHero = await world.addPlayer('MidSkipHero', 'ranger', (m) => msgs.push(m), { startOnTutorial: true });
    expect(midHero.zoneId).toBe('tutorial_island');
    expect(midHero.equipment.armor).toBeUndefined();

    world.handleMessage(midHero.id, { type: 'tutorial_skip' }, 5000);
    expect(midHero.zoneId).toBe('valenhold');
    expect(midHero.tutorial?.completed).toBe(true);
    expect(midHero.tutorial?.skipped).toBe(true);
    expect(midHero.equipment.armor?.templateId).toBe(CLASS_DEFS.ranger.starterArmorId);
    expect(midHero.inventory.find((i) => i.templateId === 'grilled_perch')?.quantity).toBeGreaterThanOrEqual(3);
    expect(midHero.inventory.find((i) => i.templateId === 'mana_potion')?.quantity).toBeGreaterThanOrEqual(2);
    expect(midHero.quickConsumables?.[0]).toBe('grilled_perch');
    expect(midHero.quickConsumables?.[1]).toBe('mana_potion');
    expect(msgs.some((m) => m.type === 'zone_change' && m.map.id === 'valenhold')).toBe(true);
  });

  it('offers mid-Starfall Skip to Valenhold directly from Harbormaster Voss before Starfall completion', () => {
    const hero = createNewPlayer('VossSkipper', 'wizard', { startOnTutorial: true });
    hero.zoneId = TUTORIAL_HARBOR_ZONE_ID;
    const voss = TUTORIAL_HARBOR_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tut_harbormaster')!;
    expect(voss).toBeDefined();

    const dlg = buildNpcDialogue(hero, voss);
    expect(dlg).not.toBeNull();
    const skipChoice = dlg!.choices.find((c) => c.action === 'tutorial_skip');
    expect(skipChoice, 'Harbormaster Voss should expose tutorial_skip before Starfall completion').toBeDefined();
    expect(skipChoice!.label.toLowerCase()).toContain('valenhold');
  });

  it('keeps every Starfall Isle NPC and quest dialogue beat <= 220 characters for mobile readability', () => {
    const violations: string[] = [];
    const checkBeatText = (source: string, text: string) => {
      if (text.length > 220) {
        violations.push(`${source} (${text.length} chars): ${text.slice(0, 80)}...`);
      }
    };

    for (const [npcId, script] of Object.entries(NPC_CHARACTER_SCRIPTS)) {
      if (!npcId.startsWith('npc_tut_')) continue;
      for (const beat of [...(script.firstMeeting ?? []), ...(script.casualChat ?? [])]) {
        checkBeatText(`${npcId}.beat`, beat.text);
        for (const r of beat.replies ?? []) {
          checkBeatText(`${npcId}.reply.playerLine`, r.playerLine);
          checkBeatText(`${npcId}.reply.npcReaction`, r.npcReaction);
          if (r.npcFollowUp) checkBeatText(`${npcId}.reply.npcFollowUp`, r.npcFollowUp);
        }
      }
    }

    for (const [key, beats] of Object.entries(QUEST_CONVERSATION_SCRIPTS)) {
      if (!key.includes('quest_tut_')) continue;
      for (const beat of beats) {
        checkBeatText(`${key}.beat`, beat.text);
        for (const r of beat.replies ?? []) {
          checkBeatText(`${key}.reply.playerLine`, r.playerLine);
          checkBeatText(`${key}.reply.npcReaction`, r.npcReaction);
          if (r.npcFollowUp) checkBeatText(`${key}.reply.npcFollowUp`, r.npcFollowUp);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('de-duplicates Valenhold Landmarks Tour from MSQ Ch.1 and auto-advances Stage 2 on board_valenhold interact_npc', async () => {
    const tour = QUEST_DEFINITIONS.quest_valenhold_grand_tour;
    expect(tour).toBeDefined();
    const npcStageIds = tour.stages
      .map((s) => (s.objective.kind === 'talk_npc' ? s.objective.npcId : null))
      .filter(Boolean);
    expect(npcStageIds).toEqual([
      'npc_pet_keeper',
      'npc_librarian',
      'board_valenhold',
      'npc_job_instructor',
      'npc_pq'
    ]);
    expect(npcStageIds).not.toContain('npc_banker');
    expect(npcStageIds).not.toContain('npc_blacksmith');

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.3);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('BoardChecker', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    hero.quests = {
      ...(hero.quests ?? {}),
      quest_valenhold_grand_tour: { status: 'in_progress', stage: 2, counters: {} }
    };
    const board = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'board_valenhold')!;
    hero.x = board.x;
    hero.y = board.y + 1;
    world.handleMessage(hero.id, { type: 'interact_npc', npcId: 'board_valenhold' }, 3000);

    expect(getQuestProgress(hero, 'quest_valenhold_grand_tour').stage).toBe(3);
    expect(msgs.some((m) => m.type === 'npc_open' && m.npc.id === 'board_valenhold')).toBe(true);
    expect(getQuestStatus(hero, 'quest_valenhold_grand_tour')).toBe('in_progress');
  });

  it('badges Era 1 PQs as Solo or 1–4 Players and retires dead buildTutorialGuideDialogue code', () => {
    expect(PQ_DEFINITIONS.fractured_belfry.recommendedParty).toBe('Solo or 1–4 Players');
    expect(PQ_DEFINITIONS.moonlit_crypt.recommendedParty).toBe('Solo or 1–4 Players');
    expect(PQ_DEFINITIONS.kerning_vault.recommendedParty).toBe('Solo or 1–4 Players');

    const worldSrc = readFileSync(resolve(repoRoot, 'packages/shared/src/world.ts'), 'utf8');
    expect(worldSrc).not.toContain('buildTutorialGuideDialogue');
  });
});
