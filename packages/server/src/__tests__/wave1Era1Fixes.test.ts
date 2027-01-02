import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildQuestStageConversation,
  CONSUMABLE_RECOVERY_COOLDOWN_MS,
  createItemInstance,
  FLETCHING_RECIPES,
  GameWorld,
  grantCharacterXp,
  INTERIOR_BLUEPRINTS,
  ITEM_TEMPLATES,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  PQ_DEFINITIONS,
  QUEST_DEFINITIONS,
  RIFT_MIN_LEVEL,
  RUNECRAFTING_RECIPES,
  SMITHING_RECIPES,
  TRIAL_MIN_LEVEL,
  TUTORIAL_BLUEPRINTS,
  type ServerMessage
} from '@lutik/shared';

const repoRoot = resolve(__dirname, '../../../..');

describe('Wave 1 — Era 1 (Lv.1–20) P0 Bug, Softlock & Gate Fixes', () => {
  it('fixes Fractured Belfry Stage 5 client remote Arbiter click and exposes solo/duo Counterweight guidance', async () => {
    // 1. Client source guard: tapping Astrolabe Arbiter must NOT trigger startAutoApproach (which walked players off their plate)
    const mainSrc = readFileSync(resolve(repoRoot, 'packages/client/src/main.ts'), 'utf8');
    expect(mainSrc).toContain("hit.obelisk.kind !== 'arbiter'");

    // 2. Belfry card explicitly advertises Solo / 1–4 Players and Stage 5 copy explains Brass Counterweights
    expect(PQ_DEFINITIONS.fractured_belfry.recommendedParty).toContain('Solo');
    expect(PQ_DEFINITIONS.fractured_belfry.stages[4].objectiveText).toContain('Counterweight');

    // 3. Server sets solo Counterweight hint immediately upon launching Fractured Belfry solo
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.42);
    const hero = await world.addPlayer('SoloBelfry', 'knight', () => {});
    hero.level = 12;
    world.handleMessage(hero.id, { type: 'pq_enter', pqId: 'fractured_belfry' }, 1000);
    expect(hero.zoneId).toMatch(/^pq_fractured_belfry_.*_s0$/);

    const zones = (world as unknown as { zones: Map<string, any> }).zones;
    const z0 = zones.get(hero.zoneId);
    const stage5Runtime = z0.pq.stageRuntimes[4];
    expect(stage5Runtime.hint).toContain('Counterweight');
    expect(stage5Runtime.hint).toContain('2 Brass Plates');
  });

  it('preserves solo/party PQs across >20s disconnect grace window, respawns safely at Valenhold spawn if expired, and supports in-PQ chamber respawn on death', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.42);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('ResilientHero', 'knight', (m) => msgs.push(m));
    hero.level = 12;
    hero.maxHp = 800;
    hero.hp = 800;

    // Enter Fractured Belfry solo at t=1000
    world.handleMessage(hero.id, { type: 'pq_enter', pqId: 'fractured_belfry' }, 1000);
    const pqZoneId = hero.zoneId;
    const zones = (world as unknown as { zones: Map<string, any> }).zones;
    const pqZone = zones.get(pqZoneId);
    expect(pqZone).toBeTruthy();

    // 1. Mid-PQ death sets canRespawnInInstance=true and revive_in_pq respawns at chamber entrance without deleting the PQ
    (world as unknown as { handlePlayerDefeat: (sp: any, t: number, k: string) => void }).handlePlayerDefeat(
      (world as unknown as { players: Map<string, any> }).players.get(hero.id),
      15_000,
      'Clockwork Rat'
    );
    expect(hero.deathRecap?.canRespawnInInstance).toBe(true);

    hero.x = 18;
    hero.y = 4;
    world.handleMessage(hero.id, { type: 'revive_in_pq' }, 16_000);
    expect(hero.deathRecap).toBeNull();
    expect(hero.zoneId).toBe(pqZoneId);
    expect(hero.hp).toBe(hero.maxHp);
    expect(hero.x).toBe(pqZone.map.spawnX);
    expect(hero.y).toBe(pqZone.map.spawnY);
    expect(hero.buffs.some((b) => b.id === 'sanctuary_grace')).toBe(true);

    // 2. Disconnect >30s into run (past old broken 20s creation check) -> PQ MUST survive 75s empty grace window!
    hero.x = 13;
    hero.y = 5; // Coordinates that would be inside a solid Valenhold building wall!
    await world.removePlayer(hero.id);
    world.tick(35_000); // First empty tick sets emptySinceAt = 35_000
    world.tick(65_000); // 30s empty (< 75s grace) -> PQ MUST STILL EXIST!
    expect(zones.has(pqZoneId)).toBe(true);

    // Reconnect within grace window -> drops right back into live PQ chamber!
    const savedMidRun = await store.load(hero.name);
    expect(savedMidRun).toBeTruthy();
    const rejoined = await world.addLoadedPlayer(savedMidRun!, (m) => msgs.push(m));
    expect(rejoined.zoneId).toBe(pqZoneId);

    // 3. Disconnect again and wait past 75s grace -> PQ cleans up AND reconnect safely resets x/y to Valenhold spawn (NOT wall at 13,5)!
    rejoined.x = 13;
    rejoined.y = 5;
    await world.removePlayer(rejoined.id);
    world.tick(100_000); // Marks emptySinceAt = 100_000
    world.tick(180_000); // 80s empty (> 75s grace) -> PQ cleaned up!
    expect(zones.has(pqZoneId)).toBe(false);

    const savedExpired = await store.load(hero.name);
    const reconnected = await world.addLoadedPlayer(savedExpired!, (m) => msgs.push(m));
    const town = OVERWORLD_BLUEPRINTS.valenhold.map;
    expect(reconnected.zoneId).toBe('valenhold');
    expect(reconnected.x).toBe(town.spawnX);
    expect(reconnected.y).toBe(town.spawnY);
  });

  it('blocks Starfall Ch.4 cross-class Bronze Weapon forge trap and fixes MSQ Ch.2 Rowan safe route text', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('StarfallKnight', 'knight', (m) => msgs.push(m), { skipTutorial: false });
    knight.zoneId = 'tutorial_grove';
    const groveAnvil = (TUTORIAL_BLUEPRINTS.tutorial_grove.map.resourceNodes ?? []).find((n) => n.kind === 'anvil')!;
    knight.x = groveAnvil.x;
    knight.y = groveAnvil.y + 1;
    knight.inventory.push(
      createItemInstance('bronze_bar', { id: 'bb_1', quantity: 2 }),
      createItemInstance('oak_log', { id: 'ol_1', quantity: 1 })
    );

    // Knight trying to fletch Ranger's Cured Oak Shortbow on Starfall is blocked cleanly with class hint
    const groveFletch = (TUTORIAL_BLUEPRINTS.tutorial_grove.map.resourceNodes ?? []).find(
      (n) => n.kind === 'fletching_bench'
    )!;
    knight.x = groveFletch.x;
    knight.y = groveFletch.y + 1;
    msgs.length = 0;
    world.handleMessage(knight.id, { type: 'fletch_recipe', recipeId: 'smith_starfall_oak_shortbow', count: 1 }, 1000);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Bronze Shortsword'))).toBe(true);
    expect(knight.inventory.some((i) => i.templateId === 'starfall_oak_shortbow')).toBe(false);
    // Bars were NOT wasted!
    expect(knight.inventory.find((i) => i.templateId === 'bronze_bar')?.quantity).toBe(2);

    // MSQ Ch.2 Rowan route directs players south via Valenhold Northwest Gate, never west into Deep Shafts
    const msq2 = QUEST_DEFINITIONS.quest_msq_02_tools_of_trade;
    const rowanStage = msq2.stages.find((s) => s.id === 'report_rowan_timber')!;
    expect(rowanStage.objective.kind === 'talk_npc' && rowanStage.objective.npcReply).toContain('Northwest Gate');
    expect(rowanStage.objective.kind === 'talk_npc' && rowanStage.objective.npcReply).not.toContain('west along the ravine');
    const rowanBeats = buildQuestStageConversation(
      { name: knight.name, classId: knight.classId, level: knight.level },
      msq2,
      rowanStage,
      false
    );
    const npcBeat = rowanBeats.find((b) => b.speaker === 'npc')!;
    expect(npcBeat.replies?.[0]?.npcFollowUp).toContain('Northwest Gate');
  });

  it('buffs Lv.10 1st Job starter weapons, prevents auto-downgrading tempered weapons, fixes bronze_bulwark_shield, and removes duplicate Lv.18 Citadel recipes', async () => {
    // 1. Buffed 1st Job starter gear strictly beats Lv.5 Forged Bronze weapons (ATK 13 / MAG 14)
    expect(ITEM_TEMPLATES.iron_runeblade.baseStats?.attack).toBeGreaterThan(
      ITEM_TEMPLATES.forged_bronze_broadsword.baseStats!.attack!
    );
    expect(ITEM_TEMPLATES.ashwood_bow.baseStats?.attack).toBeGreaterThan(
      ITEM_TEMPLATES.silkstrung_oak_bow.baseStats!.attack!
    );
    expect(ITEM_TEMPLATES.apprentice_staff.baseStats?.magic).toBeGreaterThan(
      ITEM_TEMPLATES.sunleaf_channeler_staff.baseStats!.magic!
    );
    expect(ITEM_TEMPLATES.bronze_bulwark_shield.requiredJobTier).toBe(1);

    // 2. Duplicate Lv.18 recipes crafting Era 3 Lv.46 weapons are gone (Lv.44 Citadel weapons live in Fletching & Runecrafting)
    expect(SMITHING_RECIPES.some((r) => r.id === 'woodcraft_citadel_recurve')).toBe(false);
    expect(SMITHING_RECIPES.some((r) => r.id === 'woodcraft_citadel_spellstaff')).toBe(false);
    expect(FLETCHING_RECIPES.some((r) => r.id === 'smith_citadel_recurve' && r.reqLevel === 44)).toBe(true);
    expect(RUNECRAFTING_RECIPES.some((r) => r.id === 'smith_citadel_spellstaff' && r.reqLevel === 44)).toBe(true);

    // 3. Advancing to 1st Job with a heavily tempered +6 Epic Forged Bronze Broadsword must NOT auto-downgrade it!
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const knight = await world.addPlayer('TemperedKnight', 'knight', () => {});
    knight.level = 10;
    const superBronze = createItemInstance('forged_bronze_broadsword', {
      id: 'super_bronze',
      rarity: 'epic',
      upgradeLevel: 6
    });
    knight.equipment.weapon = superBronze;
    world.handleMessage(knight.id, { type: 'advance_first_job' }, 1000);
    expect(knight.equipment.weapon?.id).toBe('super_bronze');
    expect(knight.inventory.some((i) => i.templateId === 'iron_runeblade')).toBe(true);
  });

  it('fixes auto-fishing Creel client guard, Bank batch withdraw unpacking, and enforces 1.5s recovery consumable cooldown', async () => {
    // 1. Client auto-fishing guard relies on server f.bagFull (which includes Angler's Creel), not raw backpack count
    const miniGameSrc = readFileSync(resolve(repoRoot, 'packages/client/src/skillingMiniGame.ts'), 'utf8');
    expect(miniGameSrc).not.toContain('f.bagFull || f.bagUsed >= f.bagMax');
    expect(miniGameSrc).toContain('if (f.bagFull || f.spotMoved)');

    // 2. Bank batch withdraw unpacks non-stackable raw fish 1-per-slot up to free Backpack slots (never putting ×20 into 1 slot!)
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('BankUnpacker', 'knight', (m) => msgs.push(m));
    hero.zoneId = 'valenhold_bank';
    const cedric = INTERIOR_BLUEPRINTS.valenhold_bank.map.npcs.find((n) => n.role === 'banker')!;
    hero.x = cedric.x;
    hero.y = cedric.y + 1;
    // Leave exactly 3 free Backpack slots (29/32 full)
    hero.inventory = Array.from({ length: 29 }, (_, idx) =>
      createItemInstance('iron_runeblade', { id: `fill_${idx}` })
    );
    hero.bank = [createItemInstance('raw_perch', { id: 'bank_perch_stack', quantity: 20 })];

    world.handleMessage(hero.id, { type: 'bank_withdraw_batch', itemIds: ['bank_perch_stack'] }, 1000);
    const withdrawnPerches = hero.inventory.filter((i) => i.templateId === 'raw_perch');
    expect(withdrawnPerches).toHaveLength(3);
    expect(withdrawnPerches.every((i) => i.quantity === 1)).toBe(true);
    expect(hero.bank.find((i) => i.id === 'bank_perch_stack')?.quantity).toBe(17);

    // 3. Recovery consumable cooldown blocks rapid Q/E potion mashing (<1500ms) while allowing pure stat Elixirs immediately
    let lvSteps = 0;
    while (hero.level < 12 && lvSteps++ < 25) grantCharacterXp(hero, hero.xpToNext);
    hero.inventory = [
      createItemInstance('health_potion', { id: 'hp_1', quantity: 3 }),
      createItemInstance('elixir_might', { id: 'elx_1', quantity: 1 })
    ];
    hero.hp = 20;
    world.handleMessage(hero.id, { type: 'use_item', itemId: 'hp_1' }, 5000);
    const hpAfterFirst = hero.hp;
    expect(hpAfterFirst).toBeGreaterThan(20);
    expect(hero.inventory.find((i) => i.id === 'hp_1')?.quantity).toBe(2);

    // Immediate retry 200ms later is rejected cleanly without consuming another potion
    world.handleMessage(hero.id, { type: 'use_item', itemId: 'hp_1' }, 5200);
    expect(hero.hp).toBe(hpAfterFirst);
    expect(hero.inventory.find((i) => i.id === 'hp_1')?.quantity).toBe(2);

    // Pure stat Elixir is NOT blocked by recovery cooldown
    world.handleMessage(hero.id, { type: 'use_item', itemId: 'elx_1' }, 5250);
    expect(hero.buffs.some((b) => b.id === 'elixir_buff' && b.name === 'Elixir of Might')).toBe(true);

    // After CONSUMABLE_RECOVERY_COOLDOWN_MS (1500ms), recovery potion succeeds again
    world.handleMessage(hero.id, { type: 'use_item', itemId: 'hp_1' }, 5000 + CONSUMABLE_RECOVERY_COOLDOWN_MS);
    expect(hero.hp).toBeGreaterThan(hpAfterFirst);
    expect(hero.inventory.find((i) => i.id === 'hp_1')?.quantity).toBe(1);
  });

  it('gates endgame portals, Procedural Arcane Rifts (Lv.12), and Endless Trial Arena (Lv.20) away from low-level Era 1 heroes', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const newbie = await world.addPlayer('NewbieGate', 'wizard', (m) => msgs.push(m));
    newbie.level = 5;

    // 1. Valenhold no longer has a direct Ashen Ruins backdoor; Briarwood Chapel Grounds -> Frontier Gate (Lv.18 gate) blocks Lv.5 hero
    expect(OVERWORLD_BLUEPRINTS.valenhold.map.portals.some((p) => p.id === 'portal_to_ruins')).toBe(false);
    const frontierGate = OVERWORLD_BLUEPRINTS.briarwood_chapel_grounds.map.portals.find(
      (p) => p.id === 'portal_briarwood_goblin'
    )!;
    newbie.zoneId = 'briarwood_chapel_grounds';
    newbie.x = frontierGate.x;
    newbie.y = frontierGate.y;
    world.handleMessage(newbie.id, { type: 'use_portal', portalId: frontierGate.id }, 1000);
    expect(newbie.zoneId).toBe('briarwood_chapel_grounds');
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Level 18'))).toBe(true);

    // 2. Ironpeak -> Frostpeak Summit Mountain Lift (Lv.70 gate) blocks Lv.5 hero
    const liftPortal = OVERWORLD_BLUEPRINTS.ironpeak.map.portals.find((p) => p.id === 'portal_ironpeak_frostpeak')!;
    newbie.zoneId = 'ironpeak';
    newbie.x = liftPortal.x;
    newbie.y = liftPortal.y;
    msgs.length = 0;
    world.handleMessage(newbie.id, { type: 'use_portal', portalId: 'portal_ironpeak_frostpeak' }, 5000);
    expect(newbie.zoneId).toBe('ironpeak');
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Level 70'))).toBe(true);

    // 3. Starlight Cove -> Starlight Shoals (Lv.90 gate) blocks Lv.5 hero
    const shoalsPortal = OVERWORLD_BLUEPRINTS.starlight_cove.map.portals.find((p) => p.id === 'portal_cove_shoals')!;
    newbie.zoneId = 'starlight_cove';
    newbie.x = shoalsPortal.x;
    newbie.y = shoalsPortal.y;
    msgs.length = 0;
    world.handleMessage(newbie.id, { type: 'use_portal', portalId: 'portal_cove_shoals' }, 9000);
    expect(newbie.zoneId).toBe('starlight_cove');
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Level 90'))).toBe(true);

    // 4. Rift Tier 1 requires Lv.12 & Endless Trial Arena requires Lv.20
    newbie.zoneId = 'valenhold';
    msgs.length = 0;
    world.handleMessage(newbie.id, { type: 'rift_enter', tier: 1 }, 12_000);
    expect(newbie.zoneId).toBe('valenhold');
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes(`Level ${RIFT_MIN_LEVEL}`))).toBe(true);

    msgs.length = 0;
    world.handleMessage(newbie.id, { type: 'trial_enter' }, 13_000);
    expect(newbie.zoneId).toBe('valenhold');
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes(`Level ${TRIAL_MIN_LEVEL}`))).toBe(true);

    // 5. Party & Dungeons modal renders Instanced Party Quests FIRST (above Your Party & Endgame Challenges)
    const socialSrc = readFileSync(resolve(repoRoot, 'packages/client/src/ui/modalPanels/socialPanel.ts'), 'utf8');
    const htmlStart = socialSrc.indexOf('container.innerHTML = `\n    ${partyTabBarHtml}');
    expect(htmlStart).toBeGreaterThan(-1);
    const renderedSection = socialSrc.slice(htmlStart, htmlStart + 2200);
    const pqIdx = renderedSection.indexOf('Instanced Party Quests (Solo or 1–4 Players)');
    const partyIdx = renderedSection.indexOf('<h3 class="section-heading">Your Party</h3>');
    const endgameIdx = renderedSection.indexOf('Endgame Challenges — Arcane Rifts');
    expect(pqIdx).toBeGreaterThan(-1);
    expect(partyIdx).toBeGreaterThan(pqIdx);
    expect(endgameIdx).toBeGreaterThan(partyIdx);
    const riftIdx = socialSrc.indexOf('Procedural Arcane Rifts (Lv.');
    const trialIdx = socialSrc.indexOf('Endless Trial Arena (Lv.${TRIAL_MIN_LEVEL}+)');
    expect(riftIdx).toBeGreaterThan(-1);
    expect(trialIdx).toBeGreaterThan(riftIdx);
  });
});
