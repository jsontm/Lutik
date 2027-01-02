import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  COLLECTION_LOG_CATEGORIES,
  computePlayerStats,
  GameWorld,
  getQuestStatus,
  getTrackedQuestIds,
  hasDiaryPerk,
  INTERIOR_BLUEPRINTS,
  ITEM_TEMPLATES,
  MemoryCharacterStore,
  MONSTER_TEMPLATES,
  OVERWORLD_BLUEPRINTS,
  QUEST_CONVERSATION_SCRIPTS,
  QUEST_DEFINITIONS,
  WORLD_MAP_REGION_MAP,
  WORLD_MAP_ZONE_MAP,
  ZONE_DIARIES,
  type ServerMessage
} from '@lutik/shared';

const REPO_ROOT = fileURLToPath(new URL('../../../../', import.meta.url));

const ERA2_STORY_CHAPTER_IDS = [
  'quest_e2_ch1_broken_seal',
  'quest_e2_ch2_vespers_whisper',
  'quest_e2_ch3_warfront_breach',
  'quest_e2_ch4_anchor_of_bones',
  'quest_e2_ch5_founders_cipher'
] as const;

const ERA2_OVERWORLD_ZONES = [
  'goblin_outpost',
  'frontier_outpost',
  'ironfang_timberlands',
  'sunken_catacombs',
  'bonechill_barrows',
  'ironfang_fortress'
] as const;

const NEW_ERA2_DIARY_IDS = [
  'diary_goblin_outpost',
  'diary_ironfang_timberlands',
  'diary_bonechill_barrows',
  'diary_ironfang_fortress'
] as const;

