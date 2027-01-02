import { describe, expect, it } from 'vitest';
import {
  GameWorld,
  INTERIOR_BLUEPRINTS,
  MemoryCharacterStore,
  MIRRORLAKE_HARBOR_SPAWN,
  OVERWORLD_BLUEPRINTS,
  QUEST_DEFINITIONS,
  QUEST_LOCKED_SKILL_META,
  TUTORIAL_HARBOR_BLUEPRINT,
  WORLD_MAP_EDGES,
  WORLD_MAP_REGION_MAP,
  WORLD_MAP_ZONES,
  checkQuestRequirements,
  createNewPlayer,
  getSkillUnlockMeta,
  isBoxWalkable,
  isSkillUnlocked,
  type ServerMessage
} from '@lutik/shared';

describe('Pass 3A — Era 1 World Expansion, Cluster Roads, Travel Hubs, Halden Landfall & Staggered Era 2–3 Skill Unlocks', () => {
  it('expands Era 1 to 13 Heartland Valleys maps, clears doorstep Valenhold trees, and seals Valenhold backdoors to Ironpeak & Ruins', () => {
    const heartlandIds = WORLD_MAP_REGION_MAP.heartland_valleys.zoneIds;
    expect(heartlandIds).toHaveLength(13);
    expect(WORLD_MAP_ZONES).toHaveLength(33);

    // 4 brand-new Era 1 cluster maps exist with exploration-scale footprints
    for (const newId of ['meadows_quarry', 'highland_watch', 'briarwood_chapel_grounds', 'blightwood_outskirts'] as const) {
      const bp = OVERWORLD_BLUEPRINTS[newId];
      expect(bp, `Missing Pass 3A blueprint ${newId}`).toBeDefined();
      expect(bp.map.width * bp.map.height, `${newId} exploration scale`).toBeGreaterThanOrEqual(2800);
      expect(isBoxWalkable(bp.map, bp.map.spawnX, bp.map.spawnY)).toBe(true);
    }

    // Valenhold Haven has strictly 3 overland gates (West Harbor, North Whisperwood, East West Meadows)
    const valOverlandExits = OVERWORLD_BLUEPRINTS.valenhold.map.portals
      .filter((p) => p.style !== 'door' && p.style !== 'lair')
      .map((p) => p.targetZoneId)
      .sort();
    expect(valOverlandExits).toEqual(['meadows', 'mirrorlake', 'whisperwood']);
    expect(OVERWORLD_BLUEPRINTS.valenhold.map.portals.some((p) => p.targetZoneId === 'ironpeak')).toBe(false);
    expect(OVERWORLD_BLUEPRINTS.valenhold.map.portals.some((p) => p.targetZoneId === 'ruins')).toBe(false);
    expect(OVERWORLD_BLUEPRINTS.ruins.map.portals.some((p) => p.targetZoneId === 'valenhold')).toBe(false);

    // Zero wild choppable trees left cluttering downtown Valenhold
    const valTrees = (OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).filter((n) => n.kind === 'tree');
    expect(valTrees).toHaveLength(0);
  });

  it('connects all 13 Heartland Valleys maps overland and gates outer realms behind 3 real Travel Hubs', () => {
    const heartlandSet = new Set(WORLD_MAP_REGION_MAP.heartland_valleys.zoneIds);
    const adj = new Map<string, Set<string>>();
    for (const [zid, bp] of Object.entries(OVERWORLD_BLUEPRINTS)) {
      const set = new Set<string>();
      for (const p of bp.map.portals) {
        if (OVERWORLD_BLUEPRINTS[p.targetZoneId]) {
          set.add(p.targetZoneId);
        }
      }
      adj.set(zid, set);
    }

    // Overland BFS from mirrorlake reaches all 13 Heartland Valleys zones without crossing outside Heartland
    const visited = new Set<string>(['mirrorlake']);
    const queue = ['mirrorlake'];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const nxt of adj.get(cur) ?? []) {
        if (heartlandSet.has(nxt) && !visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    expect(visited.size).toBe(13);

    // Key Pass 3A road chains are bidirectional
    const requiredLinks: Array<[string, string]> = [
      ['mirrorlake', 'valenhold'],
      ['valenhold', 'meadows'],
      ['meadows', 'meadows_quarry'],
      ['meadows', 'sunbrook_crossing'],
      ['meadows_quarry', 'sunbrook_crossing'],
      ['sunbrook_crossing', 'briarwood_thicket'],
      ['briarwood_thicket', 'briarwood_chapel_grounds'],
      ['briarwood_chapel_grounds', 'blightwood_outskirts'],
      ['blightwood_outskirts', 'blightwood_glade'],
      ['valenhold', 'whisperwood'],
      ['whisperwood', 'highland_watch'],
      ['highland_watch', 'ironpeak'],
      ['ironpeak', 'ironpeak_depths'],
      ['ironpeak_depths', 'whisperwood']
    ];
    for (const [a, b] of requiredLinks) {
      expect(adj.get(a)?.has(b), `${a} -> ${b} portal missing`).toBe(true);
      expect(adj.get(b)?.has(a), `${b} -> ${a} portal missing`).toBe(true);
    }

    // 3 real Travel Hubs link Heartland to outer realms
    const borderExits = WORLD_MAP_REGION_MAP.heartland_valleys.borderExits;
    expect(borderExits).toHaveLength(3);
    expect(adj.get('mirrorlake')?.has('starlight_cove')).toBe(true);
    expect(adj.get('briarwood_chapel_grounds')?.has('goblin_outpost')).toBe(true);
    expect(adj.get('ironpeak')?.has('frostpeak_summit')).toBe(true);

    // Zero stale valenhold -> ruins or valenhold -> ironpeak edges on World Map
    expect(WORLD_MAP_EDGES.some(([a, b]) => (a === 'valenhold' && b === 'ruins') || (a === 'ruins' && b === 'valenhold'))).toBe(
      false
    );
    expect(
      WORLD_MAP_EDGES.some(([a, b]) => (a === 'valenhold' && b === 'ironpeak') || (a === 'ironpeak' && b === 'valenhold'))
    ).toBe(false);
  });

  it('greets Starfall graduates at Mirrorlake Harbor Pier with Warden Halden Landfall Welcome and zero forced quests', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('FreshSailor', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: false
    });

    // Finish Starfall Harbor Ch. 6 and board the Starfall Caravel at the East Pier
    const departPortal = TUTORIAL_HARBOR_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tutorial_to_valenhold')!;
    hero.zoneId = 'tutorial_harbor';
    hero.x = departPortal.x;
    hero.y = departPortal.y;
    hero.quests = {
      quest_tut_01_awakening: { status: 'completed', stage: 3 },
      quest_tut_02_training_yard: { status: 'completed', stage: 6 },
      quest_tut_03_grove_survival: { status: 'completed', stage: 9 },
      quest_tut_04_copper_and_anvil: { status: 'completed', stage: 7 },
      quest_tut_05_herbs_and_runes: { status: 'completed', stage: 8 },
      quest_tut_06_harbor_trial: { status: 'completed', stage: 5 }
    };
    hero.tutorial = { step: 'depart', completed: false, skipped: false };

    const mirrorlakeBp = OVERWORLD_BLUEPRINTS.mirrorlake;
    expect(mirrorlakeBp.map.npcs.some((n) => n.id === 'npc_harbor_warden')).toBe(true);

    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'tutorial_complete' }, 2000);

    expect(hero.zoneId).toBe('mirrorlake');
    expect(hero.x).toBe(MIRRORLAKE_HARBOR_SPAWN.x);
    expect(hero.y).toBe(MIRRORLAKE_HARBOR_SPAWN.y);

    // Warden Halden automatically opens his warm 4-beat Landfall Welcome dialogue with ZERO forced quest!
    const haldenMsg = msgs.find(
      (m): m is Extract<ServerMessage, { type: 'npc_dialogue' }> =>
        m.type === 'npc_dialogue' && m.payload.npc.id === 'npc_harbor_warden'
    );
    expect(haldenMsg).toBeDefined();
    expect(haldenMsg!.payload.npc.name).toBe('Warden Halden');
    expect(haldenMsg!.payload.introBeats?.length).toBeGreaterThanOrEqual(4);
    const fullSpeech = haldenMsg!.payload.introBeats!.map((b) => b.text).join(' ');
    expect(fullSpeech).toContain('FreshSailor');
    expect(fullSpeech).toContain('Valenhold');
    expect(fullSpeech).toContain('Quests');
    expect(fullSpeech).toContain('Task Board');
    expect(fullSpeech).toContain('Skills');
    expect(fullSpeech).toContain('Good luck');

    // Zero mainland quests were force-accepted!
    const activeMainlandQuests = Object.entries(hero.quests ?? {}).filter(
      ([qid, q]) => !qid.startsWith('quest_tut_') && q.status === 'in_progress'
    );
    expect(activeMainlandQuests).toHaveLength(0);

    // Direct talk with Warden Halden works cleanly both on first meeting and repeat visits
    const haldenNpc = mirrorlakeBp.map.npcs.find((n) => n.id === 'npc_harbor_warden')!;
    hero.x = haldenNpc.x - 1;
    hero.y = haldenNpc.y;
    world.handleMessage(hero.id, { type: 'mark_npc_met', npcId: 'npc_harbor_warden' }, 2100);
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_npc', npcId: 'npc_harbor_warden' }, 2200);
    const repeatMsg = msgs.find(
      (m): m is Extract<ServerMessage, { type: 'npc_dialogue' }> =>
        m.type === 'npc_dialogue' && m.payload.npc.id === 'npc_harbor_warden'
    );
    expect(repeatMsg).toBeDefined();
    expect(repeatMsg!.payload.chatBeats?.length).toBeGreaterThanOrEqual(1);
  });

  it('staggers the 7 mainland skill-unlock quests cleanly across Era 1 (4), Era 2 Lv.20+ (2), and Era 3 Lv.40+ (1) with return-to-Era-1 hooks', () => {
    expect(getSkillUnlockMeta('herblore')?.unlockEra).toBe(1);
    expect(getSkillUnlockMeta('crafting')?.unlockEra).toBe(1);
    expect(getSkillUnlockMeta('wayfaring')?.unlockEra).toBe(1);
    expect(getSkillUnlockMeta('farming')?.unlockEra).toBe(1);

    expect(getSkillUnlockMeta('ranching')?.unlockEra).toBe(2);
    expect(getSkillUnlockMeta('ranching')?.minLevel).toBe(20);
    expect(QUEST_DEFINITIONS.quest_unlock_ranching.requirements.minLevel).toBe(20);

    expect(getSkillUnlockMeta('slayer')?.unlockEra).toBe(2);
    expect(getSkillUnlockMeta('slayer')?.minLevel).toBe(20);
    expect(QUEST_DEFINITIONS.quest_unlock_slayer.requirements.minLevel).toBe(20);
    expect(QUEST_DEFINITIONS.quest_unlock_slayer.startNpcId).toBe('npc_dren');
    expect(QUEST_DEFINITIONS.quest_unlock_slayer.startZoneId).toBe('goblin_outpost');

    expect(getSkillUnlockMeta('runecrafting')?.unlockEra).toBe(3);
    expect(getSkillUnlockMeta('runecrafting')?.minLevel).toBe(40);
    expect(QUEST_DEFINITIONS.quest_runic_attunement.requirements.minLevel).toBe(40);
    expect(QUEST_DEFINITIONS.quest_runic_attunement.startNpcId).toBe('npc_kaelen');
    expect(QUEST_DEFINITIONS.quest_runic_attunement.startZoneId).toBe('ruins');
    // Enchanting sends Era 3 players back to Era 1 Ironpeak monoliths and Valenhold Wizard Tower
    expect(
      QUEST_DEFINITIONS.quest_runic_attunement.stages.some(
        (s) => s.objective.kind === 'talk_npc' && s.objective.npcId === 'npc_instructor_wizard'
      )
    ).toBe(true);

    // Low-level Era 1 hero cannot start Era 2 Slayer/Ranching (Lv.20+) or Era 3 Enchanting (Lv.40+) yet
    const lowbie = createNewPlayer('EraOneNewbie', 'ranger', { skipTutorial: true });
    lowbie.level = 10;
    expect(checkQuestRequirements(lowbie, QUEST_DEFINITIONS.quest_unlock_ranching).met).toBe(false);
    expect(checkQuestRequirements(lowbie, QUEST_DEFINITIONS.quest_unlock_slayer).met).toBe(false);
    expect(checkQuestRequirements(lowbie, QUEST_DEFINITIONS.quest_runic_attunement).met).toBe(false);
    lowbie.level = 20;
    expect(checkQuestRequirements(lowbie, QUEST_DEFINITIONS.quest_unlock_ranching).met).toBe(true);
    expect(checkQuestRequirements(lowbie, QUEST_DEFINITIONS.quest_unlock_slayer).met).toBe(true);
    expect(checkQuestRequirements(lowbie, QUEST_DEFINITIONS.quest_runic_attunement).met).toBe(false);
    lowbie.level = 40;
    expect(checkQuestRequirements(lowbie, QUEST_DEFINITIONS.quest_runic_attunement).met).toBe(true);

    // Veteran characters with existing skill progress still auto-grandfather seamlessly across all 7 skills
    const vet = createNewPlayer('LegacyVet', 'wizard', { skipTutorial: true });
    vet.skills.herblore.level = 2;
    vet.skills.crafting.level = 2;
    vet.skills.wayfaring.level = 2;
    vet.skills.farming.level = 2;
    vet.skills.ranching.level = 2;
    vet.skills.slayer.level = 2;
    vet.skills.runecrafting.level = 2;
    for (const sk of Object.keys(QUEST_LOCKED_SKILL_META) as Array<keyof typeof QUEST_LOCKED_SKILL_META>) {
      expect(isSkillUnlocked(vet, sk)).toBe(true);
    }

    // Briarwood Chapel interior links cleanly back to Briarwood Chapel Grounds
    const chapelExit = INTERIOR_BLUEPRINTS.briarwood_chapel.map.portals.find((p) => p.id === 'portal_exit_briarwood_chapel');
    expect(chapelExit?.targetZoneId).toBe('briarwood_chapel_grounds');
  });
});
