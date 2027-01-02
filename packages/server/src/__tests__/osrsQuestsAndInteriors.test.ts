import { describe, expect, it } from 'vitest';
import {
  buildNpcDialogue,
  createItemInstance,
  GameWorld,
  getCookingBurnChance,
  getOwnedQuestOrBagItemCount,
  getPlayerQuestPoints,
  getQuestStatus,
  getQuestWorldPropsForZone,
  hasBakersHearthMitts,
  INTERIOR_BLUEPRINTS,
  INTERIOR_PROPS,
  isBoxWalkable,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  QUEST_DEFINITIONS,
  QUEST_LIST,
  QUEST_WORLD_PROPS,
  TOTAL_QUEST_POINTS,
  type ServerMessage
} from '@lutik/shared';

function createDeterministicWorld(): GameWorld {
  const store = new MemoryCharacterStore();
  return new GameWorld(store, () => 0.42);
}

describe('OSRS Adventure Quests, Task Board Split, Upgraded Interiors & 3 New Quest Buildings', () => {
  it('excludes Board Task Warrants (isGrindHunt) from Quest Points and includes all 4 Wave 1 OSRS Adventures', () => {
    const osrsQuests = QUEST_LIST.filter((q) => q.isOsrsQuest);
    expect(osrsQuests.map((q) => q.id)).toEqual([
      'quest_osrs_missing_grain_ledger',
      'quest_osrs_whispers_in_stacks',
      'quest_osrs_silent_bell',
      'quest_osrs_shadow_of_briar'
    ]);

    const expectedQp = QUEST_LIST.filter((q) => !q.isTutorialQuest && !q.isGrindHunt).reduce(
      (sum, q) => sum + q.questPoints,
      0
    );
    expect(TOTAL_QUEST_POINTS).toBe(expectedQp);
    // Retired Hunt warrants no longer clutter QUEST_LIST — replaced by Local Requests on Task Boards
    const grindHunts = QUEST_LIST.filter((q) => q.isGrindHunt);
    expect(grindHunts.length).toBe(0);
  });

  it('provisions upgraded Bank & Forge interiors, populates Shop/Hall/Sanctuary NPCs, and builds 3 new enterable quest buildings with valid doors and props', () => {
    // 3 brand-new enterable buildings exist and link cleanly to their parent zones
    expect(INTERIOR_BLUEPRINTS.valenhold_bakery.map.npcs.some((n) => n.id === 'npc_baker_hilda')).toBe(true);
    expect(INTERIOR_BLUEPRINTS.meadows_old_mill.map.portals[0]?.targetZoneId).toBe('meadows');
    expect(INTERIOR_BLUEPRINTS.briarwood_chapel.map.isSafeZone).toBe(false);
    expect(INTERIOR_BLUEPRINTS.briarwood_chapel.spawns.some((s) => s.templateId === 'briar_wraith_boss')).toBe(true);

    // Previously empty Valenhold interiors now have real interactive NPCs
    expect(INTERIOR_BLUEPRINTS.valenhold_shop.map.npcs.some((n) => n.id === 'npc_shop_pippa' && n.role === 'merchant')).toBe(true);
    expect(INTERIOR_BLUEPRINTS.valenhold_hall.map.npcs.some((n) => n.id === 'npc_tavern_chef_garrick')).toBe(true);
    expect(INTERIOR_BLUEPRINTS.valenhold_sanctuary.map.npcs.some((n) => n.id === 'npc_herbalist_maren')).toBe(true);

    // Upgraded Bank & Forge include bespoke craftsmanship props
    expect(INTERIOR_PROPS.valenhold_bank.some((p) => p.kind === 'teller_grille')).toBe(true);
    expect(INTERIOR_PROPS.valenhold_bank.some((p) => p.kind === 'safe_deposit_wall')).toBe(true);
    expect(INTERIOR_PROPS.valenhold_forge.some((p) => p.kind === 'smith_tool_rack')).toBe(true);
    expect(INTERIOR_PROPS.valenhold_forge.some((p) => p.kind === 'bellows_hearth')).toBe(true);
    expect(INTERIOR_PROPS.valenhold_forge.some((p) => p.kind === 'workbench_tools')).toBe(true);

    // Overworld doors for all 3 new buildings exist and stand on walkable tiles
    const valenholdDoor = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.targetZoneId === 'valenhold_bakery');
    expect(valenholdDoor).toBeDefined();
    expect(isBoxWalkable(OVERWORLD_BLUEPRINTS.valenhold.map, valenholdDoor!.x, valenholdDoor!.y)).toBe(true);

    const millDoor = OVERWORLD_BLUEPRINTS.meadows.map.portals.find((p) => p.targetZoneId === 'meadows_old_mill');
    expect(millDoor).toBeDefined();
    expect(isBoxWalkable(OVERWORLD_BLUEPRINTS.meadows.map, millDoor!.x, millDoor!.y)).toBe(true);

    const chapelDoor = OVERWORLD_BLUEPRINTS.briarwood_chapel_grounds.map.portals.find((p) => p.targetZoneId === 'briarwood_chapel');
    expect(chapelDoor).toBeDefined();
    expect(isBoxWalkable(OVERWORLD_BLUEPRINTS.briarwood_chapel_grounds.map, chapelDoor!.x, chapelDoor!.y)).toBe(true);

    // Every interactive OSRS quest prop sits inside a valid zone and has an approachable walkable neighbor tile
    for (const prop of QUEST_WORLD_PROPS) {
      const bp = OVERWORLD_BLUEPRINTS[prop.zoneId] ?? INTERIOR_BLUEPRINTS[prop.zoneId];
      expect(bp, `Missing blueprint for quest prop ${prop.id} in ${prop.zoneId}`).toBeDefined();
      const map = bp!.map;
      let hasApproach = false;
      for (let dy = -2; dy <= 2 && !hasApproach; dy++) {
        for (let dx = -2; dx <= 2 && !hasApproach; dx++) {
          if (isBoxWalkable(map, prop.x + dx, prop.y + dy)) {
            hasApproach = true;
          }
        }
      }
      expect(hasApproach, `Quest prop ${prop.id} at (${prop.x},${prop.y}) in ${prop.zoneId} has no walkable approach tile`).toBe(true);
    }
  });

  it('plays Quest 1 (The Missing Grain Ledger) end-to-end with interactive props, goblin dialogue bluff/bribe, and Baker’s Hearth Mitts -10% burn perk', async () => {
    const world = createDeterministicWorld();
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('BakerHero', 'knight', (m) => msgs.push(m));
    const t = 100_000;

    // Enter Hilda's Bakery from Valenhold
    hero.x = 38;
    hero.y = 13;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_enter_valenhold_bakery' }, t);
    expect(hero.zoneId).toBe('valenhold_bakery');

    // Accept quest from Baker Hilda
    hero.x = 8;
    hero.y = 5;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_baker_hilda', action: 'accept_quest', questId: 'quest_osrs_missing_grain_ledger' },
      t + 100
    );
    expect(getQuestStatus(hero, 'quest_osrs_missing_grain_ledger')).toBe('in_progress');

    // Travel to Meadows -> Old Millhouse and inspect Torn Flour Sacks
    const millDoor = OVERWORLD_BLUEPRINTS.meadows.map.portals.find((p) => p.id === 'portal_enter_meadows_old_mill')!;
    hero.zoneId = 'meadows';
    hero.x = millDoor.x;
    hero.y = millDoor.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_enter_meadows_old_mill' }, t + 200);
    expect(hero.zoneId).toBe('meadows_old_mill');
    expect(getQuestWorldPropsForZone('meadows_old_mill').length).toBe(2);

    hero.x = 4;
    hero.y = 5;
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_mill_torn_sacks' }, t + 300);
    expect(getOwnedQuestOrBagItemCount(hero, 'quest_item_dyed_scrap')).toBe(1);
    expect(hero.quests?.quest_osrs_missing_grain_ledger?.stage).toBe(1);

    // Step outside to confront Sneaky Snag: wrong option keeps stage, bluff option advances!
    const snagNpc = OVERWORLD_BLUEPRINTS.meadows.map.npcs.find((n) => n.id === 'npc_goblin_snag')!;
    hero.zoneId = 'meadows';
    hero.x = snagNpc.x;
    hero.y = snagNpc.y + 1;
    const snagDlg = buildNpcDialogue(hero, snagNpc);
    expect(snagDlg).not.toBeNull();
    expect(snagDlg!.choices.some((c) => c.riddleOptionId === 'bluff_watch')).toBe(true);

    world.handleMessage(
      hero.id,
      {
        type: 'quest_dialogue_action',
        npcId: 'npc_goblin_snag',
        action: 'advance_quest',
        questId: 'quest_osrs_missing_grain_ledger',
        riddleOptionId: 'accuse_blindly'
      },
      t + 400
    );
    expect(hero.quests?.quest_osrs_missing_grain_ledger?.stage).toBe(1);

    world.handleMessage(
      hero.id,
      {
        type: 'quest_dialogue_action',
        npcId: 'npc_goblin_snag',
        action: 'advance_quest',
        questId: 'quest_osrs_missing_grain_ledger',
        riddleOptionId: 'bluff_watch'
      },
      t + 500
    );
    expect(hero.quests?.quest_osrs_missing_grain_ledger?.stage).toBe(2);

    // Return inside Old Millhouse & pry up the Loose Oak Floorboard
    hero.zoneId = 'meadows_old_mill';
    hero.x = 10;
    hero.y = 5;
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_mill_loose_board' }, t + 600);
    expect(getOwnedQuestOrBagItemCount(hero, 'quest_item_grain_ledger')).toBe(1);
    expect(hero.questFlags?.mill_board_opened).toBe(true);

    // Deliver ledger back to Baker Hilda -> completes quest & grants Baker's Hearth Mitts!
    hero.zoneId = 'valenhold_bakery';
    hero.x = 8;
    hero.y = 5;
    const burnBefore = getCookingBurnChance(1, 1, 'valenhold', false, 1, hasBakersHearthMitts(hero));
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_baker_hilda', action: 'advance_quest', questId: 'quest_osrs_missing_grain_ledger' },
      t + 700
    );
    expect(getQuestStatus(hero, 'quest_osrs_missing_grain_ledger')).toBe('completed');
    expect(hasBakersHearthMitts(hero)).toBe(true);
    expect(getPlayerQuestPoints(hero).earned).toBe(1);
    // Quest items cleaned up cleanly on completion
    expect(getOwnedQuestOrBagItemCount(hero, 'quest_item_dyed_scrap')).toBe(0);
    expect(getOwnedQuestOrBagItemCount(hero, 'quest_item_grain_ledger')).toBe(0);

    // Baker's Hearth Mitts cuts cooking burn chance by 10 percentage points!
    const burnAfter = getCookingBurnChance(1, 1, 'valenhold', false, 1, hasBakersHearthMitts(hero));
    expect(Number((burnBefore - burnAfter).toFixed(3))).toBe(0.1);
  });

  it('plays Quest 2 (Whispers in the Stacks) and Quest 3 (The Silent Bell of Mirrorlake) with riddles and item-on-prop casting', async () => {
    const world = createDeterministicWorld();
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('LoreHero', 'wizard', (m) => msgs.push(m));
    const t = 200_000;

    // Quest 2: Library -> Eastern Stacks -> Founder's Riddle -> Royal Bank Manifest -> Whisperwood Stump -> Aldous
    hero.zoneId = 'valenhold_library';
    hero.x = 8;
    hero.y = 5;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_librarian', action: 'accept_quest', questId: 'quest_osrs_whispers_in_stacks' },
      t
    );
    hero.x = 11;
    hero.y = 4;
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_library_eastern_stacks' }, t + 100);
    expect(getOwnedQuestOrBagItemCount(hero, 'quest_item_cipher_page')).toBe(1);

    hero.x = 8;
    hero.y = 5;
    world.handleMessage(
      hero.id,
      {
        type: 'quest_dialogue_action',
        npcId: 'npc_librarian',
        action: 'advance_quest',
        questId: 'quest_osrs_whispers_in_stacks',
        riddleOptionId: 'riddle_bank'
      },
      t + 200
    );
    expect(hero.quests?.quest_osrs_whispers_in_stacks?.stage).toBe(2);

    hero.zoneId = 'valenhold_bank';
    hero.x = 3;
    hero.y = 7;
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_bank_manifest' }, t + 300);
    expect(hero.quests?.quest_osrs_whispers_in_stacks?.stage).toBe(3);

    const stumpProp = QUEST_WORLD_PROPS.find((p) => p.id === 'prop_whisperwood_hollow_stump')!;
    hero.zoneId = 'whisperwood';
    hero.x = stumpProp.x;
    hero.y = stumpProp.y + 1;
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_whisperwood_hollow_stump' }, t + 400);
    expect(getOwnedQuestOrBagItemCount(hero, 'quest_item_founders_signet')).toBe(1);

    hero.zoneId = 'valenhold_library';
    hero.x = 8;
    hero.y = 5;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_librarian', action: 'advance_quest', questId: 'quest_osrs_whispers_in_stacks' },
      t + 500
    );
    expect(getQuestStatus(hero, 'quest_osrs_whispers_in_stacks')).toBe('completed');
    expect(hero.inventory.some((i) => i.templateId === 'archivist_spectacles')).toBe(true);

    // Quest 3: Boathouse Finn -> Forge Blueprints -> Casting Mold (needs 2x Copper Ore + 1x Oak Log!) -> Mirrorlake Pier Bell -> Finn
    hero.zoneId = 'mirrorlake_boathouse';
    hero.x = 8;
    hero.y = 5;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_finn_boathouse', action: 'accept_quest', questId: 'quest_osrs_silent_bell' },
      t + 600
    );

    hero.zoneId = 'valenhold_forge';
    hero.x = 7;
    hero.y = 4;
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_forge_ledger' }, t + 700);
    expect(hero.quests?.quest_osrs_silent_bell?.stage).toBe(1);

    // Attempting Casting Mold without Copper Ore + Oak Log warns & holds stage
    hero.x = 14;
    hero.y = 7;
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_forge_quench_mold' }, t + 800);
    expect(hero.quests?.quest_osrs_silent_bell?.stage).toBe(1);

    // Give materials & pour the Tempered Bell Clapper!
    hero.inventory.push(createItemInstance('copper_ore', { id: 'co1', quantity: 2 }));
    hero.inventory.push(createItemInstance('oak_log', { id: 'ol1', quantity: 1 }));
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_forge_quench_mold' }, t + 900);
    expect(getOwnedQuestOrBagItemCount(hero, 'quest_item_bell_clapper')).toBe(1);
    expect(hero.quests?.quest_osrs_silent_bell?.stage).toBe(2);

    const bellProp = QUEST_WORLD_PROPS.find((p) => p.id === 'prop_mirrorlake_bell')!;
    hero.zoneId = 'mirrorlake';
    hero.x = bellProp.x;
    hero.y = bellProp.y;
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_mirrorlake_bell' }, t + 1000);
    expect(hero.questFlags?.mirrorlake_bell_repaired).toBe(true);
    expect(hero.quests?.quest_osrs_silent_bell?.stage).toBe(3);

    hero.zoneId = 'mirrorlake_boathouse';
    hero.x = 8;
    hero.y = 5;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_finn_boathouse', action: 'advance_quest', questId: 'quest_osrs_silent_bell' },
      t + 1100
    );
    expect(getQuestStatus(hero, 'quest_osrs_silent_bell')).toBe('completed');
    expect(hero.inventory.some((i) => i.templateId === 'bellkeepers_charm')).toBe(true);
  });

  it('plays Quest 4 (Shadow of the Briar) with Sanctuary Mortar, Orin Silvered Stake, Ward Brazier & Lord Malrik boss twist', async () => {
    const world = createDeterministicWorld();
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('WraithSlayer', 'knight', (m) => msgs.push(m));
    hero.level = 10;
    hero.skills.combat.level = 15;
    const t = 300_000;

    // Accept from Herbalist Maren inside Valenhold Sanctuary Apothecary
    hero.zoneId = 'valenhold_sanctuary';
    hero.x = 7;
    hero.y = 4;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_herbalist_maren', action: 'accept_quest', questId: 'quest_osrs_shadow_of_briar' },
      t
    );
    expect(getQuestStatus(hero, 'quest_osrs_shadow_of_briar')).toBe('in_progress');

    // Press Sunleaf Oil at Consecrated Herbal Mortar
    hero.inventory.push(createItemInstance('sunleaf_herb', { id: 'sh1', quantity: 1 }));
    hero.x = 3;
    hero.y = 5;
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_sanctuary_mortar' }, t + 100);
    expect(getOwnedQuestOrBagItemCount(hero, 'quest_item_sunleaf_oil')).toBe(1);

    // Have Orin coat a Silvered Briar Stake
    hero.zoneId = 'valenhold_forge';
    hero.x = 5;
    hero.y = 6;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_blacksmith', action: 'advance_quest', questId: 'quest_osrs_shadow_of_briar' },
      t + 200
    );
    expect(getOwnedQuestOrBagItemCount(hero, 'quest_item_silver_stake')).toBe(1);

    // Enter Briarwood Ruined Chapel from Briarwood Chapel Grounds & light the Ancient Ward Brazier with 1x Oak Log
    const chapelDoor = OVERWORLD_BLUEPRINTS.briarwood_chapel_grounds.map.portals.find(
      (p) => p.id === 'portal_enter_briarwood_chapel'
    )!;
    hero.zoneId = 'briarwood_chapel_grounds';
    hero.x = chapelDoor.x;
    hero.y = chapelDoor.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_enter_briarwood_chapel' }, t + 300);
    expect(hero.zoneId).toBe('briarwood_chapel');

    hero.inventory.push(createItemInstance('oak_log', { id: 'oak_chapel', quantity: 1 }));
    hero.x = 7;
    hero.y = 6;
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_chapel_ward_brazier' }, t + 400);
    expect(hero.questFlags?.chapel_brazier_lit).toBe(true);
    expect(hero.quests?.quest_osrs_shadow_of_briar?.stage).toBe(3);

    // Defeat Lord Malrik inside Briarwood Ruined Chapel (verify Ward-Broken massive damage!)
    const zones = (world as unknown as { zones: Map<string, { monsters: Map<string, { id: string; templateId: string; hp: number; maxHp: number; x: number; y: number }> }> }).zones;
    const chapelZone = zones.get('briarwood_chapel')!;
    const malrik = Array.from(chapelZone.monsters.values()).find((m) => m.templateId === 'briar_wraith_boss');
    expect(malrik).toBeDefined();

    hero.x = malrik!.x;
    hero.y = malrik!.y + 1;
    let tickNow = t + 1000;
    world.handleMessage(hero.id, { type: 'target', monsterId: malrik!.id, hold: true }, tickNow);
    for (let i = 0; i < 60 && malrik!.hp > 0; i++) {
      tickNow += 250;
      world.tick(tickNow);
    }
    expect(malrik!.hp).toBe(0);
    expect(hero.quests?.quest_osrs_shadow_of_briar?.stage).toBe(4);

    // Claim Cracked Silver Reliquary at altar & return signet to Herbalist Maren
    hero.x = 7;
    hero.y = 3;
    world.handleMessage(hero.id, { type: 'interact_quest_prop', propId: 'prop_chapel_reliquary' }, tickNow + 100);
    expect(getOwnedQuestOrBagItemCount(hero, 'quest_item_wraith_signet')).toBe(1);

    hero.zoneId = 'valenhold_sanctuary';
    hero.x = 7;
    hero.y = 4;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_herbalist_maren', action: 'advance_quest', questId: 'quest_osrs_shadow_of_briar' },
      tickNow + 200
    );
    expect(getQuestStatus(hero, 'quest_osrs_shadow_of_briar')).toBe('completed');
    expect(hero.inventory.some((i) => i.templateId === 'wraithbane_pendant')).toBe(true);
    expect(QUEST_DEFINITIONS.quest_osrs_shadow_of_briar.questPoints).toBe(2);
  });
});