describe('Era 2 Final Polish — Painted Regional Map, Act 2 Storyline & 6/6 Zone Diaries', () => {
  it('ships a custom painted Frontier & Crypts Layer 2 parchment map wired into client atlas art and aligned zone pins', () => {
    const assetPath = resolve(REPO_ROOT, 'packages/client/src/assets/region-frontier-crypts.webp');
    expect(existsSync(assetPath)).toBe(true);
    expect(statSync(assetPath).size).toBeGreaterThan(100_000);

    const artSource = readFileSync(resolve(REPO_ROOT, 'packages/client/src/ui/worldMapArt.ts'), 'utf8');
    expect(artSource).toContain("region-frontier-crypts.webp");
    expect(artSource).toContain('frontier_crypts: frontierRegionParchmentUrl');

    const region = WORLD_MAP_REGION_MAP.frontier_crypts;
    expect(region).toBeDefined();
    expect(region.hasCustomArtwork).toBe(true);
    expect(region.cropBox).toBeUndefined();
    expect(region.zoneIds).toHaveLength(6);

    for (const zId of ERA2_OVERWORLD_ZONES) {
      const z = WORLD_MAP_ZONE_MAP[zId];
      expect(z, `WORLD_MAP_ZONE_MAP.${zId}`).toBeDefined();
      expect(z.regionId).toBe('frontier_crypts');
      expect(z.regionX).toBeGreaterThanOrEqual(10);
      expect(z.regionX).toBeLessThanOrEqual(90);
      expect(z.regionY).toBeGreaterThanOrEqual(10);
      expect(z.regionY).toBeLessThanOrEqual(90);
    }

    expect(region.borderExits?.some((b) => b.targetRegionId === 'heartland_valleys')).toBe(true);
    expect(region.borderExits?.some((b) => b.targetRegionId === 'ashen_borderlands')).toBe(true);
  });

  it('chains all 5 Act 2 Starloom Storyline chapters seamlessly from Era 1 finale to Era 3 Marshal Kaelen with valid NPCs, monsters & full dialogue', () => {
    // Era 1 Ch. 7 hands off directly to Act 2 Ch. 1
    expect(QUEST_DEFINITIONS.quest_e1_ch7_road_south.nextQuestId).toBe('quest_e2_ch1_broken_seal');

    const allNpcIds = new Set<string>();
    for (const bp of [...Object.values(OVERWORLD_BLUEPRINTS), ...Object.values(INTERIOR_BLUEPRINTS)]) {
      for (const npc of bp.map.npcs) allNpcIds.add(npc.id);
    }

    let totalStoryXp = 0;
    for (let i = 0; i < ERA2_STORY_CHAPTER_IDS.length; i++) {
      const qId = ERA2_STORY_CHAPTER_IDS[i]!;
      const q = QUEST_DEFINITIONS[qId];
      expect(q, `QUEST_DEFINITIONS.${qId}`).toBeDefined();
      expect(q.category).toBe('story');
      expect(allNpcIds.has(q.startNpcId), `${qId} startNpcId exists`).toBe(true);
      expect(QUEST_CONVERSATION_SCRIPTS[`accept:${qId}`], `accept dialogue for ${qId}`).toBeDefined();
      totalStoryXp += q.rewards.xp ?? 0;

      if (i > 0) {
        const prevId = ERA2_STORY_CHAPTER_IDS[i - 1]!;
        expect(QUEST_DEFINITIONS[prevId].nextQuestId).toBe(qId);
        expect(q.requirements.completedQuests).toContain(prevId);
      }

      for (const stage of q.stages) {
        if (stage.objective.kind === 'talk_npc' || stage.objective.kind === 'deliver_item') {
          expect(allNpcIds.has(stage.objective.npcId), `${qId}:${stage.id} npc exists`).toBe(true);
          expect(
            QUEST_CONVERSATION_SCRIPTS[`stage:${qId}:${stage.id}`],
            `stage dialogue for ${qId}:${stage.id}`
          ).toBeDefined();
        } else if (stage.objective.kind === 'kill_monster' && stage.objective.monsterTemplateId) {
          expect(
            MONSTER_TEMPLATES[stage.objective.monsterTemplateId],
            `${qId}:${stage.id} monster exists`
          ).toBeDefined();
        }
      }

      for (const itm of q.rewards.items ?? []) {
        expect(ITEM_TEMPLATES[itm.templateId], `${qId} reward item ${itm.templateId}`).toBeDefined();
      }
    }

    expect(totalStoryXp).toBe(67_000);
    // Final chapter ends with Vanguard Marshal Kaelen in Ashen Ruins
    const finale = QUEST_DEFINITIONS.quest_e2_ch5_founders_cipher;
    const finalStage = finale.stages[finale.stages.length - 1]!;
    expect(finalStage.objective.kind).toBe('talk_npc');
    if (finalStage.objective.kind === 'talk_npc') {
      expect(finalStage.objective.npcId).toBe('npc_kaelen');
    }
  });

  it('plays through Act 2 Ch. 1 (The Broken Crypt Seal) end-to-end in GameWorld and auto-tracks Ch. 2', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.42);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('FrontierHero', 'knight', (m) => msgs.push(m));
    hero.level = 22;
    hero.baseStats = { str: 55, dex: 35, int: 25, vit: 50 };
    hero.hp = hero.maxHp;
    hero.mp = hero.maxMp;

    // Move hero into Goblin Outpost next to Scout Captain Dren & accept Act 2 Ch. 1
    const worldAny = world as unknown as {
      players: Map<string, unknown>;
      zones: Map<string, unknown>;
      teleportPlayer: (sp: unknown, zoneId: string, x: number, y: number, nowMs: number) => void;
      dispatchQuestEvent: (sp: unknown, zone: unknown, ev: Record<string, unknown>, nowMs: number) => void;
    };
    const sp = worldAny.players.get(hero.id)!;
    const dren = OVERWORLD_BLUEPRINTS.goblin_outpost.map.npcs.find((n) => n.id === 'npc_dren')!;
    worldAny.teleportPlayer(sp, 'goblin_outpost', dren.x, dren.y + 1, 1000);

    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_dren', action: 'accept_quest', questId: 'quest_e2_ch1_broken_seal' },
      1100
    );
    expect(getQuestStatus(hero, 'quest_e2_ch1_broken_seal')).toBe('in_progress');
    expect(hero.quests?.quest_e2_ch1_broken_seal?.stage).toBe(0);

    // Defeat 6 Goblin Footmen (goblin_cutthroat)
    const outpostZone = worldAny.zones.get('goblin_outpost')!;
    for (let k = 0; k < 6; k++) {
      worldAny.dispatchQuestEvent(
        sp,
        outpostZone,
        { kind: 'monster_kill', monsterTemplateId: 'goblin_cutthroat', zoneId: 'goblin_outpost' },
        1200 + k * 50
      );
    }
    expect(hero.quests?.quest_e2_ch1_broken_seal?.stage).toBe(1);

    // Travel east to Frontier Bastion -> advances stage 1 to stage 2
    worldAny.teleportPlayer(
      sp,
      'frontier_outpost',
      OVERWORLD_BLUEPRINTS.frontier_outpost.map.spawnX,
      OVERWORLD_BLUEPRINTS.frontier_outpost.map.spawnY,
      2000
    );
    expect(hero.quests?.quest_e2_ch1_broken_seal?.stage).toBe(2);

    // Enter Bastion Command Hall & report to Marshal Vance
    const vance = INTERIOR_BLUEPRINTS.frontier_outpost_barracks.map.npcs.find((n) => n.id === 'npc_marshal_vance')!;
    worldAny.teleportPlayer(sp, 'frontier_outpost_barracks', vance.x, vance.y + 1, 2500);
    const goldBefore = hero.gold;
    const xpBefore = hero.xp;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_marshal_vance', action: 'advance_quest', questId: 'quest_e2_ch1_broken_seal' },
      2600
    );

    expect(getQuestStatus(hero, 'quest_e2_ch1_broken_seal')).toBe('completed');
    expect(hero.gold).toBeGreaterThanOrEqual(goldBefore + 950);
    expect(hero.xp > xpBefore || hero.level > 22).toBe(true);
    expect(getTrackedQuestIds(hero)).toContain('quest_e2_ch2_vespers_whisper');
  });

  it('delivers 6/6 Era 2 Zone Diaries, Epic capes in Collection Log & sprites, and live permanent perks', async () => {
    expect(ZONE_DIARIES.length).toBeGreaterThanOrEqual(19);

    const era2Diaries = ZONE_DIARIES.filter((d) =>
      (ERA2_OVERWORLD_ZONES as readonly string[]).includes(d.zoneId)
    );
    expect(era2Diaries.length).toBe(6);

    const pqAndDiariesLog = COLLECTION_LOG_CATEGORIES.find((c) => c.id === 'pq_and_diaries')!;
    const charSpriteSource = readFileSync(resolve(REPO_ROOT, 'packages/client/src/characterSprites.ts'), 'utf8');
    const itemSpriteSource = readFileSync(resolve(REPO_ROOT, 'packages/client/src/itemSprites.ts'), 'utf8');

    for (const dId of NEW_ERA2_DIARY_IDS) {
      const d = ZONE_DIARIES.find((x) => x.id === dId);
      expect(d, `ZONE_DIARIES.${dId}`).toBeDefined();
      const cape = ITEM_TEMPLATES[d!.rewardCapeTemplateId];
      expect(cape, `Cape template ${d!.rewardCapeTemplateId}`).toBeDefined();
      expect(cape.defaultRarity).toBe('epic');
      expect(cape.slot).toBe('cape');
      expect(pqAndDiariesLog.templateIds).toContain(d!.rewardCapeTemplateId);
      expect(charSpriteSource).toContain(d!.rewardCapeTemplateId);
      expect(itemSpriteSource).toContain(d!.rewardCapeTemplateId);
    }

    // Verify live combat stat perks & skill XP multipliers in GameWorld
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('DiaryTester', 'knight', () => {});
    hero.level = 36;
    hero.subClass = 'paladin';
    hero.claimedDiaries = [];

    const statsBefore = computePlayerStats(hero, 1000);
    hero.claimedDiaries = ['diary_bonechill_barrows', 'diary_ironfang_fortress'];
    const statsAfter = computePlayerStats(hero, 1000);

    expect(hasDiaryPerk(hero, 'barrows_ward_resonance')).toBe(true);
    expect(hasDiaryPerk(hero, 'ironfang_fortress_conqueror')).toBe(true);
    expect(statsAfter.maxHp).toBe(statsBefore.maxHp + 25);
    expect(statsAfter.critDamageMultiplier).toBeCloseTo(statsBefore.critDamageMultiplier + 0.04, 2);

    // Verify skill XP perks via grantLifeSkillXp
    const worldAny = world as unknown as {
      players: Map<string, unknown>;
      zones: Map<string, unknown>;
      grantLifeSkillXp: (sp: unknown, zone: unknown, skillKey: string, amount: number, nowMs: number) => number;
    };
    const sp = worldAny.players.get(hero.id)!;
    const bastionZone = worldAny.zones.get('frontier_outpost')!;

    // 1) Baseline Crafting XP without Goblin Outpost diary vs with Goblin Outpost diary (+10%)
    hero.claimedDiaries = [];
    const baseCraftGain = worldAny.grantLifeSkillXp(sp, bastionZone, 'crafting', 100, 2000);
    hero.claimedDiaries = ['diary_goblin_outpost'];
    const boostedCraftGain = worldAny.grantLifeSkillXp(sp, bastionZone, 'crafting', 100, 2100);
    expect(boostedCraftGain).toBeGreaterThan(baseCraftGain);

    // 2) Herblore XP with Bonechill Barrows diary (+12%)
    hero.claimedDiaries = [];
    const baseHerbGain = worldAny.grantLifeSkillXp(sp, bastionZone, 'herblore', 100, 2200);
    hero.claimedDiaries = ['diary_bonechill_barrows'];
    const boostedHerbGain = worldAny.grantLifeSkillXp(sp, bastionZone, 'herblore', 100, 2300);
    expect(boostedHerbGain).toBeGreaterThan(baseHerbGain);

    // 3) Wayfaring XP with Ironfang Timberlands diary (+10%)
    hero.claimedDiaries = [];
    const baseWayGain = worldAny.grantLifeSkillXp(sp, bastionZone, 'wayfaring', 100, 2400);
    hero.claimedDiaries = ['diary_ironfang_timberlands'];
    const boostedWayGain = worldAny.grantLifeSkillXp(sp, bastionZone, 'wayfaring', 100, 2500);
    expect(boostedWayGain).toBeGreaterThan(baseWayGain);
  });
});
