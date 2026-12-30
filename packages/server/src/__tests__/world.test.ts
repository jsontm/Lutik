import { describe, expect, it } from 'vitest';
import {
  addToResourcePouch,
  AP_PER_LEVEL,
  BASIC_ATTACKS,
  BESTIARY_MAX_KILLS,
  BESTIARY_MILESTONES,
  canAllocateSkillNode,
  canFitItemInInventory,
  checkItemEquipRequirements,
  CLASS_DEFS,
  CLOAK_DYE_OPTIONS,
  COLLECTION_LOG_CATEGORIES,
  COLLECTION_LOG_MILESTONES,
  computeEquipmentComparison,
  computeGuildBonuses,
  computeMarketSalePayout,
  computePlayerStats,
  createItemInstance,
  createNewPlayer,
  createPqMapTemplate,
  DAILY_BOUNTY_BONUS_REWARD,
  distanceToPortal,
  ensureDailyBountiesState,
  evaluateDiaryProgress,
  evaluateMonsterDamageAffinity,
  scaleDailyBountyReward,
  findFacingTargetMonster,
  findPath,
  FIRST_JOB_UNLOCK_LEVEL,
  GameWorld,
  generateProceduralRift,
  getAttackAffinityTags,
  getBagSellAllSummary,
  getBeginnerSpells,
  getBestiaryEntries,
  getBestiarySpeciesBonus,
  getBestiarySummary,
  getCollectionLogBonus,
  getCollectionLogSummary,
  getConsumableQuantity,
  getCookingBurnChance,
  getEffectiveItemStats,
  getEquipmentSalvageYield,
  getEquippedBasicAttack,
  getEquippedSkillingTool,
  getEquippedTitleDef,
  getFirstJobSpellsForClass,
  getItemRequiredJobTier,
  getJunkSellSummary,
  getMonsterAggroBadge,
  getMonsterWalkSpeed,
  getNpcQuestMarker,
  getPartyXpPoolMultiplier,
  getPlayerCoreStats,
  getPlayerJobDisplayName,
  getPlayerJobTier,
  getPlayerMaxBankSlots,
  getPlayerMoveSpeedMultiplier,
  getPlayerQuestPoints,
  getPlayerXpMultiplier,
  getPortalRect,
  getPortalSignpostPos,
  getPriorTierPointGate,
  getQuestStatus,
  getResourcePouchCapacity,
  getResourcePouchUsed,
  getQuickConsumableSlots,
  getSecondJobSpellsForClass,
  getSharedVaultTransferFee,
  getSkillBranchesForTier,
  getSkillGuide,
  getSkillNodesForClass,
  getSkillRank,
  getSpellsForClass,
  getSubClassSpells,
  getTierMaxPoints,
  getTierPointsSpent,
  getTotalEarnedSp,
  getUnlockedTitleIds,
  getZoneBlueprintById,
  getZoneSignpostTheme,
  grantCharacterXp,
  GUILD_HALL_UPGRADES,
  GUILD_MILESTONE_DEFS,
  GUILD_PERKS,
  HAIR_COLOR_OPTIONS,
  HAIR_STYLE_OPTIONS,
  hasDiaryPerk,
  hasQuestUnlock,
  INTERIOR_BLUEPRINTS,
  isAimableAttackSpell,
  isAimableMovementSpell,
  isAimableSpell,
  isBagSellAllItem,
  isBoxWalkable,
  isDamageSkinUnlocked,
  isJunkSellableItem,
  isPointInPortal,
  isPointInTelegraph,
  isTileWalkable,
  isTutorialZoneId,
  ITEM_TEMPLATES,
  LEGENDARY_ASPECTS,
  MAX_INVENTORY_SIZE,
  MAX_PARTY_SIZE,
  MAX_QUEST_INVENTORY_SIZE,
  MAX_RIFT_TIER,
  MAX_SHARED_BANK_SIZE,
  MAX_SHOP_BUYBACK_ITEMS,
  meetsLootRarityFilter,
  MemoryCharacterStore,
  MINI_EVENT_ACTIVE_MS,
  MINI_EVENT_COOLDOWN_MS,
  MINI_WORLD_EVENTS,
  MONSTER_IDLE_WALK_SPEED,
  MONSTER_TEMPLATES,
  MOUNT_DEFS,
  MOUNT_LIST,
  normalizeLoadedPlayer,
  OVERWORLD_BLUEPRINTS,
  PET_DEFS,
  PET_LIST,
  PLAYER_SPEED_TILES_PER_SEC,
  PLAYER_TITLES,
  PQ_DEFINITIONS,
  PQ_LIST,
  QUEST_DEFINITIONS,
  QUEST_ITEM_DROP_RULES,
  QUEST_LIST,
  RARITY_TABLE,
  rollMonsterDamage,
  rollPlayerDamage,
  rollRarity,
  sanitizeCosmeticsUpdate,
  SKILL_BRANCH_MAP,
  sortPlayerInventory,
  SPELLS,
  STARFALL_FIRST_QUEST_ID,
  SUBCLASS_DEFS,
  SUBCLASS_UNLOCK_LEVEL,
  TOTAL_QUEST_POINTS,
  TRIAL_INTERMISSION_MS,
  TRIAL_MOUNT_UNLOCK_WAVE,
  TRIAL_SHOP_STOCK,
  TRIAL_SKIN_UNLOCK_WAVE,
  TUTORIAL_GROVE_BLUEPRINT,
  TUTORIAL_GROVE_ZONE_ID,
  TUTORIAL_HARBOR_BLUEPRINT,
  TUTORIAL_HARBOR_ZONE_ID,
  TUTORIAL_ISLAND_BLUEPRINT,
  TUTORIAL_ISLAND_ZONE_ID,
  TUTORIAL_MENU_GUIDES,
  TUTORIAL_RUINS_BLUEPRINT,
  TUTORIAL_RUINS_ZONE_ID,
  TUTORIAL_STEP_ORDER,
  TUTORIAL_STEP_REQUIREMENTS,
  VALENHOLD_HARBOR_SPAWN,
  WORLD_BOSS_INITIAL_DELAY_MS,
  WORLD_BOSS_INTERVAL_MS,
  WORLD_BOSS_ROTATION,
  WORLD_MAP_ZONE_MAP,
  WORLD_MAP_EDGES,
  WORLD_MAP_ZONES,
  xpForNextLevel,
  ZONE_DIARIES,
  ZONE_DIARY_MAP,
  type JobTier,
  type PlayerState,
  type ServerMessage,
  type SkillGuideKey,
  type TelegraphZone,
  type ZoneSnapshot
} from '@lutik/shared';

function createDeterministicRng(values: number[]) {
  let idx = 0;
  return () => {
    const v = values[idx % values.length];
    idx++;
    return v;
  };
}

function promoteToFirstJob(world: GameWorld, player: PlayerState, level = FIRST_JOB_UNLOCK_LEVEL): void {
  if (player.level < level) player.level = level;
  world.handleMessage(player.id, { type: 'advance_first_job' }, 50);
  player.hp = player.maxHp;
  player.mp = player.maxMp;
}

function maxTierAbilityPoints(player: PlayerState, tier: JobTier): void {
  if (!player.skillRanks) player.skillRanks = {};
  const branches = getSkillBranchesForTier(player.classId, tier, player.subClass);
  const allNodes = getSkillNodesForClass(player.classId, player.subClass);
  for (const br of branches) {
    const nodes = allNodes.filter((n) => n.branchId === br.id);
    const chosenGroups = new Set<string>();
    for (const n of nodes) {
      if (n.exclusiveGroup) {
        if (chosenGroups.has(n.exclusiveGroup)) continue;
        chosenGroups.add(n.exclusiveGroup);
      }
      player.skillRanks[n.id] = n.maxRank;
    }
  }
}

describe('Lutik MMORPG Core Systems', () => {
  it('rolls rarity tiers across Common to Mythic and scales stats with upgrades', () => {
    const common = rollRarity(() => 0.05);
    const mythic = rollRarity(() => 0.999);
    expect(common).toBe('common');
    expect(mythic).toBe('mythic');

    const baseBlade = createItemInstance('iron_runeblade', { id: 'b1', rarity: 'rare', rng: () => 0.2 });
    const stats0 = getEffectiveItemStats(baseBlade);
    baseBlade.upgradeLevel = 5;
    const stats5 = getEffectiveItemStats(baseBlade);

    expect((stats5.attack ?? 0)).toBeGreaterThan(stats0.attack ?? 0);
    expect(Object.keys(baseBlade.bonusStats).length).toBeGreaterThan(0);
  });

  it('supports Knight, Wizard, and Ranger combat, skill training, and spell casting', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const messages: ServerMessage[] = [];

    const wizard = await world.addPlayer('Merlin', 'wizard', (m) => messages.push(m));
    expect(wizard.classId).toBe('wizard');
    expect(wizard.zoneId).toBe('valenhold');
    promoteToFirstJob(world, wizard);

    // Find training dummy in Valenhold and target it
    const welcome = messages.find((m) => m.type === 'state');
    expect(welcome && welcome.type === 'state').toBe(true);
    const dummy = welcome && welcome.type === 'state' ? welcome.snapshot.monsters[0] : null;
    expect(dummy).toBeTruthy();

    // Move close to dummy and cast Arcane Bolt
    wizard.x = dummy!.x + 2;
    wizard.y = dummy!.y;
    world.handleMessage(wizard.id, { type: 'target', monsterId: dummy!.id, hold: true }, 1000);
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt' }, 1000);

    expect(wizard.mp).toBeLessThan(wizard.maxMp);
    expect(wizard.skills.combat.xp).toBeGreaterThan(0);

    // Tick auto-attack so wizard deals basic damage & gains more combat skill XP
    const xpBefore = wizard.skills.combat.xp;
    world.tick(3000);
    expect(wizard.skills.combat.xp).toBeGreaterThan(xpBefore);
  });

  it('upgrades gear with Starlight Stones and respects Warding Charm protection on +5 failure', async () => {
    const store = new MemoryCharacterStore();
    // Control upgrade rolls directly (independent of constructor monster spawn RNG calls)
    let roll = 0.1;
    const world = new GameWorld(store, () => roll);
    const messages: ServerMessage[] = [];

    const knight = await world.addPlayer('Arthur', 'knight', (m) => messages.push(m));
    knight.x = 14;
    knight.y = 6;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_enter_valenhold_forge' }, 900);
    expect(knight.zoneId).toBe('valenhold_forge');
    knight.x = 6;
    knight.y = 5;
    const weapon = knight.equipment.weapon!;
    const statsBefore = computePlayerStats(knight);

    // Upgrade +0 -> +1 (100% success)
    world.handleMessage(knight.id, { type: 'upgrade_item', itemId: weapon.id, useSafeCharm: false }, 1000);
    expect(weapon.upgradeLevel).toBe(1);
    const statsAfter = computePlayerStats(knight);
    expect(statsAfter.attackPower).toBeGreaterThan(statsBefore.attackPower);

    // Put weapon at +4 (upgrading to +5 has downgradeOnFail = true) and verify Warding Charm protects it on fail
    weapon.upgradeLevel = 4;
    knight.gold = 2000;
    const stones = knight.inventory.find((i) => i.templateId === 'starlight_stone')!;
    stones.quantity = 10;
    roll = 0.99;

    world.handleMessage(knight.id, { type: 'upgrade_item', itemId: weapon.id, useSafeCharm: true }, 2000);
    const lastUpgrade = [...messages].reverse().find((m) => m.type === 'upgrade_result');
    expect(lastUpgrade?.type).toBe('upgrade_result');
    if (lastUpgrade?.type === 'upgrade_result') {
      expect(lastUpgrade.result.success).toBe(false);
      expect(lastUpgrade.result.protected).toBe(true);
      expect(lastUpgrade.result.downgraded).toBe(false);
    }
    expect(weapon.upgradeLevel).toBe(4);
  });

  it('completes a full 3-stage MapleStory-style Party Quest instance with a 2-player party', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.15);
    const p1Msgs: ServerMessage[] = [];
    const p2Msgs: ServerMessage[] = [];

    const ranger = await world.addPlayer('Robin', 'ranger', (m) => p1Msgs.push(m));
    const knight = await world.addPlayer('Galahad', 'knight', (m) => p2Msgs.push(m));

    // Boost gear & allocated Lv.16 stats so the test clears Era 1 PQ stages cleanly
    promoteToFirstJob(world, ranger, 16);
    ranger.baseStats = { str: 10, int: 6, dex: 48, vit: 40 };
    ranger.skills.combat.level = 35;
    ranger.maxHp = 1800;
    ranger.hp = 1800;
    promoteToFirstJob(world, knight, 16);
    knight.baseStats = { str: 46, int: 6, dex: 12, vit: 42 };
    knight.skills.combat.level = 35;
    knight.maxHp = 2200;
    knight.hp = 2200;

    // Create party & join
    world.handleMessage(ranger.id, { type: 'party_create', name: 'Crypt Raiders' }, 1000);
    expect(ranger.partyId).toBeTruthy();
    world.handleMessage(knight.id, { type: 'party_join', partyId: ranger.partyId! }, 1050);
    expect(knight.partyId).toBe(ranger.partyId);

    // Enter Moonlit Crypt PQ as leader — both party members teleport into the SAME isolated instance!
    world.handleMessage(ranger.id, { type: 'pq_enter', pqId: 'moonlit_crypt' }, 1100);
    expect(ranger.zoneId).toMatch(/^pq_moonlit_crypt_/);
    expect(knight.zoneId).toBe(ranger.zoneId);

    const getLatestSnap = () => {
      const st = [...p1Msgs].reverse().find((m) => m.type === 'state');
      return st?.type === 'state' ? st.snapshot : null;
    };

    let now = 2000;
    world.tick(now);
    let snap = getLatestSnap()!;
    expect(snap.pq?.stageIndex).toBe(0);

    // Stage 1: Defeat all 5 guardians
    for (const mon of snap.monsters) {
      ranger.x = mon.x;
      ranger.y = mon.y + 1;
      world.handleMessage(ranger.id, { type: 'target', monsterId: mon.id, hold: true }, now);
      for (let step = 0; step < 40; step++) {
        ranger.hp = ranger.maxHp;
        knight.hp = knight.maxHp;
        now += 1100;
        world.tick(now);
        const live = getLatestSnap()!.monsters.find((m) => m.id === mon.id);
        if (!live || live.hp <= 0) break;
      }
    }

    snap = getLatestSnap()!;
    expect(snap.pq?.stageIndex).toBe(1);

    // Stage 2: Attune all 3 Mystic Obelisks
    for (const ob of snap.obelisks) {
      knight.x = ob.x;
      knight.y = ob.y + 1;
      now += 200;
      world.handleMessage(knight.id, { type: 'interact_obelisk', obeliskId: ob.id }, now);
    }
    now += 200;
    world.tick(now);

    snap = getLatestSnap()!;
    expect(snap.pq?.stageIndex).toBe(2);
    const boss = snap.monsters.find((m) => m.isBoss);
    expect(boss).toBeTruthy();

    // Stage 3: Defeat Crypt Warden Boss (with both party members engaging the scaled 2-player boss!)
    const bagBefore = ranger.inventory.length;
    ranger.x = boss!.x;
    ranger.y = boss!.y + 2;
    knight.x = boss!.x;
    knight.y = boss!.y + 1;
    world.handleMessage(ranger.id, { type: 'target', monsterId: boss!.id, hold: true }, now);
    world.handleMessage(knight.id, { type: 'target', monsterId: boss!.id, hold: true }, now);
    for (let step = 0; step < 260; step++) {
      ranger.hp = ranger.maxHp;
      knight.hp = knight.maxHp;
      now += 900;
      world.tick(now);
      if (getLatestSnap()?.pq?.completed) break;
    }

    snap = getLatestSnap()!;
    expect(snap.pq?.completed).toBe(true);
    // Guaranteed relic added to inventory!
    expect(ranger.inventory.length).toBeGreaterThan(bagBefore);
  });

  it('supports 8-directional analog stick move_vec, wall sliding, and kiting without auto-chase fighting the stick', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('Brawler', 'knight', (m) => msgs.push(m));

    const startX = knight.x;
    const startY = knight.y;

    // Diagonal step SE (+1, +1)
    world.handleMessage(knight.id, { type: 'move_vec', dx: 1, dy: 1 }, 1000);
    expect(knight.x).toBe(startX + 1);
    expect(knight.y).toBe(startY + 1);

    // Wall-slide test: place knight right below top tree wall (y=1, x=5) and steer NE (+1, -1)
    knight.x = 5;
    knight.y = 1;
    world.handleMessage(knight.id, { type: 'move_vec', dx: 1, dy: -1 }, 1300);
    // North (y=0) is blocked by trees, so should smoothly slide East to (6, 1)
    expect(knight.x).toBe(6);
    expect(knight.y).toBe(1);

    // Kiting test: target training dummy, then pull away with analog stick — tick should NOT snap knight back!
    const stateMsg = msgs.find((m) => m.type === 'state');
    const dummy = stateMsg && stateMsg.type === 'state' ? stateMsg.snapshot.monsters[0] : null;
    expect(dummy).toBeTruthy();

    knight.x = dummy!.x + 1;
    knight.y = dummy!.y;
    world.handleMessage(knight.id, { type: 'target', monsterId: dummy!.id }, 2000);
    // Walk away east using analog stick
    world.handleMessage(knight.id, { type: 'move_vec', dx: 1, dy: 0 }, 2200);
    const kitedX = knight.x;
    expect(kitedX).toBe(dummy!.x + 2);
    // Tick within manual-steering grace window -> should NOT auto-chase back west!
    world.tick(2450);
    expect(knight.x).toBe(kitedX);
  });

  it('glides smoothly with continuous 360-degree move_stick, slides along walls, and enters portals cleanly', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const ranger = await world.addPlayer('Glide', 'ranger', (m) => msgs.push(m));

    // Start at open cobblestone square (11, 10) and push diagonally at ~30 deg SE
    const startX = ranger.x;
    const startY = ranger.y;
    world.tick(1000);
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 0.866, vy: 0.5 }, 1000);
    world.tick(1100); // 100ms tick
    world.tick(1200); // 200ms elapsed total (~0.56 tiles traveled continuously at 2.8 tiles/sec)

    expect(ranger.x).toBeGreaterThan(startX + 0.3);
    expect(ranger.y).toBeGreaterThan(startY + 0.15);
    // Verify continuous sub-tile precision (not snapped to integer!)
    expect(Number.isInteger(ranger.x)).toBe(false);

    // Stop stick -> halts immediately
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 0, vy: 0 }, 1200);
    const stoppedX = ranger.x;
    world.tick(1250);
    expect(ranger.x).toBeCloseTo(stoppedX, 5);

    // Smooth wall-sliding against north tree border (y=1.0 -> try pushing NE)
    ranger.x = 7;
    ranger.y = 1.05;
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 0.7, vy: -0.7 }, 1300);
    world.tick(1550);
    expect(ranger.x).toBeGreaterThan(7.3);
    expect(ranger.y).toBeGreaterThanOrEqual(0.28); // Boots stay cleanly in front of solid y=0 tree trunks!
    expect(isBoxWalkable(getZoneBlueprintById('valenhold')!.map, ranger.x, ranger.y)).toBe(true);

    // Walking smoothly right up to the East edge portal transitions to Whispering Meadows!
    ranger.x = 42.2;
    ranger.y = 15;
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 1, vy: 0 }, 2000);
    for (let t = 2050; t <= 2250; t += 50) {
      world.tick(t);
    }
    expect(ranger.zoneId).toBe('meadows');
  });

  it('enforces distinct class auto-attack ranges (Knight < Wizard < Ranger), move-while-auto-attacking, and clean stop on leaving range or tapping away', async () => {
    expect(CLASS_DEFS.knight.attackRange).toBeLessThan(CLASS_DEFS.wizard.attackRange);
    expect(CLASS_DEFS.wizard.attackRange).toBeLessThan(CLASS_DEFS.ranger.attackRange);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const kMsgs: ServerMessage[] = [];
    const wMsgs: ServerMessage[] = [];
    const rMsgs: ServerMessage[] = [];

    const knight = await world.addPlayer('SirK', 'knight', (m) => kMsgs.push(m));
    const wizard = await world.addPlayer('ArchW', 'wizard', (m) => wMsgs.push(m));
    const ranger = await world.addPlayer('LongR', 'ranger', (m) => rMsgs.push(m));
    promoteToFirstJob(world, knight);
    promoteToFirstJob(world, wizard);
    promoteToFirstJob(world, ranger);

    const getSnap = (arr: ServerMessage[]) => {
      const st = [...arr].reverse().find((m) => m.type === 'state');
      return st && st.type === 'state' ? st.snapshot : null;
    };
    const dummy = getSnap(kMsgs)!.monsters[0]; // (6, 11)

    // 1. Knight swings sword with slash FX in melee range (1.5 tiles), and stops attacking upon stepping outside 1.9
    knight.x = dummy.x + 1.5;
    knight.y = dummy.y;
    world.handleMessage(knight.id, { type: 'target', monsterId: dummy.id, hold: true }, 1000);
    world.tick(1050);
    expect(knight.attackAnimUntil).toBeGreaterThan(1050);
    const slashFx = kMsgs.some((m) => m.type === 'effects' && m.events.some((e) => e.kind === 'slash'));
    expect(slashFx).toBe(true);

    // Step east past Knight's 1.9 melee range -> stops attacking cleanly (no further swings out of range)
    const lastSwingAt = knight.lastAttackAt;
    world.handleMessage(knight.id, { type: 'move_stick', vx: 1, vy: 0 }, 1100);
    world.tick(1300);
    world.tick(1500); // moves > 0.7 tiles east -> dist > 2.2 > 1.9
    world.handleMessage(knight.id, { type: 'move_stick', vx: 0, vy: 0 }, 1500);
    world.tick(2400);
    expect(knight.isAttacking).toBe(false);
    expect(knight.lastAttackAt).toBe(lastSwingAt);

    // 2. Wizard shoots physical Fireball projectile at medium range (4.2 tiles) AND keeps attacking while strafing and holding!
    wizard.x = dummy.x + 4.2;
    wizard.y = dummy.y;
    world.tick(2000);
    world.handleMessage(wizard.id, { type: 'target', monsterId: dummy.id, hold: true }, 2000);
    world.handleMessage(wizard.id, { type: 'move_stick', vx: 0, vy: -1 }, 2000); // strafe north while holding attack
    world.tick(2050);
    const snapW = getSnap(wMsgs)!;
    const fireball = snapW.projectiles.find((p) => p.ownerId === wizard.id && p.style === 'fireball');
    expect(fireball).toBeTruthy();
    expect(wizard.y).toBeLessThan(dummy.y); // actively moved while firing!
    expect(wizard.targetId).toBe(dummy.id);
    expect(wizard.isAttacking).toBe(true);
    world.handleMessage(wizard.id, { type: 'move_stick', vx: 0, vy: 0 }, 2050);

    // Tapping an NPC or untargeting cleanly stops attacking
    world.handleMessage(wizard.id, { type: 'interact_npc', npcId: 'npc_healer' }, 2100);
    expect(wizard.targetId).toBeNull();
    expect(wizard.isAttacking).toBe(false);

    // 3. Ranger shoots physical Arrow projectile at long range (6.5 tiles — beyond Wizard's 5.2 range!)
    ranger.x = dummy.x + 6.5;
    ranger.y = dummy.y;
    world.tick(3000);
    world.handleMessage(ranger.id, { type: 'target', monsterId: dummy.id }, 3000);
    world.tick(3050);
    const snapR = getSnap(rMsgs)!;
    const arrow = snapR.projectiles.find((p) => p.ownerId === ranger.id && p.style === 'arrow');
    expect(arrow).toBeTruthy();
  });

  it('requires aimed attack abilities to face the enemy and allows auto-attack projectiles to miss moving foes', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const wizard = await world.addPlayer('AimMage', 'wizard', (m) => msgs.push(m));
    const ranger = await world.addPlayer('AimBow', 'ranger', () => {});
    promoteToFirstJob(world, wizard);
    promoteToFirstJob(world, ranger);

    const getSnap = () => {
      const st = [...msgs].reverse().find((m) => m.type === 'state');
      return st && st.type === 'state' ? st.snapshot : null;
    };
    const dummy = getSnap()!.monsters[0]; // (6, 11)

    // Place Wizard 3 tiles EAST of dummy, face AWAY (East: aimX = 1, aimY = 0) and cast Arcane Bolt
    wizard.x = dummy.x + 3;
    wizard.y = dummy.y;
    const dummyHpStart = dummy.hp;
    world.tick(1000);
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: 1, aimY: 0 }, 1000);
    for (let t = 1050; t <= 1600; t += 50) {
      world.tick(t);
    }
    // Bolt flew East away from dummy -> dummy took ZERO damage!
    expect(getSnap()!.monsters[0].hp).toBe(dummyHpStart);

    // Now face WEST toward the dummy (aimX = -1, aimY = 0) and cast Arcane Bolt -> connects!
    world.tick(4000);
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: -1, aimY: 0 }, 4000);
    for (let t = 4050; t <= 4600; t += 50) {
      world.tick(t);
    }
    expect(getSnap()!.monsters[0].hp).toBeLessThan(dummyHpStart);

    // Ranger Arrow Volley fires a 5-arrow aimed fan spread in facing direction
    ranger.x = dummy.x + 6;
    ranger.y = dummy.y;
    world.tick(5000);
    world.handleMessage(ranger.id, { type: 'cast_spell', spellId: 'ranger_volley', aimX: -1, aimY: 0 }, 5000);
    world.tick(5050);
    const volleyArrows = getSnap()!.projectiles.filter((p) => p.ownerId === ranger.id && p.style === 'arrow');
    expect(volleyArrows.length).toBe(5);
    // All arrows travel westward (vx < 0) in a fan spread
    expect(volleyArrows.every((p) => p.vx < 0)).toBe(true);
    const vySet = new Set(volleyArrows.map((p) => Number(p.vy.toFixed(2))));
    expect(vySet.size).toBe(5);

    // Auto-attack fireball projectile misses if target moves out of flight path!
    // Enter Whispering Meadows and target an Emerald Slime from 4.8 tiles away
    world.handleMessage(wizard.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 6000);
    wizard.x = 42;
    wizard.y = 15;
    world.handleMessage(wizard.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 6050);
    expect(wizard.zoneId).toBe('meadows');
    world.tick(6100);
    const meadowsSnap = getSnap()!;
    const slime = meadowsSnap.monsters.find((m) => m.templateId === 'emerald_slime')!;
    expect(slime).toBeTruthy();

    // Stand 4.6 tiles west of slime so auto-attack spawns a fireball heading east
    wizard.x = Math.max(2, slime.x - 4.6);
    wizard.y = slime.y;
    const slimeHpBefore = slime.hp;
    world.handleMessage(wizard.id, { type: 'target', monsterId: slime.id }, 6200);
    world.tick(6250);
    // Stop auto-attack immediately after first fireball spawns
    world.handleMessage(wizard.id, { type: 'target', monsterId: null }, 6260);
    // Move the internal slime monster 3 tiles south out of the fireball's path!
    const internalZone = (world as unknown as { zones: Map<string, { monsters: Map<string, { y: number; hp: number }> }> }).zones.get('meadows')!;
    const internalSlime = internalZone.monsters.get(slime.id)!;
    internalSlime.y += 3;
    // Advance until fireball expires at maxRange -> slime dodged it cleanly (0 damage)!
    for (let t = 6300; t <= 7200; t += 50) {
      world.tick(t);
    }
    expect(internalSlime.hp).toBe(slimeHpBefore);
  });

  it('supports Knight Shield Block, Ranger Dodge Roll (dash + i-frames), and Wizard Arcane Blink (wall-safe teleport)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const kMsgs: ServerMessage[] = [];
    const rMsgs: ServerMessage[] = [];
    const wMsgs: ServerMessage[] = [];

    const knight = await world.addPlayer('TankK', 'knight', (m) => kMsgs.push(m));
    const ranger = await world.addPlayer('RollR', 'ranger', (m) => rMsgs.push(m));
    const wizard = await world.addPlayer('BlinkW', 'wizard', (m) => wMsgs.push(m));
    promoteToFirstJob(world, knight);
    promoteToFirstJob(world, ranger);
    promoteToFirstJob(world, wizard);

    // Teleport all three to Whispering Meadows
    for (const p of [knight, ranger, wizard]) {
      p.x = 42;
      p.y = 15;
      world.handleMessage(p.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    }
    expect(knight.zoneId).toBe('meadows');

    // 1. Wizard Arcane Blink: teleports ~3.8 tiles along facing direction on open road
    wizard.x = 4;
    wizard.y = 22;
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_blink', aimX: 1, aimY: 0 }, 1100);
    expect(wizard.x).toBeGreaterThan(7.4);
    expect(wizard.invulnUntil).toBeGreaterThan(1100);
    // Blinking straight into north tree border (y=0) stops safely without clipping into wall!
    wizard.x = 9;
    wizard.y = 1.6;
    wizard.spellCooldowns['wizard_blink'] = 0;
    wizard.mp = wizard.maxMp;
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_blink', aimX: 0, aimY: -1 }, 1200);
    expect(wizard.y).toBeGreaterThanOrEqual(0.28);
    expect(isBoxWalkable(getZoneBlueprintById('meadows')!.map, wizard.x, wizard.y)).toBe(true);

    // 2. Ranger Dodge Roll: dashes smoothly ~3 tiles continuously with i-frames and phases through enemy projectile!
    ranger.x = 5;
    ranger.y = 9;
    const rangerHpBefore = ranger.hp;
    world.handleMessage(ranger.id, { type: 'cast_spell', spellId: 'ranger_dodge_roll', aimX: 1, aimY: 0 }, 2000);
    expect(ranger.invulnUntil).toBeGreaterThan(2000);
    // Spawn an enemy projectile right onto the Ranger's path during i-frames
    const meadowsZone = (world as unknown as {
      zones: Map<string, { projectiles: Map<string, Record<string, unknown>> }>;
    }).zones.get('meadows')!;
    meadowsZone.projectiles.set('test_dodge_shot', {
      id: 'test_dodge_shot',
      ownerKind: 'monster',
      ownerId: 'm_test',
      x: 6.2,
      y: 9,
      startX: 6.2,
      startY: 9,
      vx: -6,
      vy: 0,
      radius: 0.4,
      style: 'slime',
      color: '#5ee370',
      maxRange: 8,
      traveled: 0,
      powerMultiplier: 1,
      extraCrit: 0,
      attackPower: 25,
      pierce: false,
      hitIds: new Set()
    });
    for (let t = 2040; t <= 2280; t += 40) {
      world.tick(t);
    }
    expect(ranger.x).toBeGreaterThan(7.4);
    expect(ranger.hp).toBe(rangerHpBefore); // 0 damage thanks to Dodge Roll i-frames!
    const dodgeFx = rMsgs.some((m) => m.type === 'effects' && m.events.some((e) => e.kind === 'dodge' && e.text === 'DODGED!'));
    expect(dodgeFx).toBe(true);

    // 3. Knight Shield Block: intercepts and destroys enemy projectile with BLOCKED! and 0 HP loss!
    knight.x = 12;
    knight.y = 10;
    const knightHpBefore = knight.hp;
    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_shield_block' }, 3000);
    expect(knight.blockUntil).toBeGreaterThan(3000);
    meadowsZone.projectiles.set('test_block_shot', {
      id: 'test_block_shot',
      ownerKind: 'monster',
      ownerId: 'm_test',
      x: 13.5,
      y: 10,
      startX: 13.5,
      startY: 10,
      vx: -8,
      vy: 0,
      radius: 0.35,
      style: 'dagger',
      color: '#f5b041',
      maxRange: 8,
      traveled: 0,
      powerMultiplier: 1,
      extraCrit: 0,
      attackPower: 30,
      pierce: false,
      hitIds: new Set()
    });
    for (let t = 3040; t <= 3320; t += 40) {
      world.tick(t);
    }
    expect(knight.hp).toBe(knightHpBefore);
    expect(meadowsZone.projectiles.has('test_block_shot')).toBe(false);
    const blockFx = kMsgs.some((m) => m.type === 'effects' && m.events.some((e) => e.kind === 'block' && e.text === 'BLOCKED!'));
    expect(blockFx).toBe(true);
  });

  it('fires RotMG-style dodgeable enemy projectiles in Whispering Meadows that can be sidestepped or hit the player', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const ranger = await world.addPlayer('Dodger', 'ranger', (m) => msgs.push(m));

    const getSnap = () => {
      const st = [...msgs].reverse().find((m) => m.type === 'state');
      return st && st.type === 'state' ? st.snapshot : null;
    };

    // Enter Whispering Meadows -> Briarwood Thicket for Briar Spider 2-shot venom V-spread dodge test
    ranger.x = 42;
    ranger.y = 15;
    world.handleMessage(ranger.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 950);
    ranger.x = 66;
    ranger.y = 22;
    world.handleMessage(ranger.id, { type: 'use_portal', portalId: 'portal_meadows_briarwood' }, 1000);
    world.tick(1050);

    const spider = getSnap()!.monsters.find((m) => m.templateId === 'briar_spider')!;
    expect(spider).toBeTruthy();
    const briarZone = (world as unknown as { zones: Map<string, { monsters: Map<string, { id: string }> }> }).zones.get('briarwood_thicket')!;
    for (const m of Array.from(briarZone.monsters.values())) {
      if (m.id !== spider.id) briarZone.monsters.delete(m.id);
    }

    // Stand 2.8 tiles west of Briar Spider (inside its tightened 3.0 aggroRange) so it fires a 2-shot venom V-spread
    ranger.x = spider.x - 2.8;
    ranger.y = spider.y;
    const hpStart = ranger.hp;
    let enemyProjectilesSeen = 0;
    let firedAt = 1100;
    for (let t = 1100; t <= 3200; t += 50) {
      world.tick(t);
      const enemyShots = getSnap()!.projectiles.filter((p) => p.ownerKind === 'monster');
      if (enemyShots.length > 0) {
        enemyProjectilesSeen = Math.max(enemyProjectilesSeen, enemyShots.length);
        firedAt = t;
        // Immediately sidestep sharply north using analog stick to dodge the volley!
        world.handleMessage(ranger.id, { type: 'move_stick', vx: 0, vy: -1 }, t);
        break;
      }
    }
    expect(enemyProjectilesSeen).toBeGreaterThanOrEqual(2); // Briar Spider fires 2-shot venom V-spread

    // Keep sidestepping out of the line of fire while shots pass harmlessly by
    for (let t = firedAt + 50; t <= firedAt + 1400; t += 50) {
      world.tick(t);
    }
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 0, vy: 0 }, firedAt + 1400);
    expect(ranger.hp).toBe(hpStart); // Completely dodged!

    // Now stand still in front of the Briar Spider without sidestepping and verify un-dodged enemy projectiles DO deal damage!
    const liveSpider = getSnap()!.monsters.find((m) => m.id === spider.id)!;
    ranger.x = liveSpider.x - 2.0;
    ranger.y = liveSpider.y;
    for (let t = firedAt + 1450; t <= firedAt + 6200; t += 50) {
      world.tick(t);
      if (ranger.hp < hpStart) break;
    }
    expect(ranger.hp).toBeLessThan(hpStart);
  });

  it('selects the closest live enemy in the player facing cone for the Auto-Attack button chevron', async () => {
    const monsters = [
      { id: 'behind_close', x: 8, y: 10, hp: 100 }, // 2 tiles WEST (behind when facing East)
      { id: 'front_far', x: 15, y: 10, hp: 100 }, // 5 tiles EAST
      { id: 'front_close', x: 13, y: 10.5, hp: 100 }, // ~3.04 tiles EAST
      { id: 'front_dead', x: 11, y: 10, hp: 0 } // dead monster closer in front (ignored)
    ];

    // Facing East (1, 0): should ignore closer monster behind and dead monster, pick front_close!
    const eastPick = findFacingTargetMonster(10, 10, 1, 0, monsters, CLASS_DEFS.wizard.attackRange);
    expect(eastPick?.id).toBe('front_close');

    // Turning West (-1, 0): should immediately switch chevron to behind_close!
    const westPick = findFacingTargetMonster(10, 10, -1, 0, monsters, CLASS_DEFS.wizard.attackRange);
    expect(westPick?.id).toBe('behind_close');

    // Facing North (0, -1) where no enemies exist -> returns null
    const northPick = findFacingTargetMonster(10, 10, 0, -1, monsters, CLASS_DEFS.wizard.attackRange);
    expect(northPick).toBeNull();

    // Verify targeting the picked monster with a single press fires once and stops, while holding keeps attacking until released
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('ButtonK', 'knight', (m) => msgs.push(m));
    const st = msgs.find((m) => m.type === 'state');
    const snap = st && st.type === 'state' ? st.snapshot : null;
    expect(snap).toBeTruthy();

    // Stand east of Valenhold Training Golem #1 and face west toward it
    const dummyTarget = snap!.monsters[0];
    knight.x = dummyTarget.x + 1.4;
    knight.y = dummyTarget.y;
    const candidate = findFacingTargetMonster(knight.x, knight.y, -1, 0, snap!.monsters, CLASS_DEFS.knight.attackRange);
    expect(candidate).toBeTruthy();
    world.tick(1000);

    // 1. Single press (tap once) -> fires 1 swing, keeps target selected, does NOT keep attacking forever
    world.handleMessage(knight.id, { type: 'target', monsterId: candidate!.id }, 1000);
    world.tick(1050);
    expect(knight.targetId).toBe(candidate!.id);
    expect(knight.isAttacking).toBe(false);
    expect(knight.lastAttackAt).toBe(1050);
    expect(knight.attackAnimUntil).toBeGreaterThan(1050);

    // Advance past multiple attack cooldowns without holding -> must NOT swing a second time!
    world.tick(2200);
    world.tick(3400);
    expect(knight.lastAttackAt).toBe(1050);
    expect(knight.isAttacking).toBe(false);

    // 2. Holding down button/click -> swings continuously on cooldown until attack_release
    world.handleMessage(knight.id, { type: 'target', monsterId: candidate!.id, hold: true }, 4000);
    world.tick(4050);
    expect(knight.isAttacking).toBe(true);
    expect(knight.lastAttackAt).toBe(4050);

    world.tick(5200); // next cooldown -> fires 2nd swing automatically while held!
    expect(knight.isAttacking).toBe(true);
    expect(knight.lastAttackAt).toBe(5200);

    // Release button -> immediately stops attacking and does not swing again
    world.handleMessage(knight.id, { type: 'attack_release' }, 5300);
    expect(knight.isAttacking).toBe(false);
    expect(knight.targetId).toBe(candidate!.id);
    world.tick(6500);
    world.tick(7800);
    expect(knight.lastAttackAt).toBe(5200);
  });

  it('fires exactly one arrow on a quick press-and-release tap even when released before the next server tick', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const ranger = await world.addPlayer('TapBow', 'ranger', (m) => msgs.push(m));
    promoteToFirstJob(world, ranger);

    const getSnap = () => {
      const st = [...msgs].reverse().find((m) => m.type === 'state');
      return st && st.type === 'state' ? st.snapshot : null;
    };
    const dummy = getSnap()!.monsters[0]; // (6, 11)

    ranger.x = dummy.x + 5;
    ranger.y = dummy.y;
    world.tick(1000);

    // Simulate a fast 35ms click/tap (pointerdown -> pointerup before the next tick)
    world.handleMessage(ranger.id, { type: 'target', monsterId: dummy.id, hold: true }, 1000);
    world.handleMessage(ranger.id, { type: 'attack_release' }, 1035);

    // Very next tick must still fire 1 arrow, then stop cleanly
    world.tick(1060);
    const arrow1 = getSnap()!.projectiles.find((p) => p.ownerId === ranger.id && p.style === 'arrow');
    expect(arrow1).toBeTruthy();
    expect(ranger.lastAttackAt).toBe(1060);
    expect(ranger.isAttacking).toBe(false);
    expect(ranger.targetId).toBe(dummy.id);

    // Advance well past Ranger cooldown -> zero additional arrows fired without another press/hold!
    world.tick(2000);
    world.tick(3000);
    expect(ranger.lastAttackAt).toBe(1060);
    expect(ranger.isAttacking).toBe(false);
  });

  it('uses paced player/enemy movement speeds, boosted monster HP, and slower overworld enemy respawn durations', async () => {
    expect(PLAYER_SPEED_TILES_PER_SEC).toBeCloseTo(1.78, 5);
    expect(MONSTER_TEMPLATES.training_dummy.respawnMs).toBe(6000);
    expect(MONSTER_TEMPLATES.emerald_slime.maxHp).toBe(135);
    expect(MONSTER_TEMPLATES.wild_boar.maxHp).toBe(460);
    expect(MONSTER_TEMPLATES.crypt_skeleton.maxHp).toBe(3350);
    expect(MONSTER_TEMPLATES.iron_golem.maxHp).toBe(6500);
    expect(MONSTER_TEMPLATES.caldera_magma_hound.maxHp).toBe(15800);
    expect(MONSTER_TEMPLATES.emerald_slime.moveIntervalMs).toBe(1840);
    expect(MONSTER_TEMPLATES.emerald_slime.respawnMs).toBe(10500);
    expect(MONSTER_TEMPLATES.briar_spider.moveIntervalMs).toBe(1560);
    expect(MONSTER_TEMPLATES.briar_spider.respawnMs).toBe(12000);
    expect(MONSTER_TEMPLATES.goblin_scout.moveIntervalMs).toBe(1440);
    expect(MONSTER_TEMPLATES.goblin_scout.respawnMs).toBe(16000);
    expect(MONSTER_TEMPLATES.iron_golem.moveIntervalMs).toBe(1800);
    expect(MONSTER_TEMPLATES.iron_golem.respawnMs).toBe(29000);
    expect(MONSTER_TEMPLATES.caldera_magma_hound.respawnMs).toBe(28000);
    // Every respawning non-dummy overworld combat monster has a balanced respawn timer (>= 10s)
    for (const tpl of Object.values(MONSTER_TEMPLATES)) {
      if (!tpl.isTrainingDummy && tpl.respawnMs > 0 && !tpl.zoneTags.some((z) => isTutorialZoneId(z))) {
        expect(tpl.respawnMs, `${tpl.id} respawnMs`).toBeGreaterThanOrEqual(10000);
      }
    }

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('PacedK', 'knight', (m) => msgs.push(m));

    const getSnap = () => {
      const st = [...msgs].reverse().find((m) => m.type === 'state');
      return st && st.type === 'state' ? st.snapshot : null;
    };

    // 1. Player moves ~1.12 tiles in 500ms at 2.24 tiles/sec, and PublicPlayer includes equipped appearance
    knight.x = 18;
    knight.y = 16;
    world.tick(1000);
    const pubSelf = getSnap()!.players.find((p) => p.id === knight.id);
    expect(pubSelf?.equipped?.weapon).toBe('wooden_stick');
    expect(pubSelf?.equipped?.armor).toBeUndefined();
    expect(pubSelf?.equipped?.offhand).toBeUndefined();

    world.handleMessage(knight.id, { type: 'move_stick', vx: 1, vy: 0 }, 1000);
    for (let t = 1100; t <= 1500; t += 100) {
      world.tick(t);
    }
    world.handleMessage(knight.id, { type: 'move_stick', vx: 0, vy: 0 }, 1500);
    expect(knight.x - 18).toBeCloseTo(PLAYER_SPEED_TILES_PER_SEC * 0.5, 1);

    // 2. Enemy respawn takes 2x as long (Training Golem = 6000ms instead of 3000ms)
    const dummy = getSnap()!.monsters[0];
    knight.x = dummy.x + 1;
    knight.y = dummy.y;
    knight.level = 30;
    knight.skills.combat.level = 60;
    world.handleMessage(knight.id, { type: 'target', monsterId: dummy.id, hold: true }, 2000);
    let killedAt = 0;
    for (let t = 2050; t <= 9000; t += 100) {
      world.tick(t);
      const stillAlive = getSnap()!.monsters.some((m) => m.id === dummy.id);
      if (!stillAlive) {
        killedAt = t;
        break;
      }
    }
    expect(killedAt).toBeGreaterThan(0);

    // At +4000ms (past the old 3000ms respawn timer), Training Golem must STILL be respawning
    world.tick(killedAt + 4000);
    expect(getSnap()!.monsters.some((m) => m.id === dummy.id)).toBe(false);

    // At +6100ms (past the doubled 6000ms respawn timer), Training Golem respawns!
    world.tick(killedAt + 6100);
    expect(getSnap()!.monsters.some((m) => m.id === dummy.id)).toBe(true);
  });

  it('includes senderId on player global and party chat messages for overhead speech bubbles', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const p1Msgs: ServerMessage[] = [];
    const p2Msgs: ServerMessage[] = [];

    const alice = await world.addPlayer('Alice', 'wizard', (m) => p1Msgs.push(m));
    const bob = await world.addPlayer('Bob', 'knight', (m) => p2Msgs.push(m));

    // Global chat reaches both players with Alice's exact senderId
    world.handleMessage(alice.id, { type: 'chat', channel: 'global', text: 'Meet at the fountain!' }, 1000);
    const bobGlobal = [...p2Msgs].reverse().find((m) => m.type === 'chat' && m.message.channel === 'global');
    expect(bobGlobal && bobGlobal.type === 'chat').toBe(true);
    if (bobGlobal && bobGlobal.type === 'chat') {
      expect(bobGlobal.message.sender).toBe('Alice');
      expect(bobGlobal.message.senderId).toBe(alice.id);
      expect(bobGlobal.message.text).toBe('Meet at the fountain!');
    }

    // Party chat reaches party members with Bob's exact senderId
    world.handleMessage(alice.id, { type: 'party_create', name: 'Chatters' }, 1100);
    world.handleMessage(bob.id, { type: 'party_join', partyId: alice.partyId! }, 1150);
    world.handleMessage(bob.id, { type: 'chat', channel: 'party', text: 'Ready for crypt!' }, 1200);
    const aliceParty = [...p1Msgs].reverse().find((m) => m.type === 'chat' && m.message.channel === 'party');
    expect(aliceParty && aliceParty.type === 'chat').toBe(true);
    if (aliceParty && aliceParty.type === 'chat') {
      expect(aliceParty.message.sender).toBe('Bob');
      expect(aliceParty.message.senderId).toBe(bob.id);
      expect(aliceParty.message.text).toBe('Ready for crypt!');
    }
  });

  it('supports customizable multi-bar Action Bars (default 2, optional potions, bar swap, and casting across bars)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];

    const wizard = await world.addPlayer('BarMage', 'wizard', (m) => msgs.push(m));
    // Default 2 bars: Bar 1 has Pebble (Slot 1), open Slot 2, Patch (Slot 3), Step (Slot 4 bottom-right), open Slot 5; Bar 2 starts empty (5 open slots)
    expect(wizard.actionBars?.length).toBe(2);
    expect(wizard.activeActionBar).toBe(0);
    expect(wizard.actionBars?.[0]).toEqual(['beginner_pebble_toss', '', 'beginner_quick_patch', 'beginner_nimble_step', '']);
    expect(wizard.actionBars?.[1]).toEqual(['', '', '', '', '']);

    // Advance to 1st Job at Lv.14 to unlock Mana Barrier (Lv.14) and configure 3 5-slot Action Bars including non-movement spells/potions in Slots 4 & 5 + invalid/locked filtering
    promoteToFirstJob(world, wizard, 14);
    world.handleMessage(
      wizard.id,
      {
        type: 'set_action_bars',
        actionBars: [
          ['wizard_arcane_bolt', 'wizard_frost_nova', '', 'wizard_blink', 'beginner_quick_patch'],
          ['wizard_mana_barrier', 'item:health_potion', 'item:mana_potion', 'wizard_arcane_bolt', ''],
          ['wizard_starfall', 'knight_shield_block', 'wizard_arcane_bolt', 'wizard_frost_nova', 'knight_shield_block'] // starfall is Lv.22 (locked), knight_shield_block is wrong class!
        ],
        activeActionBar: 1
      },
      1000
    );

    expect(wizard.actionBars?.length).toBe(3);
    expect(wizard.activeActionBar).toBe(1);
    expect(wizard.actionBars?.[1]).toEqual([
      'wizard_mana_barrier',
      'item:health_potion',
      'item:mana_potion',
      'wizard_arcane_bolt',
      ''
    ]);
    // Locked spell and wrong-class spells must be stripped cleanly to '' across all 5 slots
    expect(wizard.actionBars?.[2]).toEqual(['', '', 'wizard_arcane_bolt', 'wizard_frost_nova', '']);

    // Casting Mana Barrier (bound on Bar 2) succeeds and grants shieldHp
    const shieldBefore = wizard.shieldHp;
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_mana_barrier' }, 1100);
    expect(wizard.shieldHp).toBeGreaterThan(shieldBefore);

    // Toggling active bar with set_active_action_bar updates activeActionBar and swaps all 5 slots (including right-side Slots 4 & 5)
    world.handleMessage(wizard.id, { type: 'set_active_action_bar', index: 0 }, 1200);
    expect(wizard.activeActionBar).toBe(0);
    expect(wizard.equippedSpells).toEqual([
      'wizard_arcane_bolt',
      'wizard_frost_nova',
      'wizard_blink',
      'beginner_quick_patch'
    ]);
    expect(wizard.movementSlots).toEqual(['wizard_blink', 'beginner_quick_patch']);

    // Casting a spell on Bar 2 still works even when Bar 1 is active
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_mana_barrier' }, 25000);
    expect(wizard.spellCooldowns['wizard_mana_barrier']).toBeGreaterThan(25000);
  });

  it('decouples attack aim from movement direction when aiming the ATK analog stick (ranged kiting & melee cleave)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const rMsgs: ServerMessage[] = [];
    const kMsgs: ServerMessage[] = [];

    const ranger = await world.addPlayer('KiteRanger', 'ranger', (m) => rMsgs.push(m));
    const knight = await world.addPlayer('StrafeKnight', 'knight', (m) => kMsgs.push(m));

    const getSnap = (msgs: ServerMessage[]) => {
      const st = [...msgs].reverse().find((m) => m.type === 'state');
      return st && st.type === 'state' ? st.snapshot : null;
    };

    world.tick(1000);
    const dummy = getSnap(rMsgs)!.monsters[0];
    expect(dummy).toBeTruthy();

    // 1. Ranger stands 4.0 tiles EAST of Training Golem, kites further EAST with move_stick while aiming WEST with attack_aim!
    ranger.x = dummy.x + 4.0;
    ranger.y = dummy.y;
    const startX = ranger.x;
    const dummyHpBefore = dummy.hp;

    world.handleMessage(ranger.id, { type: 'attack_aim', aimX: -1, aimY: 0, active: true }, 1050);
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 1, vy: 0 }, 1050);

    let firedWestArrow = false;
    for (let t = 1100; t <= 1650; t += 50) {
      world.tick(t);
      const snap = getSnap(rMsgs)!;
      if (snap.projectiles.some((p) => p.ownerKind === 'player' && p.ownerId === ranger.id && p.vx < 0)) {
        firedWestArrow = true;
      }
    }

    // Hero moved EAST while attack aim stayed locked WEST and arrows damaged the golem behind them!
    expect(ranger.x).toBeGreaterThan(startX + 0.8);
    expect(ranger.aimX).toBeCloseTo(-1, 2);
    expect(ranger.aimY).toBeCloseTo(0, 2);
    expect(firedWestArrow).toBe(true);
    const dummyAfterRanger = getSnap(rMsgs)!.monsters.find((m) => m.id === dummy.id)!;
    expect(dummyAfterRanger.hp).toBeLessThan(dummyHpBefore);
    expect(ranger.targetId).toBe(dummy.id);

    // Releasing ATK stops attacking and immediately resyncs aim back to active movement stick (+1, 0)
    world.handleMessage(ranger.id, { type: 'attack_release' }, 1700);
    expect(ranger.isAttacking).toBe(false);
    expect(ranger.aimX).toBeCloseTo(1, 2);
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 0, vy: 0 }, 1750);

    // 2. Knight stands EAST of Training Golem, strafes NORTH with move_stick while aiming sword swings WEST!
    knight.x = dummy.x + 1.4;
    knight.y = dummy.y;
    const knightStartY = knight.y;
    const dummyHpBeforeKnight = dummyAfterRanger.hp;

    world.handleMessage(knight.id, { type: 'attack_aim', aimX: -1, aimY: 0, active: true }, 2000);
    world.handleMessage(knight.id, { type: 'move_stick', vx: 0, vy: -1 }, 2000);
    for (let t = 2050; t <= 2250; t += 50) {
      world.tick(t);
    }

    expect(knight.y).toBeLessThan(knightStartY - 0.2);
    expect(knight.aimX).toBeCloseTo(-1, 2);
    expect(knight.attackDirX).toBeCloseTo(-1, 2);
    const dummyAfterKnight = getSnap(kMsgs)!.monsters.find((m) => m.id === dummy.id)!;
    expect(dummyAfterKnight.hp).toBeLessThan(dummyHpBeforeKnight);
    world.handleMessage(knight.id, { type: 'attack_release' }, 2300);
    world.handleMessage(knight.id, { type: 'move_stick', vx: 0, vy: 0 }, 2300);
  });

  it('classifies offensive attack abilities as drag-aimable and fires them along explicit aim vectors even while moving opposite', async () => {
    // 1. All 7 offensive directional spells are drag-aimable; all 8 defensive/heal/buff/mobility spells stay instant
    const aimableIds = [
      'knight_aegis_strike',
      'knight_radiant_cleave',
      'wizard_arcane_bolt',
      'wizard_frost_nova',
      'wizard_starfall',
      'ranger_piercing_shot',
      'ranger_volley'
    ];
    const instantIds = [
      'knight_shield_block',
      'knight_sanctuary_mend',
      'knight_mystic_taunt',
      'wizard_blink',
      'wizard_mana_barrier',
      'ranger_dodge_roll',
      'ranger_natures_mend',
      'ranger_shadowstep'
    ];
    for (const id of aimableIds) {
      expect(isAimableAttackSpell(SPELLS[id])).toBe(true);
    }
    for (const id of instantIds) {
      expect(isAimableAttackSpell(SPELLS[id])).toBe(false);
    }

    // 2. Wizard walks EAST while releasing an aimed Frost Orb WEST -> hits Training Golem behind them!
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const wMsgs: ServerMessage[] = [];
    const wizard = await world.addPlayer('AimWizard', 'wizard', (m) => wMsgs.push(m));
    promoteToFirstJob(world, wizard);

    const getSnap = () => {
      const st = [...wMsgs].reverse().find((m) => m.type === 'state');
      return st && st.type === 'state' ? st.snapshot : null;
    };

    world.tick(1000);
    const dummy = getSnap()!.monsters[0];
    expect(dummy).toBeTruthy();

    wizard.x = dummy.x + 3.6;
    wizard.y = dummy.y;
    const hpBefore = dummy.hp;

    // Move East with left stick, then release Frost Orb aimed West (-1, 0)
    world.handleMessage(wizard.id, { type: 'move_stick', vx: 1, vy: 0 }, 1050);
    world.tick(1100);
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_frost_nova', aimX: -1, aimY: 0 }, 1100);

    let sawWestOrb = false;
    for (let t = 1150; t <= 1700; t += 50) {
      world.tick(t);
      const snap = getSnap()!;
      if (snap.projectiles.some((p) => p.ownerId === wizard.id && p.style === 'frost_orb' && p.vx < 0)) {
        sawWestOrb = true;
      }
    }

    expect(sawWestOrb).toBe(true);
    expect(wizard.x).toBeGreaterThan(dummy.x + 4.5); // Kept walking East!
    const dummyAfter = getSnap()!.monsters.find((m) => m.id === dummy.id)!;
    expect(dummyAfter.hp).toBeLessThan(hpBefore); // West-aimed Frost Orb exploded on Training Golem behind Wizard!
  });

  it('supports drag-aiming movement abilities (Dodge Roll & Arcane Blink) in directions decoupled from movement stick', async () => {
    // Classification: Blink and Dodge Roll are aimable movement spells (included in isAimableSpell); self buffs/heals/blocks remain instant
    expect(isAimableMovementSpell(SPELLS.wizard_blink)).toBe(true);
    expect(isAimableMovementSpell(SPELLS.ranger_dodge_roll)).toBe(true);
    expect(isAimableSpell(SPELLS.wizard_blink)).toBe(true);
    expect(isAimableSpell(SPELLS.ranger_dodge_roll)).toBe(true);
    expect(isAimableSpell(SPELLS.knight_shield_block)).toBe(false);
    expect(isAimableSpell(SPELLS.wizard_mana_barrier)).toBe(false);
    expect(isAimableSpell(SPELLS.ranger_natures_mend)).toBe(false);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const rMsgs: ServerMessage[] = [];
    const wMsgs: ServerMessage[] = [];

    const ranger = await world.addPlayer('SideRoll', 'ranger', (m) => rMsgs.push(m));
    const wizard = await world.addPlayer('BackBlink', 'wizard', (m) => wMsgs.push(m));
    promoteToFirstJob(world, ranger);
    promoteToFirstJob(world, wizard);

    // 1. Ranger walks NORTH with movement stick while drag-aiming Dodge Roll EAST -> rolls East perpendicular to movement!
    ranger.x = 18;
    ranger.y = 16;
    world.tick(1000);
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 0, vy: -1 }, 1050);
    world.tick(1100);
    const xBeforeRoll = ranger.x;
    const yBeforeRoll = ranger.y;

    world.handleMessage(ranger.id, { type: 'cast_spell', spellId: 'ranger_dodge_roll', aimX: 1, aimY: 0 }, 1100);
    for (let t = 1140; t <= 1340; t += 40) {
      world.tick(t);
    }
    // Rolled ~2.67+ tiles EAST while movement stick stayed NORTH!
    expect(ranger.x).toBeGreaterThan(xBeforeRoll + 2.4);
    expect(Math.abs(ranger.y - yBeforeRoll)).toBeLessThan(0.25);

    // 2. Wizard walks EAST with movement stick while drag-aiming Arcane Blink WEST -> teleports West opposite movement!
    wizard.x = 14;
    wizard.y = 12;
    world.handleMessage(wizard.id, { type: 'move_stick', vx: 1, vy: 0 }, 1400);
    world.tick(1450);
    const xBeforeBlink = wizard.x;
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_blink', aimX: -1, aimY: 0 }, 1450);
    expect(wizard.x).toBeLessThan(xBeforeBlink - 3.0);
  });

  it('supports diverse monster attack archetypes: Wild Boar telegraphed charges, Briar Spider web balls, pure melee stalkers, and Golem Seismic Slams', async () => {
    // 1. Verify diverse template roles (not every monster shoots projectiles!)
    expect(MONSTER_TEMPLATES.wild_boar.projectile).toBeUndefined();
    expect(MONSTER_TEMPLATES.wild_boar.charge).toBeTruthy();
    expect(MONSTER_TEMPLATES.timber_wolf.projectile).toBeUndefined();
    expect(MONSTER_TEMPLATES.crypt_skeleton.projectile).toBeUndefined();
    expect(MONSTER_TEMPLATES.iron_golem.projectile).toBeUndefined();
    expect(MONSTER_TEMPLATES.iron_golem.slam?.label).toBe('Seismic Slam');
    expect(MONSTER_TEMPLATES.briar_spider.projectile?.style).toBe('web');
    expect(MONSTER_TEMPLATES.emerald_slime.projectile).toBeUndefined();
    expect(MONSTER_TEMPLATES.emerald_slime.charge).toBeUndefined();
    expect(MONSTER_TEMPLATES.emerald_slime.meleeWindupMs).toBeGreaterThan(0);
    expect(MONSTER_TEMPLATES.emerald_slime.stancePauseMs).toBeGreaterThan(0);
    expect(MONSTER_TEMPLATES.emerald_slime.attackRecoverMs).toBeGreaterThan(0);
    expect(MONSTER_TEMPLATES.tutorial_slime.projectile?.style).toBe('slime');
    expect(MONSTER_TEMPLATES.bone_archer.projectile?.style).toBe('bone');

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('BoarTester', 'knight', (m) => msgs.push(m));
    knight.hp = 400;
    knight.maxHp = 400;

    const getSnap = () => {
      const st = [...msgs].reverse().find((m) => m.type === 'state');
      return st && st.type === 'state' ? st.snapshot : null;
    };

    // Enter Whispering Meadows
    knight.x = 42;
    knight.y = 15;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    world.tick(1050);

    // 2. Wild Boar: winds up a telegraphed charge lane, rushes straight down it, and gores a stationary player without firing projectiles!
    const boar = getSnap()!.monsters.find((m) => m.templateId === 'wild_boar')!;
    expect(boar).toBeTruthy();
    const boarStartX = boar.x;
    knight.x = boar.x - 3.2;
    knight.y = boar.y;
    const hpBeforeCharge = knight.hp;

    let sawWindup = false;
    let sawCharging = false;
    let boarProjectiles = 0;
    for (let t = 1100; t <= 3200; t += 50) {
      world.tick(t);
      const snap = getSnap()!;
      const curBoar = snap.monsters.find((m) => m.id === boar.id)!;
      if (curBoar.chargeState === 'windup') {
        sawWindup = true;
        expect(curBoar.chargeEndX).toBeLessThan(boarStartX - 1.0);
      }
      if (curBoar.chargeState === 'charging') {
        sawCharging = true;
      }
      boarProjectiles += snap.projectiles.filter((p) => p.ownerId === boar.id).length;
    }
    expect(sawWindup).toBe(true);
    expect(sawCharging).toBe(true);
    expect(boarProjectiles).toBe(0);
    expect(knight.hp).toBeLessThan(hpBeforeCharge); // Trampled by charging Wild Boar!
    const boarAfterCharge = getSnap()!.monsters.find((m) => m.id === boar.id)!;
    expect(boarAfterCharge.x).toBeLessThan(boarStartX - 2.0); // Boar physically charged westward!

    // 2b. Second Wild Boar: sidestepping out of its telegraphed lane during windup completely dodges the charge!
    const dodgeWorld = new GameWorld(new MemoryCharacterStore(), () => 0.5);
    const dodgeMsgs: ServerMessage[] = [];
    const dodger = await dodgeWorld.addPlayer('BoarDodger', 'ranger', (m) => dodgeMsgs.push(m));
    dodger.x = 42;
    dodger.y = 15;
    dodgeWorld.handleMessage(dodger.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    dodgeWorld.tick(1050);

    const dodgeZone = (dodgeWorld as unknown as { zones: Map<string, { monsters: Map<string, { id: string; templateId: string; x: number; y: number }> }> }).zones.get('meadows')!;
    const soloBoar = Array.from(dodgeZone.monsters.values()).find((m) => m.templateId === 'wild_boar')!;
    for (const m of Array.from(dodgeZone.monsters.values())) {
      if (m.id !== soloBoar.id) dodgeZone.monsters.delete(m.id);
    }
    const soloBoarStartX = soloBoar.x;
    dodger.x = soloBoar.x - 3.2;
    dodger.y = soloBoar.y;
    const hpBeforeDodge = dodger.hp;
    let dodgedStarted = false;
    let sawSoloCharge = false;
    for (let t = 1100; t <= 2800; t += 50) {
      dodgeWorld.tick(t);
      const st = [...dodgeMsgs].reverse().find((m) => m.type === 'state');
      const cur = st && st.type === 'state' ? st.snapshot.monsters.find((m) => m.id === soloBoar.id) : undefined;
      if (cur?.chargeState === 'windup' && !dodgedStarted) {
        dodgedStarted = true;
        // Sidestep straight north out of the Wild Boar's locked charge corridor!
        dodgeWorld.handleMessage(dodger.id, { type: 'move_stick', vx: 0, vy: -1 }, t);
      }
      if (cur?.chargeState === 'charging') {
        sawSoloCharge = true;
      }
    }
    dodgeWorld.handleMessage(dodger.id, { type: 'move_stick', vx: 0, vy: 0 }, 2800);
    expect(dodgedStarted).toBe(true);
    expect(sawSoloCharge).toBe(true);
    expect(soloBoar.x).toBeLessThan(soloBoarStartX - 2.0);
    expect(dodger.hp).toBe(hpBeforeDodge); // Completely sidestepped the Wild Boar charge!

    // 3. Enter Briarwood Thicket: Briar Spider shoots themed 'web' balls and sets ranged attack animation fields
    knight.x = 66;
    knight.y = 22;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_meadows_briarwood' }, 4900);
    world.tick(4950);

    const spider = getSnap()!.monsters.find((m) => m.templateId === 'briar_spider')!;
    expect(spider).toBeTruthy();
    knight.x = spider.x - 2.8;
    knight.y = spider.y;
    let sawWebProjectile = false;
    let sawSpiderRangedAnim = false;
    for (let t = 5000; t <= 7200; t += 50) {
      world.tick(t);
      const snap = getSnap()!;
      if (snap.projectiles.some((p) => p.ownerId === spider.id && p.style === 'web')) {
        sawWebProjectile = true;
      }
      const curSpider = snap.monsters.find((m) => m.id === spider.id)!;
      if (curSpider.attackStyle === 'ranged' && (curSpider.attackAnimUntil ?? 0) > t) {
        sawSpiderRangedAnim = true;
      }
      if (sawWebProjectile && sawSpiderRangedAnim) break;
    }
    expect(sawWebProjectile).toBe(true);
    expect(sawSpiderRangedAnim).toBe(true);

    // 4. Timber Wolf attacks purely in melee with slash VFX and lunge animation (zero projectiles!)
    const wolf = getSnap()!.monsters.find((m) => m.templateId === 'timber_wolf')!;
    expect(wolf).toBeTruthy();
    knight.maxHp = 2000;
    knight.hp = 2000;
    knight.x = wolf.x - 1.1;
    knight.y = wolf.y;
    const hpBeforeWolf = knight.hp;
    let sawWolfMeleeAnim = false;
    let sawWolfSlashFx = false;
    let wolfProjectiles = 0;
    const fxBeforeWolf = msgs.length;
    for (let t = 7300; t <= 9200; t += 50) {
      world.tick(t);
      const snap = getSnap()!;
      const curWolf = snap.monsters.find((m) => m.id === wolf.id)!;
      if (curWolf.attackStyle === 'melee' && (curWolf.attackAnimUntil ?? 0) > t) {
        sawWolfMeleeAnim = true;
      }
      wolfProjectiles += snap.projectiles.filter((p) => p.ownerId === wolf.id).length;
    }
    sawWolfSlashFx = msgs
      .slice(fxBeforeWolf)
      .some((m) => m.type === 'effects' && m.events.some((e) => e.kind === 'slash'));
    expect(wolfProjectiles).toBe(0);
    expect(sawWolfMeleeAnim).toBe(true);
    expect(sawWolfSlashFx).toBe(true);
    expect(knight.hp).toBeLessThan(hpBeforeWolf);

    // 5. Enter Ashen Citadel via Briarwood -> Meadows -> Valenhold -> Ruins -> Ashen Citadel: Ashen Golem triggers telegraphed Seismic Slam (zero projectiles!)
    knight.level = 58;
    knight.x = 1;
    knight.y = 20;
    knight.hp = 400;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_briarwood_meadows' }, 9250);
    knight.x = 1;
    knight.y = 22;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_meadows_town' }, 9265);
    knight.x = 21;
    knight.y = 30;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 9280);
    knight.x = 11;
    knight.y = 18;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_ruins_citadel' }, 9300);
    world.tick(9350);

    const golem = getSnap()!.monsters.find((m) => m.templateId === 'iron_golem')!;
    expect(golem).toBeTruthy();
    knight.maxHp = 8000;
    knight.hp = 8000;
    knight.x = golem.x;
    knight.y = golem.y - 2.0;
    const hpBeforeSlam = knight.hp;
    let sawGolemTelegraph = false;
    let sawGolemSlamAnim = false;
    let golemProjectiles = 0;
    for (let t = 9400; t <= 11600; t += 50) {
      world.tick(t);
      const snap = getSnap()!;
      const curGolem = snap.monsters.find((m) => m.id === golem.id)!;
      if (curGolem.telegraph?.label === 'Seismic Slam') {
        sawGolemTelegraph = true;
      }
      if (curGolem.attackStyle === 'slam' && (curGolem.attackAnimUntil ?? 0) > t) {
        sawGolemSlamAnim = true;
      }
      golemProjectiles += snap.projectiles.filter((p) => p.ownerId === golem.id).length;
    }
    expect(golemProjectiles).toBe(0);
    expect(sawGolemTelegraph).toBe(true);
    expect(sawGolemSlamAnim).toBe(true);
    expect(knight.hp).toBeLessThan(hpBeforeSlam);

    // 6. Enter Sunken Catacombs via Ruins -> Catacombs: Bone Archer shoots cursed bone arrows
    knight.x = 13;
    knight.y = 1;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_citadel_ruins' }, 11620);
    knight.x = 24;
    knight.y = 9;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 11650);
    world.tick(11680);

    const archer = getSnap()!.monsters.find((m) => m.templateId === 'bone_archer')!;
    expect(archer).toBeTruthy();
    knight.x = archer.x - 3.0;
    knight.y = archer.y;
    let sawBoneArrow = false;
    for (let t = 11700; t <= 13800; t += 50) {
      world.tick(t);
      if (getSnap()!.projectiles.some((p) => p.ownerId === archer.id && p.style === 'bone')) {
        sawBoneArrow = true;
        break;
      }
    }
    expect(sawBoneArrow).toBe(true);
  });

  it('notifies the player with a toast and floating INVENTORY FULL! alert when picking up loot with a full bag, while throttling walk-over spam and still allowing gold/stackables', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('FullBagHero', 'knight', (m) => msgs.push(m));
    knight.x = 10;
    knight.y = 10;

    // Seed one health_potion stack, then fill backpack to exact MAX_INVENTORY_SIZE
    knight.inventory.push(createItemInstance('health_potion', { id: 'seed_hp_pot', quantity: 2 }));
    while (knight.inventory.length < MAX_INVENTORY_SIZE) {
      knight.inventory.push(createItemInstance('iron_coif', { id: `fill_${knight.inventory.length}`, rarity: 'common' }));
    }
    expect(knight.inventory.length).toBe(MAX_INVENTORY_SIZE);

    const coif = createItemInstance('iron_coif', { id: 'drop_coif', rarity: 'rare' });
    const potion = createItemInstance('health_potion', { id: 'drop_pot', quantity: 1 });
    expect(canFitItemInInventory(knight, coif)).toBe(false);
    expect(canFitItemInInventory(knight, potion)).toBe(true); // stacks onto existing health_potion!

    const valenZone = (
      world as unknown as {
        zones: Map<string, { loot: Map<string, { id: string; x: number; y: number; item?: typeof coif; gold?: number; rarity: string; label: string; expiresAt: number }> }>;
      }
    ).zones.get('valenhold')!;

    // Drop a Rare Iron Coif right beside the hero, another distant coif 5 tiles east, gold, and a stackable health potion
    valenZone.loot.set('loot_near_coif', {
      id: 'loot_near_coif',
      x: 10.6,
      y: 10,
      item: coif,
      rarity: coif.rarity,
      label: coif.name,
      expiresAt: 999_999
    });
    const buckler = createItemInstance('oak_buckler', { id: 'drop_buckler', rarity: 'uncommon' });
    valenZone.loot.set('loot_far_coif', {
      id: 'loot_far_coif',
      x: 15,
      y: 10,
      item: buckler,
      rarity: 'uncommon',
      label: buckler.name,
      expiresAt: 999_999
    });
    valenZone.loot.set('loot_gold', {
      id: 'loot_gold',
      x: 10.4,
      y: 10,
      gold: 25,
      rarity: 'common',
      label: '25 Gold',
      expiresAt: 999_999
    });
    valenZone.loot.set('loot_pot', {
      id: 'loot_pot',
      x: 10.5,
      y: 10,
      item: potion,
      rarity: 'common',
      label: potion.name,
      expiresAt: 999_999
    });

    const goldBefore = knight.gold;
    const potBefore = knight.inventory.find((i) => i.templateId === 'health_potion')!.quantity;

    // 1. Manual pickup (Grab Loot / F) collects gold & stackable potion, leaves helm on ground, and sends toast + floating warning!
    msgs.length = 0;
    world.handleMessage(knight.id, { type: 'pickup_loot' }, 1000);
    expect(knight.gold).toBe(goldBefore + 25);
    expect(knight.inventory.find((i) => i.templateId === 'health_potion')!.quantity).toBe(potBefore + 1);
    expect(valenZone.loot.has('loot_near_coif')).toBe(true);

    const fullToast = msgs.find(
      (m) =>
        m.type === 'toast' &&
        m.tone === 'warning' &&
        m.text.includes(`Inventory full (${MAX_INVENTORY_SIZE}/${MAX_INVENTORY_SIZE})`) &&
        m.text.includes(coif.name)
    );
    expect(fullToast).toBeTruthy();
    const floatingWarn = msgs.some(
      (m) => m.type === 'effects' && m.events.some((e) => e.kind === 'warning' && e.text === 'INVENTORY FULL!')
    );
    expect(floatingWarn).toBe(true);

    // 2. Clicking a distant ground item while already full immediately notifies without walking all the way over
    msgs.length = 0;
    world.handleMessage(knight.id, { type: 'pickup_loot', lootId: 'loot_far_coif' }, 1500);
    const farToast = msgs.find(
      (m) => m.type === 'toast' && m.tone === 'warning' && m.text.includes(buckler.name)
    );
    expect(farToast).toBeTruthy();

    // 3. Walking over ground loot repeatedly with analog stick throttles auto-pickup notices (no toast spam!)
    msgs.length = 0;
    world.handleMessage(knight.id, { type: 'move_stick', vx: 0.2, vy: 0 }, 5000);
    for (let t = 5050; t <= 6200; t += 50) {
      world.tick(t);
    }
    world.handleMessage(knight.id, { type: 'move_stick', vx: 0, vy: 0 }, 6250);
    const autoFullToasts = msgs.filter((m) => m.type === 'toast' && m.text.includes('Inventory full'));
    expect(autoFullToasts.length).toBe(1); // Exactly ONE calm notice over 1.2s of walking across loot!
  });

  it('provides peaceful non-combat Mirrorlake Shores & Whisperwood Grove zones with fishing mini-game, woodcutting sweet-spot + regrowth, and campfire cooking', async () => {
    // 1. Both gathering zones are safe zones with 0 monster spawns & connected portals
    expect(OVERWORLD_BLUEPRINTS.mirrorlake.map.isSafeZone).toBe(true);
    expect(OVERWORLD_BLUEPRINTS.mirrorlake.spawns.length).toBe(0);
    expect(OVERWORLD_BLUEPRINTS.whisperwood.map.isSafeZone).toBe(true);
    expect(OVERWORLD_BLUEPRINTS.whisperwood.spawns.length).toBe(0);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.25);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('AnglerHero', 'ranger', (m) => msgs.push(m));

    // Starter hero starts with Lv.1 life skills, zero free starter potions & empty Food (Q) / MP (E) quickslots!
    expect(hero.inventory.some((i) => i.templateId === 'wooden_fishing_pole')).toBe(false);
    expect(hero.inventory.some((i) => i.templateId === 'iron_hatchet')).toBe(false);
    expect(hero.inventory.some((i) => i.templateId === 'health_potion' || i.templateId === 'mana_potion')).toBe(false);
    expect(hero.skills.fishing.level).toBe(1);
    expect(hero.skills.woodcutting.level).toBe(1);
    expect(hero.skills.cooking.level).toBe(1);
    expect(getQuickConsumableSlots(hero)).toEqual(['', '']);

    // Unlock starter skilling tools & quests to test gathering/cooking loop directly
    hero.quests = {
      quest_line_and_lure: { status: 'completed', stage: 3, completedAt: 500 },
      quest_woodsmans_edge: { status: 'completed', stage: 3, completedAt: 500 }
    };
    hero.inventory.push(
      createItemInstance('wooden_fishing_pole', { id: 'test_pole', quantity: 1 }),
      createItemInstance('iron_hatchet', { id: 'test_axe', quantity: 1 })
    );

    const getSnap = (): ZoneSnapshot | null => {
      let merged = null as ZoneSnapshot | null;
      for (const m of msgs) {
        if (m.type !== 'state') continue;
        if (m.snapshotDelta && merged && merged.zoneId === m.snapshot.zoneId) {
          merged = { ...merged, ...m.snapshot };
        } else {
          merged = { ...m.snapshot };
        }
      }
      return merged;
    };

    // 2. Portal West from Valenhold -> Mirrorlake Shores (0 monsters, fishing spots + campfire + Barnaby)
    hero.x = 1;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_mirrorlake' }, 1000);
    expect(hero.zoneId).toBe('mirrorlake');
    world.tick(1050);
    const lakeSnap = getSnap()!;
    expect(lakeSnap.monsters.length).toBe(0);
    expect(lakeSnap.resourceNodes.some((n) => n.id === 'fish_mirror_shallow_1')).toBe(true);
    expect(lakeSnap.resourceNodes.some((n) => n.id === 'campfire_mirrorlake')).toBe(true);

    // 3. Fishing mini-game: equip Wooden Fishing Pole into weapon slot, stand on East Pier (19, 10), and cast!
    world.handleMessage(hero.id, { type: 'equip_item', itemId: 'test_pole' }, 1080);
    expect(hero.equipment.weapon?.templateId).toBe('wooden_fishing_pole');
    hero.x = 19;
    hero.y = 10;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_1' }, 1100);
    expect(hero.activeSkill).toBe('fishing');
    const fishStart = msgs.find((m) => m.type === 'fishing_start');
    expect(fishStart && fishStart.type === 'fishing_start').toBe(true);
    const session = fishStart && fishStart.type === 'fishing_start' ? fishStart.session : null;
    expect(session?.nodeId).toBe('fish_mirror_shallow_1');
    expect(session?.fishTemplateId).toBe('raw_perch');

    // Resolve with a Perfect Catch (+25% XP bonus) -> receives Raw Silver Perch + Fishing XP!
    const fishXpBefore = hero.skills.fishing.xp;
    world.handleMessage(
      hero.id,
      { type: 'fishing_resolve', sessionId: session!.sessionId, success: true, perfect: true },
      3200
    );
    expect(hero.activeSkill).toBeNull();
    expect(getConsumableQuantity(hero, 'raw_perch')).toBeGreaterThanOrEqual(1);
    expect(hero.skills.fishing.xp).toBeGreaterThan(fishXpBefore);
    const fishEnd = msgs.find((m) => m.type === 'fishing_end');
    expect(fishEnd && fishEnd.type === 'fishing_end' && fishEnd.reason === 'caught').toBe(true);

    // Starting another cast and moving cancels cleanly
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_1' }, 3400);
    expect(hero.activeSkill).toBe('fishing');
    world.handleMessage(hero.id, { type: 'fishing_cancel' }, 3500);
    expect(hero.activeSkill).toBeNull();

    // Buying an upgraded tool from Old Barnaby (skilling_vendor) works cleanly
    hero.gold = 300;
    hero.x = 24;
    hero.y = 10;
    world.handleMessage(hero.id, { type: 'buy_item', templateId: 'riverwood_rod' }, 3600);
    expect(hero.inventory.some((i) => i.templateId === 'riverwood_rod')).toBe(true);

    // 4. Travel to Whisperwood Grove via Valenhold Haven (0 monsters, 10+ trees, campfire)
    hero.x = 30;
    hero.y = 10;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_mirrorlake_town' }, 3650);
    expect(hero.zoneId).toBe('valenhold');
    hero.x = 34;
    hero.y = 1;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_whisperwood' }, 3700);
    expect(hero.zoneId).toBe('whisperwood');
    world.tick(3750);
    const woodSnap = getSnap()!;
    expect(woodSnap.monsters.length).toBe(0);
    expect(woodSnap.resourceNodes.filter((n) => n.kind === 'tree').length).toBeGreaterThanOrEqual(10);

    // 5. Woodcutting: equip Iron Hatchet into weapon slot, chop tree_oak_1 (6, 14) from adjacent tile (6, 15)!
    world.handleMessage(hero.id, { type: 'equip_item', itemId: 'test_axe' }, 3950);
    expect(hero.equipment.weapon?.templateId).toBe('iron_hatchet');
    hero.x = 5;
    hero.y = 14;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'tree_oak_1' }, 4000);
    expect(hero.activeSkill).toBe('woodcutting');
    expect(msgs.some((m) => m.type === 'woodcut_state')).toBe(true);

    // Starter Oak Tree (Lv.1) holds 1 log: sweet-spot hit harvests 1 Oak Log (+30% XP) and fells it cleanly!
    const initOak = woodSnap.resourceNodes.find((n) => n.id === 'tree_oak_1')!;
    expect(initOak.maxHp).toBe(1);
    const wcXpBefore = hero.skills.woodcutting.xp;
    world.handleMessage(hero.id, { type: 'woodcut_sweetspot', nodeId: 'tree_oak_1' }, 4200);
    world.tick(4250);
    const felledOak = getSnap()!.resourceNodes.find((n) => n.id === 'tree_oak_1')!;
    expect(felledOak.hp).toBe(0);
    expect(felledOak.depletedUntil).toBeGreaterThan(4200);
    expect(hero.activeSkill).toBeNull();
    expect(getConsumableQuantity(hero, 'oak_log')).toBe(1);
    expect(hero.skills.woodcutting.xp).toBeGreaterThan(wcXpBefore);

    // Stronger trees scale up log yield: Silver Birch (Lv.12) holds 2–3 logs, stays standing after swing 1,
    // and yields 1 log per swing until felled by subsequent chill AFK auto-chops!
    hero.skills.woodcutting.level = 30;
    hero.x = 6;
    hero.y = 21;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'tree_birch_1' }, 4500);
    expect(hero.activeSkill).toBe('woodcutting');
    const birchInitState = msgs.find((m) => m.type === 'woodcut_state') as Extract<ServerMessage, { type: 'woodcut_state' }>;
    const initBirchMaxHp = birchInitState?.session?.maxHp ?? 0;
    expect(initBirchMaxHp).toBeGreaterThanOrEqual(2);
    expect(initBirchMaxHp).toBeLessThanOrEqual(3);

    world.handleMessage(hero.id, { type: 'woodcut_sweetspot', nodeId: 'tree_birch_1' }, 4700);
    world.tick(4750);
    const midBirch = getSnap()!.resourceNodes.find((n) => n.id === 'tree_birch_1')!;
    expect(midBirch.hp).toBe(initBirchMaxHp - 1);
    expect(hero.activeSkill).toBe('woodcutting');
    expect(getConsumableQuantity(hero, 'birch_log')).toBe(1);

    for (let t = 5300; t <= 42_000 && hero.activeSkill === 'woodcutting'; t += 500) {
      world.tick(t);
    }
    const felledBirch = getSnap()!.resourceNodes.find((n) => n.id === 'tree_birch_1')!;
    expect(felledBirch.hp).toBe(0);
    expect(felledBirch.depletedUntil).toBeGreaterThan(5300);
    expect(hero.activeSkill).toBeNull();
    expect(getConsumableQuantity(hero, 'birch_log')).toBe(initBirchMaxHp);

    // Advance past Oak & Birch respawn timers -> both regrow cleanly to full standing timber reserve!
    world.tick(65_000);
    const regrownOak = getSnap()!.resourceNodes.find((n) => n.id === 'tree_oak_1')!;
    expect(regrownOak.depletedUntil).toBe(0);
    expect(regrownOak.hp).toBe(1);
    expect(regrownOak.maxHp).toBe(1);
    const regrownBirch = getSnap()!.resourceNodes.find((n) => n.id === 'tree_birch_1')!;
    expect(regrownBirch.depletedUntil).toBe(0);
    expect(regrownBirch.hp).toBe(regrownBirch.maxHp);
    expect(regrownBirch.maxHp).toBeGreaterThanOrEqual(2);

    // 6. Campfire Cooking: interact with Woodcutter Hearth (24, 15) and cook Grilled Silver Perch
    hero.x = 24;
    hero.y = 16;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'campfire_whisperwood' }, 65_100);
    expect(msgs.some((m) => m.type === 'cooking_open')).toBe(true);

    // Master Lv.1 Grilled Silver Perch (Lv.19 = 0% burn) so this end-to-end smoke test cooks cleanly despite rng = 0.25
    hero.skills.cooking.level = 19;
    const cookXpBefore = hero.skills.cooking.xp;
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 1 }, 65_200);
    world.tick((hero.skillAnimUntil ?? 75_000) + 20);
    expect(hero.inventory.some((i) => i.templateId === 'grilled_perch')).toBe(true);
    expect(getConsumableQuantity(hero, 'raw_perch')).toBe(0);
    expect(hero.skills.cooking.xp).toBeGreaterThan(cookXpBefore);
  });

  it('allows binding cooked foods or potions to Q/E quick slots and action bars, with superior healing and active food combat buffs', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('ChefKnight', 'knight', (m) => msgs.push(m));

    // Seed cooked foods into inventory
    const perch = createItemInstance('grilled_perch', { id: 'food_perch', quantity: 2 });
    const stew = createItemInstance('starlight_salmon_stew', { id: 'food_stew', quantity: 2 });
    const carp = createItemInstance('golden_carp_feast', { id: 'food_carp', quantity: 2 });
    knight.inventory.push(perch, stew, carp);

    // 1. Bind cooked food to Food Quickslot (Q) & crafted MP potion to MP Quickslot (E)
    const mpPot = createItemInstance('mana_potion', { id: 'pot_mp', quantity: 2 });
    const hpPot = createItemInstance('health_potion', { id: 'pot_hp', quantity: 2 });
    const mightElixir = createItemInstance('elixir_might', { id: 'elx_might', quantity: 2 });
    knight.inventory.push(mpPot, hpPot, mightElixir);

    world.handleMessage(
      knight.id,
      { type: 'set_quick_consumables', slots: ['grilled_perch', 'mana_potion'] },
      1000
    );
    expect(knight.quickConsumables).toEqual(['grilled_perch', 'mana_potion']);
    expect(getQuickConsumableSlots(knight)).toEqual(['grilled_perch', 'mana_potion']);

    // Non-consumable templates and inventory-only buff elixirs are cleanly rejected without overwriting valid slots!
    world.handleMessage(
      knight.id,
      { type: 'set_quick_consumables', slots: ['oak_log', 'elixir_might'] },
      1050
    );
    expect(knight.quickConsumables).toEqual(['grilled_perch', 'mana_potion']);

    // Cross-slot binds (MP potion in Q or Food in E) are also rejected cleanly!
    world.handleMessage(
      knight.id,
      { type: 'set_quick_consumables', slots: ['mana_potion', 'grilled_perch'] },
      1060
    );
    expect(knight.quickConsumables).toEqual(['grilled_perch', 'mana_potion']);

    // Action bar also accepts custom cooked food binds (item:<templateId>) in any of the 5 slots
    world.handleMessage(
      knight.id,
      {
        type: 'set_action_bars',
        actionBars: [
          ['beginner_pebble_toss', 'item:grilled_perch', 'item:mana_potion', 'beginner_nimble_step', ''],
          ['', '', '', '', '']
        ],
        activeActionBar: 0
      },
      1100
    );
    expect(knight.actionBars?.[0]).toEqual([
      'beginner_pebble_toss',
      'item:grilled_perch',
      'item:mana_potion',
      'beginner_nimble_step',
      ''
    ]);

    // 2. Cooked food heals more than Crimson Health Potion (95 base vs 70 base, plus level scaling)
    expect(ITEM_TEMPLATES.grilled_perch.healHp!).toBeGreaterThan(ITEM_TEMPLATES.health_potion.healHp!);
    knight.level = 10;
    const derivedStats = computePlayerStats(knight, 1180);
    knight.maxHp = derivedStats.maxHp;
    knight.maxMp = derivedStats.maxMp;
    knight.hp = 50;
    world.handleMessage(knight.id, { type: 'use_item', itemId: hpPot.id }, 1180);
    const potHealed = knight.hp - 50;

    knight.hp = 50;
    world.handleMessage(knight.id, { type: 'use_item', itemId: perch.id }, 3000);
    const perchHealed = knight.hp - 50;
    expect(perchHealed).toBe(ITEM_TEMPLATES.grilled_perch.healHp! + knight.level * 8);
    expect(perchHealed).toBeGreaterThan(potHealed);

    // 3. Starlight Salmon Stew grants Starlight Rush (+18% Move Speed, +18 ATK/MAG, +10 DEF) and boosts live move speed!
    const statsBeforeStew = computePlayerStats(knight, 5000);
    knight.hp = 40;
    knight.mp = 10;
    world.handleMessage(knight.id, { type: 'use_item', itemId: stew.id }, 5000);
    expect(knight.hp).toBeGreaterThan(40 + 220);
    expect(knight.buffs.some((b) => b.name === 'Starlight Rush')).toBe(true);
    const statsAfterStew = computePlayerStats(knight, 5050);
    expect(statsAfterStew.attackPower).toBe(statsBeforeStew.attackPower + 18);
    expect(statsAfterStew.magicPower).toBe(statsBeforeStew.magicPower + 18);
    expect(statsAfterStew.defense).toBe(statsBeforeStew.defense + 10);
    expect(getPlayerMoveSpeedMultiplier(knight, 5050)).toBeCloseTo(1.18, 3);

    // Verify boosted move speed physically moves knight ~18% faster per 500ms than base 1.12 tiles
    knight.x = 18;
    knight.y = 16;
    world.tick(5500);
    world.handleMessage(knight.id, { type: 'move_stick', vx: 1, vy: 0 }, 5500);
    for (let t = 5600; t <= 6000; t += 100) {
      world.tick(t);
    }
    world.handleMessage(knight.id, { type: 'move_stick', vx: 0, vy: 0 }, 6000);
    expect(knight.x - 18).toBeCloseTo(PLAYER_SPEED_TILES_PER_SEC * 0.5 * 1.18, 1);

    // 4. Golden Carp Feast applies Hearty Vigor (+10 HP/2s Regen) that actively heals EVEN during combat outside safe zones!
    const tBase = Date.now() + 5000;
    knight.x = 42;
    knight.y = 15;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, tBase);
    expect(knight.zoneId).toBe('meadows');
    knight.hp = 120;
    world.handleMessage(knight.id, { type: 'use_item', itemId: carp.id }, tBase + 100);
    // Simulate recent combat so out-of-combat regen is disabled, then drop HP below max
    const internalSp = (world as unknown as { players: Map<string, { lastCombatAt: number; lastRegenAt: number }> }).players.get(knight.id)!;
    internalSp.lastCombatAt = tBase + 200;
    internalSp.lastRegenAt = tBase + 100;
    knight.hp = 140;
    const hpBeforeRegen = knight.hp;
    world.tick(tBase + 2200); // > 2000ms later while still in combat -> Hearty Vigor ticks +10 HP!
    expect(knight.hp).toBe(hpBeforeRegen + 10);
  });

  it('supports OSRS-style red/yellow/green quests unlocking first Fishing Pole, first Woodcutting Axe, tool shops, and the sealed Starlight Cove zone', async () => {
    expect(QUEST_LIST.length).toBeGreaterThanOrEqual(35);
    expect(TOTAL_QUEST_POINTS).toBe(73);
    expect(OVERWORLD_BLUEPRINTS.starlight_cove.map.isSafeZone).toBe(true);
    expect(OVERWORLD_BLUEPRINTS.starlight_cove.spawns.length).toBe(0);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.25);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('QuestHero', 'knight', (m) => msgs.push(m));
    hero.level = 12;
    hero.skills.combat.level = 30;
    hero.gold = 500;

    // 1. All quests start red ('not_started'), 0/57 QP, and Fishing Poles / Axes are locked from purchase!
    expect(getPlayerQuestPoints(hero)).toMatchObject({ earned: 0, total: TOTAL_QUEST_POINTS, completedCount: 0, inProgressCount: 0 });
    expect(getQuestStatus(hero, 'quest_line_and_lure')).toBe('not_started');
    expect(getQuestStatus(hero, 'quest_woodsmans_edge')).toBe('not_started');
    expect(getQuestStatus(hero, 'quest_starlight_cove')).toBe('not_started');
    expect(hasQuestUnlock(hero, 'fishing_poles')).toBe(false);
    expect(hasQuestUnlock(hero, 'woodcutting_axes')).toBe(false);
    expect(hasQuestUnlock(hero, 'zone_starlight_cove')).toBe(false);
    expect(getNpcQuestMarker(hero, 'npc_angler')).toBe('available');
    expect(getNpcQuestMarker(hero, 'npc_woodsman')).toBe('available');
    expect(getNpcQuestMarker({ ...hero, level: 4 }, 'npc_healer')).toBeNull(); // Starlight Cove & Lv.7 Catacombs prereqs not yet met!

    // Attempting to buy a Fishing Pole or Axe before completing quests is blocked!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'buy_item', templateId: 'wooden_fishing_pole' }, 1000);
    world.handleMessage(hero.id, { type: 'buy_item', templateId: 'iron_hatchet' }, 1050);
    expect(hero.inventory.some((i) => i.templateId === 'wooden_fishing_pole')).toBe(false);
    expect(hero.inventory.some((i) => i.templateId === 'iron_hatchet')).toBe(false);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Line & Lure'))).toBe(true);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes("Woodsman's Edge"))).toBe(true);

    // 2. QUEST 1: "Line & Lure" — Enter Mirrorlake Shores, verify Starlight Cove portal is sealed, accept at Old Barnaby!
    hero.x = 1;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_mirrorlake' }, 1100);
    expect(hero.zoneId).toBe('mirrorlake');

    // Sealed Starlight Cove portal blocks entry prior to Quest 3
    hero.x = 8;
    hero.y = 15;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_mirrorlake_starlight' }, 1150);
    expect(hero.zoneId).toBe('mirrorlake');
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Lantern of Starlight Cove'))).toBe(true);

    // Talk to Old Barnaby -> receives npc_dialogue with accept_quest for Line & Lure
    hero.x = 24;
    hero.y = 10;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_npc', npcId: 'npc_angler' }, 1200);
    const barnabyDlg = msgs.find((m) => m.type === 'npc_dialogue');
    expect(barnabyDlg && barnabyDlg.type === 'npc_dialogue').toBe(true);
    if (barnabyDlg && barnabyDlg.type === 'npc_dialogue') {
      expect(barnabyDlg.payload.choices.some((c) => c.action === 'accept_quest' && c.questId === 'quest_line_and_lure')).toBe(true);
    }

    // Accept Line & Lure -> turns yellow ('in_progress'), stage 0
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_angler', action: 'accept_quest', questId: 'quest_line_and_lure' },
      1250
    );
    expect(getQuestStatus(hero, 'quest_line_and_lure')).toBe('in_progress');
    expect(hero.quests?.quest_line_and_lure?.stage).toBe(0);

    // Head to Whispering Meadows & defeat 12 Emerald Slimes -> auto-advances to stage 1 (talk to Bram)
    hero.x = 30;
    hero.y = 10;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_mirrorlake_town' }, 1300);
    hero.x = 42;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1350);
    expect(hero.zoneId).toBe('meadows');

    const meadowsZone = (
      world as unknown as {
        zones: Map<string, { monsters: Map<string, { id: string; templateId: string; x: number; y: number; hp: number }> }>;
      }
    ).zones.get('meadows')!;
    let now = 2000;
    let safety = 0;
    while ((hero.quests?.quest_line_and_lure?.stage ?? 0) === 0 && safety++ < 30) {
      let slime = Array.from(meadowsZone.monsters.values()).find((m) => m.templateId === 'emerald_slime' && m.hp > 0);
      if (!slime) {
        now += 15_000;
        world.tick(now);
        slime = Array.from(meadowsZone.monsters.values()).find((m) => m.templateId === 'emerald_slime' && m.hp > 0);
      }
      if (!slime) break;
      slime.hp = 1;
      hero.x = slime.x + 1;
      hero.y = slime.y;
      world.handleMessage(hero.id, { type: 'target', monsterId: slime.id, hold: true }, now);
      now += 1100;
      world.tick(now);
      world.handleMessage(hero.id, { type: 'attack_release' }, now + 10);
    }
    expect(hero.quests?.quest_line_and_lure?.stage).toBe(1);
    expect(getNpcQuestMarker(hero, 'npc_merchant')).toBe('turnin');

    // Return to Valenhold, talk to Bram -> advances stage 1 -> 2
    hero.x = 1;
    hero.y = 22;
    now += 200;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_meadows_town' }, now);
    hero.x = 30;
    hero.y = 22;
    now += 100;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_merchant', action: 'advance_quest', questId: 'quest_line_and_lure' },
      now
    );
    expect(hero.quests?.quest_line_and_lure?.stage).toBe(2);
    expect(getNpcQuestMarker(hero, 'npc_angler')).toBe('turnin');

    // Return to Old Barnaby -> completes Line & Lure! Green status + Ash Fishing Pole + fishing_poles unlock!
    hero.x = 1;
    hero.y = 15;
    now += 100;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_mirrorlake' }, now);
    hero.x = 24;
    hero.y = 10;
    msgs.length = 0;
    now += 100;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_angler', action: 'advance_quest', questId: 'quest_line_and_lure' },
      now
    );
    expect(getQuestStatus(hero, 'quest_line_and_lure')).toBe('completed');
    expect(hasQuestUnlock(hero, 'fishing_poles')).toBe(true);
    expect(hero.inventory.some((i) => i.templateId === 'wooden_fishing_pole')).toBe(true);
    expect(msgs.some((m) => m.type === 'quest_complete' && m.event.questId === 'quest_line_and_lure')).toBe(true);

    // Buying upgraded Riverwood Rod now succeeds!
    world.handleMessage(hero.id, { type: 'buy_item', templateId: 'riverwood_rod' }, now + 50);
    expect(hero.inventory.some((i) => i.templateId === 'riverwood_rod')).toBe(true);

    // 3. QUEST 2: "The Woodsman's Edge" — Accept at Forester Rowan -> Orin -> Deliver 6 Spider Silk Spools -> Rowan!
    hero.x = 30;
    hero.y = 10;
    now += 100;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_mirrorlake_town' }, now);
    expect(hero.zoneId).toBe('valenhold');
    hero.x = 34;
    hero.y = 1;
    now += 100;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_whisperwood' }, now);
    expect(hero.zoneId).toBe('whisperwood');
    hero.x = 28;
    hero.y = 15;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_woodsman', action: 'accept_quest', questId: 'quest_woodsmans_edge' },
      now + 50
    );
    expect(getQuestStatus(hero, 'quest_woodsmans_edge')).toBe('in_progress');
    expect(getNpcQuestMarker(hero, 'npc_blacksmith')).toBe('turnin');

    // Talk to Orin inside Orin's Smithy (Forge) (stage 0 -> 1)
    hero.x = 26;
    hero.y = 30;
    now += 900;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_whisperwood_town' }, now);
    hero.x = 14;
    hero.y = 6;
    now += 900;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_enter_valenhold_forge' }, now);
    expect(hero.zoneId).toBe('valenhold_forge');
    hero.x = 6;
    hero.y = 5;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_blacksmith', action: 'advance_quest', questId: 'quest_woodsmans_edge' },
      now + 50
    );
    expect(hero.quests?.quest_woodsmans_edge?.stage).toBe(1);
    const forgeExit = INTERIOR_BLUEPRINTS.valenhold_forge.map.portals[0];
    hero.x = forgeExit.x;
    hero.y = forgeExit.y;
    now += 900;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: forgeExit.id }, now);
    expect(hero.zoneId).toBe('valenhold');

    // Gather 6 Spider Silk Spools from Briarwood Spiders and return to Forester Rowan!
    hero.inventory.push(createItemInstance('spider_silk_spool', { id: 'quest_silk', quantity: 6 }));
    hero.x = 34;
    hero.y = 1;
    now += 200;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_whisperwood' }, now);
    hero.x = 28;
    hero.y = 15;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_woodsman', action: 'advance_quest', questId: 'quest_woodsmans_edge' },
      now + 50
    );
    expect(getQuestStatus(hero, 'quest_woodsmans_edge')).toBe('completed');
    expect(hasQuestUnlock(hero, 'woodcutting_axes')).toBe(true);
    expect(hero.inventory.some((i) => i.templateId === 'iron_hatchet')).toBe(true);

    // 4. QUEST 3: "Lantern of Starlight Cove" — Sister Elara now shows '!' available because both prereqs are met!
    expect(getNpcQuestMarker(hero, 'npc_healer')).toBe('available');
    hero.x = 26;
    hero.y = 30;
    now += 200;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_whisperwood_town' }, now);
    hero.x = 31;
    hero.y = 7;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_healer', action: 'accept_quest', questId: 'quest_starlight_cove' },
      now + 50
    );
    expect(getQuestStatus(hero, 'quest_starlight_cove')).toBe('in_progress');

    // Stage 0: Equip Wooden Fishing Pole and catch Raw Silver Perch at Valenhold Harbor Pond (8, 25)
    const poleItem = hero.inventory.find((i) => i.templateId === 'wooden_fishing_pole')!;
    world.handleMessage(hero.id, { type: 'equip_item', itemId: poleItem.id }, now + 100);
    hero.x = 10;
    hero.y = 25;
    msgs.length = 0;
    now += 200;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'fish_valenhold_pond' }, now);
    const fs = msgs.find((m) => m.type === 'fishing_start');
    expect(fs && fs.type === 'fishing_start').toBe(true);
    const fSess = fs && fs.type === 'fishing_start' ? fs.session : null;
    now += 1500;
    world.handleMessage(hero.id, { type: 'fishing_resolve', sessionId: fSess!.sessionId, success: true, perfect: false }, now);
    expect(hero.quests?.quest_starlight_cove?.stage).toBe(1);

    // Stage 1: Equip Iron Hatchet and chop Oak Tree in Whisperwood Grove
    const hatchetItem = hero.inventory.find((i) => i.templateId === 'iron_hatchet')!;
    world.handleMessage(hero.id, { type: 'equip_item', itemId: hatchetItem.id }, now + 100);
    hero.x = 34;
    hero.y = 1;
    now += 200;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_whisperwood' }, now);
    hero.x = 5;
    hero.y = 14;
    now += 100;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'tree_oak_1' }, now);
    world.handleMessage(hero.id, { type: 'woodcut_sweetspot', nodeId: 'tree_oak_1' }, now + 100);
    for (let dt = 1400; dt <= 8000 && hero.activeSkill === 'woodcutting'; dt += 600) {
      world.tick(now + dt);
    }
    expect(hero.quests?.quest_starlight_cove?.stage).toBe(2);

    // Stage 2: Cook Grilled Silver Perch at Woodcutter Hearth (Skilled Cooking Lv.10 -> clean cook at rng=0.25)
    hero.x = 24;
    hero.y = 16;
    hero.skills.cooking.level = 10;
    now += 8600;
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 1 }, now);
    now = (hero.skillAnimUntil ?? now + 10_000) + 20;
    world.tick(now);
    expect(hero.quests?.quest_starlight_cove?.stage).toBe(3);
    expect(getNpcQuestMarker(hero, 'npc_healer')).toBe('turnin');

    // Stage 3: Deliver Grilled Silver Perch to Sister Elara -> unlocks Starlight Cove & awards 4/4 Quest Points!
    hero.x = 26;
    hero.y = 30;
    now += 200;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_whisperwood_town' }, now);
    hero.x = 31;
    hero.y = 7;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_healer', action: 'advance_quest', questId: 'quest_starlight_cove' },
      now + 100
    );
    expect(getQuestStatus(hero, 'quest_starlight_cove')).toBe('completed');
    expect(hasQuestUnlock(hero, 'zone_starlight_cove')).toBe(true);
    expect(getPlayerQuestPoints(hero)).toMatchObject({
      earned: 4,
      total: TOTAL_QUEST_POINTS,
      completedCount: 3,
      totalCount: QUEST_LIST.filter((q) => !q.isTutorialQuest && !q.isGrindHunt).length
    });

    // Enter Mirrorlake Shores and step through the newly unlocked Starlight Cove portal!
    hero.x = 1;
    hero.y = 15;
    now += 200;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_mirrorlake' }, now);
    hero.x = 8;
    hero.y = 15;
    now += 200;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_mirrorlake_starlight' }, now);
    expect(hero.zoneId).toBe('starlight_cove');
  });

  it('awards +5 AP & +2 SP per level, enforces reqStats on Lv.5 weapons, and supports Auto-Assign & AP Reset Scroll', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('StatKnight', 'knight', (m) => msgs.push(m));

    expect(getPlayerCoreStats(knight)).toEqual({ str: 4, dex: 4, int: 4, vit: 4 });
    expect(knight.unspentAp).toBe(0);
    expect(knight.unspentSp).toBe(2);

    // Level up from 1 -> 5 (4 level-ups => +20 AP, +8 SP => 10 total SP)
    let safety = 0;
    while (knight.level < 5 && safety++ < 20) {
      grantCharacterXp(knight, knight.xpToNext);
    }
    expect(knight.level).toBe(5);
    expect(knight.unspentAp).toBe(20);
    expect(knight.unspentSp).toBe(10);

    // Give Knight (1st Job) Lv.5 Moonlit Sovereign Blade (requires 14 STR)
    knight.jobTier = 1;
    const claymore = createItemInstance('moonlit_claymore', { id: 'test_claymore', rarity: 'rare' });
    knight.inventory.push(claymore);

    // Fails to equip with only 4 STR
    world.handleMessage(knight.id, { type: 'equip_item', itemId: claymore.id }, 1000);
    expect(knight.equipment.weapon?.id).not.toBe(claymore.id);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('14 STR'))).toBe(true);

    // Allocate +10 STR manually (4 -> 14 STR), check ATK boost, and equip claymore
    const atkBefore = computePlayerStats(knight).attackPower;
    world.handleMessage(knight.id, { type: 'allocate_ap', stat: 'str', amount: 10 }, 1100);
    expect(getPlayerCoreStats(knight).str).toBe(14);
    expect(knight.unspentAp).toBe(10);
    expect(computePlayerStats(knight).attackPower).toBeGreaterThan(atkBefore + 10);

    world.handleMessage(knight.id, { type: 'equip_item', itemId: claymore.id }, 1200);
    expect(knight.equipment.weapon?.id).toBe(claymore.id);

    // Auto-Assign remaining 10 AP (Knight 3:2 STR:VIT ratio)
    world.handleMessage(knight.id, { type: 'auto_allocate_ap' }, 1300);
    expect(knight.unspentAp).toBe(0);
    expect(getPlayerCoreStats(knight).str).toBeGreaterThan(14);
    expect(getPlayerCoreStats(knight).vit).toBeGreaterThan(4);

    // Use AP Reset Scroll -> resets core stats to 4, refunds all 20 AP, and safely unequips stat-gated claymore
    const apScroll = createItemInstance('ap_reset_scroll', { id: 'scroll_ap_1', quantity: 1 });
    knight.inventory.push(apScroll);
    world.handleMessage(knight.id, { type: 'use_item', itemId: apScroll.id }, 1400);
    expect(getPlayerCoreStats(knight)).toEqual({ str: 4, dex: 4, int: 4, vit: 4 });
    expect(knight.unspentAp).toBe(20);
    expect(knight.equipment.weapon).toBeUndefined();
    expect(knight.inventory.some((i) => i.id === claymore.id)).toBe(true);
  });

  it('enforces branching Diablo Skill Tree prerequisites, exclusive Mutator Runes, live spell mutations, and SP Reset Scroll', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const ranger = await world.addPlayer('RuneArcher', 'ranger', (m) => msgs.push(m));
    promoteToFirstJob(world, ranger);
    maxTierAbilityPoints(ranger, 0);
    ranger.unspentSp = 5;

    // Cannot pick Mutator Rune before investing 1 SP into branch mastery
    world.handleMessage(ranger.id, { type: 'allocate_sp', nodeId: 'rg_mut_volley_seven' }, 1000);
    expect(getSkillRank(ranger, 'rg_mut_volley_seven')).toBe(0);

    // Invest 1 SP in Arrow Volley Mastery -> unlocks Tier 2 Mutator pair
    world.handleMessage(ranger.id, { type: 'allocate_sp', nodeId: 'rg_volley_mastery' }, 1100);
    expect(getSkillRank(ranger, 'rg_volley_mastery')).toBe(1);

    // Unlock 7-Arrow Storm mutator; rival Focused Hail becomes locked out
    world.handleMessage(ranger.id, { type: 'allocate_sp', nodeId: 'rg_mut_volley_seven' }, 1200);
    expect(getSkillRank(ranger, 'rg_mut_volley_seven')).toBe(1);
    world.handleMessage(ranger.id, { type: 'allocate_sp', nodeId: 'rg_mut_volley_pierce' }, 1300);
    expect(getSkillRank(ranger, 'rg_mut_volley_pierce')).toBe(0);

    // Cast Arrow Volley -> should spawn 7 arrows instead of base 5!
    world.handleMessage(ranger.id, { type: 'cast_spell', spellId: 'ranger_volley', aimX: 1, aimY: 0 }, 1400);
    world.tick(1420);
    const lastState = [...msgs].reverse().find((m) => m.type === 'state');
    expect(lastState && lastState.type === 'state').toBe(true);
    const arrowCount =
      lastState && lastState.type === 'state'
        ? lastState.snapshot.projectiles.filter((p) => p.ownerId === ranger.id && p.style === 'arrow').length
        : 0;
    expect(arrowCount).toBe(7);

    // SP Reset Scroll refunds all SP & lets Bowman switch to rival Focused Hail mutator
    const spScroll = createItemInstance('sp_reset_scroll', { id: 'scroll_sp_1', quantity: 1 });
    ranger.inventory.push(spScroll);
    world.handleMessage(ranger.id, { type: 'use_item', itemId: spScroll.id }, 1500);
    expect(getSkillRank(ranger, 'rg_mut_volley_seven')).toBe(0);
    expect(ranger.unspentSp).toBe(22); // Lv.10 + 1st Job earns 20 + 2 = 22 total SP

    maxTierAbilityPoints(ranger, 0);
    ranger.unspentSp = 2;
    world.handleMessage(ranger.id, { type: 'allocate_sp', nodeId: 'rg_volley_mastery' }, 1600);
    world.handleMessage(ranger.id, { type: 'allocate_sp', nodeId: 'rg_mut_volley_pierce' }, 1700);
    expect(getSkillRank(ranger, 'rg_mut_volley_pierce')).toBe(1);

    // Also verify Knight Thorn Riposte counter-wave on projectile block
    const knightMsgs: ServerMessage[] = [];
    const knight = await world.addPlayer('RiposteHero', 'knight', (m) => knightMsgs.push(m));
    promoteToFirstJob(world, knight);
    maxTierAbilityPoints(knight, 0);
    knight.unspentSp = 2;
    world.handleMessage(knight.id, { type: 'allocate_sp', nodeId: 'kn_block_mastery' }, 2000);
    world.handleMessage(knight.id, { type: 'allocate_sp', nodeId: 'kn_mut_block_riposte' }, 2050);
    expect(getSkillRank(knight, 'kn_mut_block_riposte')).toBe(1);
    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_shield_block' }, 2100);
    expect(knight.blockUntil).toBeGreaterThan(2100 + 1800); // Mastery adds +180ms block duration
  });

  it('unlocks 1st Job at Level 10 and 2nd Job Advancement at Level 30, awards +2 Bonus SP each, and applies specialization combat perks', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const ranger = await world.addPlayer('SniperHero', 'ranger', (m) => msgs.push(m));

    // Reject 2nd Job before Lv.30 & before 1st Job
    world.handleMessage(ranger.id, { type: 'choose_subclass', subClass: 'sniper' }, 1000);
    expect(ranger.subClass).toBeNull();

    // Level up to 10 -> advance to 1st Job (Bowman)
    let safety = 0;
    while (ranger.level < FIRST_JOB_UNLOCK_LEVEL && safety++ < 40) {
      grantCharacterXp(ranger, ranger.xpToNext);
    }
    expect(ranger.level).toBe(FIRST_JOB_UNLOCK_LEVEL);
    const spBeforeFirst = ranger.unspentSp ?? 0;
    world.handleMessage(ranger.id, { type: 'advance_first_job' }, 1050);
    expect(getPlayerJobTier(ranger)).toBe(1);
    expect(ranger.unspentSp).toBe(spBeforeFirst + 2);
    expect(ranger.equipment.weapon?.templateId).toBe('ashwood_bow');

    // Still rejected for 2nd Job at Lv.10 (unlocks at Lv.30!)
    world.handleMessage(ranger.id, { type: 'choose_subclass', subClass: 'sniper' }, 1080);
    expect(ranger.subClass).toBeNull();

    // Level up to 30
    while (ranger.level < SUBCLASS_UNLOCK_LEVEL && safety++ < 100) {
      grantCharacterXp(ranger, ranger.xpToNext);
    }
    expect(ranger.level).toBe(SUBCLASS_UNLOCK_LEVEL);

    // Reject cross-class specialization (Paladin is Knight-only)
    world.handleMessage(ranger.id, { type: 'choose_subclass', subClass: 'paladin' }, 1100);
    expect(ranger.subClass).toBeNull();

    const spBefore = ranger.unspentSp ?? 0;
    const statsBefore = computePlayerStats(ranger);

    // Advance to Marksman (sniper)
    world.handleMessage(ranger.id, { type: 'choose_subclass', subClass: 'sniper' }, 1200);
    expect(ranger.subClass).toBe('sniper');
    expect(getPlayerJobTier(ranger)).toBe(2);
    expect(ranger.unspentSp).toBe(spBefore + 2);

    const statsAfter = computePlayerStats(ranger);
    const basicRangeDelta = BASIC_ATTACKS.basic_sniper_deadeye.range - BASIC_ATTACKS.basic_ranger_arrow.range;
    expect(statsAfter.attackRange).toBeCloseTo(
      statsBefore.attackRange + basicRangeDelta + (SUBCLASS_DEFS.sniper.bonuses.attackRangeBonus ?? 0),
      2
    );
    expect(statsAfter.attackPower).toBeGreaterThan(statsBefore.attackPower);
    expect(statsAfter.critDamageMultiplier).toBeCloseTo(1.71, 2);

    // Reject duplicate specialization swap
    world.handleMessage(ranger.id, { type: 'choose_subclass', subClass: 'warden' }, 1300);
    expect(ranger.subClass).toBe('sniper');
  });

  it('supports 60-slot Valenhold Bank Vault (deposit, withdraw, Deposit All Resources) and Quest Item Pouch', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('VaultHero', 'knight', (m) => msgs.push(m));

    // Enter the Valenhold Royal Bank building and interact with Vaultkeeper Cedric inside!
    hero.x = 9;
    hero.y = 12;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_enter_valenhold_bank' }, 900);
    expect(hero.zoneId).toBe('valenhold_bank');
    hero.x = 8;
    hero.y = 6;
    world.handleMessage(hero.id, { type: 'interact_npc', npcId: 'npc_banker' }, 1000);
    expect(msgs.some((m) => m.type === 'npc_open' && m.npc.role === 'banker')).toBe(true);

    // Add raw fish, oak logs, and a spare cloak
    const fish = createItemInstance('raw_perch', { id: 'fish_1', quantity: 5 });
    const logs = createItemInstance('oak_log', { id: 'log_1', quantity: 4 });
    const cloak = createItemInstance('traveler_cloak', { id: 'cloak_1', rarity: 'uncommon' });
    hero.inventory.push(fish, logs, cloak);

    // Deposit All Resources moves all materials (starlight_stone, safe_charm, fish, logs) to bank
    world.handleMessage(hero.id, { type: 'bank_deposit_resources' }, 1100);
    expect(hero.bank?.some((b) => b.templateId === 'raw_perch' && b.quantity === 5)).toBe(true);
    expect(hero.bank?.some((b) => b.templateId === 'oak_log' && b.quantity === 4)).toBe(true);
    expect(hero.inventory.some((i) => i.templateId === 'raw_perch')).toBe(false);
    // Non-material cloak stays in backpack until explicitly deposited
    expect(hero.inventory.some((i) => i.id === cloak.id)).toBe(true);

    // Explicit deposit & withdraw of equipment item
    world.handleMessage(hero.id, { type: 'bank_deposit', itemId: cloak.id }, 1200);
    expect(hero.bank?.some((b) => b.id === cloak.id)).toBe(true);
    expect(hero.inventory.some((i) => i.id === cloak.id)).toBe(false);

    world.handleMessage(hero.id, { type: 'bank_withdraw', itemId: cloak.id }, 1300);
    expect(hero.inventory.some((i) => i.id === cloak.id)).toBe(true);
    expect(hero.bank?.some((b) => b.id === cloak.id)).toBe(false);
  });

  it('supports MapleStory Scroll Slotting (100% pass, Dark Chaos boom protection via Warding Charm, and unshielded destruction)', async () => {
    const store = new MemoryCharacterStore();
    // Deterministic RNG sequence for scroll rolls (isolated from world init resource-node HP rolls):
    // 0.1 (pass), 0.9 (fail dark scroll -> protected), 0.9 (fail dark scroll), 0.1 (<0.5 destroy!)
    let useScrollRng = false;
    const scrollRng = createDeterministicRng([0.1, 0.9, 0.9, 0.1]);
    const world = new GameWorld(store, () => (useScrollRng ? scrollRng() : 0.5));
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('ScrollHero', 'knight', (m) => msgs.push(m));
    knight.x = 14;
    knight.y = 6;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_enter_valenhold_forge' }, 900);
    expect(knight.zoneId).toBe('valenhold_forge');
    knight.x = 6;
    knight.y = 5;

    const weapon = knight.equipment.weapon!;
    expect(weapon.scrollSlotsRemaining).toBe(5);
    const atkBefore = getEffectiveItemStats(weapon).attack ?? 0;

    // 1. Apply 100% Scroll for Weapon Power -> guaranteed pass (+2 ATK, slots 5 -> 4)
    useScrollRng = true;
    knight.inventory.push(createItemInstance('scroll_100_atk', { id: 'sc_100', quantity: 1 }));
    world.handleMessage(knight.id, { type: 'apply_scroll', itemId: weapon.id, scrollTemplateId: 'scroll_100_atk' }, 1000);
    expect(weapon.scrollSlotsRemaining).toBe(4);
    expect(weapon.scrollSuccesses).toBe(1);
    expect(getEffectiveItemStats(weapon).attack).toBe(atkBefore + 2);

    // 2. Apply 30% Dark Chaos Scroll with Warding Charm -> rolls 0.9 (fail), charm prevents destruction!
    knight.inventory.push(createItemInstance('scroll_30_dark', { id: 'sc_dark', quantity: 2 }));
    world.handleMessage(
      knight.id,
      { type: 'apply_scroll', itemId: weapon.id, scrollTemplateId: 'scroll_30_dark', useSafeCharm: true },
      1100
    );
    expect(knight.equipment.weapon?.id).toBe(weapon.id); // Still intact!
    expect(weapon.scrollSlotsRemaining).toBe(3);
    expect(msgs.some((m) => m.type === 'scroll_result' && m.result.protected && !m.result.destroyed)).toBe(true);

    // 3. Apply 30% Dark Chaos Scroll WITHOUT Warding Charm -> rolls 0.9 (fail) then 0.1 (< 0.5 boom) -> shattered!
    world.handleMessage(
      knight.id,
      { type: 'apply_scroll', itemId: weapon.id, scrollTemplateId: 'scroll_30_dark', useSafeCharm: false },
      1200
    );
    expect(knight.equipment.weapon).toBeUndefined();
    expect(msgs.some((m) => m.type === 'scroll_result' && m.result.destroyed)).toBe(true);
  });

  it('equips Capes, Gloves, and Amulets and activates 2-pc & 3-pc Equipment Set Bonuses (Crypt Warden & Master Gatherer)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('SetHero', 'knight', (m) => msgs.push(m));
    hero.level = 5;

    // Equip 3-piece Master Angler & Woodsman set (Cape, Gloves, Amulet)
    const cape = createItemInstance('angler_cape', { id: 'mg_cape' });
    const gloves = createItemInstance('woodsman_grips', { id: 'mg_gloves' });
    const amulet = createItemInstance('harvesters_charm', { id: 'mg_amulet' });
    hero.inventory.push(cape, gloves, amulet);

    world.handleMessage(hero.id, { type: 'equip_item', itemId: cape.id }, 1000);
    world.handleMessage(hero.id, { type: 'equip_item', itemId: gloves.id }, 1050);
    let derived = computePlayerStats(hero);
    expect(hero.equipment.cape?.id).toBe(cape.id);
    expect(hero.equipment.gloves?.id).toBe(gloves.id);
    expect(derived.gatherXpMultiplier).toBeCloseTo(1.2, 2); // 2-pc +20% XP
    expect(getPlayerMoveSpeedMultiplier(hero)).toBeCloseTo(1.06, 2); // 2-pc +6% Move Speed

    world.handleMessage(hero.id, { type: 'equip_item', itemId: amulet.id }, 1100);
    derived = computePlayerStats(hero);
    expect(hero.equipment.amulet?.id).toBe(amulet.id);
    expect(derived.gatherXpMultiplier).toBeCloseTo(1.4, 2); // 3-pc +40% total XP
    expect(derived.doubleGatherChance).toBeCloseTo(0.25, 2); // 3-pc +25% double catch/log

    // Swap into 3-piece Crypt Warden set (Cuirass + Mantle + Gauntlets, Lv.15) -> verifies 2pc & 3pc combat bonuses
    hero.level = 15;
    const plate = createItemInstance('warden_plate', { id: 'cw_plate' });
    const cwCape = createItemInstance('crypt_warden_cloak', { id: 'cw_cape' });
    const cwGloves = createItemInstance('crypt_gauntlets', { id: 'cw_gloves' });
    hero.inventory.push(plate, cwCape, cwGloves);
    world.handleMessage(hero.id, { type: 'equip_item', itemId: plate.id }, 1200);
    world.handleMessage(hero.id, { type: 'equip_item', itemId: cwCape.id }, 1250);
    world.handleMessage(hero.id, { type: 'equip_item', itemId: cwGloves.id }, 1300);

    const cwStats = computePlayerStats(hero);
    const cwSet = cwStats.activeSets.find((s) => s.id === 'crypt_warden');
    expect(cwSet?.equippedCount).toBe(3);
    expect(cwSet?.unlockedTiers.length).toBe(2);
    expect(cwStats.shieldPowerPct).toBeCloseTo(0.15, 2);
  });

  it('generates connected Procedural Rifts (Tiers 1–5) with walkable path to Boss Chamber, Shrines, Elites, and Treasure Goblin', () => {
    for (let tier = 1; tier <= 5; tier++) {
      const gen = generateProceduralRift(`test_rift_t${tier}`, tier, 4242 + tier * 17);
      expect(gen.map.isProceduralRift).toBe(true);
      expect(gen.map.riftTier).toBe(tier);
      expect(gen.rooms.length).toBeGreaterThanOrEqual(6);
      expect(gen.rooms.length).toBeLessThanOrEqual(8);
      expect(gen.shrines.length).toBeGreaterThanOrEqual(2);
      expect(gen.spawns.some((s) => s.isElite && (s.affixes?.length ?? 0) === gen.tierConfig.eliteAffixCount)).toBe(true);
      expect(gen.spawns.some((s) => s.isTreasureGoblin && s.templateId === 'treasure_goblin')).toBe(true);
      expect(gen.spawns.some((s) => s.isBoss)).toBe(true);

      // Verify full walkable path from entrance spawn to Boss Room center!
      const bossRoom = gen.rooms[gen.rooms.length - 1];
      const path = findPath(gen.map, gen.map.spawnX, gen.map.spawnY, bossRoom.cx, bossRoom.cy, 600);
      expect(path.length).toBeGreaterThan(0);
      expect(path[path.length - 1]).toEqual({ x: bossRoom.cx, y: bossRoom.cy });
    }
  });

  it('runs a full Procedural Rift lifecycle: Tier gate, Shrine activation, Elite shielded/molten affixes, and Rift Guardian clear unlocking Tier 2', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.42);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('RiftKnight', 'knight', (m) => msgs.push(m));
    knight.level = 12;
    knight.baseStats = { str: 40, dex: 16, int: 8, vit: 24 };
    knight.hp = 900;
    knight.maxHp = 900;

    // 1. Tier 2 is locked before clearing Tier 1
    world.handleMessage(knight.id, { type: 'rift_enter', tier: 2 }, 1000);
    expect(knight.zoneId).toBe('valenhold');
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Clear Rift Tier 1'))).toBe(true);

    // 2. Enter Tier 1 Procedural Rift
    world.handleMessage(knight.id, { type: 'rift_enter', tier: 1 }, 1100);
    expect(knight.zoneId.startsWith('rift_t1_')).toBe(true);
    world.tick(1150);

    const getLatestSnap = () => {
      const st = [...msgs].reverse().find((m) => m.type === 'state');
      return st && st.type === 'state' ? st.snapshot : null;
    };

    const snap1 = getLatestSnap()!;
    expect(snap1.rift).toBeTruthy();
    expect(snap1.rift!.tier).toBe(1);
    expect(snap1.rift!.roomsCount).toBeGreaterThanOrEqual(6);
    expect((snap1.shrines ?? []).length).toBeGreaterThanOrEqual(2);
    expect(snap1.monsters.some((m) => m.isElite && (m.affixes?.length ?? 0) >= 1)).toBe(true);
    expect(snap1.monsters.some((m) => m.isTreasureGoblin)).toBe(true);

    // 3. Activate the entrance Dungeon Shrine -> grants active Shrine buff!
    const entranceShrine = snap1.shrines![0];
    knight.x = entranceShrine.x;
    knight.y = entranceShrine.y;
    world.handleMessage(knight.id, { type: 'interact_shrine', shrineId: entranceShrine.id }, 1200);
    world.tick(1250);
    const snapAfterShrine = getLatestSnap()!;
    expect(snapAfterShrine.shrines!.find((s) => s.id === entranceShrine.id)?.used).toBe(true);
    expect(knight.buffs.some((b) => b.id === entranceShrine.kind)).toBe(true);

    // 4. Test Elite Shielded barrier + Molten explosion + Rift Guardian Boss defeat -> unlocks Tier 2!
    const boss = snapAfterShrine.monsters.find((m) => m.isBoss)!;
    expect(boss).toBeTruthy();

    // Access live zone monster to verify shielded ward absorption & molten death blast deterministically
    const liveZone = (world as unknown as { zones: Map<string, { monsters: Map<string, { id: string; hp: number; maxHp: number; x: number; y: number; affixes?: string[]; eliteShieldHp?: number }> }> }).zones.get(knight.zoneId)!;
    const liveBoss = liveZone.monsters.get(boss.id)!;
    liveBoss.affixes = ['shielded', 'molten'];
    liveBoss.eliteShieldHp = 250;
    liveBoss.hp = 60;
    const bossHpBefore = liveBoss.hp;

    knight.x = liveBoss.x - 1;
    knight.y = liveBoss.y;
    // Hit boss with basic attack -> absorbed by eliteShieldHp first!
    world.handleMessage(knight.id, { type: 'target', monsterId: liveBoss.id, hold: false }, 1400);
    world.tick(1450);
    expect(liveBoss.eliteShieldHp).toBeLessThan(250);
    expect(liveBoss.hp).toBe(bossHpBefore); // Shield absorbed the blow before HP!

    // Strip remaining shield and finish Rift Guardian Boss -> triggers molten blast & Rift Clear!
    liveBoss.eliteShieldHp = 0;
    liveBoss.hp = 5;
    const goldBefore = knight.gold;
    world.handleMessage(knight.id, { type: 'target', monsterId: liveBoss.id, hold: false }, 2600);
    world.tick(2650);

    expect(knight.highestRiftTier).toBe(1);
    expect(knight.gold).toBeGreaterThan(goldBefore);
    expect(
      msgs.some((m) => m.type === 'effects' && m.events.some((e) => e.text === 'MOLTEN BLAST!'))
    ).toBe(true);
    expect(getLatestSnap()!.rift?.bossDefeated).toBe(true);
    expect(getLatestSnap()!.rift?.completed).toBe(true);

    // 5. Tier 2 is now unlocked and enterable!
    world.handleMessage(knight.id, { type: 'rift_leave' }, 2700);
    expect(knight.zoneId).toBe('valenhold');
    world.handleMessage(knight.id, { type: 'rift_enter', tier: 2 }, 2800);
    expect(knight.zoneId.startsWith('rift_t2_')).toBe(true);
  });

  it('auto-rolls Legendary Aspects on Epic/Mythic gear and triggers all 6 build-defining aspects in combat', async () => {
    // 1. Epic & Mythic equipment automatically roll a Legendary Aspect; Common does not
    const epicBlade = createItemInstance('moonlit_claymore', { id: 'epic_blade', rarity: 'epic', rng: () => 0.1 });
    const mythicStaff = createItemInstance('archlich_scepter', { id: 'mythic_staff', rarity: 'mythic', rng: () => 0.5 });
    const commonSword = createItemInstance('iron_runeblade', { id: 'common_sword', rarity: 'common', rng: () => 0.5 });
    expect(epicBlade.legendaryAspect).toBeTruthy();
    expect(LEGENDARY_ASPECTS[epicBlade.legendaryAspect!]).toBeTruthy();
    expect(mythicStaff.legendaryAspect).toBeTruthy();
    expect(commonSword.legendaryAspect).toBeUndefined();

    // 2. Test Sanguine Reaver (8% leech), Venomous Precision (crit burst), Rift Momentum (slayer rush),
    //    Rimewalker's Wake (frost nova on blink), Starlight Echo (MP/CD refund), and Aegis Retribution (counter nova)!
    const store = new MemoryCharacterStore();
    // Low RNG (0.05) guarantees crits & 30% Arcane Echo proc!
    const world = new GameWorld(store, () => 0.05);
    const wMsgs: ServerMessage[] = [];
    const wizard = await world.addPlayer('AspectMage', 'wizard', (m) => wMsgs.push(m));
    promoteToFirstJob(world, wizard);
    wizard.baseStats = { str: 8, dex: 12, int: 45, vit: 20 };
    wizard.hp = 80;
    wizard.maxHp = 350;
    wizard.mp = 200;
    wizard.maxMp = 200;

    // Equip pieces carrying all 6 aspects across slots
    wizard.equipment.weapon = createItemInstance('archlich_scepter', { id: 'a1', rarity: 'epic', legendaryAspect: 'aspect_vampiric_edge' });
    wizard.equipment.armor = createItemInstance('warden_plate', { id: 'a2', rarity: 'epic', legendaryAspect: 'aspect_frost_wake' });
    wizard.equipment.helm = createItemInstance('crown_of_embers', { id: 'a3', rarity: 'epic', legendaryAspect: 'aspect_venom_crits' });
    wizard.equipment.ring = createItemInstance('signet_of_lutik', { id: 'a4', rarity: 'epic', legendaryAspect: 'aspect_arcane_echo' });
    wizard.equipment.cape = createItemInstance('starlight_mantle', { id: 'a5', rarity: 'epic', legendaryAspect: 'aspect_swift_slayer' });
    wizard.equipment.amulet = createItemInstance('starlight_pendant', { id: 'a6', rarity: 'epic', legendaryAspect: 'aspect_counter_wave' });

    // Enter Whispering Meadow to fight real monsters
    world.handleMessage(wizard.id, { type: 'rift_enter', tier: 1 }, 1000);
    world.tick(1050);

    const liveZone = (world as unknown as { zones: Map<string, { monsters: Map<string, { id: string; hp: number; maxHp: number; x: number; y: number; eliteShieldHp?: number }> }> }).zones.get(wizard.zoneId)!;
    const mobs = Array.from(liveZone.monsters.values()).filter((m) => m.hp > 0);
    const mobA = mobs[0];
    const mobB = mobs[1];
    expect(mobA && mobB).toBeTruthy();

    // Place mobA at landing tile of Arcane Blink (3.5 tiles east of wizard) -> triggers Frost Wake, Sanguine Reaver, & Venomous Precision!
    mobA.x = wizard.x + 2.5;
    mobA.y = wizard.y;
    mobA.eliteShieldHp = 0;
    mobA.hp = 2500;
    mobA.maxHp = 2500;
    mobB.x = mobA.x + 0.8;
    mobB.y = mobA.y;
    mobB.eliteShieldHp = 0;
    mobB.hp = 2500;
    mobB.maxHp = 2500;

    const hpBeforeBlink = wizard.hp;
    const mobAHpBefore = mobA.hp;
    const mobBHpBefore = mobB.hp;

    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_blink', aimX: 1, aimY: 0 }, 1200);
    world.tick(1250);
    expect(mobA.hp).toBeLessThan(mobAHpBefore); // Frost Wake nova hit!
    expect(mobB.hp).toBeLessThan(mobBHpBefore); // Frost Wake + Venom Burst hit!
    expect(wizard.hp).toBeGreaterThan(hpBeforeBlink); // Sanguine Reaver healed 8% of damage!
    expect(
      wMsgs.some((m) => m.type === 'effects' && m.events.some((e) => e.text === 'FROST WAKE!'))
    ).toBe(true);
    expect(
      wMsgs.some((m) => m.type === 'effects' && m.events.some((e) => e.text === 'VENOM BURST!'))
    ).toBe(true);

    // Cast offensive Arcane Bolt -> triggers Starlight Echo (refunds 50% MP + cuts 1.5s CD with rng=0.05)
    const mpBeforeBolt = wizard.mp;
    const boltCost = SPELLS.wizard_arcane_bolt.mpCost;
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: 1, aimY: 0 }, 1500);
    world.tick(1550);
    expect(wizard.mp).toBeGreaterThan(mpBeforeBolt - boltCost); // Refunded 50% MP!
    expect(
      wMsgs.some((m) => m.type === 'effects' && m.events.some((e) => e.text?.startsWith('ECHO +')))
    ).toBe(true);

    // Trigger Aegis Retribution (aspect_counter_wave) when taking a hit while shielded!
    wizard.shieldHp = 150;
    mobA.x = wizard.x + 1.0;
    mobA.y = wizard.y;
    mobA.hp = 2000;
    const mobAHpBeforeCounter = mobA.hp;
    (world as unknown as { applyMonsterHitToPlayer: (...args: unknown[]) => void }).applyMonsterHitToPlayer(
      mobA,
      20,
      (world as unknown as { players: Map<string, unknown> }).players.get(wizard.id),
      liveZone,
      2000
    );
    world.tick(2050);
    expect(mobA.hp).toBeLessThan(mobAHpBeforeCounter);
    expect(
      wMsgs.some((m) => m.type === 'effects' && m.events.some((e) => e.text === 'AEGIS RETRIBUTION!'))
    ).toBe(true);

    // Slay mobA -> triggers Rift Momentum (Slayer Rush buff +20% speed)
    mobA.hp = 1;
    mobA.x = wizard.x + 1.2;
    mobA.y = wizard.y;
    world.handleMessage(wizard.id, { type: 'target', monsterId: mobA.id, hold: false }, 3500);
    world.tick(3550);
    world.tick(3600);
    expect(wizard.buffs.some((b) => b.id === 'slayer_rush' && b.moveSpeedBonus === 0.2)).toBe(true);
  });

  it('supports Ironpeak Quarry Mining, Furnace & Anvil Smithing, Quest #4 Pick & Spark, and the OSRS Cooking Burn Mastery curve', async () => {
    // 1. Ironpeak Quarry is a peaceful safe gathering zone with 0 monsters, 10 ore veins, anvil, and Master Miner Torin
    const ipMap = OVERWORLD_BLUEPRINTS.ironpeak;
    expect(ipMap.map.isSafeZone).toBe(true);
    expect(ipMap.spawns.length).toBe(0);
    expect(ipMap.map.npcs.some((n) => n.id === 'npc_miner' && n.role === 'miner')).toBe(true);
    const oreVeins = (ipMap.map.resourceNodes ?? []).filter((n) => n.kind === 'ore_vein');
    expect(oreVeins.length).toBeGreaterThanOrEqual(8);
    const anvil = (ipMap.map.resourceNodes ?? []).find((n) => n.kind === 'anvil')!;
    expect(anvil).toBeTruthy();

    const store = new MemoryCharacterStore();
    // Low RNG (0.05) triggers Cooking burns when burnChance > 0.05!
    const world = new GameWorld(store, () => 0.05);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('QuarrySmith', 'knight', (m) => msgs.push(m));
    hero.level = 10;
    hero.gold = 500;

    // 2. Pickaxes are locked behind Quest #4 ("Pick & Spark")!
    world.handleMessage(hero.id, { type: 'buy_item', templateId: 'bronze_pickaxe' }, 1000);
    expect(hero.inventory.some((i) => i.templateId === 'bronze_pickaxe')).toBe(false);
    expect(hasQuestUnlock(hero, 'mining_picks')).toBe(false);

    // 3. Travel to Ironpeak Quarry, accept Quest #4 ("Pick & Spark") from Master Miner Torin
    const toIronpeak = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.id === 'portal_to_ironpeak')!;
    expect(toIronpeak).toBeTruthy();
    hero.x = toIronpeak.x;
    hero.y = toIronpeak.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toIronpeak.id }, 1100);
    expect(hero.zoneId).toBe('ironpeak');

    const torin = ipMap.map.npcs.find((n) => n.id === 'npc_miner')!;
    hero.x = torin.x;
    hero.y = torin.y + 1;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_miner', action: 'accept_quest', questId: 'quest_pick_and_spark' },
      1200
    );
    expect(getQuestStatus(hero, 'quest_pick_and_spark')).toBe('in_progress');

    // Stage 1: Talk to Orin the Forgemaster inside Orin's Smithy (Forge)
    hero.zoneId = 'valenhold_forge';
    const orin = INTERIOR_BLUEPRINTS.valenhold_forge.map.npcs.find((n) => n.id === 'npc_blacksmith')!;
    hero.x = orin.x;
    hero.y = orin.y + 1;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_blacksmith', action: 'advance_quest', questId: 'quest_pick_and_spark' },
      1300
    );

    // Stage 2: Gather 5 Timberwolf Pelts in Briarwood Thicket and deliver to Master Miner Torin!
    hero.zoneId = 'briarwood_thicket';
    const briarwoodZone = (world as unknown as { zones: Map<string, { monsters: Map<string, { id: string; templateId: string; hp: number; x: number; y: number }> }> }).zones.get('briarwood_thicket')!;
    const wolves = Array.from(briarwoodZone.monsters.values()).filter((m) => m.templateId === 'timber_wolf');
    expect(wolves.length).toBeGreaterThanOrEqual(2);
    hero.inventory.push(createItemInstance('timberwolf_pelt', { id: 'quest_pelts', quantity: 5 }));

    // Return to Master Miner Torin in Ironpeak -> deliver 5 Timberwolf Pelts & receive Bronze Pickaxe + 'mining_picks' unlock!
    hero.zoneId = 'ironpeak';
    hero.x = torin.x;
    hero.y = torin.y + 1;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_miner', action: 'advance_quest', questId: 'quest_pick_and_spark' },
      5200
    );
    expect(getQuestStatus(hero, 'quest_pick_and_spark')).toBe('completed');
    expect(hasQuestUnlock(hero, 'mining_picks')).toBe(true);
    expect(hero.inventory.some((i) => i.templateId === 'bronze_pickaxe')).toBe(true);
    expect(getPlayerQuestPoints(hero).earned).toBe(1);

    // 4. Equip Bronze Pickaxe and mine a Copper Seam with sweet-spot strike -> yields Copper Ore, Mining XP, diaryStats & Collection Log!
    const pickItem = hero.inventory.find((i) => i.templateId === 'bronze_pickaxe')!;
    world.handleMessage(hero.id, { type: 'equip_item', itemId: pickItem.id }, 5350);
    expect(hero.equipment.weapon?.templateId).toBe('bronze_pickaxe');
    const copperNode = oreVeins.find((n) => n.tierId === 'copper_vein')!;
    hero.x = copperNode.x - 1;
    hero.y = copperNode.y;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: copperNode.id }, 5400);
    expect(msgs.some((m) => m.type === 'woodcut_state' && m.session?.mode === 'mining')).toBe(true);
    // Sweet-spot deals 2 dmg, then another sweet-spot deals 2 dmg to finish the 3-HP Copper Seam
    world.handleMessage(hero.id, { type: 'woodcut_sweetspot', nodeId: copperNode.id }, 6100);
    world.handleMessage(hero.id, { type: 'woodcut_sweetspot', nodeId: copperNode.id }, 6800);
    expect(getConsumableQuantity(hero, 'copper_ore')).toBeGreaterThanOrEqual(1);
    expect(hero.skills.mining.xp > 0 || hero.skills.mining.level > 1).toBe(true);
    expect(hero.diaryStats?.oresMined ?? 0).toBeGreaterThanOrEqual(1);
    expect(hero.collectionLog?.copper_ore ?? 0).toBeGreaterThanOrEqual(1);

    // 5. Interact with Ironpeak Furnace & Anvil -> smelt Bronze Bar & forge Runed Whetstone!
    hero.inventory.push(createItemInstance('copper_ore', { id: 'extra_copper', quantity: 4 }));
    hero.x = anvil.x;
    hero.y = anvil.y + 1;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: anvil.id }, 7000);
    expect(msgs.some((m) => m.type === 'smithing_open')).toBe(true);

    let craftT = 7100;
    world.handleMessage(hero.id, { type: 'smith_recipe', recipeId: 'smelt_bronze_bar', count: 1 }, craftT);
    craftT = (hero.skillAnimUntil ?? craftT + 15_000) + 20;
    world.tick(craftT);
    expect(hero.inventory.some((i) => i.templateId === 'bronze_bar')).toBe(true);
    expect(hero.collectionLog?.bronze_bar ?? 0).toBeGreaterThanOrEqual(1);

    craftT += 100;
    world.handleMessage(hero.id, { type: 'smith_recipe', recipeId: 'smith_whetstone', count: 1 }, craftT);
    craftT = (hero.skillAnimUntil ?? craftT + 15_000) + 20;
    world.tick(craftT);
    expect(hero.inventory.some((i) => i.templateId === 'sharpening_whetstone')).toBe(true);
    expect(hero.skills.smithing.xp > 0 || hero.skills.smithing.level > 1).toBe(true);
    expect(hero.diaryStats?.barsSmithed ?? 0).toBeGreaterThanOrEqual(2);

    // 6. Verify Lv.1–200 Relative Mastery Cooking Burn curve (pure math + live execution with rng=0.05!)
    expect(getCookingBurnChance(1, 1, 'valenhold', false, 1)).toBe(0.44);
    expect(getCookingBurnChance(1, 1, 'valenhold', true, 1)).toBe(0.22);
    expect(getCookingBurnChance(1, 1, 'valenhold', false, 2)).toBeLessThan(0.44);
    expect(getCookingBurnChance(19, 1, 'valenhold', false, 1)).toBe(0);
    expect(getCookingBurnChance(1, 1, 'starlight_cove', false, 1)).toBe(0);

    // At Cooking Lv.1 in Valenhold with rng=0.05 (< 0.18), Raw Silver Perch burns!
    const vhFire = (OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).find((n) => n.kind === 'campfire')!;
    hero.zoneId = 'valenhold';
    hero.x = vhFire.x;
    hero.y = vhFire.y + 1;
    hero.skills.cooking.level = 1;
    hero.inventory.push(createItemInstance('raw_perch', { id: 'p_burn', quantity: 2 }));
    hero.inventory.push(createItemInstance('oak_log', { id: 'l_burn', quantity: 2 }));
    msgs.length = 0;
    craftT += 200;
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 1 }, craftT);
    craftT = (hero.skillAnimUntil ?? craftT + 12_000) + 20;
    world.tick(craftT);
    expect(hero.inventory.some((i) => i.templateId === 'grilled_perch')).toBe(false);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Burned'))).toBe(true);

    // At Cooking Lv.19 (Δ = 18 mastery), burn chance drops to 0% -> cooks cleanly even with rng=0.05!
    hero.skills.cooking.level = 19;
    craftT += 200;
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 1 }, craftT);
    craftT = (hero.skillAnimUntil ?? craftT + 12_000) + 20;
    world.tick(craftT);
    expect(hero.inventory.some((i) => i.templateId === 'grilled_perch')).toBe(true);

    // At Starlight Cove Consecrated Hearth, burn chance is ALWAYS 0% even at Cooking Lv.1!
    const coveFire = (OVERWORLD_BLUEPRINTS.starlight_cove.map.resourceNodes ?? []).find((n) => n.kind === 'campfire')!;
    hero.zoneId = 'starlight_cove';
    hero.x = coveFire.x;
    hero.y = coveFire.y + 1;
    hero.skills.cooking.level = 1;
    hero.inventory.push(createItemInstance('raw_perch', { id: 'p_cove', quantity: 1 }));
    hero.inventory.push(createItemInstance('oak_log', { id: 'l_cove', quantity: 1 }));
    const grilledBefore = hero.inventory.find((i) => i.templateId === 'grilled_perch')?.quantity ?? 0;
    craftT += 200;
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 1 }, craftT);
    craftT = (hero.skillAnimUntil ?? craftT + 12_000) + 20;
    world.tick(craftT);
    const grilledAfter = hero.inventory.find((i) => i.templateId === 'grilled_perch')?.quantity ?? 0;
    expect(grilledAfter).toBe(grilledBefore + 1);
  });

  it('tracks OSRS Collection Log entries and rewards Zone Achievement Diaries with Capes & permanent passive perks', async () => {
    expect(COLLECTION_LOG_CATEGORIES.length).toBe(7);
    expect(ZONE_DIARIES.length).toBe(14);

    const store = new MemoryCharacterStore();
    // rng=0.1 triggers the 20% Ironpeak Diary Double Ingot perk!
    const world = new GameWorld(store, () => 0.1);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('DiaryHero', 'knight', (m) => msgs.push(m));
    hero.level = 6;
    hero.quests = {
      quest_line_and_lure: { status: 'completed', stage: 3 },
      quest_pick_and_spark: { status: 'completed', stage: 3 }
    };
    hero.diaryStats = {
      fishCaught: 0,
      logsChopped: 0,
      foodsCooked: 0,
      oresMined: 5,
      barsSmithed: 2,
      pqClears: 0,
      riftClears: 0,
      itemsEnhanced: 1
    };

    // 1. Both Valenhold Diary and Ironpeak Diary are ready to claim!
    expect(evaluateDiaryProgress(hero, ZONE_DIARY_MAP.diary_valenhold).allDone).toBe(true);
    expect(evaluateDiaryProgress(hero, ZONE_DIARY_MAP.diary_ironpeak).allDone).toBe(true);
    expect(evaluateDiaryProgress(hero, ZONE_DIARY_MAP.diary_mirrorlake).allDone).toBe(false);

    // 2. Claim Valenhold Diary -> receives Valenhold Herald Cape & permanent +15% Shop Sell Gold perk!
    const goldBeforeClaim = hero.gold;
    world.handleMessage(hero.id, { type: 'claim_diary', diaryId: 'diary_valenhold' }, 1000);
    expect(hasDiaryPerk(hero, 'valenhold_sell_bonus')).toBe(true);
    expect(hero.gold).toBe(goldBeforeClaim + ZONE_DIARY_MAP.diary_valenhold.rewardGold);
    expect(hero.inventory.some((i) => i.templateId === 'valenhold_diary_cape')).toBe(true);
    expect(hero.collectionLog?.valenhold_diary_cape).toBe(1);

    // Verify +15% sell bonus on a single 290g item at a town shop -> yields Math.round(290 * 1.15) = 334g!
    hero.zoneId = 'valenhold';
    hero.x = 30;
    hero.y = 22;
    const sellTestItem = createItemInstance('mithril_warblade', { id: 'sell_test_blade', rarity: 'common' });
    hero.inventory.push(sellTestItem);
    const goldBeforeSell = hero.gold;
    world.handleMessage(hero.id, { type: 'sell_item', itemId: sellTestItem.id }, 1100);
    expect(hero.gold - goldBeforeSell).toBe(Math.round(sellTestItem.sellValue * 1.15));

    // 3. Claim Ironpeak Diary -> receives Forgemaster Cape & permanent +20% Double Ingot Smelting perk!
    world.handleMessage(hero.id, { type: 'claim_diary', diaryId: 'diary_ironpeak' }, 1200);
    expect(hasDiaryPerk(hero, 'ironpeak_double_bars')).toBe(true);
    expect(hero.inventory.some((i) => i.templateId === 'ironpeak_diary_cape')).toBe(true);
    expect(getCollectionLogSummary(hero).discovered).toBeGreaterThanOrEqual(2);

    // Smelt 1 Bronze Bar in Ironpeak with rng=0.1 (< 0.2) -> yields 2 Bronze Bars instead of 1!
    const anvil = (OVERWORLD_BLUEPRINTS.ironpeak.map.resourceNodes ?? []).find((n) => n.kind === 'anvil')!;
    hero.zoneId = 'ironpeak';
    hero.x = anvil.x;
    hero.y = anvil.y + 1;
    hero.inventory.push(createItemInstance('copper_ore', { id: 'ore_for_double', quantity: 2 }));
    world.handleMessage(hero.id, { type: 'smith_recipe', recipeId: 'smelt_bronze_bar', count: 1 }, 1300);
    world.tick((hero.skillAnimUntil ?? 15_000) + 20);
    const bronzeBarStack = hero.inventory.find((i) => i.templateId === 'bronze_bar');
    expect(bronzeBarStack?.quantity).toBe(2);
  });

  it('runs Kerning Rune Vault PQ with Coupon Hunt, 3-Plate Rune Combination Puzzle, 45s Bonus Chest Room, and PQ Token Shop', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.35);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('KerningHero', 'knight', (m) => msgs.push(m));
    hero.level = 14;
    hero.baseStats = { str: 30, dex: 12, int: 10, vit: 20 };

    const getLatestSnap = () => {
      for (let i = msgs.length - 1; i >= 0; i--) {
        const m = msgs[i];
        if (m.type === 'state') return m.snapshot;
      }
      return null;
    };

    // 1. Enter Kerning Rune Vault PQ (Stage 1: Coupon Hunt — 5 Vault PQ Coupons)
    world.handleMessage(hero.id, { type: 'pq_enter', pqId: 'kerning_vault' }, 1000);
    world.tick(1050);
    expect(hero.zoneId.startsWith('pq_kerning_vault_')).toBe(true);
    expect(getLatestSnap()?.pq?.stageTitle).toContain('Coupon Hunt');

    type LivePqZone = {
      monsters: Map<string, { id: string; templateId: string; isBoss: boolean; hp: number; x: number; y: number }>;
      loot: Map<string, { id: string; x: number; y: number; item?: { templateId: string } }>;
      obelisks: Array<{ id: string; x: number; y: number; runeIndex?: number; activated: boolean }>;
      pqBonusChests: Array<{ id: string; x: number; y: number; opened: boolean }>;
      pq: { stageIndex: number; progress: number; runeSolution?: number[]; runeHint?: string; bonusRoomActive?: boolean; completed: boolean } | null;
    };
    const liveZone = (world as unknown as { zones: Map<string, LivePqZone> }).zones.get(hero.zoneId)!;

    // Kill 5 Stage-1 Vault Guardians -> each drops a Vault PQ Coupon -> pick up all 5 to advance to Stage 2!
    const stage1Mobs = Array.from(liveZone.monsters.values()).slice(0, 5);
    for (let i = 0; i < stage1Mobs.length; i++) {
      const m = stage1Mobs[i];
      m.hp = 1;
      hero.x = m.x - 1;
      hero.y = m.y;
      world.handleMessage(hero.id, { type: 'target', monsterId: m.id, hold: false }, 2000 + i * 1500);
      world.tick(2050 + i * 1500);
      // Collect spawned pq_coupon
      for (const loot of Array.from(liveZone.loot.values())) {
        if (loot.item?.templateId === 'pq_coupon') {
          hero.x = loot.x;
          hero.y = loot.y;
          world.handleMessage(hero.id, { type: 'pickup_loot', lootId: loot.id }, 2200 + i * 1500);
        }
      }
    }
    world.tick(10_000);
    expect(liveZone.pq?.stageIndex).toBe(1); // Advanced to Stage 2: 3-Plate Rune Combination!
    expect(getLatestSnap()?.pq?.stageTitle).toContain('Rune Combination');

    // 2. Stage 2: 3-Plate Rune Combination Puzzle -> cycle plates until all 3 match runeSolution!
    const sol = liveZone.pq!.runeSolution!;
    expect(sol.length).toBe(3);
    for (let i = 0; i < liveZone.obelisks.length; i++) {
      const ob = liveZone.obelisks[i];
      hero.x = ob.x;
      hero.y = ob.y + 1;
      let safety = 0;
      while ((ob.runeIndex ?? 0) !== sol[i] && safety < 4) {
        world.handleMessage(hero.id, { type: 'interact_obelisk', obeliskId: ob.id }, 11_000 + i * 500 + safety * 100);
        safety++;
      }
    }
    world.tick(13_000);
    expect(liveZone.pq?.stageIndex).toBe(2); // Solved Rune Puzzle -> Advanced to Stage 3: Boss!
    expect(liveZone.obelisks.every((o) => o.activated)).toBe(true);

    // 3. Stage 3: Defeat Vault Boss -> completes PQ, grants PQ Tokens & opens 45s Bonus Treasure Room (6 chests)!
    const boss = Array.from(liveZone.monsters.values()).find((m) => m.isBoss)!;
    expect(boss).toBeTruthy();
    boss.hp = 1;
    hero.x = boss.x - 1;
    hero.y = boss.y;
    world.handleMessage(hero.id, { type: 'target', monsterId: boss.id, hold: false }, 14_000);
    world.tick(14_050);

    const bonusSnap = getLatestSnap()!;
    expect(bonusSnap.pq?.completed).toBe(true);
    expect(bonusSnap.pq?.bonusRoomActive).toBe(true);
    expect((bonusSnap.pq?.bonusTimeLeftMs ?? 0)).toBeGreaterThan(30_000);
    expect((bonusSnap.pqBonusChests ?? []).length).toBe(6);
    expect(hero.diaryStats?.pqClears).toBe(1);

    const tokensAfterClear = hero.inventory.find((i) => i.templateId === 'pq_token')?.quantity ?? 0;
    expect(tokensAfterClear).toBeGreaterThanOrEqual(4); // Kerning Vault grants 4 PQ Tokens!

    // 4. Tap & open 2 Golden Bonus Treasure Chests for extra gold + PQ Tokens!
    const goldBeforeChests = hero.gold;
    for (let i = 0; i < 2; i++) {
      const ch = liveZone.pqBonusChests[i];
      hero.x = ch.x;
      hero.y = ch.y + 1;
      world.handleMessage(hero.id, { type: 'pq_open_chest', chestId: ch.id }, 15_000 + i * 200);
    }
    expect(liveZone.pqBonusChests[0].opened).toBe(true);
    expect(liveZone.pqBonusChests[1].opened).toBe(true);
    expect(hero.gold).toBeGreaterThan(goldBeforeChests);

    const tokensAfterChests = hero.inventory.find((i) => i.templateId === 'pq_token')?.quantity ?? 0;
    expect(tokensAfterChests).toBeGreaterThanOrEqual(6); // Enough to redeem Kerning Ribbon Cap (6 Tokens)!

    // 5. Redeem Epic Kerning Ribbon Cap from Lyra's PQ Commendation Token Shop!
    world.handleMessage(hero.id, { type: 'pq_buy_reward', templateId: 'pq_ribbon_cap' }, 16_000);
    const ribbonCap = hero.inventory.find((i) => i.templateId === 'pq_ribbon_cap');
    expect(ribbonCap).toBeTruthy();
    expect(ribbonCap?.rarity).toBe('epic');
    expect(ribbonCap?.legendaryAspect).toBeTruthy();
    expect(hero.collectionLog?.pq_ribbon_cap).toBe(1);
    const tokensAfterRedeem = hero.inventory.find((i) => i.templateId === 'pq_token')?.quantity ?? 0;
    expect(tokensAfterRedeem).toBe(tokensAfterChests - 6);
  });

  it('caps parties at 4, supports direct invites/promote/kick, and splits XP with a scaling bonus pool that grows with party size', async () => {
    expect(MAX_PARTY_SIZE).toBe(4);
    expect(getPartyXpPoolMultiplier(1)).toBe(1.0);
    expect(getPartyXpPoolMultiplier(2)).toBe(1.2);
    expect(getPartyXpPoolMultiplier(3)).toBe(1.45);
    expect(getPartyXpPoolMultiplier(4)).toBe(1.8);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    const msgsA: ServerMessage[] = [];
    const msgsB: ServerMessage[] = [];
    const msgsC: ServerMessage[] = [];
    const msgsD: ServerMessage[] = [];
    const msgsE: ServerMessage[] = [];

    const p1 = await world.addPlayer('LeaderOne', 'knight', (m) => msgsA.push(m));
    const p2 = await world.addPlayer('AllyTwo', 'wizard', (m) => msgsB.push(m));
    const p3 = await world.addPlayer('AllyThree', 'ranger', (m) => msgsC.push(m));
    const p4 = await world.addPlayer('AllyFour', 'knight', (m) => msgsD.push(m));
    const p5 = await world.addPlayer('FifthWheel', 'wizard', (m) => msgsE.push(m));

    // Helper to kill one 28-XP Emerald Slime in Meadows with p1 and measure exact XP granted per member
    type MeadowsMob = { id: string; templateId: string; hp: number; maxHp: number; x: number; y: number };
    const meadows = (world as unknown as { zones: Map<string, { monsters: Map<string, MeadowsMob> }> }).zones.get('meadows')!;
    const killSlimeAndMeasure = (now: number) => {
      const slime = Array.from(meadows.monsters.values()).find((m) => m.templateId === 'emerald_slime')!;
      slime.hp = 1;
      p1.zoneId = 'meadows';
      p1.x = slime.x - 1;
      p1.y = slime.y;
      world.handleMessage(p1.id, { type: 'target', monsterId: slime.id, hold: false }, now);
      world.tick(now + 50);
      // Respawn slime immediately for next size measurement
      slime.hp = slime.maxHp;
    };

    p1.zoneId = 'meadows';
    p1.xp = 0;
    killSlimeAndMeasure(2000);
    const soloXp = p1.xp; // 32 * 1.0 / 1 = 32
    expect(soloXp).toBe(32);

    // Direct invite AllyTwo (auto-creates party!) -> AllyTwo accepts -> 2-player scaling pool (+20% = 38.4 -> 19 each = 38 total!)
    world.handleMessage(p1.id, { type: 'party_invite', targetName: 'AllyTwo' }, 3000);
    const latestB = msgsB.filter((m) => m.type === 'state').at(-1);
    expect(latestB && latestB.type === 'state' && (latestB.pendingPartyInvites?.length ?? 0)).toBe(1);
    world.handleMessage(p2.id, { type: 'party_respond_invite', partyId: p1.partyId!, accept: true }, 3100);
    expect(p2.partyId).toBe(p1.partyId);

    p2.zoneId = 'meadows';
    p1.xp = 0;
    p2.xp = 0;
    killSlimeAndMeasure(5000);
    expect(p1.xp).toBe(Math.round((32 * 1.2) / 2)); // 19
    expect(p2.xp).toBe(p1.xp);
    expect(p1.xp * 2).toBeGreaterThan(soloXp); // Total party XP pool > solo XP!

    // Invite AllyThree -> 3-player scaling pool (+45% = 46.4 -> 15 each = 45 total!)
    world.handleMessage(p1.id, { type: 'party_invite', targetName: 'AllyThree' }, 6000);
    world.handleMessage(p3.id, { type: 'party_respond_invite', partyId: p1.partyId!, accept: true }, 6100);
    p3.zoneId = 'meadows';
    p1.xp = 0;
    p2.xp = 0;
    p3.xp = 0;
    killSlimeAndMeasure(8000);
    expect(p1.xp).toBe(Math.round((32 * 1.45) / 3)); // 15
    expect(p3.xp).toBe(p1.xp);
    expect(p1.xp * 3).toBeGreaterThan(19 * 2); // 3-player bonus pool bigger than 2-player pool!

    // Invite AllyFour -> 4-player max scaling pool (+80% = 57.6 -> 14 each = 56 total!)
    world.handleMessage(p1.id, { type: 'party_invite', targetName: 'AllyFour' }, 9000);
    world.handleMessage(p4.id, { type: 'party_respond_invite', partyId: p1.partyId!, accept: true }, 9100);
    p4.zoneId = 'meadows';
    p1.xp = 0;
    p2.xp = 0;
    p3.xp = 0;
    p4.xp = 0;
    killSlimeAndMeasure(11_000);
    expect(p1.xp).toBe(Math.round((32 * 1.8) / 4)); // 14
    expect(p4.xp).toBe(p1.xp);
    expect(p1.xp * 4).toBeGreaterThan(15 * 3); // 4-player bonus pool biggest of all!

    // 5th player cannot join or be invited (hard cap 4/4)
    world.handleMessage(p1.id, { type: 'party_invite', targetName: 'FifthWheel' }, 12_000);
    world.handleMessage(p5.id, { type: 'party_join', partyId: p1.partyId! }, 12_100);
    expect(p5.partyId).toBeNull();

    // Promote AllyTwo to leader & kick AllyFour
    world.handleMessage(p1.id, { type: 'party_promote', memberId: p2.id }, 12_200);
    world.handleMessage(p2.id, { type: 'party_kick', memberId: p4.id }, 12_300);
    expect(p4.partyId).toBeNull();
  });

  it('applies auto party-wide buffs, positional ground-circle buffs (Circle of Protection), and monster Poison/Chill debuffs', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.15);
    const kMsgs: ServerMessage[] = [];
    const wMsgs: ServerMessage[] = [];
    const knight = await world.addPlayer('WardKnight', 'knight', (m) => kMsgs.push(m));
    const wiz = await world.addPlayer('PartyMage', 'wizard', (m) => wMsgs.push(m));

    promoteToFirstJob(world, knight, 22);
    knight.mp = 200;
    knight.maxMp = 200;
    knight.zoneId = 'meadows';
    knight.x = 10;
    knight.y = 10;
    wiz.level = 10;
    wiz.zoneId = 'meadows';
    wiz.x = 11.2; // Inside Knight's 2.8-tile Circle of Protection!
    wiz.y = 10;

    // Form party
    world.handleMessage(knight.id, { type: 'party_create', name: 'Aegis Squad' }, 1000);
    world.handleMessage(wiz.id, { type: 'party_join', partyId: knight.partyId! }, 1050);

    // Bind War Cry (auto party_buff) & Circle of Protection (positional aura_circle)
    world.handleMessage(
      knight.id,
      { type: 'set_action_bars', actionBars: [['knight_war_cry', 'knight_circle_of_protection', 'knight_shield_block']], activeActionBar: 0 },
      1100
    );

    const wizStatsBefore = computePlayerStats(wiz, 1200);

    // 1. Cast auto party-wide Valenhold War Cry -> auto-applies to BOTH Knight & Wizard in zone!
    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_war_cry' }, 1200);
    expect(knight.buffs.some((b) => b.id === 'party_war_cry' && b.kind === 'buff')).toBe(true);
    expect(wiz.buffs.some((b) => b.id === 'party_war_cry' && b.iconKey === 'war_banner')).toBe(true);
    const wizStatsWarCry = computePlayerStats(wiz, 1250);
    expect(wizStatsWarCry.defense).toBe(wizStatsBefore.defense + 10);

    // 2. Cast Circle of Protection -> glowing ground circle spawns and buffs allies standing INSIDE!
    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_circle_of_protection' }, 1300);
    world.tick(1350);
    const stateSnap = wMsgs.filter((m) => m.type === 'state').at(-1);
    expect(stateSnap && stateSnap.type === 'state' && (stateSnap.snapshot.groundAuras?.length ?? 0)).toBe(1);
    expect(knight.buffs.some((b) => b.id === 'aura_protection')).toBe(true);
    expect(wiz.buffs.some((b) => b.id === 'aura_protection')).toBe(true);
    const wizStatsInside = computePlayerStats(wiz, 1360);
    expect(wizStatsInside.defense).toBe(wizStatsWarCry.defense + 22);
    expect(wizStatsInside.damageReductionPct).toBeCloseTo(0.25, 2);

    // Move Wizard OUTSIDE the 2.8-tile circle -> Circle of Protection immediately drops off Wizard while Knight keeps it!
    wiz.x = 18;
    wiz.y = 10;
    world.tick(1500);
    expect(wiz.buffs.some((b) => b.id === 'aura_protection')).toBe(false);
    expect(knight.buffs.some((b) => b.id === 'aura_protection')).toBe(true);

    // 3. Negative Debuff: Briar Spider inflicts Venom Poison (DoT) and Crypt Skeleton inflicts Crypt Chill (slow)
    const briarwood = (world as unknown as { zones: Map<string, { monsters: Map<string, { id: string; templateId: string; name: string; x: number; y: number; level: number }> }> }).zones.get('briarwood_thicket')!;
    const spider = Array.from(briarwood.monsters.values()).find((m) => m.templateId === 'briar_spider')!;
    expect(spider).toBeTruthy();
    const internalWorld = world as unknown as {
      players: Map<string, { lastRegenAt: number; lastCombatAt: number }>;
      applyMonsterHitToPlayer: (mon: unknown, atk: number, sp: unknown, zone: unknown, nowMs: number) => void;
    };
    const wizSp = internalWorld.players.get(wiz.id)!;
    wiz.hp = wiz.maxHp;
    wiz.shieldHp = 0;
    internalWorld.applyMonsterHitToPlayer(spider, 24, wizSp, briarwood, 2000);
    const poisonBuff = wiz.buffs.find((b) => b.id === 'debuff_poison');
    expect(poisonBuff).toBeTruthy();
    expect(poisonBuff?.kind).toBe('debuff');
    expect(poisonBuff?.iconKey).toBe('poison');
    expect((poisonBuff?.dotDamagePerTick ?? 0)).toBeGreaterThan(0);

    // Advance 2s regen tick while in combat -> Poison deals DoT damage!
    const hpBeforePoisonTick = wiz.hp;
    wizSp.lastRegenAt = 2000;
    wizSp.lastCombatAt = 3500;
    world.tick(4100);
    expect(wiz.hp).toBeLessThan(hpBeforePoisonTick);

    // Crypt Skeleton hit inflicts Crypt Chill (-25% move speed)
    const speedBeforeChill = getPlayerMoveSpeedMultiplier(wiz, 4200);
    const catacombs = (world as unknown as { zones: Map<string, { monsters: Map<string, { id: string; templateId: string; name: string; x: number; y: number; level: number }> }> }).zones.get('sunken_catacombs')!;
    const skel = Array.from(catacombs.monsters.values()).find((m) => m.templateId === 'crypt_skeleton')!;
    wiz.zoneId = 'sunken_catacombs';
    internalWorld.applyMonsterHitToPlayer(skel, 30, wizSp, catacombs, 4200);
    expect(wiz.buffs.some((b) => b.id === 'debuff_chill' && b.kind === 'debuff')).toBe(true);
    expect(getPlayerMoveSpeedMultiplier(wiz, 4250)).toBeLessThan(speedBeforeChill);
  });

  it('persists Guilds with tags, invites, GP leveling, Guild Perks, Rally Banner, ranks, MOTD, and Guild-only chat', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.3);
    const leaderMsgs: ServerMessage[] = [];
    const allyMsgs: ServerMessage[] = [];
    const outsiderMsgs: ServerMessage[] = [];

    const leader = await world.addPlayer('GuildMaster', 'knight', (m) => leaderMsgs.push(m));
    const ally = await world.addPlayer('GuildRecruit', 'ranger', (m) => allyMsgs.push(m));
    const outsider = await world.addPlayer('SoloWanderer', 'wizard', (m) => outsiderMsgs.push(m));
    leader.gold = 300;

    // 1. Found Guild [DAWN] Dawnblades (costs 100g)
    world.handleMessage(
      leader.id,
      { type: 'guild_create', name: 'Dawnblades', tag: 'dawn', emblem: 'crown', color: '#f59e0b' },
      1000
    );
    expect(leader.gold).toBe(200);
    expect(leader.guildTag).toBe('DAWN');
    expect(leader.guildLevel).toBe(1);

    // 2. Invite recruit -> recruit accepts -> gets [DAWN] tag & overhead PublicPlayer guildTag
    world.handleMessage(leader.id, { type: 'guild_invite', targetName: 'GuildRecruit' }, 1100);
    world.handleMessage(ally.id, { type: 'guild_respond_invite', guildId: leader.guildId!, accept: true }, 1200);
    expect(ally.guildId).toBe(leader.guildId);
    expect(ally.guildTag).toBe('DAWN');
    world.tick(1250);
    const snap = leaderMsgs.filter((m) => m.type === 'state').at(-1);
    expect(snap && snap.type === 'state' && snap.snapshot.players.find((p) => p.id === leader.id)?.guildTag).toBe('DAWN');

    // 3. Guild Chat delivers strictly to Guild members, never to outsiders!
    leaderMsgs.length = 0;
    allyMsgs.length = 0;
    outsiderMsgs.length = 0;
    world.handleMessage(leader.id, { type: 'chat', channel: 'guild', text: 'Rally at Mirrorlake!' }, 1300);
    expect(leaderMsgs.some((m) => m.type === 'chat' && m.message.channel === 'guild')).toBe(true);
    expect(allyMsgs.some((m) => m.type === 'chat' && m.message.channel === 'guild')).toBe(true);
    expect(outsiderMsgs.some((m) => m.type === 'chat' && m.message.channel === 'guild')).toBe(false);

    // 4. Guild Rally Banner buffs guildmates in same zone & enforces 60s cooldown
    world.handleMessage(leader.id, { type: 'guild_rally' }, 1400);
    expect(leader.buffs.some((b) => b.id === 'guild_rally_banner' && b.iconKey === 'guild_banner')).toBe(true);
    expect(ally.buffs.some((b) => b.id === 'guild_rally_banner')).toBe(true);
    expect(outsider.buffs.some((b) => b.id === 'guild_rally_banner')).toBe(false);

    // 5. Update MOTD, promote recruit to officer, level Guild via GP to Lv.3 -> Guild Armory (+6 ATK/MAG, +35 Max HP)!
    world.handleMessage(leader.id, { type: 'guild_set_motd', motd: 'Rift Raid tonight at 8pm!' }, 1500);
    world.handleMessage(leader.id, { type: 'guild_set_rank', memberId: ally.id, rank: 'officer' }, 1600);
    const statsLv1 = computePlayerStats(leader, 1700);
    (world as unknown as { awardGuildContribution: (sp: unknown, amt: number, now: number) => void }).awardGuildContribution(
      (world as unknown as { players: Map<string, unknown> }).players.get(leader.id),
      1500,
      1750
    );
    expect(leader.guildLevel).toBeGreaterThanOrEqual(3);
    const statsLv3 = computePlayerStats(leader, 1800);
    expect(statsLv3.attackPower).toBeGreaterThanOrEqual(statsLv1.attackPower + 6);
    expect(statsLv3.maxHp).toBeGreaterThanOrEqual(statsLv1.maxHp + 35);

    // 6. Flush & reload into a fresh GameWorld -> Guild persists intact!
    await world.flushDirtySaves();
    const world2 = new GameWorld(store, () => 0.3);
    await world2.init();
    const reloadedMsgs: ServerMessage[] = [];
    const reloadedLeader = await world2.addPlayer('GuildMaster', 'knight', (m) => reloadedMsgs.push(m));
    expect(reloadedLeader.guildTag).toBe('DAWN');
    expect(reloadedLeader.guildLevel).toBeGreaterThanOrEqual(3);
    const welcomeMsg = reloadedMsgs.find((m) => m.type === 'welcome');
    expect(welcomeMsg && welcomeMsg.type === 'welcome' && welcomeMsg.guild?.motd).toBe('Rift Raid tonight at 8pm!');
  });

  it('unlocks and auto-binds MapleStory-style 2nd Job specialization spells (Fire Mage vs Ice Mage) and blocks rival job spells', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.35);
    const fireMsgs: ServerMessage[] = [];
    const iceMsgs: ServerMessage[] = [];

    const fireWiz = await world.addPlayer('PyroWizard', 'wizard', (m) => fireMsgs.push(m));
    const iceWiz = await world.addPlayer('CryoWizard', 'wizard', (m) => iceMsgs.push(m));
    promoteToFirstJob(world, fireWiz, SUBCLASS_UNLOCK_LEVEL);
    fireWiz.mp = 250;
    fireWiz.maxMp = 250;
    promoteToFirstJob(world, iceWiz, SUBCLASS_UNLOCK_LEVEL);
    iceWiz.mp = 250;
    iceWiz.maxMp = 250;

    // Before specialization, Wizard only sees base Wizard spells (no pyro/cryo exclusives)
    expect(getSpellsForClass('wizard').some((s) => s.id === 'pyro_inferno_meteor')).toBe(false);
    expect(getSubClassSpells('pyromancer').map((s) => s.id)).toEqual([
      'pyro_inferno_meteor',
      'pyro_flame_aura',
      'pyro_cinder_nova'
    ]);
    expect(getSubClassSpells('cryomancer').map((s) => s.id)).toEqual([
      'cryo_glacial_blizzard',
      'cryo_frost_armor',
      'cryo_shatter_lance'
    ]);

    // 1. Advance PyroWizard to Fire Mage (pyromancer) -> auto-binds Inferno Meteor & Blazing Mantle!
    world.handleMessage(fireWiz.id, { type: 'choose_subclass', subClass: 'pyromancer' }, 1000);
    expect(fireWiz.subClass).toBe('pyromancer');
    const fireFlatBars = (fireWiz.actionBars ?? []).flat();
    expect(fireFlatBars).toContain('pyro_inferno_meteor');
    expect(fireFlatBars).toContain('pyro_flame_aura');
    expect(getSpellsForClass('wizard', fireWiz.subClass).some((s) => s.id === 'pyro_inferno_meteor')).toBe(true);

    // Cast Fire Mage self-buff Blazing Mantle (+26 MAG amplified by Fire Mage +18% MAG passive, +15% Crit)
    fireWiz.inventory.push(createItemInstance('solar_rune', { id: 'fire_wiz_solar', quantity: 50 }));
    iceWiz.inventory.push(createItemInstance('frost_rune', { id: 'ice_wiz_frost', quantity: 50 }));
    const statsBefore = computePlayerStats(fireWiz, 1100);
    world.handleMessage(fireWiz.id, { type: 'cast_spell', spellId: 'pyro_flame_aura' }, 1100);
    expect(fireWiz.buffs.some((b) => b.id === 'self_flame_aura' && b.iconKey === 'flame_aura')).toBe(true);
    const statsAfter = computePlayerStats(fireWiz, 1150);
    expect(statsAfter.magicPower).toBeGreaterThanOrEqual(statsBefore.magicPower + 26);
    expect(statsAfter.critChance).toBeGreaterThanOrEqual(statsBefore.critChance + 12);

    // Attempting to cast rival Ice Mage spell is rejected!
    fireMsgs.length = 0;
    world.handleMessage(fireWiz.id, { type: 'cast_spell', spellId: 'cryo_frost_armor' }, 1200);
    expect(fireWiz.buffs.some((b) => b.id === 'self_frost_armor')).toBe(false);
    expect(fireMsgs.some((m) => m.type === 'toast' && m.text.includes('2nd Job Specialization'))).toBe(true);

    // 2. Advance CryoWizard to Ice Mage (cryomancer) -> auto-binds Glacial Blizzard & Permafrost Armor!
    world.handleMessage(iceWiz.id, { type: 'choose_subclass', subClass: 'cryomancer' }, 1300);
    expect(iceWiz.subClass).toBe('cryomancer');
    const iceFlatBars = (iceWiz.actionBars ?? []).flat();
    expect(iceFlatBars).toContain('cryo_glacial_blizzard');
    expect(iceFlatBars).toContain('cryo_frost_armor');

    // Cast Ice Mage Permafrost Armor -> grants Shield +20 DEF +18 MAG +15% Damage Reduction!
    world.handleMessage(iceWiz.id, { type: 'cast_spell', spellId: 'cryo_frost_armor' }, 1400);
    expect(iceWiz.shieldHp).toBeGreaterThanOrEqual(90);
    expect(iceWiz.buffs.some((b) => b.id === 'self_frost_armor' && b.iconKey === 'frost_armor')).toBe(true);
    expect(computePlayerStats(iceWiz, 1450).damageReductionPct).toBeCloseTo(0.15, 2);
  });

  it('supports Equipment Comparison Deltas, Item Locking, Sell-All Common Junk, Pinned Quest HUD, and Collectible Damage Skins', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('PolishHero', 'knight', (m) => msgs.push(m));

    // 1. Equipment Comparison Deltas (vs equipped weapon & vs empty slot)
    const equippedWep = hero.equipment.weapon!;
    expect(equippedWep).toBeTruthy();
    const eqStats = getEffectiveItemStats(equippedWep);
    const strongerBlade = createItemInstance('iron_runeblade', { id: 'strong_blade', rarity: 'rare' });
    const strongerDeltas = computeEquipmentComparison(getEffectiveItemStats(strongerBlade), equippedWep);
    const atkDelta = strongerDeltas.find((d) => d.key === 'attack');
    expect(atkDelta).toBeTruthy();
    expect(atkDelta!.delta).toBe((getEffectiveItemStats(strongerBlade).attack ?? 0) - (eqStats.attack ?? 0));
    expect(atkDelta!.formatted.startsWith('+')).toBe(true);

    const emptyRing = createItemInstance('signet_of_lutik', { id: 'ring_1', rarity: 'uncommon' });
    const emptySlotDeltas = computeEquipmentComparison(getEffectiveItemStats(emptyRing), undefined);
    expect(emptySlotDeltas.length).toBeGreaterThan(0);
    expect(emptySlotDeltas.every((d) => d.delta > 0)).toBe(true);

    // 2. Item Locking & Safe Sell-All Common Junk
    const junk1 = createItemInstance('squire_hauberk', { id: 'junk_1', rarity: 'common' });
    const junkLocked = createItemInstance('iron_coif', { id: 'junk_locked', rarity: 'common' });
    const upgradedCommon = createItemInstance('leather_bracers', { id: 'upg_common', rarity: 'common' });
    upgradedCommon.upgradeLevel = 1;
    const rareArmor = createItemInstance('squire_hauberk', { id: 'rare_armor', rarity: 'rare' });
    hero.inventory.push(junk1, junkLocked, upgradedCommon, rareArmor);

    // Lock junkLocked -> selling it directly must fail!
    world.handleMessage(hero.id, { type: 'toggle_lock_item', itemId: junkLocked.id }, 1000);
    expect(junkLocked.locked).toBe(true);
    expect(isJunkSellableItem(junk1)).toBe(true);
    expect(isJunkSellableItem(junkLocked)).toBe(false);
    expect(isJunkSellableItem(upgradedCommon)).toBe(false);
    expect(isJunkSellableItem(rareArmor)).toBe(false);

    hero.zoneId = 'valenhold';
    hero.x = 30;
    hero.y = 22;
    const goldBeforeLockedSell = hero.gold;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'sell_item', itemId: junkLocked.id }, 1050);
    expect(hero.gold).toBe(goldBeforeLockedSell);
    expect(hero.inventory.some((i) => i.id === junkLocked.id)).toBe(true);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('locked'))).toBe(true);

    // Sell-All Common Junk -> sells ONLY junk1, preserves locked/upgraded/rare/potions!
    const expectedSummary = getJunkSellSummary(hero);
    expect(expectedSummary.itemIds).toEqual([junk1.id]);
    const goldBeforeBulk = hero.gold;
    world.handleMessage(hero.id, { type: 'sell_all_junk' }, 1100);
    expect(hero.gold).toBe(goldBeforeBulk + expectedSummary.totalGold);
    expect(hero.inventory.some((i) => i.id === junk1.id)).toBe(false);
    expect(hero.inventory.some((i) => i.id === junkLocked.id)).toBe(true);
    expect(hero.inventory.some((i) => i.id === upgradedCommon.id)).toBe(true);
    expect(hero.inventory.some((i) => i.id === rareArmor.id)).toBe(true);

    // Unlock junkLocked -> now single sell succeeds!
    world.handleMessage(hero.id, { type: 'toggle_lock_item', itemId: junkLocked.id }, 1150);
    expect(junkLocked.locked).toBe(false);
    world.handleMessage(hero.id, { type: 'sell_item', itemId: junkLocked.id }, 1200);
    expect(hero.inventory.some((i) => i.id === junkLocked.id)).toBe(false);

    // 3. Pinned Mini Quest Tracker (reject unstarted, auto-pin on accept, toggle unpin/pin)
    world.handleMessage(hero.id, { type: 'pin_quest', questId: 'quest_line_and_lure' }, 1250);
    expect(hero.pinnedQuestId ?? null).toBeNull();

    const toMirrorlake = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.targetZoneId === 'mirrorlake')!;
    hero.x = toMirrorlake.x;
    hero.y = toMirrorlake.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toMirrorlake.id }, 1280);
    expect(hero.zoneId).toBe('mirrorlake');

    const angler = OVERWORLD_BLUEPRINTS.mirrorlake.map.npcs.find((n) => n.id === 'npc_angler')!;
    hero.x = angler.x;
    hero.y = angler.y + 1;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_angler', action: 'accept_quest', questId: 'quest_line_and_lure' },
      1300
    );
    expect(hero.pinnedQuestId).toBe('quest_line_and_lure');

    // Toggle unpin -> null, toggle pin again -> quest_line_and_lure
    world.handleMessage(hero.id, { type: 'pin_quest', questId: 'quest_line_and_lure' }, 1350);
    expect(hero.pinnedQuestId).toBeNull();
    world.handleMessage(hero.id, { type: 'pin_quest', questId: 'quest_line_and_lure' }, 1400);
    expect(hero.pinnedQuestId).toBe('quest_line_and_lure');

    // 4. Collectible Damage Skins (unlock gating & equipping)
    expect(isDamageSkinUnlocked(hero, 'classic')).toBe(true);
    expect(isDamageSkinUnlocked(hero, 'ember')).toBe(false);
    world.handleMessage(hero.id, { type: 'set_damage_skin', skinId: 'ember' }, 1450);
    expect(hero.damageSkin ?? 'classic').toBe('classic');

    hero.level = 3;
    expect(isDamageSkinUnlocked(hero, 'ember')).toBe(true);
    world.handleMessage(hero.id, { type: 'set_damage_skin', skinId: 'ember' }, 1500);
    expect(hero.damageSkin).toBe('ember');
  });

  it('supports OSRS Slayer Skill, Slayer Master Vex, Streak Points, Skip/Block, Black Slayer Helm bonus, and Superior Monsters', async () => {
    const store = new MemoryCharacterStore();
    // Deterministic low RNG (0.02 < 0.08) triggers Superior Monster spawn & Mythic Imbued Heart drop!
    const world = new GameWorld(store, () => 0.02);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('SlayerHero', 'knight', (m) => msgs.push(m));
    hero.level = 5;

    // 1. Vex the Slayer Master stands in Valenhold Haven and opens the Slayer modal
    const vex = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_slayer')!;
    expect(vex).toBeTruthy();
    expect(vex.role).toBe('slayer_master');
    hero.x = vex.x;
    hero.y = vex.y + 1;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_npc', npcId: 'npc_slayer' }, 1000);
    if (msgs.some((m) => m.type === 'npc_dialogue')) {
      world.handleMessage(hero.id, { type: 'quest_dialogue_action', npcId: 'npc_slayer', action: 'open_service' }, 1010);
    }
    expect(msgs.some((m) => m.type === 'npc_open' && m.npc.id === 'npc_slayer')).toBe(true);

    // 2. Request a Slayer Task -> assigns Emerald Slime with rng=0.02
    world.handleMessage(hero.id, { type: 'slayer_assign_task' }, 1050);
    expect(hero.slayerTask).toBeTruthy();
    expect(hero.slayerTask!.monsterTemplateId).toBe('emerald_slime');
    const assignedReq = hero.slayerTask!.required;
    expect(assignedReq).toBeGreaterThanOrEqual(8);

    // 3. Unlock Slayer Helm Mastery (40 pts) & Bigger & Badder (30 pts)
    hero.slayerPoints = 120;
    world.handleMessage(hero.id, { type: 'slayer_buy_unlock', unlockId: 'slayer_helm' }, 1100);
    expect(hero.slayerUnlocks).toContain('slayer_helm');
    const helm = hero.inventory.find((i) => i.templateId === 'slayer_helm')!;
    expect(helm).toBeTruthy();
    expect(hero.collectionLog?.slayer_helm ?? 0).toBeGreaterThanOrEqual(1);
    world.handleMessage(hero.id, { type: 'equip_item', itemId: helm.id }, 1120);
    expect(hero.equipment.helm?.templateId).toBe('slayer_helm');

    world.handleMessage(hero.id, { type: 'slayer_buy_unlock', unlockId: 'superior_foes' }, 1150);
    expect(hero.slayerUnlocks).toContain('superior_foes');
    expect(hero.slayerPoints).toBe(50);

    // 4. Travel to Whispering Meadows and kill an Emerald Slime -> advances Slayer task, grants Slayer XP & spawns Superior Monster!
    const toMeadows = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.targetZoneId === 'meadows')!;
    hero.x = toMeadows.x;
    hero.y = toMeadows.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toMeadows.id }, 1200);
    expect(hero.zoneId).toBe('meadows');

    const meadowsZone = (
      world as unknown as {
        zones: Map<
          string,
          {
            monsters: Map<
              string,
              { id: string; templateId: string; name: string; hp: number; maxHp: number; x: number; y: number; isSuperior?: boolean }
            >;
            loot: Map<string, { item?: { templateId: string } }>;
          }
        >;
      }
    ).zones.get('meadows')!;

    const slime = Array.from(meadowsZone.monsters.values()).find((m) => m.templateId === 'emerald_slime')!;
    expect(slime).toBeTruthy();
    hero.slayerTask!.killed = hero.slayerTask!.required - 1; // 1 kill left to test task completion + Superior spawn!
    hero.slayerStreak = 4; // Completing this 5th task grants 3x Streak Bonus (+30 pts)!
    slime.hp = 1;
    hero.x = slime.x - 1;
    hero.y = slime.y;
    world.handleMessage(hero.id, { type: 'target', monsterId: slime.id, hold: false }, 1300);
    world.tick(1350);

    // Task completed -> streak 5 (+30 pts!), Slayer XP gained, AND a glowing Superior Monster spawned!
    expect(hero.slayerTask).toBeNull();
    expect(hero.slayerStreak).toBe(5);
    expect(hero.slayerCompletedTotal).toBe(1);
    expect(hero.slayerPoints).toBe(80); // 50 + 30 (5th task 3x bonus!)
    expect(hero.skills.slayer.xp > 0 || hero.skills.slayer.level > 1).toBe(true);

    const superior = Array.from(meadowsZone.monsters.values()).find((m) => m.isSuperior);
    expect(superior).toBeTruthy();
    expect(superior!.name).toBe('Choking Emerald Ooze');

    // 5. Defeat the Superior Monster -> +10 Bonus Slayer Points, 10x Slayer XP, Mythic Imbued Heart drops, and Superior despawns cleanly!
    const ptsBeforeSup = hero.slayerPoints!;
    superior!.hp = 1;
    hero.x = superior!.x - 1;
    hero.y = superior!.y;
    world.handleMessage(hero.id, { type: 'target', monsterId: superior!.id, hold: false }, 2900);
    world.tick(2950);

    expect(hero.slayerPoints).toBe(ptsBeforeSup + 10);
    expect(meadowsZone.monsters.has(superior!.id)).toBe(false);
    expect(Array.from(meadowsZone.loot.values()).some((l) => l.item?.templateId === 'imbued_heart_charm')).toBe(true);

    // 6. Verify starting a Slayer task while away from Vex (in Whispering Meadows) is rejected!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'slayer_assign_task' }, 3050);
    expect(hero.slayerTask).toBeNull();
    expect(msgs.some((m) => m.type === 'toast' && m.tone === 'warning' && m.text.includes('Vex'))).toBe(true);

    // Return to Valenhold Haven beside Vex the Slayer Master to get & skip tasks
    const backToTown = OVERWORLD_BLUEPRINTS.meadows.map.portals.find((p) => p.targetZoneId === 'valenhold')!;
    hero.x = backToTown.x;
    hero.y = backToTown.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: backToTown.id }, 3080);
    expect(hero.zoneId).toBe('valenhold');
    hero.x = vex.x;
    hero.y = vex.y + 1;

    world.handleMessage(hero.id, { type: 'slayer_assign_task' }, 3100);
    expect(hero.slayerTask).toBeTruthy();
    const taskBeforeSkip = hero.slayerTask!.monsterTemplateId;

    // Stepping far away from Vex rejects skipping into a new task (preserves task & points)
    const ptsBeforeBlockedSkip = hero.slayerPoints!;
    hero.x = 4;
    hero.y = 28;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'slayer_skip_task' }, 3120);
    expect(hero.slayerTask!.monsterTemplateId).toBe(taskBeforeSkip);
    expect(hero.slayerPoints).toBe(ptsBeforeBlockedSkip);
    expect(msgs.some((m) => m.type === 'toast' && m.tone === 'warning' && m.text.includes('Vex'))).toBe(true);

    // Standing beside Vex allows skipping (preserves streak!) & Block / Unblock
    hero.x = vex.x;
    hero.y = vex.y + 1;
    world.handleMessage(hero.id, { type: 'slayer_skip_task' }, 3150);
    expect(hero.slayerStreak).toBe(5); // Streak preserved!
    expect(hero.slayerTask!.monsterTemplateId).not.toBe(taskBeforeSkip);

    const toBlock = hero.slayerTask!.monsterTemplateId;
    world.handleMessage(hero.id, { type: 'slayer_block_task' }, 3200);
    expect(hero.slayerTask).toBeNull();
    expect(hero.slayerBlockedMonsters).toContain(toBlock);

    world.handleMessage(hero.id, { type: 'slayer_unblock_monster', monsterTemplateId: toBlock }, 3250);
    expect(hero.slayerBlockedMonsters).not.toContain(toBlock);
  });

  it('supports World Map Waystones, Home Teleport, Town Return Scrolls, and Follower Pets (Auto-Loot, Auto-Feed & Rare Trophy Drops)', async () => {
    const store = new MemoryCharacterStore();
    // Low RNG (0.005) triggers rare OSRS trophy pet drops!
    const world = new GameWorld(store, () => 0.005);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('AtlasTamer', 'knight', (m) => msgs.push(m));
    hero.gold = 300;

    // 1. Initially only Valenhold is discovered; fast travel to undiscovered Meadows is blocked!
    expect(hero.discoveredZones).toEqual(['valenhold']);
    world.handleMessage(hero.id, { type: 'fast_travel', targetZoneId: 'meadows' }, 1000);
    expect(hero.zoneId).toBe('valenhold');

    // Walk through portal to Meadows -> auto-discovers Meadows Waystone!
    const toMeadows = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.targetZoneId === 'meadows')!;
    hero.x = toMeadows.x;
    hero.y = toMeadows.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toMeadows.id }, 1100);
    expect(hero.zoneId).toBe('meadows');
    expect(hero.discoveredZones).toContain('meadows');

    // 2. OSRS Home Teleport returns hero to Valenhold Haven for free & sets cooldown
    world.handleMessage(hero.id, { type: 'home_teleport' }, 2000);
    expect(hero.zoneId).toBe('valenhold');
    expect((hero.homeTeleportReadyAt ?? 0)).toBeGreaterThan(2000);

    // 3. Fast Travel from Valenhold Haven to discovered Meadows is FREE (0g)!
    const goldBeforeFreeWarp = hero.gold;
    world.handleMessage(hero.id, { type: 'fast_travel', targetZoneId: 'meadows' }, 2500);
    expect(hero.zoneId).toBe('meadows');
    expect(hero.gold).toBe(goldBeforeFreeWarp);

    // Home Teleport on cooldown fails, but Town Return Scroll warps home immediately with no cooldown!
    world.handleMessage(hero.id, { type: 'home_teleport' }, 3000);
    expect(hero.zoneId).toBe('meadows');
    const scroll = hero.inventory.find((i) => i.templateId === 'town_return_scroll')!;
    expect(scroll).toBeTruthy();
    world.handleMessage(hero.id, { type: 'use_item', itemId: scroll.id }, 3100);
    expect(hero.zoneId).toBe('valenhold');

    // 4. Visit Keeper Willow inside Valenhold Pet Sanctuary to adopt Valen Pup (120g)!
    const goldBeforeAdopt = hero.gold;
    hero.x = 6;
    hero.y = 21;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_enter_valenhold_pet_sanctuary' }, 3400);
    expect(hero.zoneId).toBe('valenhold_pet_sanctuary');
    hero.x = 8;
    hero.y = 5;
    world.handleMessage(hero.id, { type: 'pet_adopt', petId: 'valen_pup' }, 3500);
    expect(hero.gold).toBe(goldBeforeAdopt - 120);
    expect(hero.ownedPets).toContain('valen_pup');
    expect(hero.activePetId).toBe('valen_pup');

    // Return outside to Valenhold Haven for overworld auto-loot, auto-feed & cooking checks
    const petExit = INTERIOR_BLUEPRINTS.valenhold_pet_sanctuary.map.portals[0];
    hero.x = petExit.x;
    hero.y = petExit.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: petExit.id }, 4300);
    expect(hero.zoneId).toBe('valenhold');

    // 5. Companion Auto-Loot sweeps ground gold & items within 3.2 tiles on tick!
    const valenZone = (
      world as unknown as {
        zones: Map<string, { loot: Map<string, { id: string; x: number; y: number; gold?: number; item?: unknown; rarity: string; label: string; expiresAt: number }> }>;
      }
    ).zones.get('valenhold')!;
    const lootId = 'pet_test_gold';
    valenZone.loot.set(lootId, {
      id: lootId,
      x: hero.x + 2.5,
      y: hero.y,
      gold: 45,
      rarity: 'common',
      label: '45 Gold',
      expiresAt: 999999
    });
    const goldBeforeLoot = hero.gold;
    world.tick(4500);
    expect(hero.gold).toBe(goldBeforeLoot + 45);
    expect(valenZone.loot.has(lootId)).toBe(false);

    // 6. Companion Auto-Feed automatically feeds bound Q-slot Food (Grilled Perch) when HP <= 35%!
    hero.inventory.push(createItemInstance('grilled_perch', { id: 'pet_food_perch', quantity: 3 }));
    world.handleMessage(hero.id, { type: 'set_quick_consumables', slots: ['grilled_perch', ''] }, 4650);
    hero.hp = Math.floor(hero.maxHp * 0.25);
    const foodBefore = hero.inventory.find((i) => i.templateId === 'grilled_perch')!.quantity;
    world.tick(4700);
    expect(hero.hp).toBeGreaterThan(Math.floor(hero.maxHp * 0.25));
    expect(hero.inventory.find((i) => i.templateId === 'grilled_perch')!.quantity).toBe(foodBefore - 1);

    // 7. Rare OSRS Trophy Pet Drop (Ember Hearth Fox while cooking with rng = 0.005 < 0.012!)
    const vhFire = (OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).find((n) => n.kind === 'campfire')!;
    hero.x = vhFire.x;
    hero.y = vhFire.y + 1;
    hero.skills.cooking.level = 19;
    hero.inventory.push(createItemInstance('raw_perch', { id: 'pet_raw_perch', quantity: 1 }));
    hero.inventory.push(createItemInstance('oak_log', { id: 'pet_oak_log', quantity: 1 }));
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 1 }, 5000);
    const petCookDone = (hero.skillAnimUntil ?? 15_000) + 20;
    world.tick(petCookDone);
    expect(hero.ownedPets).toContain('hearth_fox');

    // Return to Keeper Willow inside Pet Sanctuary to swap companion & toggle Auto-Loot / Auto-Feed!
    hero.x = 6;
    hero.y = 21;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_enter_valenhold_pet_sanctuary' }, petCookDone + 900);
    expect(hero.zoneId).toBe('valenhold_pet_sanctuary');
    hero.x = 8;
    hero.y = 5;
    world.handleMessage(hero.id, { type: 'pet_set_active', petId: 'hearth_fox' }, petCookDone + 1000);
    expect(hero.activePetId).toBe('hearth_fox');
    world.handleMessage(hero.id, { type: 'pet_set_settings', autoLoot: false, autoFeedThreshold: 50 }, petCookDone + 1050);
    expect(hero.petAutoLoot).toBe(false);
    expect(hero.petAutoFeedThreshold).toBe(50);
  });

  it('supports Friends list, private /w whispers, Player Inspect, and Two-Step Safe Player Trade', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgsA: ServerMessage[] = [];
    const msgsB: ServerMessage[] = [];
    const msgsC: ServerMessage[] = [];

    const alice = await world.addPlayer('Alice', 'knight', (m) => msgsA.push(m));
    const bob = await world.addPlayer('Bob', 'wizard', (m) => msgsB.push(m));
    const carol = await world.addPlayer('Carol', 'ranger', (m) => msgsC.push(m));

    alice.gold = 300;
    bob.gold = 150;
    bob.skills.slayer.level = 7;
    bob.ownedPets = ['valen_pup'];
    bob.activePetId = 'valen_pup';

    // 1. Friends list: add online + offline friends, dedupe, block self-add, online-first sort, remove
    world.handleMessage(alice.id, { type: 'friend_add', targetName: 'Alice' }, 1000);
    expect(alice.friends).toEqual([]);

    world.handleMessage(alice.id, { type: 'friend_add', targetName: 'OfflinePal' }, 1010);
    world.handleMessage(alice.id, { type: 'friend_add', targetName: 'bob' }, 1020);
    world.handleMessage(alice.id, { type: 'friend_add', targetName: 'BOB' }, 1030); // deduped!
    expect(alice.friends).toEqual(['OfflinePal', 'Bob']);

    const latestStateA = [...msgsA].reverse().find((m) => m.type === 'state');
    expect(latestStateA && latestStateA.type === 'state' ? latestStateA.friends?.[0]?.name : '').toBe('Bob');
    expect(latestStateA && latestStateA.type === 'state' ? latestStateA.friends?.[0]?.online : false).toBe(true);
    expect(latestStateA && latestStateA.type === 'state' ? latestStateA.friends?.[1]?.name : '').toBe('OfflinePal');
    expect(latestStateA && latestStateA.type === 'state' ? latestStateA.friends?.[1]?.online : true).toBe(false);

    world.handleMessage(alice.id, { type: 'friend_remove', targetName: 'OfflinePal' }, 1040);
    expect(alice.friends).toEqual(['Bob']);

    // 2. Private Whispers (direct whisper message AND /w chat command) never leak to Carol!
    msgsA.length = 0;
    msgsB.length = 0;
    msgsC.length = 0;
    world.handleMessage(alice.id, { type: 'whisper', targetName: 'Bob', text: 'Meet at Valenhold forge!' }, 1100);
    world.handleMessage(bob.id, { type: 'chat', channel: 'global', text: '/w Alice On my way!' }, 1120);

    const whispersA = msgsA.filter((m) => m.type === 'chat' && m.message.channel === 'whisper');
    const whispersB = msgsB.filter((m) => m.type === 'chat' && m.message.channel === 'whisper');
    const whispersC = msgsC.filter((m) => m.type === 'chat' && m.message.channel === 'whisper');
    expect(whispersA.length).toBe(2);
    expect(whispersB.length).toBe(2);
    expect(whispersC.length).toBe(0);

    // 3. Player Inspect returns derived combat stats, Slayer Lv, active pet & worn equipment
    msgsA.length = 0;
    world.handleMessage(alice.id, { type: 'inspect_player', targetId: bob.id }, 1200);
    const inspectMsg = msgsA.find((m) => m.type === 'player_inspect');
    expect(inspectMsg?.type).toBe('player_inspect');
    if (inspectMsg?.type === 'player_inspect') {
      expect(inspectMsg.snapshot.name).toBe('Bob');
      expect(inspectMsg.snapshot.slayerLevel).toBe(7);
      expect(inspectMsg.snapshot.activePetId).toBe('valen_pup');
      expect(inspectMsg.snapshot.equipment.weapon).toBeTruthy();
      expect(inspectMsg.snapshot.magic).toBeGreaterThan(0);
    }

    // 4. Two-Step Safe Trade: locked item protection, anti-scam lock reset, bag-full safety, atomic swap!
    const aliceSword = createItemInstance('mithril_warblade', { id: 'trade_sword_a', rarity: 'rare' });
    const aliceLockedRing = createItemInstance('signet_of_lutik', { id: 'trade_locked_ring', rarity: 'epic' });
    aliceLockedRing.locked = true;
    const bobHelm = createItemInstance('iron_coif', { id: 'trade_helm_b', rarity: 'uncommon' });
    alice.inventory.push(aliceSword, aliceLockedRing);
    bob.inventory.push(bobHelm);

    // Send & accept trade invite
    msgsB.length = 0;
    world.handleMessage(alice.id, { type: 'trade_request', targetPlayerId: bob.id }, 1300);
    const bobInviteState = [...msgsB].reverse().find((m) => m.type === 'state');
    expect(bobInviteState?.type === 'state' && bobInviteState.pendingTradeInvites?.length).toBe(1);

    world.handleMessage(bob.id, { type: 'trade_respond', fromPlayerId: alice.id, accept: true }, 1350);
    const getLatestTrade = (log: ServerMessage[]) => {
      const st = [...log].reverse().find((m) => m.type === 'state');
      return st && st.type === 'state' ? st.activeTrade ?? null : null;
    };
    expect(getLatestTrade(msgsA)?.partner.name).toBe('Bob');
    expect(getLatestTrade(msgsB)?.partner.name).toBe('Alice');

    // Locked item cannot be offered in trade; bag sell is blocked while trading
    world.handleMessage(alice.id, { type: 'trade_toggle_item', itemId: aliceLockedRing.id }, 1360);
    expect(getLatestTrade(msgsA)?.self.items.length).toBe(0);
    world.handleMessage(alice.id, { type: 'sell_item', itemId: aliceSword.id }, 1365);
    expect(alice.inventory.some((i) => i.id === aliceSword.id)).toBe(true);

    // Offer items & gold -> Alice locks -> Bob edits gold -> ANTI-SCAM resets BOTH locks!
    world.handleMessage(alice.id, { type: 'trade_toggle_item', itemId: aliceSword.id }, 1370);
    world.handleMessage(alice.id, { type: 'trade_set_gold', gold: 50 }, 1380);
    world.handleMessage(bob.id, { type: 'trade_toggle_item', itemId: bobHelm.id }, 1390);
    world.handleMessage(bob.id, { type: 'trade_set_gold', gold: 100 }, 1400);

    world.handleMessage(alice.id, { type: 'trade_lock' }, 1410);
    expect(getLatestTrade(msgsA)?.self.locked).toBe(true);
    const revBeforeEdit = getLatestTrade(msgsA)!.revision;

    // Cannot confirm while only Alice is locked
    world.handleMessage(alice.id, { type: 'trade_confirm' }, 1415);
    expect(getLatestTrade(msgsA)?.self.confirmed).toBe(false);

    // Bob lowers gold offer -> Alice's lock MUST automatically reset!
    world.handleMessage(bob.id, { type: 'trade_set_gold', gold: 80 }, 1420);
    const afterScamEdit = getLatestTrade(msgsA)!;
    expect(afterScamEdit.self.locked).toBe(false);
    expect(afterScamEdit.partner.locked).toBe(false);
    expect(afterScamEdit.revision).toBeGreaterThan(revBeforeEdit);

    // Bag-full safety: fill Bob's bag to MAX_INVENTORY_SIZE (32) + add a 2nd offered item from Alice -> refuses safely!
    const aliceExtra = createItemInstance('leather_bracers', { id: 'trade_extra_a', rarity: 'common' });
    alice.inventory.push(aliceExtra);
    world.handleMessage(alice.id, { type: 'trade_toggle_item', itemId: aliceExtra.id }, 1430);
    while (bob.inventory.length < MAX_INVENTORY_SIZE) {
      bob.inventory.push(createItemInstance('iron_coif', { id: `filler_${bob.inventory.length}`, rarity: 'common' }));
    }
    world.handleMessage(alice.id, { type: 'trade_lock' }, 1440);
    world.handleMessage(bob.id, { type: 'trade_lock' }, 1450);
    world.handleMessage(alice.id, { type: 'trade_confirm' }, 1460);
    world.handleMessage(bob.id, { type: 'trade_confirm' }, 1470);
    // Trade still active and un-swapped because Bob's bag would overflow (32 - 1 + 2 = 33 > 32)!
    expect(getLatestTrade(msgsA)).toBeTruthy();
    expect(alice.gold).toBe(300);
    expect(bob.gold).toBe(150);
    // Dry-run failure must NOT leak Bob's offered item into Alice's live collectionLog!
    expect(alice.collectionLog?.iron_coif ?? 0).toBe(0);

    // Free 2 slots on Bob's bag -> both confirm -> atomic swap succeeds!
    bob.inventory = bob.inventory.filter((i) => !i.id.startsWith('filler_'));
    world.handleMessage(alice.id, { type: 'trade_confirm' }, 1480);
    world.handleMessage(bob.id, { type: 'trade_confirm' }, 1490);
    expect(getLatestTrade(msgsA)).toBeNull();
    expect(getLatestTrade(msgsB)).toBeNull();
    expect(alice.gold).toBe(300 - 50 + 80); // 330g
    expect(bob.gold).toBe(150 - 80 + 50); // 120g
    expect(alice.inventory.some((i) => i.templateId === 'iron_coif')).toBe(true);
    expect(alice.inventory.some((i) => i.templateId === 'mithril_warblade')).toBe(false);
    expect(bob.inventory.some((i) => i.templateId === 'mithril_warblade')).toBe(true);
    expect(bob.inventory.some((i) => i.templateId === 'leather_bracers')).toBe(true);
    // Trading items back and forth must NOT cheese Collection Log bonuses!
    expect(bob.collectionLog?.mithril_warblade ?? 0).toBe(0);
    expect(alice.collectionLog?.iron_coif ?? 0).toBe(0);

    // 5. Auto-cancel on zone teleport and on disconnect!
    world.handleMessage(alice.id, { type: 'trade_request', targetPlayerId: bob.id }, 1600);
    world.handleMessage(bob.id, { type: 'trade_respond', fromPlayerId: alice.id, accept: true }, 1610);
    expect(getLatestTrade(msgsA)).toBeTruthy();
    const toMeadows = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.targetZoneId === 'meadows')!;
    alice.x = toMeadows.x;
    alice.y = toMeadows.y;
    world.handleMessage(alice.id, { type: 'use_portal', portalId: toMeadows.id }, 1620);
    expect(getLatestTrade(msgsA)).toBeNull();
    expect(getLatestTrade(msgsB)).toBeNull();

    // Disconnect cancel
    world.handleMessage(bob.id, { type: 'trade_request', targetPlayerId: carol.id }, 1700);
    world.handleMessage(carol.id, { type: 'trade_respond', fromPlayerId: bob.id, accept: true }, 1710);
    expect(getLatestTrade(msgsB)).toBeTruthy();
    await world.removePlayer(carol.id);
    expect(getLatestTrade(msgsB)).toBeNull();
  });

  it('supports Collectible Mounts (+30% to +50% speed), blocks combat & abilities while riding, and unlocks Diary mounts', async () => {
    expect(MOUNT_LIST.length).toBeGreaterThanOrEqual(6);
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('MountRider', 'ranger', (m) => msgs.push(m));
    promoteToFirstJob(world, hero);
    hero.gold = 300;

    // 1. Visit Keeper Willow inside Valenhold Pet Sanctuary to adopt a mount!
    hero.x = 6;
    hero.y = 21;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_enter_valenhold_pet_sanctuary' }, 900);
    expect(hero.zoneId).toBe('valenhold_pet_sanctuary');
    hero.x = 8;
    hero.y = 5;
    // Cannot adopt rare boss-only mounts with gold; can adopt Meadow Pony for 250g
    world.handleMessage(hero.id, { type: 'mount_adopt', mountId: 'rift_drake' }, 1000);
    expect(hero.ownedMounts).toEqual([]);
    world.handleMessage(hero.id, { type: 'mount_adopt', mountId: 'meadow_pony' }, 1050);
    expect(hero.gold).toBe(50);
    expect(hero.ownedMounts).toContain('meadow_pony');
    expect(hero.selectedMountId).toBe('meadow_pony');
    expect(hero.activeMountId).toBeNull();

    // Exit Sanctuary back to Valenhold Haven to ride outdoors!
    const petExit = INTERIOR_BLUEPRINTS.valenhold_pet_sanctuary.map.portals[0];
    hero.x = petExit.x;
    hero.y = petExit.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: petExit.id }, 1850);
    expect(hero.zoneId).toBe('valenhold');

    // 2. Mounting increases move speed multiplier by +30% and broadcasts activeMountId in snapshot
    const footSpeed = getPlayerMoveSpeedMultiplier(hero, 1900);
    world.handleMessage(hero.id, { type: 'mount_toggle' }, 1900);
    expect(hero.activeMountId).toBe('meadow_pony');
    const mountedSpeed = getPlayerMoveSpeedMultiplier(hero, 1900);
    expect(mountedSpeed).toBeCloseTo(footSpeed + MOUNT_DEFS.meadow_pony.speedBonus, 4);

    // 3. Cannot basic-attack or cast abilities while mounted!
    const valenZone = (
      world as unknown as {
        zones: Map<string, { monsters: Map<string, { id: string; x: number; y: number; hp: number; isTrainingDummy?: boolean }> }>;
      }
    ).zones.get('valenhold')!;
    const dummy = Array.from(valenZone.monsters.values()).find((m) => m.isTrainingDummy)!;
    hero.x = dummy.x + 1;
    hero.y = dummy.y;
    const hpBefore = dummy.hp;
    const mpBefore = hero.mp;
    msgs.length = 0;

    world.handleMessage(hero.id, { type: 'target', monsterId: dummy.id, hold: true }, 1200);
    world.handleMessage(hero.id, { type: 'attack_aim', aimX: -1, aimY: 0, active: true }, 1210);
    world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'ranger_piercing_shot', aimX: -1, aimY: 0 }, 1220);
    world.tick(2000);
    expect(hero.isAttacking).toBe(false);
    expect(dummy.hp).toBe(hpBefore);
    expect(hero.mp).toBe(mpBefore);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Cannot attack while mounted'))).toBe(true);

    // 4. Dismount restores full combat capability immediately!
    world.handleMessage(hero.id, { type: 'mount_toggle' }, 2100);
    expect(hero.activeMountId).toBeNull();
    world.handleMessage(hero.id, { type: 'cast_spell', spellId: 'ranger_piercing_shot', aimX: -1, aimY: 0 }, 2200);
    expect(hero.mp).toBeLessThan(mpBefore);

    // 5. Claiming Mirror Lake Diary automatically unlocks Starlight Reef Turtle (+35% speed)
    hero.skills.fishing.level = 10;
    hero.diaryStats = { ...(hero.diaryStats ?? {}), fishCaught: 20, foodsCooked: 10 };
    world.handleMessage(hero.id, { type: 'claim_diary', diaryId: 'diary_mirrorlake' }, 2500);
    expect(hero.ownedMounts).toContain('reef_turtle');
    world.handleMessage(hero.id, { type: 'mount_toggle', mountId: 'reef_turtle' }, 2600);
    expect(hero.activeMountId).toBe('reef_turtle');
    expect(getPlayerMoveSpeedMultiplier(hero, 2600)).toBeCloseTo(footSpeed + MOUNT_DEFS.reef_turtle.speedBonus, 4);
  });

  it('broadcasts quick pixel Emotes and chat slash-emotes (/wave, /gg) to same-zone players with rate limiting', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgsA: ServerMessage[] = [];
    const msgsB: ServerMessage[] = [];
    const alice = await world.addPlayer('EmoteAlice', 'wizard', (m) => msgsA.push(m));
    const bob = await world.addPlayer('EmoteBob', 'knight', (m) => msgsB.push(m));

    msgsA.length = 0;
    msgsB.length = 0;
    world.handleMessage(alice.id, { type: 'emote', emoteId: 'heart' }, 2000);
    expect(msgsA.some((m) => m.type === 'player_emote' && m.playerId === alice.id && m.emoteId === 'heart')).toBe(true);
    expect(msgsB.some((m) => m.type === 'player_emote' && m.playerId === alice.id && m.emoteId === 'heart')).toBe(true);

    // Spam within 1.1s is cleanly rate-limited
    msgsB.length = 0;
    world.handleMessage(alice.id, { type: 'emote', emoteId: 'laugh' }, 2400);
    expect(msgsB.some((m) => m.type === 'player_emote')).toBe(false);

    // Chat slash-emote /gg triggers a pixel emote instead of posting raw "/gg" chat text
    world.handleMessage(alice.id, { type: 'chat', channel: 'global', text: '/gg' }, 3600);
    expect(msgsB.some((m) => m.type === 'player_emote' && m.playerId === alice.id && m.emoteId === 'gg')).toBe(true);
    expect(msgsB.some((m) => m.type === 'chat' && m.message.text === '/gg')).toBe(false);
    expect(bob.zoneId).toBe(alice.zoneId);
  });

  it('supports Herblore herb foraging, Alchemy Cauldron brewing, Apothecary Mortar quest, and +25% XP Scholar Elixir', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.9); // deterministic non-double gather
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('Alchemist', 'wizard', (m) => msgs.push(m));

    expect(hero.skills.herblore.level).toBe(1);
    expect(hero.skills.runecrafting.level).toBe(1);

    // 1. Accept "Apothecary's Mortar" from Bram the Quartermaster
    hero.x = 30;
    hero.y = 22;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_merchant', action: 'accept_quest', questId: 'quest_herbalist_mortar' },
      1000
    );
    expect(getQuestStatus(hero, 'quest_herbalist_mortar')).toBe('in_progress');

    // 2. Forage 2 Sunleaf Herb patches in Valenhold Haven (multi-step live foraging) -> advances quest to Brew Elixir stage
    const herb1 = (OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).find((n) => n.id === 'herb_sunleaf_valenhold_1')!;
    hero.x = herb1.x - 1;
    hero.y = herb1.y;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'herb_sunleaf_valenhold_1' }, 1200);
    expect(hero.activeSkill).toBe('herblore');
    for (let t = 1700; t <= 11_000 && hero.activeSkill === 'herblore'; t += 500) {
      world.tick(t);
    }
    hero.x = 31;
    hero.y = 27;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'herb_sunleaf_valenhold_2' }, 11_500);
    expect(hero.activeSkill).toBe('herblore');
    for (let t = 12_000; t <= 22_000 && hero.activeSkill === 'herblore'; t += 500) {
      world.tick(t);
    }

    const sunleafStack = hero.inventory.find((i) => i.templateId === 'sunleaf_herb');
    expect(sunleafStack?.quantity).toBe(2);
    expect(hero.quests?.quest_herbalist_mortar?.stage).toBe(1);

    // 3. Interact with Sanctuary Alchemy Cauldron -> receives herblore_open, then brew Elixir of Might
    hero.x = 32;
    hero.y = 9;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'cauldron_valenhold' }, 22_600);
    expect(msgs.some((m) => m.type === 'herblore_open')).toBe(true);

    world.handleMessage(hero.id, { type: 'brew_elixir', recipeId: 'brew_elixir_might', count: 1 }, 22_800);
    const brewDone = (hero.skillAnimUntil ?? 35_000) + 20;
    world.tick(brewDone);
    expect(hero.inventory.some((i) => i.templateId === 'elixir_might')).toBe(true);
    expect(hero.skills.herblore.level).toBeGreaterThanOrEqual(2);
    expect(hero.quests?.quest_herbalist_mortar?.stage).toBe(2);

    // 4. Turn in to Bram -> completes quest, awards Scholar's Elixirs (+25% XP) & Waystone Runes!
    hero.x = 30;
    hero.y = 22;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_merchant', action: 'advance_quest', questId: 'quest_herbalist_mortar' },
      brewDone + 200
    );
    expect(getQuestStatus(hero, 'quest_herbalist_mortar')).toBe('completed');
    const scholarElixir = hero.inventory.find((i) => i.templateId === 'elixir_scholar');
    expect(scholarElixir?.quantity).toBe(2);

    // 5. Drink Elixir of the Scholar -> grants +25% XP multiplier buff
    expect(getPlayerXpMultiplier(hero, brewDone + 400)).toBe(1);
    world.handleMessage(hero.id, { type: 'use_item', itemId: scholarElixir!.id }, brewDone + 400);
    expect(getPlayerXpMultiplier(hero, brewDone + 500)).toBe(1.25);
  });

  it('supports Runecrafting Rune Essence harvesting, Runic Altar attunement, Waystone cooldown reset & Aegis Ward shield', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.9);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('Runemaster', 'wizard', (m) => msgs.push(m));

    // Travel to Ironpeak Quarry & siphon Rune Essence Monolith (multi-step arcane channeling)
    hero.x = 4;
    hero.y = 1;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_ironpeak' }, 1000);
    expect(hero.zoneId).toBe('ironpeak');

    hero.x = 14;
    hero.y = 14;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'essence_ironpeak_1' }, 1200);
    expect(hero.activeSkill).toBe('runecrafting');
    for (let t = 1700; t <= 12_000 && hero.activeSkill === 'runecrafting'; t += 500) {
      world.tick(t);
    }
    const essence = hero.inventory.find((i) => i.templateId === 'rune_essence');
    expect(essence && essence.quantity >= 2).toBe(true);
    expect(hero.skills.runecrafting.xp + (hero.skills.runecrafting.level - 1) * 50).toBeGreaterThan(0);

    // Return to Valenhold Runic Altar -> receives runecrafting_open, crafts 2x Waystone Rune
    hero.x = 12;
    hero.y = 16;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_ironpeak_town' }, 12_400);
    expect(hero.zoneId).toBe('valenhold');

    hero.x = 7;
    hero.y = 6;
    msgs.length = 0;
    let rcT = 13_000;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'altar_valenhold' }, rcT);
    expect(msgs.some((m) => m.type === 'runecrafting_open')).toBe(true);

    rcT += 200;
    world.handleMessage(hero.id, { type: 'craft_rune', recipeId: 'craft_waystone_rune', count: 1 }, rcT);
    rcT = (hero.skillAnimUntil ?? rcT + 10_000) + 20;
    world.tick(rcT);
    const waystoneRune = hero.inventory.find((i) => i.templateId === 'waystone_rune');
    expect(waystoneRune?.quantity).toBe(2);

    // Activate Waystone Rune while teleport cooldowns are active -> resets both to 0 & restores MP
    hero.homeTeleportReadyAt = rcT + 90_000;
    hero.fastTravelReadyAt = rcT + 80_000;
    hero.mp = 10;
    rcT += 200;
    world.handleMessage(hero.id, { type: 'use_item', itemId: waystoneRune!.id }, rcT);
    expect(hero.homeTeleportReadyAt).toBe(0);
    expect(hero.fastTravelReadyAt).toBe(0);
    expect(hero.mp).toBeGreaterThan(10);

    // Craft & activate Aegis Ward Rune at Lv.28 -> grants instant protective Shield HP & DEF buff
    hero.skills.runecrafting.level = 28;
    hero.inventory.push(createItemInstance('rune_essence', { id: 'ess_extra', quantity: 4 }));
    hero.inventory.push(createItemInstance('emberroot', { id: 'emb_extra', quantity: 1 }));
    rcT += 200;
    world.handleMessage(hero.id, { type: 'craft_rune', recipeId: 'craft_aegis_ward_rune', count: 1 }, rcT);
    rcT = (hero.skillAnimUntil ?? rcT + 12_000) + 20;
    world.tick(rcT);
    const aegisRune = hero.inventory.find((i) => i.templateId === 'aegis_ward_rune');
    expect(aegisRune?.quantity).toBe(2);
    rcT += 200;
    world.handleMessage(hero.id, { type: 'use_item', itemId: aegisRune!.id }, rcT);
    expect(hero.shieldHp).toBeGreaterThanOrEqual(140);
  });

  it('connects Sunscorched Dunes & Frostpeak Summit biomes and completes the Outer Realms Story Questline unlocking Sunrunner Strider mount', async () => {
    expect(OVERWORLD_BLUEPRINTS.sunscorched_dunes).toBeDefined();
    expect(OVERWORLD_BLUEPRINTS.frostpeak_summit).toBeDefined();
    expect(WORLD_MAP_ZONES.some((z) => z.id === 'sunscorched_dunes')).toBe(true);
    expect(WORLD_MAP_ZONES.some((z) => z.id === 'frostpeak_summit')).toBe(true);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('StoryChamp', 'knight', (m) => msgs.push(m));
    hero.level = 80;
    hero.skills.combat.level = 80;

    // 1. Accept Story Ch.1 ("Sands of the Compass") from Lyra the Gatekeeper in Valenhold
    hero.x = 23;
    hero.y = 6;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_pq', action: 'accept_quest', questId: 'quest_sands_of_compass' },
      1000
    );
    expect(getQuestStatus(hero, 'quest_sands_of_compass')).toBe('in_progress');

    // 2. Traverse Valenhold -> Ashen Ruins -> Ashen Citadel -> Sunscorched Dunes
    hero.x = 21;
    hero.y = 30;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 1100);
    expect(hero.zoneId).toBe('ruins');
    hero.x = 11;
    hero.y = 18;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_ruins_citadel' }, 1150);
    expect(hero.zoneId).toBe('ashen_citadel');
    hero.x = 26;
    hero.y = 9;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_citadel_dunes' }, 1200);
    expect(hero.zoneId).toBe('sunscorched_dunes');

    // 3. Speak with Nomad Sage Zahra at Mirage Oasis
    hero.x = 13;
    hero.y = 8;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_zahra', action: 'advance_quest', questId: 'quest_sands_of_compass' },
      1300
    );
    expect(hero.quests?.quest_sands_of_compass?.stage).toBe(1);

    // 4. Slay 3 Dune Scorpions & 2 Sand Djinns in Sunscorched Dunes
    const dunesZone = (world as unknown as { zones: Map<string, { monsters: Map<string, { id: string; templateId: string; hp: number; x: number; y: number }> }> }).zones.get('sunscorched_dunes')!;
    const sp = (world as unknown as { players: Map<string, unknown> }).players.get(hero.id)!;
    const scorpions = Array.from(dunesZone.monsters.values()).filter((m) => m.templateId === 'dune_scorpion');
    expect(scorpions.length).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < 3; i++) {
      (world as unknown as { handleMonsterDeath: (killer: unknown, z: unknown, m: unknown, t: number) => void }).handleMonsterDeath(
        sp,
        dunesZone,
        scorpions[i],
        1400 + i * 50
      );
    }
    expect(hero.quests?.quest_sands_of_compass?.stage).toBe(2);

    const djinns = Array.from(dunesZone.monsters.values()).filter((m) => m.templateId === 'sand_djinn');
    expect(djinns.length).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < 2; i++) {
      (world as unknown as { handleMonsterDeath: (killer: unknown, z: unknown, m: unknown, t: number) => void }).handleMonsterDeath(
        sp,
        dunesZone,
        djinns[i],
        1600 + i * 50
      );
    }
    expect(hero.quests?.quest_sands_of_compass?.stage).toBe(3);

    // 5. Turn in to Zahra -> completes Ch.1, rewards Sunfire Amulet & unlocks Sunrunner Strider mount!
    hero.x = 13;
    hero.y = 8;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_zahra', action: 'advance_quest', questId: 'quest_sands_of_compass' },
      1800
    );
    expect(getQuestStatus(hero, 'quest_sands_of_compass')).toBe('completed');
    expect(hero.ownedMounts).toContain('sand_strider');
    expect(hero.inventory.some((i) => i.templateId === 'sunfire_amulet')).toBe(true);

    // 6. Accept Story Ch.2 ("Crown of Frostpeak") from Zahra, return to Valenhold & ascend via Ironpeak Quarry to Frostpeak Summit
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_zahra', action: 'accept_quest', questId: 'quest_crown_of_frostpeak' },
      1900
    );
    expect(getQuestStatus(hero, 'quest_crown_of_frostpeak')).toBe('in_progress');

    world.handleMessage(hero.id, { type: 'home_teleport' }, 1920);
    expect(hero.zoneId).toBe('valenhold');
    hero.x = 4;
    hero.y = 1;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_ironpeak' }, 1960);
    expect(hero.zoneId).toBe('ironpeak');
    hero.x = 13;
    hero.y = 1;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_ironpeak_frostpeak' }, 2000);
    expect(hero.zoneId).toBe('frostpeak_summit');

    // Speak to Frostwarden Eirik, defeat 3 Frost Yetis & 2 Glacier Wyrms, craft 1 rune, turn in!
    hero.x = 13;
    hero.y = 6;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_eirik', action: 'advance_quest', questId: 'quest_crown_of_frostpeak' },
      2100
    );
    expect(hero.quests?.quest_crown_of_frostpeak?.stage).toBe(1);

    const frostZone = (world as unknown as { zones: Map<string, { monsters: Map<string, { id: string; templateId: string; hp: number; x: number; y: number }> }> }).zones.get('frostpeak_summit')!;
    const yetis = Array.from(frostZone.monsters.values()).filter((m) => m.templateId === 'frost_yeti');
    for (let i = 0; i < 3; i++) {
      (world as unknown as { handleMonsterDeath: (killer: unknown, z: unknown, m: unknown, t: number) => void }).handleMonsterDeath(
        sp,
        frostZone,
        yetis[i],
        2200 + i * 50
      );
    }
    expect(hero.quests?.quest_crown_of_frostpeak?.stage).toBe(2);

    const wyrms = Array.from(frostZone.monsters.values()).filter((m) => m.templateId === 'glacier_wyrm');
    for (let i = 0; i < 2; i++) {
      (world as unknown as { handleMonsterDeath: (killer: unknown, z: unknown, m: unknown, t: number) => void }).handleMonsterDeath(
        sp,
        frostZone,
        wyrms[i],
        2400 + i * 50
      );
    }
    expect(hero.quests?.quest_crown_of_frostpeak?.stage).toBe(3);

    // Craft 1 Waystone Rune at Frostpeak Runic Altar to advance stage 3 -> 4
    hero.inventory.push(createItemInstance('rune_essence', { id: 'frost_ess', quantity: 2 }));
    hero.x = 15;
    hero.y = 6;
    world.handleMessage(hero.id, { type: 'craft_rune', recipeId: 'craft_waystone_rune', count: 1 }, 2600);
    const frostRcDone = (hero.skillAnimUntil ?? 15_000) + 20;
    world.tick(frostRcDone);
    expect(hero.quests?.quest_crown_of_frostpeak?.stage).toBe(4);

    // Return to Frostwarden Eirik -> earns Epic Frostcrown Summit Mantle!
    hero.x = 13;
    hero.y = 6;
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_eirik', action: 'advance_quest', questId: 'quest_crown_of_frostpeak' },
      frostRcDone + 200
    );
    expect(getQuestStatus(hero, 'quest_crown_of_frostpeak')).toBe('completed');
    expect(hero.inventory.some((i) => i.templateId === 'frostcrown_mantle')).toBe(true);
  });

  it('spawns Timed World Bosses with countdown, tracks multi-player damage contribution, awards shared loot + Frost Stag, and rotates to next boss', async () => {
    const store = new MemoryCharacterStore();
    // Deterministic rng=0.05 guarantees hits land and Mythic frost_stag mount rolls succeed (< 0.08 / 0.16)
    const world = new GameWorld(store, () => 0.05);
    await world.init();

    const msgsA: ServerMessage[] = [];
    const msgsB: ServerMessage[] = [];
    const alpha = await world.addPlayer('AlphaKnight', 'knight', (m) => msgsA.push(m));
    const beta = await world.addPlayer('BetaWizard', 'wizard', (m) => msgsB.push(m));
    alpha.level = 10;
    beta.level = 10;
    alpha.zoneId = 'meadows';
    beta.zoneId = 'meadows';

    const t0 = 50_000;
    // 1. Trigger 15s upcoming countdown for rotation[0] (Elder Blightwood in Whispering Meadows)
    world.triggerWorldBoss(t0, 0, 15_000);
    const upcoming = world.getWorldBossStatus(alpha.id, t0);
    expect(upcoming.state).toBe('upcoming');
    expect(upcoming.bossTemplateId).toBe(WORLD_BOSS_ROTATION[0].templateId);
    expect(upcoming.zoneId).toBe('meadows');
    expect(msgsA.some((m) => m.type === 'chat' && m.message.sender === 'World Boss')).toBe(true);

    // 2. Advance past countdown -> boss spawns in meadows!
    world.tick(t0 + 15_100);
    const active = world.getWorldBossStatus(alpha.id, t0 + 15_100);
    expect(active.state).toBe('active');
    expect(active.hp).toBe(active.maxHp);

    const meadows = (
      world as unknown as {
        zones: Map<string, { monsters: Map<string, { id: string; templateId: string; hp: number; maxHp: number; isWorldBoss?: boolean; x: number; y: number }> }>;
      }
    ).zones.get('meadows')!;
    const boss = Array.from(meadows.monsters.values()).find((m) => m.isWorldBoss);
    expect(boss).toBeTruthy();

    // 3. Both players deal damage to the World Boss -> contribution tracked accurately!
    const spAlpha = (world as unknown as { players: Map<string, unknown> }).players.get(alpha.id)!;
    const spBeta = (world as unknown as { players: Map<string, unknown> }).players.get(beta.id)!;
    const applyDmg = (
      world as unknown as {
        applyDamageToMonster: (
          sp: unknown,
          zone: unknown,
          mon: unknown,
          mult: number,
          extraCrit: number,
          color: string,
          nowMs: number
        ) => number;
      }
    ).applyDamageToMonster.bind(world);

    const goldABefore = alpha.gold;
    const goldBBefore = beta.gold;
    const dmgA1 = applyDmg(spAlpha, meadows, boss, 3.0, 0, '#fff', t0 + 16_000);
    const dmgB1 = applyDmg(spBeta, meadows, boss, 1.5, 0, '#fff', t0 + 16_100);
    expect(dmgA1).toBeGreaterThan(0);
    expect(dmgB1).toBeGreaterThan(0);

    const midStatus = world.getWorldBossStatus(alpha.id, t0 + 16_200);
    expect(midStatus.contributorCount).toBe(2);
    expect(midStatus.myDamage).toBe(dmgA1);
    expect(midStatus.topContributors[0].name).toBe('AlphaKnight');

    // 4. Finish off World Boss -> BOTH contributors earn Gold, Starlight Stones, Boss Relic & Frost Stag!
    boss!.hp = 1;
    applyDmg(spBeta, meadows, boss, 2.0, 0, '#fff', t0 + 16_500);

    expect(alpha.gold).toBeGreaterThan(goldABefore);
    expect(beta.gold).toBeGreaterThan(goldBBefore);
    expect(alpha.ownedMounts).toContain(WORLD_BOSS_ROTATION[0].signatureMountId);
    expect(beta.ownedMounts).toContain(WORLD_BOSS_ROTATION[0].signatureMountId);
    expect(Object.keys(alpha.collectionLog ?? {}).length).toBeGreaterThan(0);
    expect(Object.keys(beta.collectionLog ?? {}).length).toBeGreaterThan(0);

    // 5. Boss transitioned to cooldown (30m interval) and rotated to rotation[1] (Emberforged Titan)
    expect(WORLD_BOSS_INITIAL_DELAY_MS).toBeGreaterThanOrEqual(15 * 60_000);
    expect(WORLD_BOSS_INTERVAL_MS).toBeGreaterThanOrEqual(30 * 60_000);
    const nextStatus = world.getWorldBossStatus(alpha.id, t0 + 16_600);
    expect(nextStatus.state).toBe('cooldown');
    expect(nextStatus.bossTemplateId).toBe(WORLD_BOSS_ROTATION[1].templateId);
    expect(nextStatus.nextSpawnAt - (t0 + 16_500)).toBe(WORLD_BOSS_INTERVAL_MS);
  });

  it('supports Valenhold Grand Exchange async player listings, locked-item guard, 5% fee offline payouts, mailbox claiming, cancelation, and persistence', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    await world.init();

    const sellerMsgs: ServerMessage[] = [];
    const buyerMsgs: ServerMessage[] = [];
    const seller = await world.addPlayer('MarketSeller', 'ranger', (m) => sellerMsgs.push(m));
    const buyer = await world.addPlayer('MarketBuyer', 'knight', (m) => buyerMsgs.push(m));
    buyer.gold = 1000;

    // 1. Verify Clerk Aurelia NPC exists in Valenhold and opens Grand Exchange
    const clerk = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_exchange');
    expect(clerk?.role).toBe('exchange_clerk');
    seller.x = clerk!.x;
    seller.y = clerk!.y + 1;
    sellerMsgs.length = 0;
    world.handleMessage(seller.id, { type: 'interact_npc', npcId: 'npc_exchange' }, 1000);
    expect(sellerMsgs.some((m) => m.type === 'npc_open' && m.npc.role === 'exchange_clerk')).toBe(true);
    expect(sellerMsgs.some((m) => m.type === 'market_state')).toBe(true);

    // 2. Locked items cannot be listed on Grand Exchange
    const rareBow = createItemInstance('windrunner_longbow', { id: 'ge_bow_1', rarity: 'rare' });
    rareBow.locked = true;
    seller.inventory.push(rareBow);
    sellerMsgs.length = 0;
    world.handleMessage(seller.id, { type: 'market_list_item', itemId: rareBow.id, priceGold: 200 }, 1100);
    expect(seller.inventory.some((i) => i.id === rareBow.id)).toBe(true);
    expect(sellerMsgs.some((m) => m.type === 'toast' && m.text.includes('locked'))).toBe(true);

    // 3. Unlock & list bow for 200g + partial stack split of Starlight Stones
    rareBow.locked = false;
    world.handleMessage(seller.id, { type: 'market_list_item', itemId: rareBow.id, priceGold: 200 }, 1200);
    expect(seller.inventory.some((i) => i.id === rareBow.id)).toBe(false);

    const stones = seller.inventory.find((i) => i.templateId === 'starlight_stone')!;
    const stonesBefore = stones.quantity;
    world.handleMessage(
      seller.id,
      { type: 'market_list_item', itemId: stones.id, priceGold: 45, quantity: 1 },
      1250
    );
    expect(stones.quantity).toBe(stonesBefore - 1);

    // Fetch market snapshot
    buyerMsgs.length = 0;
    world.handleMessage(buyer.id, { type: 'market_query' }, 1300);
    const mktMsg = buyerMsgs.find((m) => m.type === 'market_state');
    expect(mktMsg && mktMsg.type === 'market_state' && mktMsg.market.listings.length).toBe(2);
    const bowListing =
      mktMsg && mktMsg.type === 'market_state'
        ? mktMsg.market.listings.find((l) => l.item.templateId === 'windrunner_longbow')!
        : null;
    expect(bowListing).toBeTruthy();

    // 4. Seller disconnects (offline!) -> Buyer purchases the bow for 200g
    const sellerGoldBeforeOffline = seller.gold;
    await world.removePlayer(seller.id);
    world.handleMessage(buyer.id, { type: 'market_buy', listingId: bowListing!.id }, 1400);
    expect(buyer.gold).toBe(800);
    expect(buyer.inventory.some((i) => i.templateId === 'windrunner_longbow')).toBe(true);
    await world.flushDirtySaves();

    // 5. Reboot fresh GameWorld from same store -> remaining listing, mailbox & recentSales persist!
    const world2 = new GameWorld(store, () => 0.4);
    await world2.init();
    const rejoinMsgs: ServerMessage[] = [];
    const rejoinedSeller = await world2.addPlayer('MarketSeller', 'ranger', (m) => rejoinMsgs.push(m));
    expect(rejoinMsgs.some((m) => m.type === 'toast' && m.text.includes('unclaimed'))).toBe(true);

    const { feeGold, sellerNetGold } = computeMarketSalePayout(200);
    expect(feeGold).toBe(10);
    expect(sellerNetGold).toBe(190);

    // 6. Seller claims mailbox -> receives +190g net payout!
    world2.handleMessage(rejoinedSeller.id, { type: 'market_claim' }, 2000);
    expect(rejoinedSeller.gold).toBe(sellerGoldBeforeOffline + 190);

    // 7. Seller cancels remaining Starlight Stone listing -> returned to Bag!
    const postClaimMkt = rejoinMsgs.filter((m) => m.type === 'market_state').pop();
    const stoneListing =
      postClaimMkt && postClaimMkt.type === 'market_state'
        ? postClaimMkt.market.myListings.find((l) => l.item.templateId === 'starlight_stone')!
        : null;
    expect(stoneListing).toBeTruthy();
    const bagStonesBeforeCancel = rejoinedSeller.inventory.find((i) => i.templateId === 'starlight_stone')?.quantity ?? 0;
    world2.handleMessage(rejoinedSeller.id, { type: 'market_cancel', listingId: stoneListing!.id }, 2100);
    const bagStonesAfterCancel = rejoinedSeller.inventory.find((i) => i.templateId === 'starlight_stone')?.quantity ?? 0;
    expect(bagStonesAfterCancel).toBe(bagStonesBeforeCancel + 1);
  });

  it('computes live Realm Hiscores across online and offline saved heroes for Overall, Combat, Rift, Skills, and Top Guilds', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    await world.init();

    const msgsA: ServerMessage[] = [];
    const skiller = await world.addPlayer('GrandSkiller', 'wizard', (m) => msgsA.push(m));
    const rifter = await world.addPlayer('RiftChampion', 'knight', () => {});
    const offlineHero = await world.addPlayer('OfflineLegend', 'ranger', () => {});

    // Shape distinct strengths across categories
    skiller.level = 9;
    skiller.skills.herblore.level = 15;
    skiller.skills.herblore.xp = 420;
    skiller.skills.fishing.level = 12;
    skiller.gold = 500;

    rifter.level = 14;
    rifter.highestRiftTier = 5;

    offlineHero.level = 11;
    offlineHero.skills.runecrafting.level = 18;
    offlineHero.highestRiftTier = 3;

    // Create a Guild so Top Guilds hiscores is populated too
    world.handleMessage(
      skiller.id,
      { type: 'guild_create', name: 'Valenhold Vanguard', tag: 'VAL', emblem: 'crown', color: '#facc15' },
      1000
    );

    // Save & disconnect OfflineLegend so Hiscores must merge saved + live players
    await world.removePlayer(offlineHero.id);

    // Overall (Total Level): GrandSkiller has +25 extra skill levels -> Rank #1
    const overall = await world.computeHiscores('overall', rifter.id, 1200);
    expect(overall.totalTracked).toBe(3);
    expect(overall.entries[0].name).toBe('GrandSkiller');
    expect(overall.entries[0].online).toBe(true);
    expect(overall.entries.find((e) => e.name === 'OfflineLegend')?.online).toBe(false);
    expect(overall.selfEntry?.name).toBe('RiftChampion');

    // Combat: RiftChampion Lv.14 -> #1, OfflineLegend Lv.11 -> #2, GrandSkiller Lv.9 -> #3
    const combat = await world.computeHiscores('combat', skiller.id, 1200);
    expect(combat.entries.map((e) => e.name)).toEqual(['RiftChampion', 'OfflineLegend', 'GrandSkiller']);
    expect(combat.selfEntry?.rank).toBe(3);

    // Rift: RiftChampion T5 -> #1, OfflineLegend T3 -> #2
    const riftHs = await world.computeHiscores('rift', rifter.id, 1200);
    expect(riftHs.entries[0].name).toBe('RiftChampion');
    expect(riftHs.entries[0].primaryValue).toBe(5);
    expect(riftHs.entries[1].name).toBe('OfflineLegend');

    // Runecrafting skill: OfflineLegend Lv.18 -> #1 even while offline!
    const rcHs = await world.computeHiscores('runecrafting', skiller.id, 1200);
    expect(rcHs.entries[0].name).toBe('OfflineLegend');
    expect(rcHs.entries[0].primaryValue).toBe(18);

    // Top Guilds
    const guildHs = await world.computeHiscores('guilds', skiller.id, 1200);
    expect(guildHs.entries.length).toBe(1);
    expect(guildHs.entries[0].name).toBe('[VAL] Valenhold Vanguard');
    expect(guildHs.selfEntry?.rank).toBe(1);

    // WS hiscores_query delivers hiscores_data asynchronously
    msgsA.length = 0;
    world.handleMessage(skiller.id, { type: 'hiscores_query', category: 'herblore' }, 1300);
    await new Promise((r) => setTimeout(r, 15));
    const hsMsg = msgsA.find((m) => m.type === 'hiscores_data');
    expect(hsMsg && hsMsg.type === 'hiscores_data' && hsMsg.snapshot.category).toBe('herblore');
    expect(hsMsg && hsMsg.type === 'hiscores_data' && hsMsg.snapshot.entries[0].name).toBe('GrandSkiller');
  });

  it('evaluates multi-shape boss telegraphs (circle, safe-center ring, cone, cross) and rewards Perfect Dodge & Perfect Parry counterplay', async () => {
    // 1. Pure hit-test geometry checks for all 4 telegraph shapes
    const circleTg: TelegraphZone = {
      x: 10,
      y: 10,
      radius: 3,
      shape: 'circle',
      label: 'Ground Slam',
      startedAt: 0,
      triggersAt: 1000
    };
    expect(isPointInTelegraph(10, 10, circleTg)).toBe(true);
    expect(isPointInTelegraph(12.5, 10, circleTg)).toBe(true);
    expect(isPointInTelegraph(13.6, 10, circleTg)).toBe(false);

    const ringTg: TelegraphZone = {
      x: 10,
      y: 10,
      radius: 4.4,
      innerRadius: 1.9,
      shape: 'ring',
      label: 'Frost Ring',
      startedAt: 0,
      triggersAt: 1000
    };
    // Center pocket (< innerRadius) is SAFE!
    expect(isPointInTelegraph(10, 10, ringTg)).toBe(false);
    expect(isPointInTelegraph(11.4, 10, ringTg)).toBe(false);
    // Annulus danger band hits!
    expect(isPointInTelegraph(13.0, 10, ringTg)).toBe(true);
    // Outside outer radius is SAFE!
    expect(isPointInTelegraph(15.2, 10, ringTg)).toBe(false);

    const coneTg: TelegraphZone = {
      x: 10,
      y: 10,
      radius: 4.5,
      shape: 'cone',
      angle: 0, // facing east (+X)
      coneHalfAngle: Math.PI / 4,
      label: 'Cleave Cone',
      startedAt: 0,
      triggersAt: 1000
    };
    expect(isPointInTelegraph(13, 10, coneTg)).toBe(true);
    expect(isPointInTelegraph(12.5, 11.5, coneTg)).toBe(true);
    expect(isPointInTelegraph(7.5, 10, coneTg)).toBe(false); // behind caster
    expect(isPointInTelegraph(10, 13.5, coneTg)).toBe(false); // perpendicular outside cone

    const crossTg: TelegraphZone = {
      x: 10,
      y: 10,
      radius: 4.5,
      shape: 'cross',
      angle: 0,
      lineHalfWidth: 0.9,
      label: 'Arcane Cross',
      startedAt: 0,
      triggersAt: 1000
    };
    expect(isPointInTelegraph(13.5, 10.3, crossTg)).toBe(true); // horizontal beam
    expect(isPointInTelegraph(10.2, 13.5, crossTg)).toBe(true); // vertical beam
    expect(isPointInTelegraph(12.6, 12.6, crossTg)).toBe(false); // safe diagonal pocket!

    // 2. Live GameWorld detonation test: Safe center vs Perfect Dodge vs Perfect Parry
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const dodgerMsgs: ServerMessage[] = [];
    const parrierMsgs: ServerMessage[] = [];
    const safeHero = await world.addPlayer('RingCenterHero', 'wizard', () => {});
    const dodger = await world.addPlayer('DodgeMaster', 'ranger', (m) => dodgerMsgs.push(m));
    const knight = await world.addPlayer('ParryKnight', 'knight', (m) => parrierMsgs.push(m));

    for (const h of [safeHero, dodger, knight]) {
      h.zoneId = 'ruins';
      h.level = 12;
      h.hp = h.maxHp;
      h.mp = Math.max(0, h.maxMp - 20);
    }

    const ruinsZone = (
      world as unknown as {
        zones: Map<
          string,
          {
            monsters: Map<
              string,
              { id: string; x: number; y: number; hp: number; lastAttackAt: number; telegraph: TelegraphZone | null }
            >;
          }
        >;
      }
    ).zones.get('ruins')!;
    const allRuinsMons = Array.from(ruinsZone.monsters.values());
    const bossMon = allRuinsMons[0];
    expect(bossMon).toBeTruthy();

    // Place heroes relative to the boss ring telegraph centered at (bossMon.x, bossMon.y)
    safeHero.x = bossMon.x + 0.5;
    safeHero.y = bossMon.y;
    dodger.x = bossMon.x + 3.0;
    dodger.y = bossMon.y;
    knight.x = bossMon.x - 3.0;
    knight.y = bossMon.y;

    const now = 5000;
    // Pause regular basic attacks on this tick so only the telegraphed Frost Ring detonation resolves
    for (const m of allRuinsMons) {
      m.lastAttackAt = now;
    }
    dodger.invulnUntil = now + 600; // Active dodge roll i-frames
    knight.blockUntil = now + 600; // Active Knight Shield Block
    bossMon.telegraph = {
      x: bossMon.x,
      y: bossMon.y,
      radius: 4.5,
      innerRadius: 1.8,
      shape: 'ring',
      label: 'Frost Ring',
      startedAt: now - 1200,
      triggersAt: now
    };

    const safeHpBefore = safeHero.hp;
    const dodgerHpBefore = dodger.hp;
    const dodgerMpBefore = dodger.mp;
    const knightMpBefore = knight.mp;

    world.tick(now + 20);

    // Safe center hero takes ZERO damage and no counter buff
    expect(safeHero.hp).toBe(safeHpBefore);
    expect(safeHero.buffs.some((b) => b.id === 'perfect_counter')).toBe(false);

    // Dodger takes ZERO damage, gets +12 MP & Perfect Dodge buff (+20% Crit, +22% Move Speed)!
    expect(dodger.hp).toBe(dodgerHpBefore);
    expect(dodger.mp).toBe(Math.min(dodger.maxMp, dodgerMpBefore + 12));
    const dodgeBuff = dodger.buffs.find((b) => b.id === 'perfect_counter');
    expect(dodgeBuff?.name).toBe('Perfect Dodge');
    expect(dodgeBuff?.critBonus).toBe(20);
    expect(dodgeBuff?.moveSpeedBonus).toBe(0.22);
    expect(
      dodgerMsgs.some((m) => m.type === 'effects' && m.events.some((e) => e.text?.includes('PERFECT DODGE')))
    ).toBe(true);

    // Knight triggers Perfect Parry (+12 MP & Perfect Parry buff)!
    expect(knight.mp).toBe(Math.min(knight.maxMp, knightMpBefore + 12));
    const parryBuff = knight.buffs.find((b) => b.id === 'perfect_counter');
    expect(parryBuff?.name).toBe('Perfect Parry');
    expect(
      parrierMsgs.some((m) => m.type === 'effects' && m.events.some((e) => e.text?.includes('PERFECT PARRY')))
    ).toBe(true);
  });

  it('saves and atomically swaps Gear Loadout Presets with combat lockout and zero item duplication or loss', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('LoadoutKnight', 'knight', (m) => msgs.push(m));
    promoteToFirstJob(world, hero);

    // Give hero two distinct weapon sets
    const bossSword = createItemInstance('mithril_warblade', { id: 'w_boss', rarity: 'epic' });
    const farmSword = createItemInstance('iron_runeblade', { id: 'w_farm', rarity: 'rare' });
    const bossShield = createItemInstance('aegis_kite', { id: 's_boss', rarity: 'rare' });
    hero.inventory.push(bossSword, farmSword, bossShield);

    const countAllItems = () =>
      hero.inventory.length + Object.values(hero.equipment).filter(Boolean).length;
    const initialTotalItems = countAllItems();

    // Equip Bossing loadout & customize 5-slot actionBar + quickConsumables, save to Slot 0
    world.handleMessage(hero.id, { type: 'equip_item', itemId: bossSword.id }, 1000);
    world.handleMessage(hero.id, { type: 'equip_item', itemId: bossShield.id }, 1010);
    hero.actionBars = [
      ['knight_aegis_strike', 'knight_shield_block', 'knight_sanctuary_mend', 'beginner_nimble_step', 'knight_mystic_taunt'],
      ['beginner_pebble_toss', 'beginner_quick_patch', '', '', '']
    ];
    hero.activeActionBar = 0;
    world.handleMessage(hero.id, { type: 'save_loadout', slot: 0, name: 'Bossing' }, 1050);
    expect(hero.loadouts?.[0]?.name).toBe('Bossing');
    expect(hero.loadouts?.[0]?.equipmentIds.weapon).toBe(bossSword.id);
    expect(hero.loadouts?.[0]?.equipmentIds.offhand).toBe(bossShield.id);

    // Equip Farming loadout (different sword, no offhand, active bar 1), save to Slot 1
    world.handleMessage(hero.id, { type: 'equip_item', itemId: farmSword.id }, 1100);
    world.handleMessage(hero.id, { type: 'unequip_slot', slot: 'offhand' }, 1110);
    hero.actionBars = [
      ['knight_mystic_taunt', 'knight_aegis_strike', '', 'beginner_nimble_step', ''],
      ['knight_sanctuary_mend', '', '', '', '']
    ];
    hero.activeActionBar = 1;
    world.handleMessage(hero.id, { type: 'save_loadout', slot: 1, name: 'Farming' }, 1150);

    // 1-Tap Swap back to Slot 0 (Bossing) in Valenhold safe zone!
    world.handleMessage(hero.id, { type: 'apply_loadout', slot: 0 }, 1200);
    expect(hero.equipment.weapon?.id).toBe(bossSword.id);
    expect(hero.equipment.offhand?.id).toBe(bossShield.id);
    expect(hero.inventory.some((i) => i.id === farmSword.id)).toBe(true);
    expect(hero.activeActionBar).toBe(0);
    expect(hero.actionBars?.[0]?.[1]).toBe('knight_shield_block');
    expect(hero.actionBars?.[0]?.[4]).toBe('knight_mystic_taunt');
    // Zero item duplication or loss!
    expect(countAllItems()).toBe(initialTotalItems);

    // Move to combat zone (meadows) and simulate active combat -> combat lockout rejects swap!
    hero.zoneId = 'meadows';
    const spInternal = (
      world as unknown as { players: Map<string, { lastCombatAt: number }> }
    ).players.get(hero.id)!;
    spInternal.lastCombatAt = 5000;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'apply_loadout', slot: 1 }, 6500); // only 1.5s since combat!
    expect(hero.equipment.weapon?.id).toBe(bossSword.id); // unchanged
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Leave combat'))).toBe(true);

    // After 5s out of combat -> swap to Farming succeeds!
    world.handleMessage(hero.id, { type: 'apply_loadout', slot: 1 }, 11000);
    expect(hero.equipment.weapon?.id).toBe(farmSword.id);
    expect(hero.equipment.offhand).toBeUndefined();
    expect(hero.activeActionBar).toBe(1);
    expect(countAllItems()).toBe(initialTotalItems);

    // Delete loadout slot 1
    world.handleMessage(hero.id, { type: 'delete_loadout', slot: 1 }, 11500);
    expect(hero.loadouts?.[1]).toBeNull();
  });

  it('runs Endless Trial Arena waves with rotating modifiers, Boss Waves, Wave 5 Gladiator Skin, Wave 10 Mythic Charger Mount, and Trials Hiscores', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.45);
    await world.init();
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('ArenaChampion', 'knight', (m) => msgs.push(m));
    const rival = await world.addPlayer('TrialRival', 'wizard', () => {});
    hero.level = 90;
    hero.baseStats = { str: 210, dex: 60, int: 40, vit: 180 };
    hero.maxHp = 25000;
    hero.hp = 25000;
    rival.bestTrialWave = 4;

    const getLatestSnap = () => {
      for (let i = msgs.length - 1; i >= 0; i--) {
        const m = msgs[i];
        if (m.type === 'state') return m.snapshot;
      }
      return null;
    };

    // 1. Enter Endless Trial Arena
    let now = 2000;
    world.handleMessage(hero.id, { type: 'trial_enter' }, now);
    world.tick(now + 50);
    expect(hero.zoneId.startsWith('trial_')).toBe(true);
    const snap1 = getLatestSnap();
    expect(snap1?.trial?.wave).toBe(1);
    expect(snap1?.trial?.isBossWave).toBe(false);
    expect((snap1?.trial?.enemiesRemaining ?? 0) > 0).toBe(true);

    // Helper to clear the active wave in the current trial zone
    const clearCurrentWave = () => {
      const zone = (
        world as unknown as {
          zones: Map<
            string,
            { monsters: Map<string, { id: string; hp: number; eliteShieldHp?: number; x: number; y: number }> }
          >;
        }
      ).zones.get(hero.zoneId)!;
      for (const mon of Array.from(zone.monsters.values())) {
        hero.hp = hero.maxHp;
        mon.eliteShieldHp = 0;
        mon.hp = 1;
        hero.x = mon.x;
        hero.y = mon.y;
        now += 1500;
        world.handleMessage(hero.id, { type: 'target', monsterId: mon.id, hold: false }, now);
        world.tick(now + 50);
      }
      now += 100;
      world.tick(now);
    };

    // Clear Wave 1 -> bestTrialWave becomes 1 & intermission begins
    clearCurrentWave();
    expect(hero.bestTrialWave).toBe(1);
    expect(getLatestSnap()?.trial?.nextWaveInMs).toBeGreaterThan(0);

    // Advance past intermission -> Wave 2 spawns with a rotating modifier!
    now += TRIAL_INTERMISSION_MS + 200;
    world.tick(now);
    const snap2 = getLatestSnap();
    expect(snap2?.trial?.wave).toBe(2);
    expect(snap2?.trial?.modifierId).toBeTruthy();

    // Clear Waves 2 through 10 -> verify Boss Wave 3, Wave 5 Gladiator Skin, Wave 10 Mythic Charger Mount!
    expect(isDamageSkinUnlocked(hero, 'gladiator')).toBe(false);
    expect(hero.ownedMounts?.includes('arena_charger')).toBe(false);

    for (let wave = 2; wave <= TRIAL_MOUNT_UNLOCK_WAVE; wave++) {
      if (wave === 3) {
        expect(getLatestSnap()?.trial?.isBossWave).toBe(true);
      }
      clearCurrentWave();
      expect(hero.bestTrialWave).toBe(wave);
      if (wave === TRIAL_SKIN_UNLOCK_WAVE) {
        expect(isDamageSkinUnlocked(hero, 'gladiator')).toBe(true);
      }
      if (wave === TRIAL_MOUNT_UNLOCK_WAVE) {
        expect(hero.ownedMounts?.includes('arena_charger')).toBe(true);
      }
      if (wave < TRIAL_MOUNT_UNLOCK_WAVE) {
        now += TRIAL_INTERMISSION_MS + 200;
        world.tick(now);
      }
    }

    // Verify dedicated 'trials' Hiscores category ranks ArenaChampion (#1, Wave 10) above TrialRival (#2, Wave 4)!
    const trialsHs = await world.computeHiscores('trials', hero.id, now + 100);
    expect(trialsHs.entries[0].name).toBe('ArenaChampion');
    expect(trialsHs.entries[0].primaryValue).toBe(10);
    expect(trialsHs.entries[1].name).toBe('TrialRival');
    expect(trialsHs.entries[1].primaryValue).toBe(4);

    // Leave Trial Arena -> returns cleanly to Valenhold
    world.handleMessage(hero.id, { type: 'trial_leave' }, now + 200);
    expect(hero.zoneId).toBe('valenhold');
  });

  it('rotates Mini-World Events (+100% biome skill XP) and tracks Daily Bounties with individual claims, 3/3 Bonus Chest, and streak', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.15);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('BountySkiller', 'knight', (m) => msgs.push(m));
    hero.quests = { quest_pick_and_spark: { status: 'completed', stage: 3 } };
    hero.inventory.push(createItemInstance('bronze_pickaxe', { id: 'pick_ev' }));
    world.handleMessage(hero.id, { type: 'equip_item', itemId: 'pick_ev' }, 100);
    // Use a large xpToNext buffer so exact XP deltas stay inside one level
    hero.skills.mining.level = 5;
    hero.skills.mining.xp = 0;
    hero.skills.mining.xpToNext = 500;

    const baseNow = Date.UTC(2026, 11, 8, 12, 0, 0);
    // 1. Trigger Meteor Vein Surge (event index 0: Ironpeak Mining +100% XP)
    const evStatus = world.triggerMiniWorldEvent(baseNow, 0);
    expect(evStatus.id).toBe('meteor_vein');
    expect(evStatus.state).toBe('active');
    expect(evStatus.zoneId).toBe('ironpeak');
    expect(evStatus.bonusXpPct).toBe(100);

    // Travel to Ironpeak and mine a Copper Seam during Meteor Vein Surge -> doubled Mining XP!
    const copperNodes = (OVERWORLD_BLUEPRINTS.ironpeak.map.resourceNodes ?? []).filter(
      (n) => n.kind === 'ore_vein' && n.tierId === 'copper_vein'
    );
    const copperNode1 = copperNodes[0]!;
    const copperNode2 = copperNodes[1]!;
    hero.zoneId = 'ironpeak';
    hero.x = copperNode1.x - 1;
    hero.y = copperNode1.y;
    const miningXpBefore = hero.skills.mining.xp;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: copperNode1.id }, baseNow + 100);
    world.handleMessage(hero.id, { type: 'woodcut_sweetspot', nodeId: copperNode1.id }, baseNow + 800);
    world.handleMessage(hero.id, { type: 'woodcut_sweetspot', nodeId: copperNode1.id }, baseNow + 1500);
    const boostedMiningXpGain = hero.skills.mining.xp - miningXpBefore;
    expect(boostedMiningXpGain).toBeGreaterThanOrEqual(48);

    // Verify rotation into cooldown & exact 1x baseline XP when event is inactive
    const cooldownNow = baseNow + MINI_EVENT_ACTIVE_MS + 500;
    world.tick(cooldownNow);
    expect(world.getMiniWorldEventStatus(cooldownNow).state).toBe('cooldown');

    hero.x = copperNode2.x - 1;
    hero.y = copperNode2.y;
    const baseXpBefore = hero.skills.mining.xp;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: copperNode2.id }, cooldownNow + 100);
    world.handleMessage(hero.id, { type: 'woodcut_sweetspot', nodeId: copperNode2.id }, cooldownNow + 800);
    world.handleMessage(hero.id, { type: 'woodcut_sweetspot', nodeId: copperNode2.id }, cooldownNow + 1500);
    const normalMiningXpGain = hero.skills.mining.xp - baseXpBefore;
    expect(boostedMiningXpGain).toBe(normalMiningXpGain * 2);

    // Advance past cooldown -> next biome surge (Golden Shoal Frenzy) activates!
    const nextEvNow = baseNow + MINI_EVENT_ACTIVE_MS + MINI_EVENT_COOLDOWN_MS + 1000;
    world.tick(nextEvNow);
    const nextEv = world.getMiniWorldEventStatus(nextEvNow);
    expect(nextEv.state).toBe('active');
    expect(nextEv.id).toBe(MINI_WORLD_EVENTS[1].id);

    // 2. Daily Bounties: ensure 3 tasks (Combat, Skilling, Event), complete all 3, claim each + 3/3 Bonus Chest!
    const board = ensureDailyBountiesState(hero.dailyBounties, baseNow);
    hero.dailyBounties = board;
    expect(board.tasks.length).toBe(3);
    expect(board.tasks.map((t) => t.category)).toEqual(['combat', 'skilling', 'event']);

    // Mark all 3 tasks complete and verify individual claim + double-claim guard
    for (const task of board.tasks) {
      task.progress = task.target;
    }
    const goldBeforeClaims = hero.gold;
    let expectedTaskGold = 0;
    for (const task of board.tasks) {
      expectedTaskGold += task.rewardGold;
      world.handleMessage(hero.id, { type: 'claim_bounty', bountyId: task.id }, baseNow + 2000);
      expect(task.claimed).toBe(true);
    }
    expect(hero.gold).toBe(goldBeforeClaims + expectedTaskGold);

    // Double-claiming an already claimed bounty does NOT grant duplicate gold
    world.handleMessage(hero.id, { type: 'claim_bounty', bountyId: board.tasks[0].id }, baseNow + 2050);
    expect(hero.gold).toBe(goldBeforeClaims + expectedTaskGold);

    // Claim 3/3 Daily Completion Bonus Chest -> grants gold, XP, Starlight Stones, Warding Charm & streak = 1!
    const goldBeforeChest = hero.gold;
    world.handleMessage(hero.id, { type: 'claim_bounty_bonus' }, baseNow + 2100);
    expect(hero.dailyBounties?.bonusClaimed).toBe(true);
    expect(hero.dailyBounties?.streak).toBe(1);
    const expectedBonusGold = scaleDailyBountyReward(
      DAILY_BOUNTY_BONUS_REWARD.gold,
      DAILY_BOUNTY_BONUS_REWARD.xp,
      hero.level
    ).gold;
    expect(hero.gold).toBe(goldBeforeChest + expectedBonusGold);
    expect(
      hero.inventory.find((i) => i.templateId === 'starlight_stone')?.quantity ?? 0
    ).toBeGreaterThanOrEqual(DAILY_BOUNTY_BONUS_REWARD.starlightStones);
    expect(
      hero.inventory.find((i) => i.templateId === 'safe_charm')?.quantity ?? 0
    ).toBeGreaterThanOrEqual(DAILY_BOUNTY_BONUS_REWARD.wardingCharms);
  });

  it('triggers directional enemy hit/flinch animations and delays monster attacks when landing a heavy critical hit (Stagger)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('StaggerKnight', 'knight', (m) => msgs.push(m));
    promoteToFirstJob(world, knight);
    knight.hp = 500;
    knight.maxHp = 500;

    // Enter Whispering Meadows and isolate one Emerald Slime
    knight.x = 42;
    knight.y = 15;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    world.tick(1050);

    type MonView = {
      id: string;
      templateId: string;
      x: number;
      y: number;
      hp: number;
      maxHp: number;
      lastAttackAt: number;
      hitAnimUntil?: number;
      hitDirX?: number;
      hitDirY?: number;
      hitHeavy?: boolean;
      staggeredUntil?: number;
    };
    const meadows = (world as unknown as { zones: Map<string, { monsters: Map<string, MonView> }> }).zones.get('meadows')!;
    const slime = Array.from(meadows.monsters.values()).find((m) => m.templateId === 'emerald_slime')!;
    expect(slime).toBeTruthy();
    for (const m of Array.from(meadows.monsters.values())) {
      if (m.id !== slime.id) meadows.monsters.delete(m.id);
    }

    // 1. Normal (non-crit) hit from west of slime -> sets directional recoil (+X) and hitAnimUntil without heavy stagger
    knight.x = slime.x - 1.2;
    knight.y = slime.y;
    world.handleMessage(knight.id, { type: 'target', monsterId: slime.id, hold: false }, 1200);
    world.tick(1250);

    const latestSnap1 = [...msgs].reverse().find((m) => m.type === 'state');
    const snapSlime1 = latestSnap1 && latestSnap1.type === 'state'
      ? latestSnap1.snapshot.monsters.find((m) => m.id === slime.id)!
      : null;
    expect(snapSlime1).toBeTruthy();
    expect(snapSlime1!.hitAnimUntil ?? 0).toBeGreaterThan(1250);
    expect(snapSlime1!.hitDirX ?? 0).toBeGreaterThan(0.8); // Flinches eastward away from knight
    expect(snapSlime1!.hitHeavy).toBe(false);

    // 2. Guaranteed big critical hit (Aegis Strike with +95% crit buff) -> triggers STAGGER! and delays slime's imminent attack
    knight.buffs.push({
      id: 'test_guaranteed_crit',
      name: 'Precision Surge',
      iconKey: 'crit',
      critBonus: 95,
      attackBonus: 25,
      expiresAt: 20000
    });
    // Arm slime so it would otherwise fire immediately on the very next tick!
    slime.hp = 260;
    slime.maxHp = 260;
    slime.lastAttackAt = 0;
    msgs.length = 0;
    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_aegis_strike', aimX: 1, aimY: 0 }, 3000);
    world.tick(3050);

    const sawStaggerFx = msgs.some(
      (m) => m.type === 'effects' && m.events.some((ef) => ef.text === 'STAGGER!' || ef.text === 'STUNNED!')
    );
    expect(sawStaggerFx).toBe(true);
    const latestSnap2 = [...msgs].reverse().find((m) => m.type === 'state');
    const snapSlime2 = latestSnap2 && latestSnap2.type === 'state'
      ? latestSnap2.snapshot.monsters.find((m) => m.id === slime.id)!
      : null;
    expect(snapSlime2!.hitHeavy).toBe(true);
    expect(snapSlime2!.staggeredUntil ?? 0).toBeGreaterThanOrEqual(3800);

    // During the 850ms stagger window, the slime CANNOT fire projectiles even though lastAttackAt was ready!
    let projectilesDuringStagger = 0;
    for (let t = 3100; t <= 3750; t += 50) {
      world.tick(t);
      const st = [...msgs].reverse().find((m) => m.type === 'state');
      if (st && st.type === 'state') {
        projectilesDuringStagger += st.snapshot.projectiles.filter((p) => p.ownerId === slime.id).length;
      }
    }
    expect(projectilesDuringStagger).toBe(0);
  });

  it('features higher enemy HP, new melee enemy archetypes (including Skeleton Swordsman), and melee-dominant rosters across all combat biomes', async () => {
    // 1. Verify boosted HP values across progression tiers
    expect(MONSTER_TEMPLATES.emerald_slime.maxHp).toBeGreaterThanOrEqual(120);
    expect(MONSTER_TEMPLATES.meadow_skeleton.maxHp).toBeGreaterThanOrEqual(300);
    expect(MONSTER_TEMPLATES.crypt_skeleton.maxHp).toBeGreaterThanOrEqual(600);
    expect(MONSTER_TEMPLATES.dune_scorpion.maxHp).toBeGreaterThanOrEqual(1200);
    expect(MONSTER_TEMPLATES.frost_yeti.maxHp).toBeGreaterThanOrEqual(1900);

    // 2. Verify all 7 new melee enemy types exist and are pure melee (no projectile)
    const newMeleeIds = [
      'meadow_skeleton',
      'goblin_cutthroat',
      'moss_troll',
      'orc_marauder',
      'dread_knight',
      'desert_raider',
      'frost_berserker'
    ];
    for (const id of newMeleeIds) {
      const tpl = MONSTER_TEMPLATES[id];
      expect(tpl).toBeTruthy();
      expect(tpl.projectile).toBeUndefined();
      expect(tpl.attackRange).toBeLessThanOrEqual(2.0);
    }
    expect(MONSTER_TEMPLATES.meadow_skeleton.name).toBe('Skeleton Swordsman');

    // 3. Verify melee enemies are the clear majority (>= 66%) with relaxed density scaled to map area across all 15 combat biomes
    for (const zoneId of [
      'meadows',
      'sunbrook_crossing',
      'ironpeak_depths',
      'briarwood_thicket',
      'blightwood_glade',
      'goblin_outpost',
      'sunken_catacombs',
      'ruins',
      'ashen_citadel',
      'sunscorched_dunes',
      'mirage_canyon',
      'frostpeak_summit',
      'glacier_ridge',
      'obsidian_caldera',
      'caldera_core'
    ]) {
      const bp = OVERWORLD_BLUEPRINTS[zoneId];
      const spawns = bp.spawns;
      const area = bp.map.width * bp.map.height;
      const maxSpawns = area >= 2000 ? 24 : area >= 1000 ? 18 : 7;
      expect(spawns.length, `${zoneId} calm overworld density`).toBeGreaterThanOrEqual(6);
      expect(spawns.length, `${zoneId} calm overworld density`).toBeLessThanOrEqual(maxSpawns);
      let meleeCount = 0;
      let rangedCount = 0;
      for (const sp of spawns) {
        const tpl = MONSTER_TEMPLATES[sp.templateId];
        if (tpl.projectile) rangedCount += 1;
        else meleeCount += 1;
      }
      expect(meleeCount, `${zoneId} melee dominance`).toBeGreaterThanOrEqual(rangedCount * 2);
      expect(meleeCount / (meleeCount + rangedCount), `${zoneId} melee ratio`).toBeGreaterThanOrEqual(0.66);
    }

    // 4. Verify Skeleton Swordsman actively walks up to a player in Sunken Catacombs and strikes in melee without shooting projectiles
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('MeleeCheck', 'ranger', (m) => msgs.push(m));
    hero.level = 40;
    hero.hp = 500;
    hero.maxHp = 500;
    hero.x = 21;
    hero.y = 30;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 950);
    hero.x = 24;
    hero.y = 9;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 1000);
    world.tick(1050);

    type MonMob = { id: string; templateId: string; x: number; y: number };
    const catacombs = (world as unknown as { zones: Map<string, { monsters: Map<string, MonMob> }> }).zones.get('sunken_catacombs')!;
    const skel = Array.from(catacombs.monsters.values()).find((m) => m.templateId === 'meadow_skeleton')!;
    expect(skel).toBeTruthy();
    for (const m of Array.from(catacombs.monsters.values())) {
      if (m.id !== skel.id) catacombs.monsters.delete(m.id);
    }

    // Stand 2.8 tiles away (inside tightened 3.0 aggroRange, outside melee range) -> skeleton walks right up and swings!
    hero.x = skel.x - 2.8;
    hero.y = skel.y;
    const hpStart = hero.hp;
    let skelProjectiles = 0;
    for (let t = 1100; t <= 6500; t += 100) {
      world.tick(t);
      const st = [...msgs].reverse().find((m) => m.type === 'state');
      if (st && st.type === 'state') {
        skelProjectiles += st.snapshot.projectiles.filter((p) => p.ownerId === skel.id).length;
      }
      if (hero.hp < hpStart) break;
    }
    expect(skelProjectiles).toBe(0);
    expect(Math.hypot(skel.x - hero.x, skel.y - hero.y)).toBeLessThanOrEqual(1.65);
    expect(hero.hp).toBeLessThan(hpStart);
  });

  it('supports threat/aggro pulling by damage and Knight 1st Job Provoking Taunt locking enemy focus onto the tank', async () => {
    // 1. Knight unlocks Taunt at 1st Job (Level 10) and auto-binds it on Action Bar 2 upon advancing
    expect(SPELLS.knight_mystic_taunt.unlockLevel).toBe(FIRST_JOB_UNLOCK_LEVEL);
    expect(SPELLS.knight_mystic_taunt.name).toBe('Taunt');

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const kMsgs: ServerMessage[] = [];
    const wMsgs: ServerMessage[] = [];
    const knight = await world.addPlayer('TankKnight', 'knight', (m) => kMsgs.push(m));
    const wizard = await world.addPlayer('BlastWizard', 'wizard', (m) => wMsgs.push(m));
    promoteToFirstJob(world, knight);
    promoteToFirstJob(world, wizard);
    knight.level = 40;
    wizard.level = 40;
    knight.hp = 500;
    knight.maxHp = 500;
    wizard.hp = 500;
    wizard.maxHp = 500;

    // Verify 1st Job Knight automatically has knight_mystic_taunt bound on one of their action bars
    const allBound = (knight.actionBars ?? []).flat();
    expect(allBound).toContain('knight_mystic_taunt');

    // Move both into Sunken Catacombs and isolate one Skeleton Swordsman
    knight.x = 21;
    knight.y = 30;
    wizard.x = 21;
    wizard.y = 30;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 950);
    world.handleMessage(wizard.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 950);
    knight.x = 24;
    knight.y = 9;
    wizard.x = 24;
    wizard.y = 9;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 1000);
    world.handleMessage(wizard.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 1000);
    world.tick(1050);

    type MonAggro = {
      id: string;
      templateId: string;
      x: number;
      y: number;
      hp: number;
      maxHp: number;
      targetPlayerId?: string;
      tauntedById?: string;
      tauntUntil?: number;
    };
    const catacombs = (world as unknown as { zones: Map<string, { monsters: Map<string, MonAggro> }> }).zones.get('sunken_catacombs')!;
    const skel = Array.from(catacombs.monsters.values()).find((m) => m.templateId === 'meadow_skeleton')!;
    expect(skel).toBeTruthy();
    for (const m of Array.from(catacombs.monsters.values())) {
      if (m.id !== skel.id) catacombs.monsters.delete(m.id);
    }

    // Place Wizard 4.0 tiles east (attacking from range) and Knight 5.5 tiles west (outside passive aggro initially)
    wizard.x = skel.x + 3.8;
    wizard.y = skel.y;
    knight.x = skel.x - 4.2;
    knight.y = skel.y;

    // 2. Wizard fires Arcane Bolt at Skeleton -> pulls aggro onto Wizard!
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: -1, aimY: 0 }, 1200);
    for (let t = 1250; t <= 1850; t += 50) {
      world.tick(t);
    }
    expect(skel.hp).toBeLessThan(skel.maxHp);
    expect(skel.targetPlayerId).toBe(wizard.id);

    // 3. Knight casts Provoking Taunt -> pulls aggro off Wizard, locks taunt onto Knight, and grants Iron Resolve!
    kMsgs.length = 0;
    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_mystic_taunt' }, 2000);
    world.tick(2050);

    expect(skel.targetPlayerId).toBe(knight.id);
    expect(skel.tauntedById).toBe(knight.id);
    expect(skel.tauntUntil ?? 0).toBeGreaterThanOrEqual(7900);
    expect(knight.buffs.some((b) => b.id === 'tank_taunt_resolve')).toBe(true);
    expect(knight.shieldHp).toBeGreaterThan(0);
    expect(
      kMsgs.some((m) => m.type === 'effects' && m.events.some((ef) => ef.text === 'TAUNTED!'))
    ).toBe(true);

    // 4. Even when Wizard blasts the Skeleton again during the taunt window, Skeleton stays locked onto Knight!
    wizard.level = 6;
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: -1, aimY: 0 }, 3500);
    for (let t = 3550; t <= 4300; t += 50) {
      world.tick(t);
    }
    expect(skel.targetPlayerId).toBe(knight.id);
  });

  it('uses tight edge-hugging rectangular path transitions, safe landing coords, and valid roadside zone signposts', async () => {
    // 1. Every overworld road portal uses seamless rectangular 'path' style, hugs within 0.95 tiles of its edge,
    // has safe non-bouncing landing coords, and places a walkable roadside signpost outside the trigger rect;
    // enterable building doorways use style === 'door' and land safely inside INTERIOR_BLUEPRINTS without bounce-back!
    for (const [zoneId, bp] of Object.entries(OVERWORLD_BLUEPRINTS)) {
      for (const portal of bp.map.portals) {
        if (portal.style === 'door' || portal.style === 'lair') {
          const destBp = getZoneBlueprintById(portal.targetZoneId);
          expect(destBp, `${zoneId}:${portal.id} target interior`).toBeTruthy();
          expect(destBp!.map.isInterior).toBe(true);
          expect(isBoxWalkable(destBp!.map, portal.targetX, portal.targetY)).toBe(true);
          for (const destPortal of destBp!.map.portals) {
            expect(
              isPointInPortal(portal.targetX, portal.targetY, destPortal),
              `${zoneId}:${portal.id} lands inside ${portal.targetZoneId}:${destPortal.id}`
            ).toBe(false);
          }
          continue;
        }
        expect(portal.style).toBe('path');
        const r = getPortalRect(portal);
        const w = r.maxX - r.minX;
        const h = r.maxY - r.minY;
        const depth = portal.edge === 'west' || portal.edge === 'east' ? w : h;
        const width = portal.edge === 'west' || portal.edge === 'east' ? h : w;
        expect(depth, `${zoneId}:${portal.id} edge protrusion depth`).toBeLessThanOrEqual(0.95);
        expect(depth, `${zoneId}:${portal.id} walkable trigger depth`).toBeGreaterThanOrEqual(0.8);
        expect(width, `${zoneId}:${portal.id} road mouth span`).toBeGreaterThanOrEqual(2.0);

        // Destination landing coordinate must NEVER overlap any return portal rect in the target zone!
        const destBp = OVERWORLD_BLUEPRINTS[portal.targetZoneId];
        expect(destBp).toBeTruthy();
        for (const destPortal of destBp.map.portals) {
          expect(
            isPointInPortal(portal.targetX, portal.targetY, destPortal),
            `${zoneId}:${portal.id} lands inside ${portal.targetZoneId}:${destPortal.id}`
          ).toBe(false);
        }

        // Roadside signpost sits on a walkable on-map tile beside the portal (outside the trigger rect)
        const sp = getPortalSignpostPos(bp.map, portal);
        expect(sp.x, `${zoneId}:${portal.id} signpost x`).toBeGreaterThan(0.4);
        expect(sp.x, `${zoneId}:${portal.id} signpost x`).toBeLessThan(bp.map.width - 0.4);
        expect(sp.y, `${zoneId}:${portal.id} signpost y`).toBeGreaterThan(0.4);
        expect(sp.y, `${zoneId}:${portal.id} signpost y`).toBeLessThan(bp.map.height - 0.4);
        expect(isTileWalkable(bp.map, sp.x, sp.y), `${zoneId}:${portal.id} signpost walkable`).toBe(true);
        const insidePortal = sp.x >= r.minX && sp.x <= r.maxX && sp.y >= r.minY && sp.y <= r.maxY;
        expect(insidePortal, `${zoneId}:${portal.id} signpost must stay outside portal rect`).toBe(false);

        // Destination zone metadata supplies both zone name and level/safety label for signpost tooltips
        const zoneInfo = WORLD_MAP_ZONE_MAP[portal.targetZoneId];
        expect(zoneInfo, `${zoneId}:${portal.id} WORLD_MAP_ZONE_MAP entry`).toBeTruthy();
        expect(zoneInfo.name.length).toBeGreaterThan(0);
        expect(zoneInfo.levelLabel.length).toBeGreaterThan(0);
      }
    }

    // 1b. Every outdoor Valenhold building doorway gets a walkable, non-overlapping signpost beside its door
    const valenholdBp = OVERWORLD_BLUEPRINTS.valenhold;
    const doorPortals = valenholdBp.map.portals.filter((p) => p.style === 'door');
    expect(doorPortals.length).toBe(12);
    for (const portal of doorPortals) {
      const r = getPortalRect(portal);
      const sp = getPortalSignpostPos(valenholdBp.map, portal);
      expect(isTileWalkable(valenholdBp.map, sp.x, sp.y), `valenhold:${portal.id} building signpost walkable`).toBe(true);
      const insideDoor = sp.x >= r.minX && sp.x <= r.maxX && sp.y >= r.minY && sp.y <= r.maxY;
      expect(insideDoor, `valenhold:${portal.id} building signpost must stay outside door rect`).toBe(false);
      expect(Math.hypot(sp.x - (r.minX + r.maxX) * 0.5, sp.y - (r.minY + r.maxY) * 0.5)).toBeLessThan(1.7);
    }

    // 2. Standing 1.5 tiles inside Valenhold's West road (x=1.0, center cx=1.5) must NOT prematurely teleport;
    // walking closer onto the very edge tile (cx <= 0.9) triggers Mirrorlake Shores with zero bounce-back!
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const traveler = await world.addPlayer('PathWalker', 'ranger', (m) => msgs.push(m));
    const westPortal = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.id === 'portal_to_mirrorlake')!;
    expect(distanceToPortal(10, 8, westPortal)).toBeGreaterThan(5);

    traveler.x = 1.0; // center cx = 1.5 (would have teleported immediately under old 1.85-tile rect!)
    traveler.y = 15.25; // Open dirt lane of Valenhold's West Royal Road!
    world.tick(1000);
    expect(traveler.zoneId).toBe('valenhold');

    // Walk westward close to the map edge -> transitions cleanly into Mirrorlake Shores
    world.handleMessage(traveler.id, { type: 'move_stick', vx: -1, vy: 0 }, 1000);
    for (let t = 1050; t <= 1350; t += 50) {
      world.tick(t);
    }
    expect(traveler.zoneId).toBe('mirrorlake');

    // Stop moving and tick past the 750ms teleport cooldown -> must stay safely in Mirrorlake (zero bounce-back!)
    world.handleMessage(traveler.id, { type: 'move_stick', vx: 0, vy: 0 }, 1350);
    for (let t = 1400; t <= 2700; t += 100) {
      world.tick(t);
    }
    expect(traveler.zoneId).toBe('mirrorlake');
  });

  it('assigns biome-themed signpost materials across forest/starting, ice, bone crypt/ruins, quarry, desert, lake, and sanctum zones', () => {
    // Classic wood kept for starting town, meadows, and woodland forest
    expect(getZoneSignpostTheme(OVERWORLD_BLUEPRINTS.valenhold.map)).toBe('wood');
    expect(getZoneSignpostTheme(OVERWORLD_BLUEPRINTS.meadows.map)).toBe('wood');
    expect(getZoneSignpostTheme(OVERWORLD_BLUEPRINTS.whisperwood.map)).toBe('wood');

    // Distinct biome materials for ice, skeleton ruins, quarry, desert, lake, and starlight sanctuary
    expect(getZoneSignpostTheme(OVERWORLD_BLUEPRINTS.frostpeak_summit.map)).toBe('ice');
    expect(getZoneSignpostTheme(OVERWORLD_BLUEPRINTS.ruins.map)).toBe('bone');
    expect(getZoneSignpostTheme(OVERWORLD_BLUEPRINTS.ironpeak.map)).toBe('stone');
    expect(getZoneSignpostTheme(OVERWORLD_BLUEPRINTS.sunscorched_dunes.map)).toBe('sandstone');
    expect(getZoneSignpostTheme(OVERWORLD_BLUEPRINTS.mirrorlake.map)).toBe('driftwood');
    expect(getZoneSignpostTheme(OVERWORLD_BLUEPRINTS.starlight_cove.map)).toBe('starlight');

    // Instanced dungeons & procedural rifts inherit bone (skeleton crypts) or starlight (sunken sanctums)
    expect(getZoneSignpostTheme(createPqMapTemplate('pq_crypt', 'pq_test_crypt').map)).toBe('bone');
    expect(getZoneSignpostTheme(createPqMapTemplate('pq_sanctum', 'pq_test_sanctum').map)).toBe('starlight');
    expect(getZoneSignpostTheme(generateProceduralRift('rift_test_1', 1, 42).map)).toBe('bone');
    expect(getZoneSignpostTheme(generateProceduralRift('rift_test_3', 3, 42).map)).toBe('starlight');
  });

  it('makes higher rarity tiers noticeably rarer, cuts regular monster equipment drop rates, and always drops small gold sums', async () => {
    // 1. Verify RARITY_TABLE weights make higher tiers significantly rarer
    expect(RARITY_TABLE.common.weight).toBeGreaterThanOrEqual(75);
    expect(RARITY_TABLE.uncommon.weight).toBeLessThanOrEqual(16);
    expect(RARITY_TABLE.rare.weight).toBeLessThanOrEqual(6);
    expect(RARITY_TABLE.epic.weight).toBeLessThanOrEqual(2);
    expect(RARITY_TABLE.mythic.weight).toBeLessThanOrEqual(0.5);

    // Deterministic sweep across 1,000 evenly spaced RNG samples [0, 1)
    const counts = { common: 0, uncommon: 0, rare: 0, epic: 0, mythic: 0 };
    for (let i = 0; i < 1000; i++) {
      const r = rollRarity(() => (i + 0.5) / 1000);
      counts[r] += 1;
    }
    expect(counts.common).toBeGreaterThanOrEqual(750);
    expect(counts.uncommon).toBeLessThanOrEqual(160);
    expect(counts.rare).toBeLessThanOrEqual(60);
    expect(counts.epic).toBeLessThanOrEqual(20);
    expect(counts.mythic).toBeLessThanOrEqual(5);

    // 2. Verify regular (non-boss) combat monsters have low equipment drop chances and guaranteed small gold sums
    for (const tpl of Object.values(MONSTER_TEMPLATES)) {
      if (tpl.isTrainingDummy) continue;
      expect(tpl.goldMin, `${tpl.id} goldMin`).toBeGreaterThanOrEqual(1);
      expect(tpl.goldMax, `${tpl.id} goldMax`).toBeGreaterThanOrEqual(tpl.goldMin);
      if (!tpl.isBoss) {
        const maxEquipChance = tpl.id === 'treasure_goblin' ? 0.25 : 0.06;
        for (const drop of tpl.drops) {
          const itemTpl = ITEM_TEMPLATES[drop.templateId];
          if (itemTpl?.kind === 'equipment') {
            expect(drop.chance, `${tpl.id} -> ${drop.templateId}`).toBeLessThanOrEqual(maxEquipChance);
          }
        }
      }
    }

    // 3. Kill a regular Meadows monster with high RNG (0.99 -> 0 equipment drops!) and confirm small gold STILL drops!
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.99);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('GoldHunter', 'knight', (m) => msgs.push(m));
    hero.zoneId = 'meadows';
    hero.level = 10;
    const meadowsZone = (world as unknown as { zones: Map<string, any> }).zones.get('meadows')!;
    const slime = [...meadowsZone.monsters.values()].find((m: any) => !m.isBoss && m.hp > 0)!;
    hero.x = slime.x;
    hero.y = slime.y + 1;
    slime.hp = 1;
    meadowsZone.loot.clear();

    world.handleMessage(hero.id, { type: 'target', monsterId: slime.id }, 1000);
    world.tick(1100);
    expect(slime.hp).toBe(0);

    const droppedLoot = [...meadowsZone.loot.values()];
    const goldPiles = droppedLoot.filter((l: any) => (l.gold ?? 0) > 0);
    const equipPiles = droppedLoot.filter((l: any) => l.item?.kind === 'equipment');
    expect(equipPiles.length).toBe(0);
    expect(goldPiles.length).toBe(1);
    const slimeTpl = MONSTER_TEMPLATES[slime.templateId];
    expect(goldPiles[0].gold).toBeGreaterThanOrEqual(slimeTpl.goldMin);
    expect(goldPiles[0].gold).toBeLessThanOrEqual(slimeTpl.goldMax);
  });

  it('adds Bag Sell All (sell_all_bag) that sells all unlocked bag items while protecting locked and equipped items', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('BagCleaner', 'knight', (m) => msgs.push(m));
    const equippedWeaponId = hero.equipment.weapon!.id;

    // Populate Bag with mixed rarities, upgraded gear, consumables, materials, tools, and locked items
    const commonGear = createItemInstance('iron_runeblade', { id: 'all_common_gear', rarity: 'common' });
    const rareUpgraded = createItemInstance('valen_greatsword', { id: 'all_rare_upg', rarity: 'rare', upgradeLevel: 2 });
    const unlockedMat = createItemInstance('oak_log', { id: 'all_mat', quantity: 3 });
    const unlockedTool = createItemInstance('iron_hatchet', { id: 'all_tool', quantity: 1 });
    const lockedRare = createItemInstance('signet_of_lutik', { id: 'all_locked_ring', rarity: 'rare' });
    lockedRare.locked = true;
    const lockedPotion = createItemInstance('health_potion', { id: 'all_locked_pot', quantity: 2 });
    lockedPotion.locked = true;

    hero.inventory = [commonGear, rareUpgraded, unlockedMat, unlockedTool, lockedRare, lockedPotion];
    expect(isBagSellAllItem(commonGear)).toBe(true);
    expect(isBagSellAllItem(rareUpgraded)).toBe(true);
    expect(isBagSellAllItem(unlockedMat)).toBe(true);
    expect(isBagSellAllItem(unlockedTool)).toBe(true);
    expect(isBagSellAllItem(lockedRare)).toBe(false);
    expect(isBagSellAllItem(lockedPotion)).toBe(false);

    // Sell Junk only targets Common +0 gear; Sell All targets all 4 unlocked stacks (6 total units)
    const junkSummary = getJunkSellSummary(hero);
    const allSummary = getBagSellAllSummary(hero);
    expect(junkSummary.count).toBe(1);
    expect(allSummary.count).toBe(6);
    expect(allSummary.totalGold).toBeGreaterThan(junkSummary.totalGold);

    hero.zoneId = 'valenhold';
    hero.x = 30;
    hero.y = 22;
    const goldBefore = hero.gold;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'sell_all_bag' }, 1000);

    expect(hero.gold).toBe(goldBefore + allSummary.totalGold);
    expect(hero.inventory.map((i) => i.id)).toEqual(['all_locked_ring', 'all_locked_pot']);
    expect(hero.equipment.weapon?.id).toBe(equippedWeaponId);
    expect(
      msgs.some((m) => m.type === 'toast' && m.tone === 'success' && m.text.includes(`Sold 6 items for ${allSummary.totalGold}g`))
    ).toBe(true);

    // Second Sell All when only locked items remain does nothing and informs the player
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'sell_all_bag' }, 1200);
    expect(hero.inventory.length).toBe(2);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('No unlocked items'))).toBe(true);
  });

  it('auto-uses skilling tools from Bag or Tool Belt while keeping weapons equipped, blocks missing/under-leveled tools, cancels gathering on swap, and supports loadouts & legacy saves', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('DeliberateSkiller', 'knight', (m) => msgs.push(m));
    hero.quests = {
      quest_line_and_lure: { status: 'completed', stage: 3 },
      quest_whisperwood_axes: { status: 'completed', stage: 3 },
      quest_pick_and_spark: { status: 'completed', stage: 3 }
    };
    const starterSwordId = hero.equipment.weapon!.id;

    // 1. Having NO skilling tool in weapon, Tool Belt, or Bag blocks fishing, woodcutting, and mining!
    hero.zoneId = 'mirrorlake';
    hero.x = 19;
    hero.y = 10;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_1' }, 800);
    expect(hero.activeSkill).toBeNull();
    expect(msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('rod'))).toBe(true);

    hero.zoneId = 'whisperwood';
    hero.x = 5;
    hero.y = 14;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'tree_oak_1' }, 850);
    expect(hero.activeSkill).toBeNull();
    expect(msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('axe'))).toBe(true);

    const copperNode = (OVERWORLD_BLUEPRINTS.ironpeak.map.resourceNodes ?? []).find(
      (n) => n.kind === 'ore_vein' && n.tierId === 'copper_vein'
    )!;
    hero.zoneId = 'ironpeak';
    hero.x = copperNode.x - 1;
    hero.y = copperNode.y;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: copperNode.id }, 900);
    expect(hero.activeSkill).toBeNull();
    expect(msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('pickaxe'))).toBe(true);

    // 2. Legacy save migration: tool saved without slot gets slot: 'weapon' hydrated
    const legacyTool = createItemInstance('wooden_fishing_pole', { id: 'legacy_pole' });
    delete (legacyTool as any).slot;
    hero.inventory.push(legacyTool);
    const normalized = normalizeLoadedPlayer(hero);
    expect(normalized.inventory.find((i) => i.id === 'legacy_pole')?.slot).toBe('weapon');

    hero.inventory.push(
      createItemInstance('riverwood_rod', { id: 'tier2_rod' }),
      createItemInstance('iron_hatchet', { id: 'bag_axe' }),
      createItemInstance('bronze_pickaxe', { id: 'bag_pick' })
    );

    // 2b. Carrying tools in Bag (sword still equipped) auto-uses the right tool without swapping out the sword!
    hero.zoneId = 'mirrorlake';
    hero.x = 19;
    hero.y = 10;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_1' }, 1000);
    expect(hero.activeSkill).toBe('fishing');
    expect(hero.equipment.weapon?.id).toBe(starterSwordId);
    world.handleMessage(hero.id, { type: 'fishing_cancel' }, 1050);

    hero.zoneId = 'whisperwood';
    hero.x = 5;
    hero.y = 14;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'tree_oak_1' }, 1100);
    expect(hero.activeSkill).toBe('woodcutting');
    expect(hero.equipment.weapon?.id).toBe(starterSwordId);
    hero.activeSkill = null;

    hero.zoneId = 'ironpeak';
    hero.x = copperNode.x - 1;
    hero.y = copperNode.y;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: copperNode.id }, 1200);
    expect(hero.activeSkill).toBe('mining');
    expect(hero.equipment.weapon?.id).toBe(starterSwordId);
    hero.activeSkill = null;

    // 3. Equipping Tier 2 Riverwood Rod (Req Fishing Lv.15) at Fishing Lv.1 is blocked
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'equip_item', itemId: 'tier2_rod' }, 1300);
    expect(hero.equipment.weapon?.id).toBe(starterSwordId);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Fishing Lv.15'))).toBe(true);

    // 4. Equipping Wooden Fishing Pole swaps starter sword to bag -> Fishing works! Swapping back cancels active skilling!
    hero.zoneId = 'mirrorlake';
    hero.x = 19;
    hero.y = 10;
    world.handleMessage(hero.id, { type: 'equip_item', itemId: 'legacy_pole' }, 1400);
    expect(hero.equipment.weapon?.id).toBe('legacy_pole');
    expect(getEquippedSkillingTool(hero)?.toolKind).toBe('fishing_pole');
    expect(hero.inventory.some((i) => i.id === starterSwordId)).toBe(true);

    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_1' }, 1500);
    expect(hero.activeSkill).toBe('fishing');

    // Swapping weapon mid-fishing cancels active skilling cleanly
    world.handleMessage(hero.id, { type: 'equip_item', itemId: starterSwordId }, 1600);
    expect(hero.equipment.weapon?.id).toBe(starterSwordId);
    expect(hero.activeSkill).toBeNull();

    // 5. Gear Loadouts atomically swap between Combat Sword and Fishing Pole!
    world.handleMessage(hero.id, { type: 'save_loadout', slot: 0, name: 'Combat' }, 1700);
    world.handleMessage(hero.id, { type: 'equip_item', itemId: 'legacy_pole' }, 1750);
    world.handleMessage(hero.id, { type: 'save_loadout', slot: 1, name: 'Fishing' }, 1800);
    world.handleMessage(hero.id, { type: 'apply_loadout', slot: 0 }, 1850);
    expect(hero.equipment.weapon?.id).toBe(starterSwordId);
    world.handleMessage(hero.id, { type: 'apply_loadout', slot: 1 }, 1900);
    expect(hero.equipment.weapon?.id).toBe('legacy_pole');
  });

  it('allows attacking enemies with equipped skilling tools at short melee reach for extremely low damage across all classes', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.45);
    const kMsgs: ServerMessage[] = [];
    const wMsgs: ServerMessage[] = [];
    const rMsgs: ServerMessage[] = [];
    const knight = await world.addPlayer('ToolKnight', 'knight', (m) => kMsgs.push(m));
    const wizard = await world.addPlayer('ToolWizard', 'wizard', (m) => wMsgs.push(m));
    const ranger = await world.addPlayer('ToolRanger', 'ranger', (m) => rMsgs.push(m));

    for (const [hero, toolTpl] of [
      [knight, 'iron_hatchet'],
      [wizard, 'wooden_fishing_pole'],
      [ranger, 'bronze_pickaxe']
    ] as const) {
      hero.level = 10;
      const realDmg = rollPlayerDamage(hero, 4, { rng: () => 0.5 }).damage;
      expect(realDmg).toBeGreaterThanOrEqual(10);

      const tool = createItemInstance(toolTpl, { id: `tool_${hero.classId}` });
      hero.inventory.push(tool);
      world.handleMessage(hero.id, { type: 'equip_item', itemId: tool.id }, 1000);
      expect(hero.equipment.weapon?.templateId).toBe(toolTpl);

      const stats = computePlayerStats(hero, 1000);
      expect(stats.isHoldingSkillingTool).toBe(true);
      expect(stats.attackRange).toBe(1.55);

      // Extremely low damage across normal and crit RNG values & spell power multipliers
      for (const rollVal of [0.01, 0.25, 0.5, 0.95]) {
        const res = rollPlayerDamage(hero, 4, { powerMultiplier: 1.0, rng: () => rollVal });
        expect(res.damage).toBeGreaterThanOrEqual(1);
        expect(res.damage).toBeLessThanOrEqual(res.isCrit ? 5 : 3);
        const spellRes = rollPlayerDamage(hero, 4, { powerMultiplier: 1.8, rng: () => rollVal });
        expect(spellRes.damage).toBeGreaterThanOrEqual(1);
        expect(spellRes.damage).toBeLessThanOrEqual(5);
      }
    }

    // Live combat verification: Wizard swinging Wooden Fishing Pole uses melee slash (not ranged projectile) for 1..5 dmg!
    wizard.zoneId = 'meadows';
    const meadowsZone = (world as unknown as { zones: Map<string, any> }).zones.get('meadows')!;
    const slime = [...meadowsZone.monsters.values()].find((m: any) => !m.isBoss && m.hp > 20)!;
    wizard.x = slime.x;
    wizard.y = slime.y + 1;
    const hpBefore = slime.hp;
    wMsgs.length = 0;

    world.handleMessage(wizard.id, { type: 'target', monsterId: slime.id }, 2000);
    world.tick(2100);
    const dmgDealt = hpBefore - slime.hp;
    expect(dmgDealt).toBeGreaterThanOrEqual(1);
    expect(dmgDealt).toBeLessThanOrEqual(5);

    const effectEvents = wMsgs.flatMap((m) => (m.type === 'effects' ? m.events : []));
    expect(effectEvents.some((e) => e.kind === 'slash')).toBe(true);
    expect(effectEvents.some((e) => e.kind === 'projectile')).toBe(false);
  });

  it('walks melee monsters smoothly at player walk speed without teleport hops and calmly stands/strolls when unaggroed', async () => {
    // 1. All regular melee monsters walk at exact PLAYER_SPEED_TILES_PER_SEC (2.24 tiles/sec)
    const meleeIds = [
      'meadow_skeleton',
      'timber_wolf',
      'goblin_cutthroat',
      'moss_troll',
      'crypt_skeleton',
      'orc_marauder',
      'dread_knight',
      'wild_boar',
      'dune_scorpion',
      'desert_raider',
      'mirage_stalker',
      'frost_yeti',
      'frost_berserker',
      'rime_knight'
    ];
    for (const id of meleeIds) {
      expect(getMonsterWalkSpeed(MONSTER_TEMPLATES[id]), `${id} walkSpeed`).toBeCloseTo(PLAYER_SPEED_TILES_PER_SEC, 4);
    }

    // 2. Unaggroed monster stays calm (targetPlayerId === null), stands still AND slowly strolls within its home area
    const idleRng = createDeterministicRng([0.1, 0.75, 0.6, 0.25, 0.85, 0.4, 0.9]);
    const idleWorld = new GameWorld(new MemoryCharacterStore(), idleRng);
    const idleMsgs: ServerMessage[] = [];
    const observer = await idleWorld.addPlayer('CalmWatcher', 'ranger', (m) => idleMsgs.push(m));
    observer.level = 40;
    observer.x = 22;
    observer.y = 8;
    observer.x = 21;
    observer.y = 30;
    idleWorld.handleMessage(observer.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 950);
    observer.x = 24;
    observer.y = 9;
    idleWorld.handleMessage(observer.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 1000);
    idleWorld.tick(1050);

    type MonDebug = {
      id: string;
      templateId: string;
      x: number;
      y: number;
      homeX: number;
      homeY: number;
      targetPlayerId: string | null;
      threatTable: Map<string, number>;
    };
    const idleZone = (idleWorld as unknown as { zones: Map<string, { monsters: Map<string, MonDebug> }> }).zones.get('sunken_catacombs')!;
    const idleSkel = Array.from(idleZone.monsters.values()).find((m) => m.templateId === 'meadow_skeleton')!;
    for (const m of Array.from(idleZone.monsters.values())) {
      if (m.id !== idleSkel.id) idleZone.monsters.delete(m.id);
    }
    // Stand well outside aggroRange & leashRange (> 14 tiles away) and ensure skeleton starts calmly unaggroed
    observer.x = 2;
    observer.y = 17;
    idleSkel.targetPlayerId = null;
    idleSkel.threatTable.clear();

    let idleStillTicks = 0;
    let idleStrollTicks = 0;
    let maxIdleStep = 0;
    let prevX = idleSkel.x;
    let prevY = idleSkel.y;
    for (let t = 1100; t <= 9000; t += 100) {
      idleWorld.tick(t);
      expect(idleSkel.targetPlayerId).toBeNull();
      const step = Math.hypot(idleSkel.x - prevX, idleSkel.y - prevY);
      if (step > maxIdleStep) maxIdleStep = step;
      if (step < 0.001) idleStillTicks += 1;
      else idleStrollTicks += 1;
      // Never wanders far outside its home territory
      expect(Math.hypot(idleSkel.x - idleSkel.homeX, idleSkel.y - idleSkel.homeY)).toBeLessThanOrEqual(3.2);
      prevX = idleSkel.x;
      prevY = idleSkel.y;
    }
    expect(idleStillTicks).toBeGreaterThan(5);
    expect(idleStrollTicks).toBeGreaterThan(5);
    // Calm slow wander speed (~0.82 tiles/sec -> ~0.082 tiles per 100ms tick, zero teleporting!)
    expect(maxIdleStep).toBeLessThanOrEqual(MONSTER_IDLE_WALK_SPEED * 0.1 + 0.04);

    // 3. Aggroed melee monster walks smoothly every 50ms tick at PLAYER_SPEED_TILES_PER_SEC (zero 1-tile teleport hops!)
    const chaseWorld = new GameWorld(new MemoryCharacterStore(), () => 0.5);
    const chaseMsgs: ServerMessage[] = [];
    const runner = await chaseWorld.addPlayer('SmoothChase', 'knight', (m) => chaseMsgs.push(m));
    runner.level = 40;
    runner.hp = 500;
    runner.maxHp = 500;
    runner.x = 21;
    runner.y = 30;
    chaseWorld.handleMessage(runner.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 950);
    runner.x = 24;
    runner.y = 9;
    chaseWorld.handleMessage(runner.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 1000);
    chaseWorld.tick(1050);

    const chaseZone = (chaseWorld as unknown as { zones: Map<string, { monsters: Map<string, MonDebug> }> }).zones.get('sunken_catacombs')!;
    const skel = Array.from(chaseZone.monsters.values()).find((m) => m.templateId === 'meadow_skeleton')!;
    for (const m of Array.from(chaseZone.monsters.values())) {
      if (m.id !== skel.id) chaseZone.monsters.delete(m.id);
    }
    const startX = skel.x;
    const startY = skel.y;
    runner.x = skel.x - 4.5;
    runner.y = skel.y;
    // Pull aggro from 4.5 tiles away (outside passive aggroRange) so the skeleton walks smoothly across 1s!
    skel.targetPlayerId = runner.id;
    skel.threatTable.set(runner.id, 30);

    let movingTicks = 0;
    let maxChaseStep = 0;
    let cx = skel.x;
    let cy = skel.y;
    for (let t = 1100; t <= 2050; t += 50) {
      chaseWorld.tick(t);
      expect(skel.targetPlayerId).toBe(runner.id);
      const step = Math.hypot(skel.x - cx, skel.y - cy);
      if (step > 0.02) movingTicks += 1;
      if (step > maxChaseStep) maxChaseStep = step;
      cx = skel.x;
      cy = skel.y;
    }
    const totalMovedIn1s = Math.hypot(skel.x - startX, skel.y - startY);
    // Smooth sub-tile movement on nearly every 50ms tick (~0.112 tiles/tick, never teleporting a full tile!)
    expect(movingTicks).toBeGreaterThanOrEqual(16);
    expect(maxChaseStep).toBeLessThanOrEqual(0.2);
    expect(totalMovedIn1s).toBeGreaterThanOrEqual(PLAYER_SPEED_TILES_PER_SEC * 0.85);
    expect(totalMovedIn1s).toBeLessThanOrEqual(PLAYER_SPEED_TILES_PER_SEC * 1.15);
  });

  it('keeps directional charge attacks on hogs (Wild Boar), walks calmly until seeing a player, and paces boar charges', async () => {
    // 1. Wild Boar introduces directional charges as a Lv.2+ tactical step up from simple Lv.1 Emerald Slimes!
    const chargingTemplates = Object.values(MONSTER_TEMPLATES)
      .filter((t) => Boolean(t.charge))
      .map((t) => t.id);
    expect(chargingTemplates).toEqual(['wild_boar', 'timber_wolf']);
    expect(MONSTER_TEMPLATES.mirage_stalker.charge).toBeUndefined();
    expect(MONSTER_TEMPLATES.rime_knight.charge).toBeUndefined();
    expect(MONSTER_TEMPLATES.wild_boar.charge!.cooldownMs).toBeGreaterThanOrEqual(9000);

    // 2. Wild Boar walks calmly when unaggroed (never charges until it sees a player) and charges infrequently once aggroed!
    const world = new GameWorld(new MemoryCharacterStore(), createDeterministicRng([0.15, 0.7, 0.35, 0.8, 0.5]));
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('HogWatcher', 'knight', (m) => msgs.push(m));
    hero.hp = 800;
    hero.maxHp = 800;
    hero.x = 42;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    world.tick(1050);

    type BoarDebug = {
      id: string;
      templateId: string;
      x: number;
      y: number;
      targetPlayerId: string | null;
      chargeState?: 'windup' | 'charging' | null;
    };
    const meadows = (world as unknown as { zones: Map<string, { monsters: Map<string, BoarDebug> }> }).zones.get('meadows')!;
    const boar = Array.from(meadows.monsters.values()).find((m) => m.templateId === 'wild_boar')!;
    for (const m of Array.from(meadows.monsters.values())) {
      if (m.id !== boar.id) meadows.monsters.delete(m.id);
    }

    // Far away -> Wild Boar stays unaggroed and NEVER initiates a charge
    hero.x = 2;
    hero.y = 2;
    for (let t = 1100; t <= 4500; t += 100) {
      world.tick(t);
      expect(boar.targetPlayerId).toBeNull();
      expect(boar.chargeState ?? null).toBeNull();
    }

    // Walk into sight range (3.2 <= 3.4 aggroRange) -> Wild Boar aggros and launches its 1st charge
    hero.x = boar.x - 3.2;
    hero.y = boar.y;
    let windupCount = 0;
    let prevWindup = false;
    for (let t = 4600; t <= 11_500; t += 100) {
      // Keep hero 3.2 tiles away after the first charge finishes so only cooldown gates a second charge
      if (t >= 6800 && boar.chargeState !== 'charging' && boar.chargeState !== 'windup') {
        hero.x = Math.max(2, boar.x - 3.2);
        hero.y = boar.y;
      }
      world.tick(t);
      const isWindup = boar.chargeState === 'windup';
      if (isWindup && !prevWindup) windupCount += 1;
      prevWindup = isWindup;
    }
    // Over 7 seconds of combat, hog charges ONLY once (9.5s cooldown prevents rapid charge spam!)
    expect(windupCount).toBe(1);
    expect(boar.targetPlayerId).toBe(hero.id);
  });

  it('reduces passive proximity aggro range so monsters ignore distant passersby unless attacked', async () => {
    // 1. Verify all regular combat monsters have tightened passive aggroRange (<= 3.6) and bosses <= 6.0
    for (const tpl of Object.values(MONSTER_TEMPLATES)) {
      if (tpl.isTrainingDummy || tpl.id === 'treasure_goblin') continue;
      if (tpl.isBoss) {
        expect(tpl.aggroRange, `${tpl.id} boss aggroRange`).toBeLessThanOrEqual(6.0);
      } else {
        expect(tpl.aggroRange, `${tpl.id} aggroRange`).toBeLessThanOrEqual(3.6);
      }
    }

    // 2. Stand 4.6 tiles from Skeleton Swordsman (aggroRange 3.0) -> stays calmly unaggroed!
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.5);
    const msgs: ServerMessage[] = [];
    const ranger = await world.addPlayer('CarefulPuller', 'ranger', (m) => msgs.push(m));
    ranger.level = 40;
    ranger.hp = 400;
    ranger.maxHp = 400;
    ranger.x = 21;
    ranger.y = 30;
    world.handleMessage(ranger.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 950);
    ranger.x = 24;
    ranger.y = 9;
    world.handleMessage(ranger.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 1000);
    world.tick(1050);

    type MobDebug = {
      id: string;
      templateId: string;
      x: number;
      y: number;
      hp: number;
      targetPlayerId: string | null;
      threatTable: Map<string, number>;
    };
    const catacombs = (world as unknown as { zones: Map<string, { monsters: Map<string, MobDebug> }> }).zones.get('sunken_catacombs')!;
    const skel = Array.from(catacombs.monsters.values()).find((m) => m.templateId === 'meadow_skeleton')!;
    for (const m of Array.from(catacombs.monsters.values())) {
      if (m.id !== skel.id) catacombs.monsters.delete(m.id);
    }
    skel.x = 12;
    skel.y = 9;
    skel.targetPlayerId = null;
    skel.threatTable.clear();

    // Stand 4.6 tiles west -> outside passive 3.0 aggroRange, stays completely unaggroed!
    ranger.x = 7.4;
    ranger.y = 9;
    for (let t = 1100; t <= 2100; t += 100) {
      world.tick(t);
      expect(skel.targetPlayerId).toBeNull();
    }

    // 3. Shoot an arrow at the skeleton from 4.6 tiles away -> immediately pulls aggro and skeleton walks over!
    const skelHpBefore = skel.hp;
    const skelXBefore = skel.x;
    world.handleMessage(ranger.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 2150);
    world.tick(2200);
    world.handleMessage(ranger.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: false }, 2210);
    for (let t = 2250; t <= 3400; t += 50) {
      world.tick(t);
    }
    expect(skel.hp).toBeLessThan(skelHpBefore);
    expect(skel.targetPlayerId).toBe(ranger.id);
    expect(skel.x).toBeLessThan(skelXBefore - 0.5);
  });

  it('lets ranged enemies decide not to approach (rangedHoldChance 1.0 slimes always hold ground, other ranged foes can hold or stop at range)', async () => {
    expect(MONSTER_TEMPLATES.tutorial_slime.rangedHoldChance).toBe(1.0);
    expect(MONSTER_TEMPLATES.briar_spider.rangedHoldChance).toBeGreaterThan(0);

    type MobDebug = {
      id: string;
      templateId: string;
      x: number;
      y: number;
      targetPlayerId: string | null;
      threatTable: Map<string, number>;
      rangedHoldGround: boolean | null;
    };

    // 1. Practice Moss Slime (rangedHoldChance: 1.0) ALWAYS holds its ground when aggroed — spits from range without walking up!
    const slimeWorld = new GameWorld(new MemoryCharacterStore(), () => 0.99);
    const slimeMsgs: ServerMessage[] = [];
    const wizard = await slimeWorld.addPlayer('SlimeTester', 'wizard', (m) => slimeMsgs.push(m), {
      startOnTutorial: true
    });
    wizard.hp = 500;
    wizard.maxHp = 500;
    slimeWorld.tick(1050);

    const sZone = (slimeWorld as unknown as { zones: Map<string, { monsters: Map<string, MobDebug> }> }).zones.get(
      TUTORIAL_ISLAND_ZONE_ID
    )!;
    const slime = Array.from(sZone.monsters.values()).find((m) => m.templateId === 'tutorial_slime')!;
    for (const m of Array.from(sZone.monsters.values())) {
      if (m.id !== slime.id) sZone.monsters.delete(m.id);
    }
    slime.x = 15;
    slime.y = 7;
    slime.targetPlayerId = wizard.id;
    slime.threatTable.set(wizard.id, 25);
    slime.rangedHoldGround = null;
    wizard.x = 11.4; // 3.6 tiles west (inside tutorial_slime's 4.5 shooting range!)
    wizard.y = 7;

    let sawSlimeShot = false;
    for (let t = 1100; t <= 3800; t += 100) {
      slimeWorld.tick(t);
      const st = [...slimeMsgs].reverse().find((m) => m.type === 'state');
      if (st && st.type === 'state' && st.snapshot.projectiles.some((p) => p.ownerId === slime.id)) {
        sawSlimeShot = true;
      }
    }
    expect(slime.rangedHoldGround).toBe(true);
    expect(sawSlimeShot).toBe(true);
    // Practice Slime held its exact spot and did NOT walk closer!
    expect(Math.hypot(slime.x - 15, slime.y - 7)).toBeLessThan(0.01);

    // 2. Briar Spider with rng < rangedHoldChance decides NOT to approach; with rng >= rangedHoldChance stops at preferredRange (4.6)
    const holdSpiderWorld = new GameWorld(new MemoryCharacterStore(), () => 0.1);
    const holdHero = await holdSpiderWorld.addPlayer('SpiderHold', 'ranger', () => {});
    holdHero.x = 42;
    holdHero.y = 15;
    holdSpiderWorld.handleMessage(holdHero.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 950);
    holdHero.x = 66;
    holdHero.y = 22;
    holdSpiderWorld.handleMessage(holdHero.id, { type: 'use_portal', portalId: 'portal_meadows_briarwood' }, 1000);
    holdSpiderWorld.tick(1050);
    const hZone = (holdSpiderWorld as unknown as { zones: Map<string, { monsters: Map<string, MobDebug> }> }).zones.get('briarwood_thicket')!;
    const holdSpider = Array.from(hZone.monsters.values()).find((m) => m.templateId === 'briar_spider')!;
    for (const m of Array.from(hZone.monsters.values())) {
      if (m.id !== holdSpider.id) hZone.monsters.delete(m.id);
    }
    holdSpider.x = 15;
    holdSpider.y = 9;
    holdSpider.targetPlayerId = holdHero.id;
    holdSpider.threatTable.set(holdHero.id, 25);
    holdSpider.rangedHoldGround = null;
    holdHero.x = 8.5; // 6.5 tiles west
    holdHero.y = 9;
    for (let t = 1100; t <= 2600; t += 100) {
      holdSpiderWorld.tick(t);
    }
    expect(holdSpider.rangedHoldGround).toBe(true);
    expect(Math.hypot(holdSpider.x - 15, holdSpider.y - 9)).toBeLessThan(0.01);

    const advanceSpiderWorld = new GameWorld(new MemoryCharacterStore(), () => 0.9);
    const advHero = await advanceSpiderWorld.addPlayer('SpiderAdv', 'ranger', () => {});
    advHero.x = 42;
    advHero.y = 15;
    advanceSpiderWorld.handleMessage(advHero.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 950);
    advHero.x = 66;
    advHero.y = 22;
    advanceSpiderWorld.handleMessage(advHero.id, { type: 'use_portal', portalId: 'portal_meadows_briarwood' }, 1000);
    advanceSpiderWorld.tick(1050);
    const aZone = (advanceSpiderWorld as unknown as { zones: Map<string, { monsters: Map<string, MobDebug> }> }).zones.get('briarwood_thicket')!;
    const advSpider = Array.from(aZone.monsters.values()).find((m) => m.templateId === 'briar_spider')!;
    for (const m of Array.from(aZone.monsters.values())) {
      if (m.id !== advSpider.id) aZone.monsters.delete(m.id);
    }
    advSpider.x = 15;
    advSpider.y = 9;
    advSpider.targetPlayerId = advHero.id;
    advSpider.threatTable.set(advHero.id, 25);
    advSpider.rangedHoldGround = null;
    advHero.x = 8.5; // 6.5 tiles west -> spider advances only to comfortable preferredRange (4.6) and stops!
    advHero.y = 9;
    for (let t = 1100; t <= 3500; t += 100) {
      advanceSpiderWorld.tick(t);
    }
    expect(advSpider.rangedHoldGround).toBe(false);
    const finalSpiderDist = Math.hypot(advSpider.x - advHero.x, advSpider.y - advHero.y);
    expect(finalSpiderDist).toBeGreaterThanOrEqual(4.3);
    expect(finalSpiderDist).toBeLessThanOrEqual(4.9);
  });

  it('starts heroes as Beginner (Lv.1-9) with training weapons & starter abilities, advances to 1st Job (Knight/Wizard/Bowman) at Lv.10, and unlocks 2nd Job at Lv.30', async () => {
    expect(CLASS_DEFS.ranger.name).toBe('Bowman');
    expect(FIRST_JOB_UNLOCK_LEVEL).toBe(10);
    expect(SUBCLASS_UNLOCK_LEVEL).toBe(30);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const kMsgs: ServerMessage[] = [];
    const wMsgs: ServerMessage[] = [];
    const bMsgs: ServerMessage[] = [];

    const knight = await world.addPlayer('NoviceK', 'knight', (m) => kMsgs.push(m));
    const wizard = await world.addPlayer('NoviceW', 'wizard', (m) => wMsgs.push(m));
    const bowman = await world.addPlayer('NoviceB', 'ranger', (m) => bMsgs.push(m));

    // 1. All 3 classes start as Beginner (jobTier 0) with Wooden Stick / Toy Wand / Slingshot
    expect(getPlayerJobTier(knight)).toBe(0);
    expect(getPlayerJobDisplayName(knight)).toBe('Beginner');
    expect(knight.equipment.weapon?.templateId).toBe('wooden_stick');
    expect(knight.equipment.offhand).toBeUndefined();

    expect(getPlayerJobTier(wizard)).toBe(0);
    expect(getPlayerJobDisplayName(wizard)).toBe('Beginner');
    expect(wizard.equipment.weapon?.templateId).toBe('toy_wand');

    expect(getPlayerJobTier(bowman)).toBe(0);
    expect(getPlayerJobDisplayName(bowman)).toBe('Beginner');
    expect(bowman.equipment.weapon?.templateId).toBe('slingshot');

    // 2. Universal Beginner starter spells are bound on Bar 1 (Slot 2 open, Step in bottom-right Slot 4) and castable at Lv.1
    expect(bowman.actionBars?.[0]).toEqual(['beginner_pebble_toss', '', 'beginner_quick_patch', 'beginner_nimble_step', '']);
    const mpBefore = bowman.mp;
    world.handleMessage(bowman.id, { type: 'cast_spell', spellId: 'beginner_pebble_toss', aimX: 1, aimY: 0 }, 1000);
    expect(bowman.mp).toBeLessThan(mpBefore);

    // 3. Beginners CANNOT equip real 1st Job weapons/shields or cast 1st Job spells before Lv.10
    const realBow = createItemInstance('ashwood_bow', { id: 'real_bow_test', rarity: 'common' });
    bowman.inventory.push(realBow);
    bMsgs.length = 0;
    world.handleMessage(bowman.id, { type: 'equip_item', itemId: realBow.id }, 1100);
    expect(bowman.equipment.weapon?.templateId).toBe('slingshot');
    expect(bMsgs.some((m) => m.type === 'toast' && m.text.includes('Requires 1st Job (Bowman, Lv.10)'))).toBe(true);

    bMsgs.length = 0;
    world.handleMessage(bowman.id, { type: 'cast_spell', spellId: 'ranger_piercing_shot', aimX: 1, aimY: 0 }, 1200);
    expect(bMsgs.some((m) => m.type === 'toast' && m.text.includes('Requires 1st Job (Bowman, Lv.10)'))).toBe(true);

    // Cannot advance to 1st Job before Level 10
    bowman.level = 9;
    world.handleMessage(bowman.id, { type: 'advance_first_job' }, 1300);
    expect(getPlayerJobTier(bowman)).toBe(0);

    // 4. Advance to 1st Job at Lv.10 -> upgrades to Bowman, awards +2 SP, equips Ashwood Shortbow, unlocks 1st Job spells & stronger stats!
    bowman.level = 10;
    const beginnerStats = computePlayerStats(bowman);
    const spBefore = bowman.unspentSp ?? 0;
    world.handleMessage(bowman.id, { type: 'advance_first_job' }, 1400);

    expect(getPlayerJobTier(bowman)).toBe(1);
    expect(getPlayerJobDisplayName(bowman)).toBe('Bowman');
    expect(bowman.unspentSp).toBe(spBefore + 2);
    expect(bowman.equipment.weapon?.templateId).toBe('ashwood_bow');
    expect(bowman.actionBars?.[0]).toEqual(['ranger_piercing_shot', '', 'ranger_volley', 'ranger_dodge_roll', '']);
    const firstJobStats = computePlayerStats(bowman);
    expect(firstJobStats.attackPower).toBeGreaterThan(beginnerStats.attackPower);
    expect(firstJobStats.attackRange).toBeGreaterThan(beginnerStats.attackRange);

    // Knight 1st Job also awards Iron Runeblade + Oak Buckler
    knight.level = 10;
    world.handleMessage(knight.id, { type: 'advance_first_job' }, 1450);
    expect(knight.equipment.weapon?.templateId).toBe('iron_runeblade');
    expect(knight.equipment.offhand?.templateId).toBe('oak_buckler');
    expect(getPlayerJobDisplayName(knight)).toBe('Knight');

    // 5. Abilities cleanly partition into Starter (Beginner), 1st Job (Lv.10+), and 2nd Job (Lv.30+)
    expect(getBeginnerSpells().length).toBeGreaterThanOrEqual(4);
    expect(getBeginnerSpells().every((s) => (s.jobTier ?? 0) === 0)).toBe(true);
    const bow1st = getFirstJobSpellsForClass('ranger');
    expect(bow1st.length).toBeGreaterThanOrEqual(5);
    expect(bow1st.every((s) => s.jobTier === 1 && s.unlockLevel >= FIRST_JOB_UNLOCK_LEVEL)).toBe(true);
    const bow2ndAll = getSecondJobSpellsForClass('ranger', null);
    expect(bow2ndAll.length).toBe(6); // Previews both Marksman (3) & Shadow Warden (3) before choosing!
    expect(bow2ndAll.every((s) => s.jobTier === 2 && s.unlockLevel >= SUBCLASS_UNLOCK_LEVEL)).toBe(true);
  });

  it('provides OSRS-style Skill Unlock Guides for Fishing (rods, areas, catches, milestones) and all 12 skills sorted by level', () => {
    const fishing = getSkillGuide('fishing');
    expect(fishing.name).toBe('Fishing');
    expect(fishing.categories.map((c) => c.id)).toEqual(['all', 'rods', 'areas', 'catches', 'milestones']);

    const rods = fishing.entries.filter((e) => e.category === 'rods');
    expect(rods.map((r) => r.iconTemplateId)).toEqual([
      'small_cast_net',
      'wooden_fishing_pole',
      'willow_fly_rod',
      'riverwood_rod',
      'barbed_fishing_spear',
      'iron_harpoon',
      'starlight_rod',
      'starlight_fishing_rod',
      'obsidian_rod'
    ]);
    expect(rods.map((r) => r.level)).toEqual([1, 1, 10, 15, 28, 45, 55, 70, 120]);

    const areas = fishing.entries.filter((e) => e.category === 'areas');
    expect(areas.length).toBeGreaterThanOrEqual(5);
    expect(areas.some((a) => a.location?.includes('Mirrorlake Shores'))).toBe(true);
    expect(areas.some((a) => a.location?.includes('Starlight Cove'))).toBe(true);

    const catches = fishing.entries.filter((e) => e.category === 'catches');
    expect(catches.length).toBeGreaterThanOrEqual(5);
    expect(catches[0].level).toBe(1);

    // Every single one of the 12 skills has a valid level-sorted unlock guide
    const allKeys: SkillGuideKey[] = [
      'fishing',
      'woodcutting',
      'cooking',
      'mining',
      'smithing',
      'fletching',
      'crafting',
      'herblore',
      'runecrafting',
      'slayer',
      'wayfaring',
      'farming',
      'ranching',
      'combat',
      'defense'
    ];
    for (const key of allKeys) {
      const guide = getSkillGuide(key);
      expect(guide.entries.length, `${key} guide should have entries`).toBeGreaterThan(0);
      expect(guide.categories[0].id).toBe('all');
      for (let i = 1; i < guide.entries.length; i++) {
        expect(guide.entries[i].level).toBeGreaterThanOrEqual(guide.entries[i - 1].level);
      }
    }
  });

  it('immediately unaggros enemies when a player leaves a zone, walks them all the way back to spawn (even in empty zones), and prevents doorway re-aggro clumping', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('ZoneEscaper', 'knight', (m) => msgs.push(m));
    hero.hp = 600;
    hero.maxHp = 600;

    // Enter Whispering Meadows
    hero.x = 42;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    expect(hero.zoneId).toBe('meadows');
    world.tick(1050);

    type ReturnMobDebug = {
      id: string;
      templateId: string;
      x: number;
      y: number;
      homeX: number;
      homeY: number;
      targetPlayerId: string | null;
      tauntedById?: string | null;
      chargeState?: 'windup' | 'charging' | null;
      threatTable: Map<string, number>;
      returningToSpawn: boolean;
    };
    const meadows = (world as unknown as { zones: Map<string, { monsters: Map<string, ReturnMobDebug> }> }).zones.get('meadows')!;
    const boars = Array.from(meadows.monsters.values()).filter((m) => m.templateId === 'wild_boar');
    const skel = boars[0]!;
    const boar = boars[1]!;
    expect(skel && boar).toBeTruthy();
    for (const m of Array.from(meadows.monsters.values())) {
      if (m.id !== skel.id && m.id !== boar.id) meadows.monsters.delete(m.id);
    }

    // 1. Simulate both monsters having chased the hero all the way to the west entrance portal (x=3, y=22)
    skel.x = 3.2;
    skel.y = 22.0;
    skel.targetPlayerId = hero.id;
    skel.tauntedById = hero.id;
    skel.threatTable.set(hero.id, 120);

    boar.x = 3.8;
    boar.y = 22.4;
    boar.targetPlayerId = hero.id;
    boar.chargeState = 'charging';
    boar.threatTable.set(hero.id, 90);

    // Advance server tick clock to 2000ms right before exiting so subsequent 100ms ticks measure real 100ms walk steps
    world.tick(2000);
    skel.x = 3.2;
    skel.y = 22.0;
    boar.x = 3.8;
    boar.y = 22.4;

    // Hero exits Whispering Meadows back to Valenhold via west portal
    hero.x = 1.5;
    hero.y = 22.0;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_meadows_town' }, 2000);
    expect(hero.zoneId).toBe('valenhold');

    // IMMEDIATELY on leaving the zone, both monsters must unaggro, drop threat/taunt/charge, and start returning to spawn!
    expect(skel.targetPlayerId).toBeNull();
    expect(skel.tauntedById).toBeNull();
    expect(skel.threatTable.size).toBe(0);
    expect(skel.returningToSpawn).toBe(true);
    expect(boar.targetPlayerId).toBeNull();
    expect(boar.chargeState).toBeNull();
    expect(boar.threatTable.size).toBe(0);
    expect(boar.returningToSpawn).toBe(true);

    // 2. Even while Meadows has 0 players, server ticks smoothly walk BOTH monsters across Sunlit Brook all the way back to their exact spawn points!
    const skelStartDist = Math.hypot(skel.x - skel.homeX, skel.y - skel.homeY);
    expect(skelStartDist).toBeGreaterThan(4.0);
    let prevX = skel.x;
    let prevY = skel.y;
    let maxReturnStep = 0;
    for (let t = 2100; t <= 48_000; t += 100) {
      world.tick(t);
      const step = Math.hypot(skel.x - prevX, skel.y - prevY);
      if (step > maxReturnStep) maxReturnStep = step;
      prevX = skel.x;
      prevY = skel.y;
    }
    expect(maxReturnStep).toBeLessThanOrEqual(0.35); // Smooth walk, never teleporting!
    expect(Math.hypot(skel.x - skel.homeX, skel.y - skel.homeY)).toBeLessThanOrEqual(0.25);
    expect(Math.hypot(boar.x - boar.homeX, boar.y - boar.homeY)).toBeLessThanOrEqual(0.25);
    expect(skel.returningToSpawn).toBe(false);
    expect(boar.returningToSpawn).toBe(false);

    // 3. Exit & immediately re-enter while a monster is mid-return -> does NOT passively re-aggro at the portal doorway!
    hero.x = 42;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 49_000);
    expect(hero.zoneId).toBe('meadows');
    skel.x = 3.2;
    skel.y = 22.0;
    skel.targetPlayerId = hero.id;
    skel.threatTable.set(hero.id, 60);

    // Leave to Valenhold, wait only 800ms (still near entrance while walking back), then step right back in!
    hero.x = 1.5;
    hero.y = 22.0;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_meadows_town' }, 50_000);
    for (let t = 50_100; t <= 50_800; t += 100) world.tick(t);
    expect(skel.returningToSpawn).toBe(true);

    hero.x = 42;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 51_000);
    // Stand right beside the returning monster (within 1.5 tiles) -> stays unaggroed and finishes walking home!
    hero.x = Math.max(1.5, skel.x - 1.2);
    hero.y = skel.y;
    for (let t = 51_100; t <= 52_500; t += 100) {
      world.tick(t);
      expect(skel.targetPlayerId).toBeNull();
    }
    expect(Math.hypot(skel.x - skel.homeX, skel.y - skel.homeY)).toBeLessThan(Math.hypot(3.2 - skel.homeX, 22.0 - skel.homeY));

    // Deliberately attacking a returning monster still re-pulls its attention cleanly!
    hero.x = skel.x - 1.0;
    hero.y = skel.y;
    world.handleMessage(hero.id, { type: 'target', monsterId: skel.id, hold: false }, 52_600);
    world.tick(52_650);
    expect(skel.returningToSpawn).toBe(false);
    expect(skel.targetPlayerId).toBe(hero.id);

    // 4. Multi-player handoff: if Player A leaves the zone while Player B also holds threat, monster smoothly switches to Player B!
    const ally = await world.addPlayer('ZoneAlly', 'ranger', () => {});
    ally.hp = 600;
    ally.maxHp = 600;
    ally.x = 42;
    ally.y = 15;
    world.handleMessage(ally.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 53_000);
    ally.x = skel.x + 2.0;
    ally.y = skel.y;
    skel.threatTable.set(hero.id, 200);
    skel.threatTable.set(ally.id, 80);
    skel.targetPlayerId = hero.id;

    hero.x = 1.5;
    hero.y = 22.0;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_meadows_town' }, 54_000);
    expect(skel.threatTable.has(hero.id)).toBe(false);
    expect(skel.targetPlayerId).toBe(ally.id);
    expect(skel.returningToSpawn).toBe(false);
  });

  it('keeps monster aggro persistently across the entire zone until the player exits the zone, another player pulls aggro, or the monster dies', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.42);
    const runner = await world.addPlayer('KiteRunner', 'ranger', () => {});
    const tank = await world.addPlayer('AggroTank', 'knight', () => {});
    promoteToFirstJob(world, tank);
    runner.level = 40;
    tank.level = 40;
    runner.hp = runner.maxHp = 900;
    tank.hp = tank.maxHp = 900;

    runner.x = 21;
    runner.y = 30;
    world.handleMessage(runner.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 900);
    runner.x = 24;
    runner.y = 9;
    world.handleMessage(runner.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 1000);
    expect(runner.zoneId).toBe('sunken_catacombs');
    world.tick(1050);

    type PersistentMob = {
      id: string;
      templateId: string;
      x: number;
      y: number;
      homeX: number;
      homeY: number;
      hp: number;
      maxHp: number;
      targetPlayerId: string | null;
      threatTable: Map<string, number>;
      returningToSpawn: boolean;
    };
    const catacombs = (world as unknown as { zones: Map<string, { monsters: Map<string, PersistentMob> }> }).zones.get('sunken_catacombs')!;
    const skel = Array.from(catacombs.monsters.values()).find((m) => m.templateId === 'meadow_skeleton')!;
    expect(skel).toBeTruthy();
    for (const m of Array.from(catacombs.monsters.values())) {
      if (m.id !== skel.id) catacombs.monsters.delete(m.id);
    }

    // 1. Drag skeleton 10 tiles away from spawn AND move player 15+ tiles away across the zone:
    //    aggro must stay locked on KiteRunner without unaggroing or walking back to spawn!
    skel.x = 24;
    skel.y = 9;
    skel.hp = Math.floor(skel.maxHp * 0.4);
    skel.targetPlayerId = runner.id;
    skel.threatTable.set(runner.id, 150);
    runner.x = 2.5;
    runner.y = 9.5;

    for (let t = 1150; t <= 4150; t += 150) {
      world.tick(t);
    }
    expect(skel.targetPlayerId).toBe(runner.id);
    expect(skel.returningToSpawn).toBe(false);
    expect(skel.threatTable.has(runner.id)).toBe(true);

    // 2. Another player enters the zone and pulls aggro via Knight Provoking Taunt -> switches cleanly!
    tank.x = 21;
    tank.y = 30;
    world.handleMessage(tank.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 4180);
    tank.x = 24;
    tank.y = 9;
    world.handleMessage(tank.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 4200);
    tank.x = skel.x - 1.5;
    tank.y = skel.y;
    world.handleMessage(tank.id, { type: 'cast_spell', spellId: 'knight_mystic_taunt' }, 4250);
    world.tick(4300);
    expect(skel.targetPlayerId).toBe(tank.id);
    expect(skel.returningToSpawn).toBe(false);

    // 3. Both players exit the zone -> monster immediately unaggros, walks back to spawn & regenerates HP!
    const exitPortal = OVERWORLD_BLUEPRINTS.sunken_catacombs.map.portals.find((p) => p.targetZoneId === 'ruins')!;
    runner.x = exitPortal.x;
    runner.y = exitPortal.y;
    tank.x = exitPortal.x;
    tank.y = exitPortal.y;
    world.handleMessage(runner.id, { type: 'use_portal', portalId: exitPortal.id }, 4400);
    world.handleMessage(tank.id, { type: 'use_portal', portalId: exitPortal.id }, 4400);
    expect(skel.targetPlayerId).toBeNull();
    expect(skel.threatTable.size).toBe(0);
    expect(skel.returningToSpawn).toBe(true);

    const hpAfterExit = skel.hp;
    for (let t = 4500; t <= 18_000; t += 100) {
      world.tick(t);
      if (!skel.returningToSpawn) break;
    }
    expect(skel.returningToSpawn).toBe(false);
    expect(skel.hp).toBeGreaterThan(hpAfterExit);
    expect(skel.hp).toBe(skel.maxHp);
    expect(Math.hypot(skel.x - skel.homeX, skel.y - skel.homeY)).toBeLessThanOrEqual(0.25);

    // 4. Monster death clears aggro cleanly and respawns calm
    runner.x = 24;
    runner.y = 9;
    world.handleMessage(runner.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 18_100);
    skel.hp = 1;
    skel.targetPlayerId = runner.id;
    skel.threatTable.set(runner.id, 100);
    runner.x = skel.x - 1;
    runner.y = skel.y;
    world.handleMessage(runner.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 18_200);
    world.tick(18_250);
    world.handleMessage(runner.id, { type: 'attack_release' }, 18_260);
    expect(skel.hp).toBe(0);
    expect(skel.targetPlayerId).toBeNull();
    expect(skel.threatTable.size).toBe(0);
  });

  it('auto-uses skilling tools directly from Bag on interact_node without unequipping your combat weapon', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.35);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('QuickSkiller', 'knight', (m) => msgs.push(m));
    const pole = createItemInstance('wooden_fishing_pole', { id: 'bag_pole_1', rarity: 'common' });
    hero.inventory.push(pole);
    const origWeaponId = hero.equipment.weapon?.id;
    expect(origWeaponId).toBeTruthy();

    // Stand beside the Valenhold Village Pond fishing spot while still holding combat weapon
    hero.x = 10;
    hero.y = 25;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'fish_valenhold_pond' }, 1000);

    // Starts fishing immediately using the bag pole with a brief satchel draw beat, while keeping combat weapon equipped!
    const fishMsg = msgs.find((m): m is Extract<ServerMessage, { type: 'fishing_start' }> => m.type === 'fishing_start');
    expect(fishMsg).toBeTruthy();
    expect(fishMsg!.session.toolTemplateId).toBe('wooden_fishing_pole');
    expect(fishMsg!.session.fromBag).toBe(true);
    expect(hero.equipment.weapon?.id).toBe(origWeaponId);
    expect(hero.skillToolTemplateId).toBe('wooden_fishing_pole');
    expect(hero.skillToolDrawUntil).toBeGreaterThan(1000);
    expect(msgs.some((m) => m.type === 'tool_swap_prompt')).toBe(false);
  });

  it('houses Class Masters inside Arcane Tower, Knight Fortress & Archery Tower with class-matched Lv.10 & Lv.30 Job Trial Quests', async () => {
    const wizardTowerNpcs = INTERIOR_BLUEPRINTS.valenhold_wizard_tower.map.npcs;
    const knightFortressNpcs = INTERIOR_BLUEPRINTS.valenhold_knight_fortress.map.npcs;
    const archeryTowerNpcs = INTERIOR_BLUEPRINTS.valenhold_archery_tower.map.npcs;
    expect(knightFortressNpcs.some((n) => n.id === 'npc_instructor_knight' && n.role === 'job_instructor')).toBe(true);
    expect(wizardTowerNpcs.some((n) => n.id === 'npc_instructor_wizard' && n.role === 'job_instructor')).toBe(true);
    expect(archeryTowerNpcs.some((n) => n.id === 'npc_instructor_ranger' && n.role === 'job_instructor')).toBe(true);

    // Mid-to-late weapons fill Lv.15 Dunes & Lv.22 Frostpeak for all 3 classes + smoothed post-Lv.10 XP curve
    expect(ITEM_TEMPLATES.solaris_rod?.classRestriction).toBe('wizard');
    expect(ITEM_TEMPLATES.dune_recurve?.classRestriction).toBe('ranger');
    expect(ITEM_TEMPLATES.glacier_greatsword?.classRestriction).toBe('knight');
    expect(ITEM_TEMPLATES.ascendant_signet?.slot).toBe('ring');
    expect(xpForNextLevel(10)).toBe(9971);
    expect(xpForNextLevel(25)).toBeGreaterThan(25_000);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.3);
    const msgs: ServerMessage[] = [];
    const wiz = await world.addPlayer('TrialMage', 'wizard', (m) => msgs.push(m));
    wiz.level = 10;

    // Class-specific marker: Wizard sees 'available' ONLY on Archmage Selene, not Sir Gareth or Huntmaster Cael!
    expect(getNpcQuestMarker(wiz, 'npc_instructor_wizard')).toBe('available');
    expect(getNpcQuestMarker(wiz, 'npc_instructor_knight')).toBeNull();
    expect(getNpcQuestMarker(wiz, 'npc_instructor_ranger')).toBeNull();

    // Enter Archmage Selene's Arcane Tower from Valenhold Haven
    const wizardDoor = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find(
      (p) => p.id === 'portal_enter_valenhold_wizard_tower'
    )!;
    expect(wizardDoor).toBeTruthy();
    wiz.x = wizardDoor.x;
    wiz.y = wizardDoor.y;
    world.handleMessage(wiz.id, { type: 'use_portal', portalId: wizardDoor.id }, 500);
    expect(wiz.zoneId).toBe('valenhold_wizard_tower');

    // Stand beside Archmage Selene inside the Arcane Tower and accept 1st Job Trial
    const selene = wizardTowerNpcs.find((n) => n.id === 'npc_instructor_wizard')!;
    wiz.x = selene.x;
    wiz.y = selene.y + 1;
    world.handleMessage(
      wiz.id,
      { type: 'quest_dialogue_action', npcId: 'npc_instructor_wizard', action: 'accept_quest', questId: 'quest_first_job_trial' },
      1000
    );
    expect(getQuestStatus(wiz, 'quest_first_job_trial')).toBe('in_progress');

    // Fast-forward to final turn-in stage and turn in to Archmage Selene -> awards Rare Frostweave Spire & promotes Beginner to 1st Job Wizard!
    wiz.quests!.quest_first_job_trial.stage = 2;
    world.handleMessage(
      wiz.id,
      { type: 'quest_dialogue_action', npcId: 'npc_instructor_wizard', action: 'advance_quest', questId: 'quest_first_job_trial' },
      2000
    );
    expect(getQuestStatus(wiz, 'quest_first_job_trial')).toBe('completed');
    expect(getPlayerJobTier(wiz)).toBe(1);
    expect(
      (wiz.equipment.weapon?.templateId === 'frostweave_spire' && wiz.equipment.weapon?.rarity === 'rare') ||
        wiz.inventory.some((i) => i.templateId === 'frostweave_spire' && i.rarity === 'rare')
    ).toBe(true);

    // At Lv.25, 2nd Job Trial becomes available on Archmage Selene and awards Epic Ascendant Mastery Signet on turn-in
    wiz.level = 25;
    expect(getNpcQuestMarker(wiz, 'npc_instructor_wizard')).toBe('available');
    world.handleMessage(
      wiz.id,
      { type: 'quest_dialogue_action', npcId: 'npc_instructor_wizard', action: 'accept_quest', questId: 'quest_second_job_trial' },
      3000
    );
    wiz.quests!.quest_second_job_trial.stage = 2;
    world.handleMessage(
      wiz.id,
      { type: 'quest_dialogue_action', npcId: 'npc_instructor_wizard', action: 'advance_quest', questId: 'quest_second_job_trial' },
      4000
    );
    expect(getQuestStatus(wiz, 'quest_second_job_trial')).toBe('completed');
    expect(wiz.inventory.some((i) => i.templateId === 'ascendant_signet')).toBe(true);
  });

  it('supports Group Ready Checks that auto-launch PQs/Rifts/Trials when all accept, cancel on decline/timeout, and expose guildId on snapshots', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    const msgsA: ServerMessage[] = [];
    const msgsB: ServerMessage[] = [];
    const alice = await world.addPlayer('RcLeader', 'knight', (m) => msgsA.push(m));
    const bob = await world.addPlayer('RcMate', 'wizard', (m) => msgsB.push(m));
    alice.level = 20;
    bob.level = 20;
    alice.gold = 500;

    // Guild creation + snapshot exposes guildId for gold guildmate minimap dots
    world.handleMessage(alice.id, { type: 'guild_create', name: 'Ready Vanguard', tag: 'RDY' }, 1000);
    msgsB.length = 0;
    world.tick(1100);
    const stateMsg = msgsB.find((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state');
    const pubAlice = stateMsg?.snapshot.players.find((p) => p.id === alice.id);
    expect(pubAlice?.guildId).toBe(alice.guildId);

    // Form 2-player party
    world.handleMessage(alice.id, { type: 'party_create', name: 'Trial Squad' }, 1200);
    const partyId = alice.partyId!;
    world.handleMessage(bob.id, { type: 'party_join', partyId }, 1300);

    // 1. Start Ready Check for Endless Trial Arena -> Bob declines -> Ready Check cancels without teleporting!
    world.handleMessage(
      alice.id,
      { type: 'party_ready_check_start', activity: { kind: 'trial', label: 'Endless Trial Arena' } },
      2000
    );
    world.handleMessage(bob.id, { type: 'party_ready_check_respond', ready: false }, 2200);
    expect(alice.zoneId).toBe('valenhold');
    expect(bob.zoneId).toBe('valenhold');

    // 2. Start Ready Check for Endless Trial Arena -> Bob accepts -> BOTH heroes automatically launch into Trial Arena!
    world.handleMessage(
      alice.id,
      { type: 'party_ready_check_start', activity: { kind: 'trial', label: 'Endless Trial Arena' } },
      3000
    );
    world.handleMessage(bob.id, { type: 'party_ready_check_respond', ready: true }, 3300);
    expect(alice.zoneId.startsWith('trial_')).toBe(true);
    expect(bob.zoneId).toBe(alice.zoneId);
  });

  it('sorts Bag deterministically (compacting stacks), flags tools/Rare+ in Sell All safety summary, and protects them via lock_valuables', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('TidyPacker', 'knight', () => {});
    hero.inventory = [
      createItemInstance('bronze_bar', { id: 'bar_1', quantity: 2 }),
      createItemInstance('health_potion', { id: 'pot_1', quantity: 3 }),
      createItemInstance('valen_greatsword', { id: 'rare_sw', rarity: 'rare' }),
      createItemInstance('bronze_bar', { id: 'bar_2', quantity: 4 }),
      createItemInstance('iron_hatchet', { id: 'axe_1', rarity: 'common' }),
      createItemInstance('squire_hauberk', { id: 'common_arm', rarity: 'common' })
    ];

    // 1. Sell All safety summary identifies the unlocked skilling tool & Rare item
    const beforeLock = getBagSellAllSummary(hero);
    expect(beforeLock.toolCount).toBe(1);
    expect(beforeLock.rareOrHigherCount).toBe(1);
    expect(beforeLock.notableNames.length).toBeGreaterThanOrEqual(2);

    // 2. 1-tap Sort Bag compacts the split bronze_bar stacks (2 + 4 = 6) and orders Tools -> Equipment -> Consumables -> Materials
    world.handleMessage(hero.id, { type: 'sort_inventory' }, 1000);
    expect(hero.inventory.length).toBe(5);
    expect(hero.inventory[0].kind).toBe('tool');
    expect(hero.inventory[1].id).toBe('rare_sw');
    expect(hero.inventory[2].id).toBe('common_arm');
    expect(hero.inventory[3].kind).toBe('consumable');
    expect(hero.inventory[4].templateId).toBe('bronze_bar');
    expect(hero.inventory[4].quantity).toBe(6);

    // 3. lock_valuables locks tools & Rare+ gear while leaving common gear/materials unlocked for Sell All
    world.handleMessage(hero.id, { type: 'lock_valuables' }, 1200);
    expect(hero.inventory.find((i) => i.id === 'axe_1')?.locked).toBe(true);
    expect(hero.inventory.find((i) => i.id === 'rare_sw')?.locked).toBe(true);
    expect(hero.inventory.find((i) => i.id === 'common_arm')?.locked).toBeFalsy();

    const afterLock = getBagSellAllSummary(hero);
    expect(afterLock.toolCount).toBe(0);
    expect(afterLock.rareOrHigherCount).toBe(0);

    // Selling all at a town shop now sells only unlocked items while keeping locked Iron Hatchet & Rare Valenhold Longsword safe!
    hero.zoneId = 'valenhold';
    hero.x = 30;
    hero.y = 22;
    world.handleMessage(hero.id, { type: 'sell_all_bag' }, 1400);
    expect(hero.inventory.map((i) => i.id).sort()).toEqual(['axe_1', 'rare_sw']);
  });

  it('exposes targetPlayerName on monster snapshots and formats Option A inline aggro micro-tags for calm, self, ally & tank taunt states', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const kMsgs: ServerMessage[] = [];
    const wMsgs: ServerMessage[] = [];
    const knight = await world.addPlayer('TankGareth', 'knight', (m) => kMsgs.push(m));
    const wizard = await world.addPlayer('AggroWiz', 'wizard', (m) => wMsgs.push(m));
    promoteToFirstJob(world, knight);
    promoteToFirstJob(world, wizard);
    knight.level = 40;
    wizard.level = 40;
    knight.hp = knight.maxHp = 500;
    wizard.hp = wizard.maxHp = 500;

    knight.x = 21;
    knight.y = 30;
    wizard.x = 21;
    wizard.y = 30;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 900);
    world.handleMessage(wizard.id, { type: 'use_portal', portalId: 'portal_to_ruins' }, 900);
    knight.x = 24;
    knight.y = 9;
    wizard.x = 24;
    wizard.y = 9;
    world.handleMessage(knight.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 1000);
    world.handleMessage(wizard.id, { type: 'use_portal', portalId: 'portal_ruins_catacombs' }, 1000);
    world.tick(1050);

    type MonRef = { id: string; templateId: string; x: number; y: number };
    const catacombs = (world as unknown as { zones: Map<string, { monsters: Map<string, MonRef> }> }).zones.get('sunken_catacombs')!;
    const skel = Array.from(catacombs.monsters.values()).find((m) => m.templateId === 'meadow_skeleton')!;
    expect(skel).toBeTruthy();
    for (const m of Array.from(catacombs.monsters.values())) {
      if (m.id !== skel.id) catacombs.monsters.delete(m.id);
    }

    // 1. Calm monster: targetPlayerId/Name are null -> inline micro-tag stays hidden (null)
    wizard.x = skel.x + 6.0;
    wizard.y = skel.y;
    knight.x = skel.x - 6.0;
    knight.y = skel.y;
    wMsgs.length = 0;
    world.tick(1150);
    const calmSnap = [...wMsgs].reverse().find((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state')?.snapshot;
    const calmMon = calmSnap?.monsters.find((m) => m.id === skel.id);
    expect(calmMon?.targetPlayerId).toBeNull();
    expect(calmMon?.targetPlayerName).toBeNull();
    expect(getMonsterAggroBadge(calmMon!, wizard.id, calmSnap!.serverTime, calmSnap!.players)).toBeNull();

    // 2. Wizard pulls aggro with Arcane Bolt -> snapshot carries targetPlayerName='AggroWiz'
    wizard.x = skel.x + 3.8;
    knight.x = skel.x - 4.0;
    world.handleMessage(wizard.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: -1, aimY: 0 }, 1200);
    for (let t = 1250; t <= 1850; t += 50) {
      wMsgs.length = 0;
      world.tick(t);
    }
    const aggroSnap = [...wMsgs].reverse().find((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state')?.snapshot;
    const aggroMon = aggroSnap?.monsters.find((m) => m.id === skel.id);
    expect(aggroMon?.targetPlayerId).toBe(wizard.id);
    expect(aggroMon?.targetPlayerName).toBe('AggroWiz');

    expect(getMonsterAggroBadge(aggroMon!, wizard.id, aggroSnap!.serverTime, aggroSnap!.players)).toMatchObject({
      text: '🎯 You',
      tone: 'self',
      isSelf: true,
      isTaunted: false
    });
    expect(getMonsterAggroBadge(aggroMon!, knight.id, aggroSnap!.serverTime, aggroSnap!.players)).toMatchObject({
      text: '🎯 AggroWiz',
      tone: 'other',
      isSelf: false,
      isTaunted: false
    });

    // 3. Knight casts Provoking Taunt -> switches targetPlayerName to 'TankGareth' with taunt shield badge!
    wMsgs.length = 0;
    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_mystic_taunt' }, 2000);
    world.tick(2050);
    const tauntSnap = [...wMsgs].reverse().find((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state')?.snapshot;
    const tauntMon = tauntSnap?.monsters.find((m) => m.id === skel.id);
    expect(tauntMon?.targetPlayerId).toBe(knight.id);
    expect(tauntMon?.targetPlayerName).toBe('TankGareth');

    expect(getMonsterAggroBadge(tauntMon!, wizard.id, tauntSnap!.serverTime, tauntSnap!.players)).toMatchObject({
      text: '🛡 TankGareth',
      tone: 'taunt',
      isSelf: false,
      isTaunted: true
    });
    expect(getMonsterAggroBadge(tauntMon!, knight.id, tauntSnap!.serverTime, tauntSnap!.players)).toMatchObject({
      text: '🛡 You',
      tone: 'taunt',
      isSelf: true,
      isTaunted: true
    });

    // 4. Training dummies never show an aggro badge
    expect(
      getMonsterAggroBadge(
        {
          targetPlayerId: wizard.id,
          targetPlayerName: 'AggroWiz',
          isTrainingDummy: true
        },
        wizard.id,
        2050
      )
    ).toBeNull();
  });

  it('tracks Monster Bestiary kill counts, 0-100 progressive intel scaling (power level, weaknesses, drops & rates), mastery bonuses, and real combat affinity', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('BestiaryHunter', 'knight', (m) => msgs.push(m));
    promoteToFirstJob(world, hero);
    hero.level = 25;
    hero.hp = hero.maxHp = 800;

    expect(BESTIARY_MAX_KILLS).toBe(100);
    expect(BESTIARY_MILESTONES.map((m) => m.kills)).toEqual([10, 25, 50, 100]);
    expect(getBestiarySummary(hero).discoveredCount).toBe(0);
    expect(getBestiarySpeciesBonus(hero, 'emerald_slime')).toMatchObject({
      kills: 0,
      tier: 0,
      tierLabel: 'Unrecorded',
      goldMult: 1,
      dropMult: 1,
      nextKills: 10
    });

    // At 0 kills: strictly ZERO data unlocked (identity, power level, vitals, weaknesses, drops & rates all locked)
    const zeroSlime = getBestiaryEntries(hero).find((e) => e.templateId === 'emerald_slime')!;
    expect(zeroSlime.discovered).toBe(false);
    expect(zeroSlime.research).toMatchObject({
      kills: 0,
      pct: 0,
      hasIdentity: false,
      hasPowerLevel: false,
      hasVitals: false,
      hasWeaknesses: false,
      hasDropsStarted: false,
      hasBehavior: false,
      hasRatesStarted: false,
      isComplete: false,
      revealedDropItems: 0,
      revealedDropRates: 0
    });
    expect(zeroSlime.drops.every((d) => !d.itemRevealed && !d.rateRevealed)).toBe(true);

    // Enter Meadows and defeat an Emerald Slime to unlock Stage 1 (Identity & Habitat only)
    hero.x = 42;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    type MonRef = { id: string; templateId: string; x: number; y: number; hp: number };
    const meadows = (world as unknown as { zones: Map<string, { monsters: Map<string, MonRef> }> }).zones.get('meadows')!;
    const slime = Array.from(meadows.monsters.values()).find((m) => m.templateId === 'emerald_slime')!;
    expect(slime).toBeTruthy();
    slime.hp = 1;
    hero.x = slime.x - 1;
    hero.y = slime.y;
    world.handleMessage(hero.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 1100);
    world.tick(1150);
    world.handleMessage(hero.id, { type: 'attack_release' }, 1160);

    expect(hero.bestiaryKills?.emerald_slime).toBe(1);
    const afterOne = getBestiarySummary(hero);
    expect(afterOne.discoveredCount).toBe(1);
    expect(afterOne.totalKills).toBe(1);
    const oneSlime = getBestiaryEntries(hero).find((e) => e.templateId === 'emerald_slime')!;
    expect(oneSlime.research.hasIdentity).toBe(true);
    expect(oneSlime.research.hasPowerLevel).toBe(false);
    expect(oneSlime.research.hasVitals).toBe(false);
    expect(oneSlime.research.hasWeaknesses).toBe(false);
    expect(oneSlime.research.revealedDropItems).toBe(0);

    // 5 kills unlocks Power Level & XP/Gold; 10 kills unlocks Vitals + Tracker (+3% Gold)
    hero.bestiaryKills = { emerald_slime: 5 };
    const fiveSlime = getBestiaryEntries(hero).find((e) => e.templateId === 'emerald_slime')!;
    expect(fiveSlime.research.hasPowerLevel).toBe(true);
    expect(fiveSlime.powerLevel).toBeGreaterThan(10);
    expect(fiveSlime.research.hasVitals).toBe(false);

    hero.bestiaryKills = { emerald_slime: 10 };
    expect(getBestiarySpeciesBonus(hero, 'emerald_slime')).toMatchObject({
      tier: 1,
      tierLabel: 'Tracker',
      goldMult: 1.03,
      dropMult: 1,
      nextKills: 25
    });
    const tenSlime = getBestiaryEntries(hero).find((e) => e.templateId === 'emerald_slime')!;
    expect(tenSlime.research.hasVitals).toBe(true);
    expect(tenSlime.research.hasWeaknesses).toBe(false);

    // 20 kills unlocks Weaknesses & Resistances (and real combat affinity checks match!)
    hero.bestiaryKills = { emerald_slime: 20 };
    const twentySlime = getBestiaryEntries(hero).find((e) => e.templateId === 'emerald_slime')!;
    expect(twentySlime.research.hasWeaknesses).toBe(true);
    expect(twentySlime.weaknessProfile.weaknesses).toContain('fire');
    expect(twentySlime.research.hasDropsStarted).toBe(false);
    const fireTags = getAttackAffinityTags({ classId: 'wizard', actionKey: 'basic_wizard_firebolt' });
    expect(evaluateMonsterDamageAffinity('emerald_slime', fireTags)).toMatchObject({ mult: 1.15, outcome: 'weak' });
    expect(evaluateMonsterDamageAffinity('ember_imp', fireTags)).toMatchObject({ mult: 0.9, outcome: 'resist' });

    // 25 kills starts progressive Drop Item cataloging + Hunter (+5% Gold, +5% Drops); rates still uncalibrated
    hero.bestiaryKills = { emerald_slime: 25 };
    expect(getBestiarySpeciesBonus(hero, 'emerald_slime')).toMatchObject({
      tier: 2,
      tierLabel: 'Hunter',
      goldMult: 1.05,
      dropMult: 1.05,
      nextKills: 50
    });
    const twentyFiveSlime = getBestiaryEntries(hero).find((e) => e.templateId === 'emerald_slime')!;
    expect(twentyFiveSlime.research.revealedDropItems).toBeGreaterThan(0);
    expect(twentyFiveSlime.research.revealedDropItems).toBeLessThan(twentyFiveSlime.drops.length);
    expect(twentyFiveSlime.research.revealedDropRates).toBe(0);

    // 50 kills unlocks Behavior, Slayer (+8% Gold, +10% Drops), and starts calibrating exact drop % rates
    hero.bestiaryKills = { emerald_slime: 50 };
    expect(getBestiarySpeciesBonus(hero, 'emerald_slime')).toMatchObject({
      tier: 3,
      tierLabel: 'Slayer',
      goldMult: 1.08,
      dropMult: 1.1,
      nextKills: 100
    });
    const fiftySlime = getBestiaryEntries(hero).find((e) => e.templateId === 'emerald_slime')!;
    expect(fiftySlime.research.hasBehavior).toBe(true);
    expect(fiftySlime.research.revealedDropItems).toBeGreaterThan(twentyFiveSlime.research.revealedDropItems);
    expect(fiftySlime.research.revealedDropRates).toBeGreaterThan(0);
    expect(fiftySlime.research.revealedDropRates).toBeLessThan(fiftySlime.drops.length);
    expect(getBestiarySummary(hero).masteredCount).toBe(0);

    // 100 kills = 100% Complete Archive + Master (+10% Gold, +12% Drops) + every single item & exact % rate unlocked
    hero.bestiaryKills = { emerald_slime: 100 };
    expect(getBestiarySpeciesBonus(hero, 'emerald_slime')).toMatchObject({
      tier: 4,
      tierLabel: 'Master',
      goldMult: 1.1,
      dropMult: 1.12,
      nextKills: null
    });
    expect(getBestiarySummary(hero).masteredCount).toBe(1);

    // Drop codex entries exclude training dummies & reflect collectionLog obtained flags
    hero.collectionLog = { health_potion: 1 };
    const entries = getBestiaryEntries(hero);
    expect(entries.some((e) => e.templateId === 'training_dummy')).toBe(false);
    const slimeEntry = entries.find((e) => e.templateId === 'emerald_slime')!;
    expect(slimeEntry.discovered).toBe(true);
    expect(slimeEntry.research.isComplete).toBe(true);
    expect(slimeEntry.research.pct).toBe(100);
    expect(slimeEntry.drops.length).toBeGreaterThan(0);
    expect(slimeEntry.drops.every((d) => d.itemRevealed && d.rateRevealed)).toBe(true);
    expect(entries.some((e) => e.primaryZoneTag === 'obsidian_caldera')).toBe(true);
  });

  it('connects Obsidian Caldera (Lv.30+ Endgame Zone) off Glacier Ridge with obsidian signposts, 2nd Job gear, and Ignis World Boss', async () => {
    const calderaBp = OVERWORLD_BLUEPRINTS.obsidian_caldera;
    expect(calderaBp).toBeTruthy();
    expect(calderaBp.map.id).toBe('obsidian_caldera');
    expect(calderaBp.map.isSafeZone).toBe(false);
    expect(getZoneSignpostTheme(calderaBp.map)).toBe('obsidian');
    expect(WORLD_MAP_ZONE_MAP.obsidian_caldera).toBeTruthy();
    expect(OVERWORLD_BLUEPRINTS.glacier_ridge.map.portals.some((p) => p.targetZoneId === 'obsidian_caldera')).toBe(true);

    // Verify 4 Caldera monsters + Ignis Caldera Sovereign in World Boss rotation
    expect(MONSTER_TEMPLATES.caldera_magma_hound.level).toBeGreaterThanOrEqual(30);
    expect(MONSTER_TEMPLATES.caldera_ash_sentinel.level).toBeGreaterThanOrEqual(30);
    expect(MONSTER_TEMPLATES.caldera_pyro_acolyte.level).toBeGreaterThanOrEqual(30);
    expect(MONSTER_TEMPLATES.caldera_infernal_behemoth.isBoss).toBe(true);
    expect(WORLD_BOSS_ROTATION.some((wb) => wb.templateId === 'wb_caldera_wyrm' && wb.zoneId === 'obsidian_caldera')).toBe(true);

    // Verify Lv.30+ 2nd Job Caldera equipment tier
    for (const id of ['caldera_sunblade', 'caldera_emberstaff', 'caldera_ashbow', 'caldera_obsidian_plate', 'caldera_magma_band']) {
      expect(ITEM_TEMPLATES[id]).toBeTruthy();
      expect(ITEM_TEMPLATES[id].minLevel).toBeGreaterThanOrEqual(30);
      expect(ITEM_TEMPLATES[id].requiredJobTier).toBe(2);
    }

    // Walk hero through Glacier Ridge -> Obsidian Caldera portal and back
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('CalderaScout', 'wizard', (m) => msgs.push(m));
    hero.zoneId = 'glacier_ridge';
    const eastPortal = OVERWORLD_BLUEPRINTS.glacier_ridge.map.portals.find((p) => p.id === 'portal_glacier_caldera')!;
    expect(eastPortal).toBeTruthy();
    hero.x = eastPortal.x;
    hero.y = eastPortal.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: eastPortal.id }, 1000);
    expect(hero.zoneId).toBe('obsidian_caldera');
    expect(isTileWalkable(calderaBp.map, Math.floor(hero.x), Math.floor(hero.y))).toBe(true);

    const backPortal = calderaBp.map.portals.find((p) => p.targetZoneId === 'glacier_ridge')!;
    expect(backPortal).toBeTruthy();
    hero.x = backPortal.x;
    hero.y = backPortal.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: backPortal.id }, 1200);
    expect(hero.zoneId).toBe('glacier_ridge');
  });

  it('supports Bank Vault Auto-Sort, Quick-Stack (respecting locked items), and Guild-expanded Vault slots (60 -> 70 -> 80)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('VaultKeeper', 'knight', (m) => msgs.push(m));

    // Guild-expanded Bank Vault capacity
    expect(getPlayerMaxBankSlots(hero)).toBe(60);
    hero.guildLevel = 4;
    expect(getPlayerMaxBankSlots(hero)).toBe(70);
    hero.guildLevel = 8;
    expect(getPlayerMaxBankSlots(hero)).toBe(80);

    // Seed unsorted Bank Vault stacks
    hero.bank = [
      createItemInstance('oak_log', { id: 'b_log', quantity: 5 }),
      createItemInstance('valen_greatsword', { id: 'b_sword', rarity: 'epic' }),
      createItemInstance('health_potion', { id: 'b_pot', quantity: 3 })
    ];
    // Put matching unlocked + locked stacks + non-matching stack in Bag
    const lockedLog = createItemInstance('oak_log', { id: 'inv_log_locked', quantity: 2 });
    lockedLog.locked = true;
    hero.inventory = [
      createItemInstance('oak_log', { id: 'inv_log_unlocked', quantity: 4 }),
      lockedLog,
      createItemInstance('health_potion', { id: 'inv_pot', quantity: 5 }),
      createItemInstance('iron_ore', { id: 'inv_ore_unmatched', quantity: 3 })
    ];

    // Enter Valenhold Royal Bank beside Vaultkeeper Cedric before quick-stacking & sorting!
    hero.x = 9;
    hero.y = 12;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_enter_valenhold_bank' }, 900);
    expect(hero.zoneId).toBe('valenhold_bank');
    hero.x = 8;
    hero.y = 6;

    // Quick-Stack moves ONLY unlocked matching stacks (oak_log +4, health_potion +5) into Bank
    world.handleMessage(hero.id, { type: 'bank_quick_stack' }, 1000);
    expect(hero.bank.find((i) => i.templateId === 'oak_log')?.quantity).toBe(9);
    expect(hero.bank.find((i) => i.templateId === 'health_potion')?.quantity).toBe(8);
    expect(hero.inventory.map((i) => i.id).sort()).toEqual(['inv_log_locked', 'inv_ore_unmatched']);

    // Bank Sort deterministically orders equipment before consumables & materials
    world.handleMessage(hero.id, { type: 'bank_sort' }, 1100);
    expect(hero.bank[0].templateId).toBe('valen_greatsword');
  });

  it('supports Character Customizer (hair/cloak dyes & earned titles), Mira Royal Stylist NPC, and PublicPlayer/Inspect cosmetic snapshots', async () => {
    const stylistNpc = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_stylist');
    expect(stylistNpc).toBeTruthy();
    expect(stylistNpc?.role).toBe('stylist');
    expect(HAIR_STYLE_OPTIONS.length).toBeGreaterThanOrEqual(4);
    expect(HAIR_COLOR_OPTIONS.length).toBeGreaterThanOrEqual(8);
    expect(CLOAK_DYE_OPTIONS.length).toBeGreaterThanOrEqual(8);
    expect(PLAYER_TITLES.length).toBeGreaterThanOrEqual(10);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgsA: ServerMessage[] = [];
    const msgsB: ServerMessage[] = [];
    const heroA = await world.addPlayer('StylishHero', 'ranger', (m) => msgsA.push(m));
    const heroB = await world.addPlayer('ObserverHero', 'knight', (m) => msgsB.push(m));

    // Default unlocked title includes valenhold_recruit, NOT ascendant_master
    expect(getUnlockedTitleIds(heroA)).toContain('valenhold_recruit');
    expect(getUnlockedTitleIds(heroA)).not.toContain('ascendant_master');

    // Invalid colors & locked titles are sanitized out safely
    const sanitizedInvalid = sanitizeCosmeticsUpdate(heroA, {
      hairStyle: 'spiky',
      hairColor: '#notacolor',
      cloakTint: '#dc2626',
      titleId: 'ascendant_master'
    });
    expect(sanitizedInvalid.hairStyle).toBe('spiky');
    expect(sanitizedInvalid.hairColor).toBeUndefined();
    expect(sanitizedInvalid.cloakTint).toBe('#dc2626');
    expect(sanitizedInvalid.titleId).toBeUndefined();

    // Valid set_cosmetics persists & broadcasts in PublicPlayer snapshot and Inspect snapshot
    world.handleMessage(
      heroA.id,
      {
        type: 'set_cosmetics',
        hairStyle: 'long',
        hairColor: '#e2b64c',
        cloakTint: '#2563eb',
        titleId: 'valenhold_recruit'
      },
      1000
    );
    expect(heroA.cosmetics).toEqual({
      hairStyle: 'long',
      hairColor: '#e2b64c',
      cloakTint: '#2563eb',
      titleId: 'valenhold_recruit'
    });
    expect(getEquippedTitleDef(heroA)?.label).toBe('Valenhold Recruit');

    msgsB.length = 0;
    world.tick(1100);
    const stateSnap = [...msgsB].reverse().find((m): m is Extract<ServerMessage, { type: 'state' }> => m.type === 'state')?.snapshot;
    const pubA = stateSnap?.players.find((p) => p.id === heroA.id);
    expect(pubA?.cosmetics?.hairStyle).toBe('long');
    expect(pubA?.titleLabel).toBe('Valenhold Recruit');

    msgsB.length = 0;
    world.handleMessage(heroB.id, { type: 'inspect_player', targetId: heroA.id }, 1150);
    const inspectMsg = msgsB.find((m): m is Extract<ServerMessage, { type: 'player_inspect' }> => m.type === 'player_inspect');
    expect(inspectMsg?.snapshot.cosmetics?.cloakTint).toBe('#2563eb');
    expect(inspectMsg?.snapshot.titleLabel).toBe('Valenhold Recruit');
  });

  it('runs Friendly 1v1 PvP Duels in Valenhold Haven with 3s countdown, non-lethal 1 HP win, instant full heal, W/L record, and Gladiator title', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgsA: ServerMessage[] = [];
    const msgsB: ServerMessage[] = [];
    const duelistA = await world.addPlayer('SparringKnight', 'knight', (m) => msgsA.push(m));
    const duelistB = await world.addPlayer('SparringMage', 'wizard', (m) => msgsB.push(m));
    promoteToFirstJob(world, duelistA);
    promoteToFirstJob(world, duelistB);
    duelistA.level = 15;
    duelistB.level = 15;

    // Duels are rejected outside Valenhold Haven
    duelistA.zoneId = 'meadows';
    msgsA.length = 0;
    world.handleMessage(duelistA.id, { type: 'duel_request', targetPlayerId: duelistB.id }, 1000);
    expect(msgsA.some((m) => m.type === 'toast' && m.text.includes('Valenhold'))).toBe(true);

    // Return to Valenhold Haven and start a friendly duel
    duelistA.zoneId = 'valenhold';
    duelistA.x = 12;
    duelistA.y = 10;
    duelistB.x = 13;
    duelistB.y = 10;
    msgsA.length = 0;
    msgsB.length = 0;
    world.handleMessage(duelistA.id, { type: 'duel_request', targetPlayerId: duelistB.id }, 1100);
    expect(msgsB.some((m) => m.type === 'duel_invite' && m.requesterId === duelistA.id)).toBe(true);

    world.handleMessage(duelistB.id, { type: 'duel_respond', requesterId: duelistA.id, accept: true }, 1200);
    expect(duelistA.activeDuelOpponentId).toBe(duelistB.id);
    expect(duelistB.activeDuelOpponentId).toBe(duelistA.id);
    expect(msgsA.some((m) => m.type === 'duel_state' && m.active && m.phase === 'countdown')).toBe(true);

    // Advance past 3s countdown -> transitions to 'fighting'
    world.tick(4300);
    expect(msgsA.some((m) => m.type === 'duel_state' && m.active && m.phase === 'fighting')).toBe(true);

    // Drop defender low and land melee hit -> non-lethal win, full heal, 1W/1L recorded, Gladiator title unlocked!
    duelistB.hp = 5;
    world.handleMessage(duelistA.id, { type: 'attack_aim', aimX: 1, aimY: 0, active: true }, 4400);
    world.tick(4450);
    world.handleMessage(duelistA.id, { type: 'attack_release' }, 4460);

    expect(duelistA.activeDuelOpponentId).toBeNull();
    expect(duelistB.activeDuelOpponentId).toBeNull();
    expect(duelistA.duelWins).toBe(1);
    expect(duelistB.duelLosses).toBe(1);
    expect(duelistB.hp).toBe(duelistB.maxHp);
    expect(duelistA.hp).toBe(duelistA.maxHp);
    expect(getUnlockedTitleIds(duelistA)).toContain('gladiator');
    expect(msgsA.some((m) => m.type === 'duel_state' && !m.active && m.winnerName === 'SparringKnight')).toBe(true);

    // Test duel_forfeit cleanly awards win to opponent
    world.handleMessage(duelistA.id, { type: 'duel_request', targetPlayerId: duelistB.id }, 5000);
    world.handleMessage(duelistB.id, { type: 'duel_respond', requesterId: duelistA.id, accept: true }, 5100);
    world.handleMessage(duelistA.id, { type: 'duel_forfeit' }, 5200);
    expect(duelistB.duelWins).toBe(1);
    expect(duelistA.duelLosses).toBe(1);
  });

  it('supports Auto-Gold Pickup, Loot Rarity Filter, Guild Perks Lv.1-10, Cooperative Milestones, and Lv.10 Sovereign Banner', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('LootGuildHero', 'knight', (m) => msgs.push(m));
    hero.gold = 500;

    // 1. Loot rarity filter helper & Auto-Gold Pickup toggle
    expect(meetsLootRarityFilter('common', 'rare')).toBe(false);
    expect(meetsLootRarityFilter('rare', 'rare')).toBe(true);
    expect(meetsLootRarityFilter('mythic', 'epic')).toBe(true);

    type LootBagRef = { id: string; x: number; y: number; gold: number; item?: ReturnType<typeof createItemInstance>; createdAt: number };
    const valZone = (world as unknown as { zones: Map<string, { loot: Map<string, LootBagRef> }> }).zones.get('valenhold')!;

    // With autoGoldPickup OFF, nearby pure gold stays on the ground
    world.handleMessage(hero.id, { type: 'set_loot_settings', autoGoldPickup: false, minLootRarity: 'rare' }, 1000);
    expect(hero.lootSettings).toEqual({ autoGoldPickup: false, minLootRarity: 'rare' });
    valZone.loot.set('gold_drop_1', { id: 'gold_drop_1', x: hero.x + 1.0, y: hero.y, gold: 45, createdAt: 1000 });
    valZone.loot.set('common_drop_1', {
      id: 'common_drop_1',
      x: hero.x + 0.4,
      y: hero.y,
      gold: 0,
      item: createItemInstance('valen_greatsword', { id: 'rd_1', rarity: 'common' }),
      createdAt: 1000
    });
    const goldBefore = hero.gold;
    world.tick(1100);
    expect(hero.gold).toBe(goldBefore);
    expect(valZone.loot.has('gold_drop_1')).toBe(true);

    // Adjacent manual pickup filters out common item when minLootRarity='rare'
    world.handleMessage(hero.id, { type: 'pickup_loot' }, 1150);
    expect(hero.inventory.some((i) => i.id === 'rd_1')).toBe(false);

    // Turn autoGoldPickup ON -> automatically vacuums pure gold within 1.5 tiles (and leaves gold at 2.0 tiles on the ground!)
    valZone.loot.set('gold_drop_far', { id: 'gold_drop_far', x: hero.x + 2.0, y: hero.y, gold: 30, createdAt: 1000 });
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'set_loot_settings', autoGoldPickup: true, minLootRarity: 'rare' }, 1200);
    world.tick(1250);
    expect(hero.gold).toBe(goldBefore + 45);
    expect(valZone.loot.has('gold_drop_1')).toBe(false);
    expect(valZone.loot.has('gold_drop_far')).toBe(true);
    const goldPickupEvt = msgs
      .flatMap((m) => (m.type === 'effects' ? m.events : []))
      .find((e) => e.kind === 'gold_pickup');
    expect(goldPickupEvt).toBeTruthy();
    expect(goldPickupEvt?.targetPlayerId).toBe(hero.id);
    expect(goldPickupEvt?.value).toBe(45);

    // 2. Guild Perks Lv.1–10 bonuses
    expect(GUILD_PERKS).toHaveLength(10);
    const lv10 = computeGuildBonuses(10);
    expect(lv10.bonusBankSlots).toBe(20);
    expect(lv10.travelCooldownReduction).toBeCloseTo(0.35, 3);
    expect(lv10.dropLuckBonus).toBeCloseTo(0.1, 3);
    expect(lv10.forgeBonus).toBeCloseTo(0.05, 3);
    expect(lv10.attackFlat).toBe(16);
    expect(lv10.maxHpFlat).toBe(100);
    expect(lv10.unlocksBanner).toBe(true);

    // 3. Create Guild, verify Cooperative Milestone reward & Lv.10 Sovereign Banner aura
    world.handleMessage(
      hero.id,
      { type: 'guild_create', name: 'Caldera Vanguard', tag: 'CLD', emblem: 'flame', color: '#f97316' },
      1300
    );
    expect(hero.guildId).toBeTruthy();

    // Test cooperative milestone progress via internal world guild state + recordGuildMilestone
    type GuildRef = {
      id: string;
      level: number;
      xp: number;
      milestones?: { monstersSlain: number; resourcesGathered: number; questsCompleted: number; claimedIds: string[] };
    };
    const guildsMap = (world as unknown as { guilds: Map<string, GuildRef> }).guilds;
    const guild = guildsMap.get(hero.guildId!)!;
    const slayGoal = GUILD_MILESTONE_DEFS.find((m) => m.id === 'guild_slay_25')!;
    guild.milestones = { monstersSlain: slayGoal.goal - 1, resourcesGathered: 0, questsCompleted: 0, claimedIds: [] };
    const xpBeforeMilestone = guild.xp;
    const spHero = (world as unknown as { players: Map<string, unknown> }).players.get(hero.id)!;
    (world as unknown as { recordGuildMilestone: (sp: unknown, stat: 'monstersSlain', amt: number, now: number) => void }).recordGuildMilestone(
      spHero,
      'monstersSlain',
      1,
      1400
    );
    expect(guild.milestones.claimedIds).toContain('guild_slay_25');
    expect(guild.xp + (guild.level - 1) * 250).toBeGreaterThan(xpBeforeMilestone);

    // Banner is locked below Lv.10, then activates +10% XP/Gold Sovereign Banner buff at Lv.10!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'guild_activate_banner' }, 1500);
    expect(hero.buffs.some((b) => b.id === 'guild_sovereign_banner')).toBe(false);

    guild.level = 10;
    hero.guildLevel = 10;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'guild_activate_banner' }, 1600);
    expect(hero.buffs.some((b) => b.id === 'guild_sovereign_banner')).toBe(true);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Sovereign Banner'))).toBe(true);
  });

  it('enforces relaxed overworld density (2-3 enemy types per zone), moves skeletons to Sunken Catacombs, connects all 7 new combat zones, keeps PQ dungeons high-density, and lengthens leveling', async () => {
    const allCombatZones = [
      'meadows',
      'sunbrook_crossing',
      'ironpeak_depths',
      'briarwood_thicket',
      'blightwood_glade',
      'goblin_outpost',
      'sunken_catacombs',
      'ruins',
      'ashen_citadel',
      'sunscorched_dunes',
      'mirage_canyon',
      'frostpeak_summit',
      'glacier_ridge',
      'obsidian_caldera',
      'caldera_core'
    ] as const;

    // 1. Every overworld combat zone has relaxed density scaled to map area, 2-3 distinct enemy types, and a World Map entry
    for (const zoneId of allCombatZones) {
      const bp = OVERWORLD_BLUEPRINTS[zoneId];
      expect(bp, `Missing blueprint ${zoneId}`).toBeTruthy();
      expect(WORLD_MAP_ZONE_MAP[zoneId], `Missing World Map entry ${zoneId}`).toBeTruthy();
      const area = bp.map.width * bp.map.height;
      const maxSpawns = area >= 2000 ? 24 : area >= 1000 ? 18 : 7;
      expect(bp.spawns.length, `${zoneId} spawn density`).toBeGreaterThanOrEqual(6);
      expect(bp.spawns.length, `${zoneId} spawn density`).toBeLessThanOrEqual(maxSpawns);
      const species = new Set(bp.spawns.map((s) => s.templateId));
      expect(species.size, `${zoneId} species variety`).toBeGreaterThanOrEqual(2);
      expect(species.size, `${zoneId} species variety`).toBeLessThanOrEqual(3);
    }

    // 2. Whispering Meadows (exploration-scale 68x46 starter zone) has ZERO skeletons and 20 grouped mobs (10 Slimes + 10 Boars)
    const meadowSpecies = new Set(OVERWORLD_BLUEPRINTS.meadows.spawns.map((s) => s.templateId));
    expect(OVERWORLD_BLUEPRINTS.meadows.spawns.length).toBe(20);
    expect(meadowSpecies.has('meadow_skeleton')).toBe(false);
    expect(meadowSpecies.has('crypt_skeleton')).toBe(false);
    expect(meadowSpecies.has('bone_archer')).toBe(false);
    expect(meadowSpecies.has('emerald_slime')).toBe(true);
    expect(meadowSpecies.has('wild_boar')).toBe(true);

    // 3. Sunken Catacombs is the dedicated Skeleton Dungeon ('bone' signposts) housing all 3 skeleton types
    expect(getZoneSignpostTheme(OVERWORLD_BLUEPRINTS.sunken_catacombs.map)).toBe('bone');
    const catacombSpecies = new Set(OVERWORLD_BLUEPRINTS.sunken_catacombs.spawns.map((s) => s.templateId));
    expect(catacombSpecies).toEqual(new Set(['meadow_skeleton', 'crypt_skeleton', 'bone_archer']));

    // 4. All 21 overworld zones exist on the World Map with non-overlapping coordinates
    expect(Object.keys(OVERWORLD_BLUEPRINTS).length).toBe(21);
    expect(WORLD_MAP_ZONES.length).toBe(21);

    // 5. Cooperative Party Quest Dungeons retain higher enemy density (>= 8 Stage 1 spawns) for multi-player groups
    for (const pq of Object.values(PQ_DEFINITIONS)) {
      const stage1 = pq.stages[0];
      expect(stage1, `${pq.id} stage 1`).toBeTruthy();
      expect(stage1.spawns.length, `${pq.id} Stage 1 density`).toBeGreaterThanOrEqual(8);
    }

    // 6. Longer RPG leveling curve: Lv.1->2 requires 300 XP, Lv.10->11 > 9,000 XP, strictly monotonic, and updates saved heroes
    expect(xpForNextLevel(1)).toBe(300);
    expect(xpForNextLevel(5)).toBeGreaterThan(3000);
    expect(xpForNextLevel(10)).toBeGreaterThan(9000);
    for (let lv = 1; lv < 50; lv++) {
      expect(xpForNextLevel(lv + 1)).toBeGreaterThan(xpForNextLevel(lv));
    }

    // 7. Seamless end-to-end overworld traversal through both simplified combat progression branches!
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const explorer = await world.addPlayer('RealmWalker', 'knight', () => {});
    const legacyLoaded = normalizeLoadedPlayer({
      ...structuredClone(explorer),
      level: 4,
      xp: 0,
      xpToNext: 120
    });
    expect(legacyLoaded.xpToNext).toBe(xpForNextLevel(4));

    const desertBranch: Array<{ portalId: string; expectedZone: string }> = [
      { portalId: 'portal_to_meadows', expectedZone: 'meadows' },
      { portalId: 'portal_meadows_briarwood', expectedZone: 'briarwood_thicket' },
      { portalId: 'portal_briarwood_goblin', expectedZone: 'goblin_outpost' },
      { portalId: 'portal_goblin_catacombs', expectedZone: 'sunken_catacombs' },
      { portalId: 'portal_catacombs_ruins', expectedZone: 'ruins' },
      { portalId: 'portal_ruins_citadel', expectedZone: 'ashen_citadel' },
      { portalId: 'portal_citadel_dunes', expectedZone: 'sunscorched_dunes' },
      { portalId: 'portal_dunes_mirage', expectedZone: 'mirage_canyon' }
    ];
    let t = 1000;
    for (const step of desertBranch) {
      const curBp = OVERWORLD_BLUEPRINTS[explorer.zoneId];
      const portal = curBp.map.portals.find((p) => p.id === step.portalId);
      expect(portal, `Missing ${step.portalId} in ${explorer.zoneId}`).toBeTruthy();
      explorer.x = portal!.x;
      explorer.y = portal!.y;
      world.handleMessage(explorer.id, { type: 'use_portal', portalId: step.portalId }, t);
      t += 200;
      expect(explorer.zoneId).toBe(step.expectedZone);
    }

    // Return to Valenhold & traverse the Northern Alpine -> Volcanic Endgame Chain (Lv.22-40)
    explorer.level = 80;
    world.handleMessage(explorer.id, { type: 'home_teleport' }, t);
    t += 200;
    expect(explorer.zoneId).toBe('valenhold');
    const alpineBranch: Array<{ portalId: string; expectedZone: string }> = [
      { portalId: 'portal_to_ironpeak', expectedZone: 'ironpeak' },
      { portalId: 'portal_ironpeak_frostpeak', expectedZone: 'frostpeak_summit' },
      { portalId: 'portal_frostpeak_glacier', expectedZone: 'glacier_ridge' },
      { portalId: 'portal_glacier_caldera', expectedZone: 'obsidian_caldera' },
      { portalId: 'portal_caldera_core', expectedZone: 'caldera_core' }
    ];
    for (const step of alpineBranch) {
      const curBp = OVERWORLD_BLUEPRINTS[explorer.zoneId];
      const portal = curBp.map.portals.find((p) => p.id === step.portalId);
      expect(portal, `Missing ${step.portalId} in ${explorer.zoneId}`).toBeTruthy();
      explorer.x = portal!.x;
      explorer.y = portal!.y;
      world.handleMessage(explorer.id, { type: 'use_portal', portalId: step.portalId }, t);
      t += 200;
      expect(explorer.zoneId).toBe(step.expectedZone);
    }

    // 8. Strict Overworld Graph Invariants: 100% bidirectional, opposite cardinal edges, simplified degree, 1:1 WORLD_MAP_EDGES parity, full connectivity
    const oppositeEdge: Record<string, string> = {
      north: 'south',
      south: 'north',
      east: 'west',
      west: 'east'
    };
    const portalEdgeKeys = new Set<string>();
    const adj = new Map<string, Set<string>>();
    for (const [zoneId, bp] of Object.entries(OVERWORLD_BLUEPRINTS)) {
      const roadPortals = bp.map.portals.filter((p) => p.style !== 'door' && p.style !== 'boat' && p.style !== 'lair');
      if (zoneId !== 'valenhold') {
        expect(roadPortals.length, `${zoneId} should stay simplified (<= 4 links)`).toBeLessThanOrEqual(4);
      }
      if (!adj.has(zoneId)) adj.set(zoneId, new Set());
      for (const p of roadPortals) {
        const targetBp = OVERWORLD_BLUEPRINTS[p.targetZoneId];
        expect(targetBp, `${zoneId}:${p.id} target exists`).toBeTruthy();
        const rev = targetBp.map.portals.find(
          (rp) => rp.style !== 'door' && rp.style !== 'boat' && rp.style !== 'lair' && rp.targetZoneId === zoneId
        );
        expect(rev, `${zoneId} -> ${p.targetZoneId} must have a reciprocal return portal`).toBeTruthy();
        expect(rev!.edge, `${zoneId} (${p.edge}) <-> ${p.targetZoneId} (${rev!.edge}) must use opposite cardinal edges`).toBe(
          oppositeEdge[p.edge ?? '']
        );
        adj.get(zoneId)!.add(p.targetZoneId);
        portalEdgeKeys.add([zoneId, p.targetZoneId].sort().join('::'));
      }
    }
    // Verify Frostpeak <-> Mirage Canyon shortcut is completely removed
    expect(portalEdgeKeys.has(['frostpeak_summit', 'mirage_canyon'].sort().join('::'))).toBe(false);
    // Verify WORLD_MAP_EDGES matches the exact portal graph 1-to-1 with no duplicates
    const mapEdgeKeys = new Set(WORLD_MAP_EDGES.map(([a, b]) => [a, b].sort().join('::')));
    expect(mapEdgeKeys.size).toBe(WORLD_MAP_EDGES.length);
    expect(mapEdgeKeys).toEqual(portalEdgeKeys);
    // Verify all 17 overworld zones are reachable from Valenhold Haven
    const visited = new Set<string>(['valenhold']);
    const queue = ['valenhold'];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const next of adj.get(cur) ?? []) {
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }
    expect(visited.size).toBe(Object.keys(OVERWORLD_BLUEPRINTS).length);

    // Bestiary surfaces entries for new zones including Sunken Catacombs & Caldera Core
    const bestiary = getBestiaryEntries(explorer);
    expect(bestiary.some((b) => b.templateId === 'meadow_skeleton' && b.primaryZoneTag === 'sunken_catacombs')).toBe(true);
    expect(bestiary.some((b) => b.templateId === 'caldera_infernal_behemoth' && b.primaryZoneTag === 'caldera_core')).toBe(true);
  });

  it('runs the 17-step Starfall Isle + Valenhold Town Tour tutorial (4-dir walk, combat, menus, boat boarding & 4 town NPCs), supports skipping, and blocks returning forever', async () => {
    // 1. Starfall Isle exists as a standalone blueprint and is excluded from the World Map & Bestiary
    expect(TUTORIAL_ISLAND_BLUEPRINT.map.id).toBe(TUTORIAL_ISLAND_ZONE_ID);
    expect(OVERWORLD_BLUEPRINTS[TUTORIAL_ISLAND_ZONE_ID]).toBeUndefined();
    expect(WORLD_MAP_ZONES.some((z) => z.id === TUTORIAL_ISLAND_ZONE_ID)).toBe(false);
    expect(TUTORIAL_STEP_ORDER.length).toBe(17);
    for (const stepId of TUTORIAL_STEP_ORDER) {
      expect(TUTORIAL_STEP_REQUIREMENTS[stepId].title.length).toBeLessThanOrEqual(20);
    }

    // 2. Every single one of the 14 core Menu Dock entries has complete guide documentation & belongs to a lesson!
    const all14Menus = [
      'character',
      'inventory',
      'talents',
      'spells',
      'skills',
      'slayer',
      'world_map',
      'quests',
      'party',
      'guild',
      'friends',
      'chat',
      'settings',
      'heroes'
    ] as const;
    for (const m of all14Menus) {
      const g = TUTORIAL_MENU_GUIDES[m];
      expect(g, `Missing menu guide for ${m}`).toBeTruthy();
      expect(g.tagline.length).toBeGreaterThan(15);
      expect(g.bullets.length).toBeGreaterThanOrEqual(2);
      expect(TUTORIAL_STEP_REQUIREMENTS[g.lessonStep].featuredMenus.includes(m)).toBe(true);
    }

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const ranger = await world.addPlayer('NewArcher', 'ranger', (m) => msgs.push(m), { startOnTutorial: true });

    expect(ranger.zoneId).toBe(TUTORIAL_ISLAND_ZONE_ID);
    expect(ranger.equipment.weapon?.templateId).toBe('slingshot');
    expect(ranger.tutorial?.completed).toBe(false);
    expect(ranger.tutorial?.step).toBe('move');
    expect((ranger.discoveredZones ?? []).includes(TUTORIAL_ISLAND_ZONE_ID)).toBe(false);

    // Tutorial practice mobs must NEVER pollute the Bestiary (prevents lockout after leaving!)
    const bestiary = getBestiaryEntries(ranger);
    expect(bestiary.some((b) => b.templateId === 'tutorial_dummy' || b.templateId === 'tutorial_slime')).toBe(false);

    // Legacy save migrations: 'skills' -> 'gather', 'menu_social_system' -> 'menu_social', 'ability' -> 'ability_move'
    const legacyMidTutorial = normalizeLoadedPlayer({
      ...structuredClone(ranger),
      tutorial: {
        completed: false,
        skipped: false,
        step: 'skills' as unknown as typeof ranger.tutorial extends { step: infer S } ? S : never,
        movedTiles: 5,
        attacksLanded: 3,
        abilityUsed: true
      }
    });
    expect(legacyMidTutorial.zoneId).toBe(TUTORIAL_ISLAND_ZONE_ID);
    expect(legacyMidTutorial.tutorial?.step).toBe('gather');

    const legacyAbilityStep = normalizeLoadedPlayer({
      ...structuredClone(ranger),
      tutorial: {
        completed: false,
        skipped: false,
        step: 'ability' as unknown as typeof ranger.tutorial extends { step: infer S } ? S : never,
        movedTiles: 5,
        attacksLanded: 6
      }
    });
    expect(legacyAbilityStep.zoneId).toBe(TUTORIAL_ISLAND_ZONE_ID);
    expect(legacyAbilityStep.tutorial?.step).toBe('ability_move');

    const legacySocialSystem = normalizeLoadedPlayer({
      ...structuredClone(ranger),
      tutorial: {
        completed: false,
        skipped: false,
        step: 'menu_social_system' as unknown as typeof ranger.tutorial extends { step: infer S } ? S : never,
        movedTiles: 5,
        attacksLanded: 3,
        abilityUsed: true,
        skillPracticed: true
      }
    });
    expect(legacySocialSystem.zoneId).toBe(TUTORIAL_ISLAND_ZONE_ID);
    expect(legacySocialSystem.tutorial?.step).toBe('menu_social');

    // Gate premature boat boarding (in Starfall Harbor) & teleports while on Starfall Archipelago
    const harborBoat = TUTORIAL_HARBOR_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tutorial_to_valenhold')!;
    expect(harborBoat).toBeTruthy();
    expect(harborBoat.style).toBe('boat');
    world.handleMessage(ranger.id, { type: 'home_teleport' }, 1050);
    expect(ranger.zoneId).toBe(TUTORIAL_ISLAND_ZONE_ID);

    // Talking to Elder Lyra opens a real 2-sided RPG conversation with Starfall Ch. 1 progression (no legacy instant skip button in NPC choices)
    const lyra = TUTORIAL_ISLAND_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tutorial_guide')!;
    ranger.x = lyra.x;
    ranger.y = lyra.y + 1;
    world.handleMessage(ranger.id, { type: 'interact_npc', npcId: lyra.id }, 1100);
    const dlg = [...msgs].reverse().find((m) => m.type === 'npc_dialogue');
    expect(dlg && dlg.type === 'npc_dialogue' && dlg.payload.isFirstMeeting).toBe(true);
    expect(
      dlg &&
        dlg.type === 'npc_dialogue' &&
        dlg.payload.choices.some((c) => c.action === 'advance_quest' && c.questId === STARFALL_FIRST_QUEST_ID)
    ).toBe(true);
    expect(ranger.quests?.[STARFALL_FIRST_QUEST_ID]?.status).toBe('in_progress');
    expect(ranger.pinnedQuestId).toBe(STARFALL_FIRST_QUEST_ID);

    // Step 1/14 (move): Must walk in ALL 4 directions (right, left, up, down) -> advances to 'attack'
    ranger.x = TUTORIAL_ISLAND_BLUEPRINT.map.spawnX;
    ranger.y = TUTORIAL_ISLAND_BLUEPRINT.map.spawnY;
    let t = 1200;
    const walkDir = (vx: number, vy: number, ticks = 12) => {
      world.handleMessage(ranger.id, { type: 'move_stick', vx, vy }, t);
      for (let i = 0; i < ticks; i++) {
        t += 50;
        world.tick(t);
      }
      world.handleMessage(ranger.id, { type: 'move_stick', vx: 0, vy: 0 }, t);
    };
    walkDir(1, 0, 15);
    expect(ranger.tutorial?.step).toBe('move');
    expect(ranger.tutorial?.movedDirs).toContain('right');
    walkDir(-1, 0, 15);
    expect(ranger.tutorial?.step).toBe('move');
    walkDir(0, -1, 15);
    expect(ranger.tutorial?.step).toBe('move');
    walkDir(0, 1, 15);
    expect(ranger.tutorial?.step).toBe('attack');

    // Step 2/14 (attack): Must land 6 basic auto-attack hits on a Training Dummy -> advances to 'ability_move'
    const tutZone = (
      world as unknown as {
        zones: Map<string, { monsters: Map<string, { id: string; templateId: string; x: number; y: number; hp: number }> }>;
      }
    ).zones.get(TUTORIAL_ISLAND_ZONE_ID)!;
    const dummy = Array.from(tutZone.monsters.values()).find((m) => m.templateId === 'tutorial_dummy')!;
    const tutSlime = Array.from(tutZone.monsters.values()).find((m) => m.templateId === 'tutorial_slime')!;
    expect(dummy).toBeTruthy();
    expect(tutSlime).toBeTruthy();
    // Basic attacking a practice slime does NOT satisfy the Training Dummy auto-attack task
    ranger.x = tutSlime.x - 1.2;
    ranger.y = tutSlime.y;
    t += 1200;
    world.handleMessage(ranger.id, { type: 'target', monsterId: tutSlime.id, hold: false }, t);
    for (let i = 0; i < 6; i++) {
      t += 50;
      world.tick(t);
    }
    expect(ranger.tutorial?.attacksLanded ?? 0).toBe(0);
    expect(ranger.tutorial?.step).toBe('attack');

    // Land 6 basic attacks on the Straw Practice Dummy (3 hits is not enough!)
    ranger.x = dummy.x - 1.5;
    ranger.y = dummy.y;
    for (let hit = 0; hit < 6; hit++) {
      t += 1200;
      world.handleMessage(ranger.id, { type: 'target', monsterId: dummy.id, hold: false }, t);
      for (let i = 0; i < 6; i++) {
        t += 50;
        world.tick(t);
      }
      if (hit === 2) {
        expect(ranger.tutorial?.step).toBe('attack');
      }
    }
    expect(ranger.tutorial?.attacksLanded).toBeGreaterThanOrEqual(6);
    expect(ranger.tutorial?.step).toBe('ability_move');

    // Step 3/14 (ability_move): Must cast Movement Ability (Nimble Step) -> advances to 'ability_combat'
    t += 600;
    world.handleMessage(ranger.id, { type: 'cast_spell', spellId: 'beginner_pebble_toss', aimX: 1, aimY: 0 }, t);
    t += 50;
    world.tick(t);
    expect(ranger.tutorial?.step).toBe('ability_move');

    t += 500;
    world.handleMessage(ranger.id, { type: 'cast_spell', spellId: 'beginner_nimble_step', aimX: 0, aimY: 1 }, t);
    for (let i = 0; i < 6; i++) {
      t += 50;
      world.tick(t);
    }
    expect(ranger.tutorial?.moveAbilityUsed).toBe(true);
    expect(ranger.tutorial?.step).toBe('ability_combat');

    // Step 4/14 (ability_combat): Must AIM and HIT a target 3 times with Pebble Toss -> advances to 'menu_abilities'
    // Shooting Pebble Toss away from the dummy (missing!) must NOT count
    ranger.x = dummy.x - 2.0;
    ranger.y = dummy.y;
    t += 3000;
    world.handleMessage(ranger.id, { type: 'cast_spell', spellId: 'beginner_pebble_toss', aimX: -1, aimY: 0 }, t);
    for (let i = 0; i < 12; i++) {
      t += 50;
      world.tick(t);
    }
    expect(ranger.tutorial?.combatAbilityHits ?? 0).toBe(0);
    expect(ranger.tutorial?.step).toBe('ability_combat');

    // Aimed Pebble Toss hits directly into the Training Dummy count 1/3 -> 2/3 -> 3/3!
    for (let shot = 0; shot < 3; shot++) {
      t += 3000;
      world.handleMessage(ranger.id, { type: 'cast_spell', spellId: 'beginner_pebble_toss', aimX: 1, aimY: 0 }, t);
      for (let i = 0; i < 8; i++) {
        t += 50;
        world.tick(t);
      }
      if (shot < 2) {
        expect(ranger.tutorial?.step).toBe('ability_combat');
      }
    }
    expect(ranger.tutorial?.combatAbilityHits).toBeGreaterThanOrEqual(3);
    expect(ranger.tutorial?.step).toBe('menu_abilities');

    // Step 4/13 (menu_abilities): Must open Abilities ('spells') before confirming -> advances to 'menu_stats'
    t += 100;
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_abilities' }, t);
    expect(ranger.tutorial?.step).toBe('menu_abilities');
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'spells' }, t + 50);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_abilities' }, t + 100);
    expect(ranger.tutorial?.step).toBe('menu_stats');

    // Step 5/13 (menu_stats): Must open Stats ('talents') before confirming -> advances to 'gather'
    t += 200;
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_stats' }, t);
    expect(ranger.tutorial?.step).toBe('menu_stats');
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'talents' }, t + 50);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_stats' }, t + 100);
    expect(ranger.tutorial?.step).toBe('gather');

    // Cross East Road portals: Starfall Landing -> Starfall Grove -> Starfall Ruin Glade
    const toGrove = TUTORIAL_ISLAND_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tut_landing_to_grove')!;
    ranger.x = toGrove.x;
    ranger.y = toGrove.y;
    t += 900;
    world.handleMessage(ranger.id, { type: 'use_portal', portalId: toGrove.id }, t);
    expect(ranger.zoneId).toBe(TUTORIAL_GROVE_ZONE_ID);

    // Step 6/13 (gather): Chop an Oak Tree in Starfall Grove's Whispering Timber Copse -> advances to 'menu_skills'
    ranger.toolBelt = {
      ...(ranger.toolBelt ?? {}),
      axe: createItemInstance('starfall_practice_hatchet', { id: 'test_tut_axe_1', quantity: 1 })
    };
    const oakNode = TUTORIAL_GROVE_BLUEPRINT.map.resourceNodes!.find((n) => n.id === 'tut_grove_oak_1')!;
    ranger.x = oakNode.x - 1;
    ranger.y = oakNode.y;
    t += 200;
    world.handleMessage(ranger.id, { type: 'interact_node', nodeId: oakNode.id }, t);
    expect(ranger.activeSkill).toBe('woodcutting');
    for (let step = 0; step < 120 && ranger.tutorial?.step === 'gather'; step++) {
      t += 500;
      world.tick(t);
    }
    expect(ranger.tutorial?.step).toBe('menu_skills');

    const toRuins = TUTORIAL_GROVE_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tut_grove_to_ruins')!;
    ranger.x = toRuins.x;
    ranger.y = toRuins.y;
    t += 900;
    world.handleMessage(ranger.id, { type: 'use_portal', portalId: toRuins.id }, t);
    expect(ranger.zoneId).toBe(TUTORIAL_RUINS_ZONE_ID);

    // Step 7/13 (menu_skills): Must open Skills AND inspect a Skill Unlock Guide before advancing to 'menu_gear_bag'
    t += 150;
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'skills' }, t);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_skills' }, t + 25);
    expect(ranger.tutorial?.step).toBe('menu_skills');
    world.handleMessage(ranger.id, { type: 'tutorial_skill_guide_opened' }, t + 50);
    expect(ranger.tutorial?.skillGuideOpened).toBe(true);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_skills' }, t + 100);
    expect(ranger.tutorial?.step).toBe('menu_gear_bag');

    // Step 8/13 (menu_gear_bag): Must open BOTH Character AND Bag before advancing to 'menu_adventure'
    t += 200;
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'character' }, t);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_gear_bag' }, t + 50);
    expect(ranger.tutorial?.step).toBe('menu_gear_bag');
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'inventory' }, t + 100);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_gear_bag' }, t + 150);
    expect(ranger.tutorial?.step).toBe('menu_adventure');

    // Step 9/13 (menu_adventure): Must open ALL 3 (World, Quests, Slayer) before advancing to 'menu_social'
    t += 200;
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'world_map' }, t);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_adventure' }, t + 25);
    expect(ranger.tutorial?.step).toBe('menu_adventure');
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'quests' }, t + 50);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_adventure' }, t + 75);
    expect(ranger.tutorial?.step).toBe('menu_adventure');
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'slayer' }, t + 100);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_adventure' }, t + 125);
    expect(ranger.tutorial?.step).toBe('menu_social');

    // Cross into Starfall Harbor and verify premature boarding is still blocked before 'depart'
    const toHarbor = TUTORIAL_RUINS_BLUEPRINT.map.portals.find((p) => p.id === 'portal_tut_ruins_to_harbor')!;
    ranger.x = toHarbor.x;
    ranger.y = toHarbor.y;
    t += 900;
    world.handleMessage(ranger.id, { type: 'use_portal', portalId: toHarbor.id }, t);
    expect(ranger.zoneId).toBe(TUTORIAL_HARBOR_ZONE_ID);
    ranger.x = harborBoat.x;
    ranger.y = harborBoat.y;
    world.handleMessage(ranger.id, { type: 'use_portal', portalId: harborBoat.id }, t + 50);
    expect(ranger.zoneId).toBe(TUTORIAL_HARBOR_ZONE_ID);

    // Step 10/13 (menu_social): Must open ALL 3 (Party, Guild, Friends) before advancing to 'menu_system'
    t += 200;
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'guild' }, t);
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'party' }, t + 25);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_social' }, t + 50);
    expect(ranger.tutorial?.step).toBe('menu_social');
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'friends' }, t + 75);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_social' }, t + 100);
    expect(ranger.tutorial?.step).toBe('menu_system');

    // Step 12/13 (menu_system): Must open BOTH Chat AND Settings before advancing to 'depart'
    t += 200;
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'settings' }, t);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_system' }, t + 50);
    expect(ranger.tutorial?.step).toBe('menu_system');
    world.handleMessage(ranger.id, { type: 'tutorial_visit_menu', menuId: 'chat' }, t + 75);
    world.handleMessage(ranger.id, { type: 'tutorial_ack_step', step: 'menu_system' }, t + 100);
    expect(ranger.tutorial?.step).toBe('depart');

    // Remote tutorial_complete button press away from the boat must NOT teleport the player!
    ranger.x = 6;
    ranger.y = 13;
    world.handleMessage(ranger.id, { type: 'tutorial_complete' }, t + 80);
    expect(ranger.zoneId).toBe(TUTORIAL_HARBOR_ZONE_ID);

    // Non-lethal safety net on Starfall Archipelago: fatal blow clamps HP to >= 20% maxHp
    const harborZone = (
      world as unknown as {
        zones: Map<string, { monsters: Map<string, { id: string; templateId: string; x: number; y: number; hp: number }> }>;
      }
    ).zones.get(TUTORIAL_HARBOR_ZONE_ID)!;
    const harborCrab = Array.from(harborZone.monsters.values()).find((m) => m.templateId === 'tutorial_crab')!;
    ranger.hp = 5;
    (world as unknown as { applyMonsterHitToPlayer: (...args: unknown[]) => void }).applyMonsterHitToPlayer(
      harborCrab,
      500,
      (world as unknown as { players: Map<string, unknown> }).players.get(ranger.id),
      harborZone,
      t + 100
    );
    expect(ranger.hp).toBeGreaterThanOrEqual(Math.ceil(ranger.maxHp * 0.2));

    // Step 13/13 (depart): Physically walk east off Starfall Harbor Pier onto the moored boat deck -> immediate full control in Valenhold!
    const goldBefore = ranger.gold;
    const xpBefore = ranger.xp;
    ranger.x = 28.0;
    ranger.y = 14.2;
    t += 850;
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 1, vy: 0 }, t);
    for (let i = 0; i < 30 && ranger.zoneId === TUTORIAL_HARBOR_ZONE_ID; i++) {
      t += 50;
      world.tick(t);
    }
    world.handleMessage(ranger.id, { type: 'move_stick', vx: 0, vy: 0 }, t);
    expect(ranger.zoneId).toBe('valenhold');
    expect(ranger.tutorial?.completed).toBe(true);
    expect(ranger.tutorial?.skipped).toBe(false);
    expect(ranger.gold).toBe(goldBefore + 60);
    expect(ranger.xp).toBeGreaterThanOrEqual(xpBefore + 100);
    expect(ranger.quests?.['quest_msq_01_valenhold_call']?.status).toBe('in_progress');
    expect(ranger.pinnedQuestId).toBe('quest_msq_01_valenhold_call');
    expect((ranger.discoveredZones ?? []).includes('valenhold')).toBe(true);
    expect((ranger.discoveredZones ?? []).some((z) => isTutorialZoneId(z))).toBe(false);

    // STRICT ONE-WAY LOCKOUT across ALL 4 Starfall zones: can NEVER return to Starfall Archipelago!
    for (const tutZoneId of [TUTORIAL_ISLAND_ZONE_ID, TUTORIAL_GROVE_ZONE_ID, TUTORIAL_RUINS_ZONE_ID, TUTORIAL_HARBOR_ZONE_ID]) {
      world.handleMessage(ranger.id, { type: 'fast_travel', targetZoneId: tutZoneId }, t + 200);
      expect(ranger.zoneId).toBe('valenhold');
      const tamperedLoad = normalizeLoadedPlayer({
        ...structuredClone(ranger),
        zoneId: tutZoneId,
        discoveredZones: ['valenhold', tutZoneId]
      });
      expect(tamperedLoad.zoneId).toBe('valenhold');
      expect(tamperedLoad.tutorial?.completed).toBe(true);
      expect((tamperedLoad.discoveredZones ?? []).some((z) => isTutorialZoneId(z))).toBe(false);
    }

    // Legacy save on retired Valenhold Town Tour ('town_pet_sanctuary') migrates cleanly into immediate full control!
    const retiredTourSave = normalizeLoadedPlayer({
      ...structuredClone(ranger),
      tutorial: {
        completed: false,
        skipped: false,
        step: 'town_pet_sanctuary',
        movedTiles: 10,
        attacksLanded: 6
      }
    });
    expect(retiredTourSave.zoneId).toBe('valenhold');
    expect(retiredTourSave.tutorial?.completed).toBe(true);
    expect(QUEST_DEFINITIONS.quest_valenhold_grand_tour.questPoints).toBe(1);

    // Mid-tutorial skip: Wizard skips directly from Starfall Isle to Valenhold Haven cleanly
    const wizard = await world.addPlayer('SkipMage', 'wizard', () => {}, { startOnTutorial: true });
    expect(wizard.zoneId).toBe(TUTORIAL_ISLAND_ZONE_ID);
    expect(wizard.equipment.weapon?.templateId).toBe('toy_wand');
    world.handleMessage(wizard.id, { type: 'tutorial_skip' }, t + 400);
    expect(wizard.zoneId).toBe('valenhold');
    expect(wizard.tutorial?.completed).toBe(true);
    expect(wizard.tutorial?.skipped).toBe(true);
    expect(wizard.quests?.['quest_msq_01_valenhold_call']?.status).toBe('in_progress');

    // Creation-time skip: Knight with skipTutorial: true spawns straight into Valenhold Haven
    const skippedKnight = await world.addPlayer('VeteranK', 'knight', () => {}, {
      startOnTutorial: true,
      skipTutorial: true
    });
    expect(skippedKnight.zoneId).toBe('valenhold');
    expect(skippedKnight.equipment.weapon?.templateId).toBe('wooden_stick');
    expect(skippedKnight.tutorial?.completed).toBe(true);
    expect(skippedKnight.tutorial?.skipped).toBe(true);
  });

  it('starts Beginners with Wooden Stick, Toy Wand & Slingshot and migrates legacy Lv.1-9 saves holding Lv.10 1st-Job weapons', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);

    const k = await world.addPlayer('FreshKnight', 'knight', () => {});
    const w = await world.addPlayer('FreshWizard', 'wizard', () => {});
    const r = await world.addPlayer('FreshBowman', 'ranger', () => {});

    expect(k.jobTier).toBe(0);
    expect(k.equipment.weapon?.templateId).toBe('wooden_stick');
    expect(k.equipment.offhand).toBeUndefined();
    expect(w.jobTier).toBe(0);
    expect(w.equipment.weapon?.templateId).toBe('toy_wand');
    expect(r.jobTier).toBe(0);
    expect(r.equipment.weapon?.templateId).toBe('slingshot');

    // Legacy Lv.3 Knight save created before PR #76 still holding Iron Runeblade + Oak Buckler
    const legacyKnight = normalizeLoadedPlayer({
      ...structuredClone(k),
      level: 3,
      jobTier: 0,
      equipment: {
        ...k.equipment,
        weapon: createItemInstance('iron_runeblade', { id: 'leg-k-wep', rarity: 'common' }),
        offhand: createItemInstance('oak_buckler', { id: 'leg-k-off', rarity: 'common' })
      }
    });
    expect(legacyKnight.equipment.weapon?.templateId).toBe('wooden_stick');
    expect(legacyKnight.equipment.offhand).toBeUndefined();
    expect(legacyKnight.inventory.some((i) => i.templateId === 'iron_runeblade')).toBe(true);
    expect(legacyKnight.inventory.some((i) => i.templateId === 'oak_buckler')).toBe(true);

    // Legacy Lv.4 Wizard holding Apprentice Staff -> stowed in Bag, equips Toy Wand
    const legacyWizard = normalizeLoadedPlayer({
      ...structuredClone(w),
      level: 4,
      jobTier: 0,
      equipment: {
        ...w.equipment,
        weapon: createItemInstance('apprentice_staff', { id: 'leg-w-wep', rarity: 'common' })
      }
    });
    expect(legacyWizard.equipment.weapon?.templateId).toBe('toy_wand');
    expect(legacyWizard.inventory.some((i) => i.templateId === 'apprentice_staff')).toBe(true);

    // Legacy Lv.5 Bowman holding Ashwood Bow -> stowed in Bag, equips Slingshot
    const legacyBowman = normalizeLoadedPlayer({
      ...structuredClone(r),
      level: 5,
      jobTier: 0,
      equipment: {
        ...r.equipment,
        weapon: createItemInstance('ashwood_bow', { id: 'leg-r-wep', rarity: 'common' })
      }
    });
    expect(legacyBowman.equipment.weapon?.templateId).toBe('slingshot');
    expect(legacyBowman.inventory.some((i) => i.templateId === 'ashwood_bow')).toBe(true);

    // Existing Lv.12 1st-Job Knight keeps Iron Runeblade + Oak Buckler untouched!
    const promotedKnight = normalizeLoadedPlayer({
      ...structuredClone(k),
      level: 12,
      jobTier: 1,
      equipment: {
        ...k.equipment,
        weapon: createItemInstance('iron_runeblade', { id: 'pro-k-wep', rarity: 'common' }),
        offhand: createItemInstance('oak_buckler', { id: 'pro-k-off', rarity: 'common' })
      }
    });
    expect(promotedKnight.equipment.weapon?.templateId).toBe('iron_runeblade');
    expect(promotedKnight.equipment.offhand?.templateId).toBe('oak_buckler');
  });

  it('expands Valenhold Haven to 44x32 with generously spaced NPCs, 11 enterable buildings (incl. Royal Bank, Forge, Pet Sanctuary, Grand Library & Class Halls), and safe legacy save snapping', async () => {
    const vh = OVERWORLD_BLUEPRINTS.valenhold.map;
    expect(vh.width).toBe(44);
    expect(vh.height).toBe(32);
    expect(isBoxWalkable(vh, vh.spawnX, vh.spawnY)).toBe(true);

    // 1. All 7 outdoor Valenhold NPCs (6 town NPCs + Valenhold Quest Board) are generously spaced (>= 4.5 tiles apart) and stand on walkable tiles
    expect(vh.npcs.length).toBe(7);
    expect(vh.npcs.some((n) => n.id === 'npc_banker')).toBe(false); // Vaultkeeper Cedric lives inside the Royal Bank
    expect(vh.npcs.some((n) => n.id === 'npc_blacksmith')).toBe(false); // Orin the Forgemaster lives inside Orin's Smithy
    expect(vh.npcs.some((n) => n.id === 'npc_pet_keeper')).toBe(false); // Keeper Willow lives inside Valenhold Pet Sanctuary
    expect(vh.npcs.some((n) => n.id === 'npc_librarian')).toBe(false); // Archivist Aldous lives inside Valenhold Grand Library
    expect(vh.npcs.some((n) => n.id === 'npc_instructor_wizard')).toBe(false); // Archmage Selene lives inside the Arcane Tower
    expect(vh.npcs.some((n) => n.id === 'npc_instructor_knight')).toBe(false); // Sir Gareth lives inside the Knight's Fortress
    expect(vh.npcs.some((n) => n.id === 'npc_instructor_ranger')).toBe(false); // Huntmaster Cael lives inside the Archery Tower
    for (let i = 0; i < vh.npcs.length; i++) {
      expect(isTileWalkable(vh, vh.npcs[i].x + 0.5, vh.npcs[i].y + 0.5)).toBe(true);
      for (let j = i + 1; j < vh.npcs.length; j++) {
        const dist = Math.hypot(vh.npcs[i].x - vh.npcs[j].x, vh.npcs[i].y - vh.npcs[j].y);
        expect(
          dist,
          `NPC spacing between ${vh.npcs[i].name} and ${vh.npcs[j].name}`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }

    // 2. All 12 enterable Valenhold buildings can be entered via doorway portals and exited cleanly without bounce-back
    const doorPortals = vh.portals.filter((p) => p.style === 'door');
    expect(doorPortals.length).toBe(12);
    expect(Object.keys(INTERIOR_BLUEPRINTS).sort()).toEqual([
      'briarwood_chapel',
      'meadows_old_mill',
      'mirrorlake_boathouse',
      'valenhold_archery_tower',
      'valenhold_bakery',
      'valenhold_bank',
      'valenhold_forge',
      'valenhold_hall',
      'valenhold_knight_fortress',
      'valenhold_library',
      'valenhold_pet_sanctuary',
      'valenhold_salon',
      'valenhold_sanctuary',
      'valenhold_shop',
      'valenhold_wizard_tower'
    ]);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('TownExplorer', 'knight', (m) => msgs.push(m));
    let now = 1000;

    for (const door of doorPortals) {
      expect(hero.zoneId).toBe('valenhold');
      hero.x = door.x;
      hero.y = door.y;
      world.handleMessage(hero.id, { type: 'use_portal', portalId: door.id }, now);
      expect(hero.zoneId).toBe(door.targetZoneId);

      const interior = INTERIOR_BLUEPRINTS[door.targetZoneId]!.map;
      expect(interior.isInterior).toBe(true);
      expect(interior.isSafeZone).toBe(true);
      expect(isBoxWalkable(interior, hero.x, hero.y)).toBe(true);

      // Tick past cooldown while idle — must NOT bounce back out!
      now += 1200;
      world.tick(now);
      expect(hero.zoneId).toBe(door.targetZoneId);

      // Step out through the interior's southern doorway back to Valenhold Haven
      const exitPortal = interior.portals[0];
      expect(exitPortal.style).toBe('door');
      expect(exitPortal.targetZoneId).toBe('valenhold');
      hero.x = exitPortal.x;
      hero.y = exitPortal.y;
      now += 900;
      world.handleMessage(hero.id, { type: 'use_portal', portalId: exitPortal.id }, now);
      expect(hero.zoneId).toBe('valenhold');
      expect(isBoxWalkable(vh, hero.x, hero.y)).toBe(true);
      // Landing doorstep outside must NOT overlap the entrance doorway trigger rect!
      expect(isPointInPortal(hero.x, hero.y, door)).toBe(false);
      now += 900;
    }

    // 3. Verify all 3 Class Masters are reachable & interactive inside their dedicated halls!
    const masterChecks: Array<{ zoneId: string; npcId: string }> = [
      { zoneId: 'valenhold_wizard_tower', npcId: 'npc_instructor_wizard' },
      { zoneId: 'valenhold_knight_fortress', npcId: 'npc_instructor_knight' },
      { zoneId: 'valenhold_archery_tower', npcId: 'npc_instructor_ranger' }
    ];
    for (const chk of masterChecks) {
      const door = doorPortals.find((p) => p.targetZoneId === chk.zoneId)!;
      hero.x = door.x;
      hero.y = door.y;
      world.handleMessage(hero.id, { type: 'use_portal', portalId: door.id }, now);
      expect(hero.zoneId).toBe(chk.zoneId);
      const master = INTERIOR_BLUEPRINTS[chk.zoneId]!.map.npcs.find((n) => n.id === chk.npcId)!;
      expect(master).toBeTruthy();
      expect(isTileWalkable(INTERIOR_BLUEPRINTS[chk.zoneId]!.map, master.x + 0.5, master.y + 0.5)).toBe(true);
      hero.x = master.x;
      hero.y = master.y + 1;
      msgs.length = 0;
      world.handleMessage(hero.id, { type: 'interact_npc', npcId: chk.npcId }, now + 100);
      expect(
        msgs.some(
          (m) =>
            (m.type === 'npc_open' && m.npc.id === chk.npcId) ||
            (m.type === 'npc_dialogue' && m.payload.npc.id === chk.npcId)
        )
      ).toBe(true);
      const exitPortal = INTERIOR_BLUEPRINTS[chk.zoneId]!.map.portals[0];
      hero.x = exitPortal.x;
      hero.y = exitPortal.y;
      now += 950;
      world.handleMessage(hero.id, { type: 'use_portal', portalId: exitPortal.id }, now);
      expect(hero.zoneId).toBe('valenhold');
      now += 950;
    }

    // 4. Enter Valenhold Royal Bank, speak to Vaultkeeper Cedric inside, deposit & withdraw items!
    const bankDoor = doorPortals.find((p) => p.targetZoneId === 'valenhold_bank')!;
    hero.x = bankDoor.x;
    hero.y = bankDoor.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: bankDoor.id }, now);
    expect(hero.zoneId).toBe('valenhold_bank');

    const cedric = INTERIOR_BLUEPRINTS.valenhold_bank.map.npcs.find((n) => n.id === 'npc_banker')!;
    expect(cedric).toBeTruthy();
    hero.x = cedric.x;
    hero.y = cedric.y + 2;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_npc', npcId: 'npc_banker' }, now + 100);
    expect(msgs.some((m) => m.type === 'npc_open' && m.npc.id === 'npc_banker')).toBe(true);

    const gem = createItemInstance('starlight_stone', { id: 'bank_test_stone', quantity: 3 });
    hero.inventory.push(gem);
    world.handleMessage(hero.id, { type: 'bank_deposit', itemId: gem.id }, now + 150);
    expect((hero.bank ?? []).some((b) => b.templateId === 'starlight_stone' && b.quantity === 3)).toBe(true);

    // 5. Legacy character saved inside a new Valenhold building footprint snaps safely to town spawn!
    const stuckLegacy = normalizeLoadedPlayer({
      ...structuredClone(hero),
      zoneId: 'valenhold',
      x: 35,
      y: 19 // Solid Knight's Fortress footprint!
    });
    expect(stuckLegacy.zoneId).toBe('valenhold');
    expect(stuckLegacy.x).toBe(vh.spawnX);
    expect(stuckLegacy.y).toBe(vh.spawnY);
    expect(isBoxWalkable(vh, stuckLegacy.x, stuckLegacy.y)).toBe(true);

    // Character saved validly inside Valenhold Arcane Tower preserves their interior zone & position!
    const insideTowerSave = normalizeLoadedPlayer({
      ...structuredClone(hero),
      zoneId: 'valenhold_wizard_tower',
      x: 6.5,
      y: 8
    });
    expect(insideTowerSave.zoneId).toBe('valenhold_wizard_tower');
    expect(insideTowerSave.x).toBe(6.5);
    expect(insideTowerSave.y).toBe(8);
  });

  it('suppresses realm World Boss toasts for players on Tutorial Island while delivering them to mainland heroes, and provides concise Option C menu shortTips', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);

    const tutorialMsgs: ServerMessage[] = [];
    const mainlandMsgs: ServerMessage[] = [];

    const newcomer = await world.addPlayer('StarfallNewbie', 'knight', (m) => tutorialMsgs.push(m), {
      startOnTutorial: true
    });
    const veteran = await world.addPlayer('ValenholdVet', 'ranger', (m) => mainlandMsgs.push(m));

    expect(newcomer.zoneId).toBe(TUTORIAL_ISLAND_ZONE_ID);
    expect(veteran.zoneId).toBe('valenhold');

    tutorialMsgs.length = 0;
    mainlandMsgs.length = 0;

    // Trigger both World Boss warning toast and active spawn toast
    const now = Date.now();
    world.triggerWorldBoss(0, 15_000, now);
    world.triggerWorldBoss(0, 0, now + 15_500);

    const newcomerBossToasts = tutorialMsgs.filter((m) => m.type === 'toast' && m.text.includes('👑'));
    const veteranBossToasts = mainlandMsgs.filter((m) => m.type === 'toast' && m.text.includes('👑'));

    expect(newcomerBossToasts).toHaveLength(0);
    expect(veteranBossToasts.length).toBeGreaterThanOrEqual(2);

    // Every menu guide provides a concise shortTip and strictly avoids AP/SP/Attribute Point/Skill Point terms
    const forbiddenPointTerms = /\b(AP|SP)\b|Attribute\s+Point|Skill\s+Point/i;
    for (const guide of Object.values(TUTORIAL_MENU_GUIDES)) {
      expect(guide.shortTip.trim().length, `${guide.id} shortTip`).toBeGreaterThan(4);
      expect(guide.shortTip.length, `${guide.id} shortTip length`).toBeLessThanOrEqual(42);
      expect(guide.shortTip, `${guide.id} shortTip terms`).not.toMatch(forbiddenPointTerms);
      expect(guide.tagline, `${guide.id} tagline terms`).not.toMatch(forbiddenPointTerms);
      for (const bullet of guide.bullets) {
        expect(bullet, `${guide.id} bullet terms`).not.toMatch(forbiddenPointTerms);
      }
    }

    // Starfall Isle NPC dialogues & Ch. 2 Training Yard quest copy stay completely free of AP/SP jargon
    const guideNpc = TUTORIAL_ISLAND_BLUEPRINT.map.npcs.find((n) => n.id === 'npc_tutorial_guide')!;
    newcomer.x = guideNpc.x;
    newcomer.y = guideNpc.y + 1;
    tutorialMsgs.length = 0;
    world.handleMessage(newcomer.id, { type: 'interact_npc', npcId: guideNpc.id }, now + 16_000);
    const dialogueMsg = tutorialMsgs.find((m) => m.type === 'npc_dialogue');
    expect(dialogueMsg).toBeTruthy();
    if (dialogueMsg?.type === 'npc_dialogue') {
      expect(dialogueMsg.payload.greeting).not.toMatch(forbiddenPointTerms);
      expect(dialogueMsg.payload.isFirstMeeting).toBe(true);
    }

    const ch2 = QUEST_DEFINITIONS.quest_tut_02_training_yard;
    expect(ch2.shortSummary).not.toMatch(forbiddenPointTerms);
    for (const st of ch2.stages) {
      expect(st.objectiveLabel).not.toMatch(forbiddenPointTerms);
      expect(st.journalEntry).not.toMatch(forbiddenPointTerms);
    }
    expect(ch2.stages.some((s) => s.objectiveLabel.includes('Ability Point'))).toBe(true);
    expect(ch2.stages.some((s) => s.objectiveLabel.includes('Stat Points'))).toBe(true);
  });

  it('lands Tutorial Island graduates on Valenhold Harbor Dock and sorts inventory gear by class', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];

    const sailor = await world.addPlayer('HarborSailor', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true
    });
    expect(sailor.zoneId).toBe(TUTORIAL_ISLAND_ZONE_ID);

    // Graduate from Starfall Isle and verify arrival at Valenhold's Southwest Harbor Dock
    msgs.length = 0;
    world.handleMessage(sailor.id, { type: 'tutorial_skip' }, 1_000);

    const zoneChange = msgs.find((m) => m.type === 'zone_change');
    expect(zoneChange).toBeTruthy();
    if (zoneChange?.type === 'zone_change') {
      expect(zoneChange.map.id).toBe('valenhold');
      expect(zoneChange.player.x).toBe(VALENHOLD_HARBOR_SPAWN.x);
      expect(zoneChange.player.y).toBe(VALENHOLD_HARBOR_SPAWN.y);
      expect(zoneChange.map.tiles[VALENHOLD_HARBOR_SPAWN.y][VALENHOLD_HARBOR_SPAWN.x]).toBe('bridge');
      expect(zoneChange.map.tiles[VALENHOLD_HARBOR_SPAWN.y][2]).toBe('water');
      expect(isBoxWalkable(zoneChange.map, zoneChange.player.x, zoneChange.player.y)).toBe(true);
      // Verify pathing from Harbor Dock north into Valenhold town center succeeds cleanly
      const dockToTown = findPath(
        zoneChange.map,
        VALENHOLD_HARBOR_SPAWN.x,
        VALENHOLD_HARBOR_SPAWN.y,
        zoneChange.map.spawnX,
        zoneChange.map.spawnY
      );
      expect(dockToTown.length).toBeGreaterThan(5);
    }

    // Class-aware Auto-Sort puts the player's own class & universal gear before off-class drops
    const mixedBag = [
      createItemInstance('apprentice_staff', { id: 'it-wand', rarity: 'rare' }), // wizard-only
      createItemInstance('ashwood_bow', { id: 'it-bow', rarity: 'rare' }), // ranger-only
      createItemInstance('squire_hauberk', { id: 'it-vest', rarity: 'common' }), // universal All Classes
      createItemInstance('iron_runeblade', { id: 'it-sword', rarity: 'uncommon' }) // knight-only
    ];
    const sortedForKnight = sortPlayerInventory(mixedBag, 'knight');
    expect(sortedForKnight.map((it) => it.templateId)).toEqual([
      'iron_runeblade',
      'squire_hauberk',
      'apprentice_staff',
      'ashwood_bow'
    ]);

    const sortedForRanger = sortPlayerInventory(mixedBag, 'ranger');
    expect(sortedForRanger[0].templateId).toBe('ashwood_bow');
    expect(sortedForRanger[1].templateId).toBe('squire_hauberk');
  });

  it('enforces dedicated Valenhold places (Bank, Forge, Pet Sanctuary, Grand Library) and blocks remote NPC services', async () => {
    const vh = OVERWORLD_BLUEPRINTS.valenhold.map;
    // None of the 4 place-exclusive NPCs should stand outdoors in Valenhold
    for (const indoorNpcId of ['npc_banker', 'npc_blacksmith', 'npc_pet_keeper', 'npc_librarian']) {
      expect(vh.npcs.some((n) => n.id === indoorNpcId)).toBe(false);
    }

    // Each of the 4 places has its dedicated interior NPC
    expect(INTERIOR_BLUEPRINTS.valenhold_bank.map.npcs.some((n) => n.id === 'npc_banker' && n.role === 'banker')).toBe(
      true
    );
    expect(
      INTERIOR_BLUEPRINTS.valenhold_forge.map.npcs.some((n) => n.id === 'npc_blacksmith' && n.role === 'blacksmith')
    ).toBe(true);
    expect(
      INTERIOR_BLUEPRINTS.valenhold_pet_sanctuary.map.npcs.some(
        (n) => n.id === 'npc_pet_keeper' && n.role === 'pet_keeper'
      )
    ).toBe(true);
    expect(
      INTERIOR_BLUEPRINTS.valenhold_library.map.npcs.some((n) => n.id === 'npc_librarian' && n.role === 'librarian')
    ).toBe(true);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('PlaceGuardian', 'knight', (m) => msgs.push(m));
    hero.gold = 2000;
    const weapon = hero.equipment.weapon!;
    const logItem = createItemInstance('oak_log', { id: 'remote_log', quantity: 2 });
    const scrollItem = createItemInstance('scroll_100_atk', { id: 'remote_scroll', quantity: 1 });
    hero.inventory.push(logItem, scrollItem);

    // 1. Remote Bank, Forge, and Pet Sanctuary actions MUST be rejected while standing outdoors in Valenhold!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'bank_deposit', itemId: logItem.id }, 1000);
    world.handleMessage(hero.id, { type: 'bank_deposit_resources' }, 1050);
    world.handleMessage(hero.id, { type: 'bank_sort' }, 1100);
    world.handleMessage(hero.id, { type: 'bank_quick_stack' }, 1150);
    expect((hero.bank ?? []).length).toBe(0);
    expect(hero.inventory.some((i) => i.id === logItem.id)).toBe(true);

    world.handleMessage(hero.id, { type: 'upgrade_item', itemId: weapon.id, useSafeCharm: false }, 1200);
    world.handleMessage(
      hero.id,
      { type: 'apply_scroll', itemId: weapon.id, scrollTemplateId: 'scroll_100_atk' },
      1250
    );
    expect(weapon.upgradeLevel).toBe(0);
    expect(weapon.scrollSuccesses ?? 0).toBe(0);

    world.handleMessage(hero.id, { type: 'pet_adopt', petId: 'valen_pup' }, 1300);
    world.handleMessage(hero.id, { type: 'mount_adopt', mountId: 'meadow_pony' }, 1350);
    expect(hero.ownedPets ?? []).toEqual([]);
    expect(hero.ownedMounts ?? []).toEqual([]);
    expect(msgs.filter((m) => m.type === 'toast' && m.tone === 'warning').length).toBeGreaterThanOrEqual(6);

    // 2. Enter Orin's Smithy (Forge) and verify upgrading & scrolling work right beside Orin!
    const forgeDoor = vh.portals.find((p) => p.targetZoneId === 'valenhold_forge')!;
    hero.x = forgeDoor.x;
    hero.y = forgeDoor.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: forgeDoor.id }, 2000);
    expect(hero.zoneId).toBe('valenhold_forge');
    const orin = INTERIOR_BLUEPRINTS.valenhold_forge.map.npcs.find((n) => n.id === 'npc_blacksmith')!;
    hero.x = orin.x;
    hero.y = orin.y + 1;
    world.handleMessage(hero.id, { type: 'upgrade_item', itemId: weapon.id, useSafeCharm: false }, 2100);
    world.handleMessage(
      hero.id,
      { type: 'apply_scroll', itemId: weapon.id, scrollTemplateId: 'scroll_100_atk' },
      2150
    );
    expect(weapon.upgradeLevel).toBe(1);
    expect(weapon.scrollSuccesses).toBe(1);
    const forgeExit = INTERIOR_BLUEPRINTS.valenhold_forge.map.portals[0];
    hero.x = forgeExit.x;
    hero.y = forgeExit.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: forgeExit.id }, 3100);
    expect(hero.zoneId).toBe('valenhold');

    // 3. Enter Valenhold Pet Sanctuary, talk to Keeper Willow, adopt pet & mount, then ride outdoors!
    const petDoor = vh.portals.find((p) => p.targetZoneId === 'valenhold_pet_sanctuary')!;
    hero.x = petDoor.x;
    hero.y = petDoor.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: petDoor.id }, 4100);
    expect(hero.zoneId).toBe('valenhold_pet_sanctuary');
    const willow = INTERIOR_BLUEPRINTS.valenhold_pet_sanctuary.map.npcs.find((n) => n.id === 'npc_pet_keeper')!;
    hero.x = willow.x;
    hero.y = willow.y + 1;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_npc', npcId: 'npc_pet_keeper' }, 4150);
    expect(msgs.some((m) => m.type === 'npc_open' && m.npc.role === 'pet_keeper')).toBe(true);
    world.handleMessage(hero.id, { type: 'pet_adopt', petId: 'valen_pup' }, 4200);
    world.handleMessage(hero.id, { type: 'mount_adopt', mountId: 'meadow_pony' }, 4250);
    expect(hero.ownedPets).toContain('valen_pup');
    expect(hero.ownedMounts).toContain('meadow_pony');

    // Exit Sanctuary and verify riding an already-owned mount still works outdoors!
    const petExit = INTERIOR_BLUEPRINTS.valenhold_pet_sanctuary.map.portals[0];
    hero.x = petExit.x;
    hero.y = petExit.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: petExit.id }, 5200);
    expect(hero.zoneId).toBe('valenhold');
    world.handleMessage(hero.id, { type: 'mount_toggle' }, 5300);
    expect(hero.activeMountId).toBe('meadow_pony');
    world.handleMessage(hero.id, { type: 'mount_toggle', mountId: null }, 5350);
    expect(hero.activeMountId).toBeNull();

    // 4. Enter Valenhold Grand Library and speak with Archivist Aldous to open Bestiary & Drop Codex!
    const libDoor = vh.portals.find((p) => p.targetZoneId === 'valenhold_library')!;
    hero.x = libDoor.x;
    hero.y = libDoor.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: libDoor.id }, 6300);
    expect(hero.zoneId).toBe('valenhold_library');
    const aldous = INTERIOR_BLUEPRINTS.valenhold_library.map.npcs.find((n) => n.id === 'npc_librarian')!;
    hero.x = aldous.x;
    hero.y = aldous.y + 1;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_npc', npcId: 'npc_librarian' }, 6350);
    const aldousDlg = msgs.find((m) => m.type === 'npc_dialogue');
    if (aldousDlg && aldousDlg.type === 'npc_dialogue') {
      expect(aldousDlg.payload.choices.some((c) => c.action === 'open_service')).toBe(true);
      world.handleMessage(hero.id, { type: 'quest_dialogue_action', npcId: 'npc_librarian', action: 'open_service' }, 6360);
    }
    expect(msgs.some((m) => m.type === 'npc_open' && m.npc.role === 'librarian')).toBe(true);

    // 5. Legacy tutorial save on removed 'menu_town_codex' step migrates cleanly to 'menu_social'
    const migrated = normalizeLoadedPlayer({
      ...structuredClone(hero),
      zoneId: TUTORIAL_ISLAND_ZONE_ID,
      tutorial: {
        completed: false,
        step: 'menu_town_codex',
        visitedMenus: ['spells', 'talents', 'skills', 'character', 'inventory', 'world_map', 'quests', 'slayer']
      }
    });
    expect(migrated.tutorial?.step).toBe('menu_social');
  });

  it('supports atomic bank_deposit_batch, bank_deposit_all (preserving locked items), and bank_withdraw_batch only beside Vaultkeeper Cedric', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.42);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('VaultBatchHero', 'knight', (m) => msgs.push(m));
    hero.inventory = [];
    hero.bank = [];

    const sword = createItemInstance('iron_runeblade', { id: 'b_sword', rarity: 'rare' });
    sword.locked = true; // Locked gear must remain in Bag!
    const bow = createItemInstance('ashwood_bow', { id: 'b_bow', rarity: 'uncommon' });
    const logs = createItemInstance('oak_log', { id: 'b_logs', quantity: 5 });
    const ore = createItemInstance('copper_ore', { id: 'b_ore', quantity: 4 });
    hero.inventory.push(sword, bow, logs, ore);

    // 1. Outdoors in Valenhold (away from Vaultkeeper Cedric) -> all batch bank ops are rejected!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'bank_deposit_batch', itemIds: [bow.id, logs.id] }, 1000);
    world.handleMessage(hero.id, { type: 'bank_deposit_all' }, 1050);
    expect(hero.bank.length).toBe(0);
    expect(hero.inventory.length).toBe(4);
    expect(msgs.some((m) => m.type === 'toast' && m.tone === 'warning')).toBe(true);

    // 2. Enter Valenhold Royal Bank & stand beside Vaultkeeper Cedric
    const bankDoor = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.targetZoneId === 'valenhold_bank')!;
    hero.x = bankDoor.x;
    hero.y = bankDoor.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: bankDoor.id }, 1100);
    expect(hero.zoneId).toBe('valenhold_bank');
    const cedric = INTERIOR_BLUEPRINTS.valenhold_bank.map.npcs.find((n) => n.role === 'banker')!;
    hero.x = cedric.x;
    hero.y = cedric.y + 1;

    // 3. Batch deposit [sword (locked), bow, logs] -> deposits bow & logs, keeps locked sword in Bag!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'bank_deposit_batch', itemIds: [sword.id, bow.id, logs.id] }, 1200);
    expect(hero.bank.map((i) => i.id).sort()).toEqual(['b_bow', 'b_logs']);
    expect(hero.inventory.map((i) => i.id).sort()).toEqual(['b_ore', 'b_sword']);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Deposited 2 stacks'))).toBe(true);

    // 4. Deposit All -> moves remaining unlocked ore into Bank while keeping locked sword safe!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'bank_deposit_all' }, 1300);
    expect(hero.bank.length).toBe(3);
    expect(hero.inventory.map((i) => i.id)).toEqual(['b_sword']);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('1 locked kept in Bag'))).toBe(true);

    // 5. Batch withdraw [bow, ore] back into Backpack (non-stackable raw ore x4 unpacks cleanly into 4 individual slots!)
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'bank_withdraw_batch', itemIds: ['b_bow', 'b_ore'] }, 1400);
    expect(hero.bank.map((i) => i.id)).toEqual(['b_logs']);
    expect(hero.inventory.some((i) => i.id === 'b_bow')).toBe(true);
    expect(hero.inventory.some((i) => i.id === 'b_sword')).toBe(true);
    const withdrawnOres = hero.inventory.filter((i) => i.templateId === 'copper_ore');
    expect(withdrawnOres).toHaveLength(4);
    expect(withdrawnOres.every((i) => i.quantity === 1)).toBe(true);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Withdrew 2 stacks'))).toBe(true);
  });

  it('supports Starter (Lv.1-9) Ability Trees, gates 1st Job trees by job & level, and balances exact 62 SP by Lv.30', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const novice = await world.addPlayer('NoviceTree', 'ranger', (m) => msgs.push(m));

    // Lv.1 Beginner starts with 2 Ability Points and can invest immediately in Starter Ability Trees
    expect(novice.level).toBe(1);
    expect(getPlayerJobTier(novice)).toBe(0);
    expect(novice.unspentSp).toBe(2);

    // 1st Job nodes are locked before 1st Job advancement
    world.handleMessage(novice.id, { type: 'allocate_sp', nodeId: 'rg_pierce_mastery' }, 1000);
    expect(getSkillRank(novice, 'rg_pierce_mastery')).toBe(0);

    // Allocate Starter Recovery Mastery + Shielding Patch mutator at Lv.1
    world.handleMessage(novice.id, { type: 'allocate_sp', nodeId: 'bg_patch_mastery' }, 1100);
    world.handleMessage(novice.id, { type: 'allocate_sp', nodeId: 'bg_mut_patch_shield' }, 1200);
    expect(getSkillRank(novice, 'bg_patch_mastery')).toBe(1);
    expect(getSkillRank(novice, 'bg_mut_patch_shield')).toBe(1);
    expect(novice.unspentSp).toBe(0);

    // Cast Beginner's Recovery -> Shielding Patch mutator grants a damage shield!
    novice.hp = Math.max(1, novice.maxHp - 30);
    world.handleMessage(novice.id, { type: 'cast_spell', spellId: 'beginner_quick_patch' }, 1300);
    expect(novice.shieldHp ?? 0).toBeGreaterThanOrEqual(32);

    // Advance to Lv.10 1st Job Bowman -> Lv.10 trees unlock, Lv.20 Wind/Hawk Focus trees remain gated until Lv.20
    let safety = 0;
    while (novice.level < FIRST_JOB_UNLOCK_LEVEL && safety++ < 40) {
      grantCharacterXp(novice, novice.xpToNext);
    }
    world.handleMessage(novice.id, { type: 'advance_first_job' }, 1400);
    expect(getSkillBranchesForTier('ranger', 1).length).toBe(7);
    expect(getSkillBranchesForTier('knight', 1).length).toBe(7);
    expect(getSkillBranchesForTier('wizard', 1).length).toBe(7);

    // Cannot invest in Lv.20 Hawk Focus tree at Lv.10
    world.handleMessage(novice.id, { type: 'allocate_sp', nodeId: 'rg_focus_mastery' }, 1500);
    expect(getSkillRank(novice, 'rg_focus_mastery')).toBe(0);

    // Reach Lv.20 & complete Beginner ability tree -> Lv.20 1st Job tree unlocks!
    while (novice.level < 20 && safety++ < 80) {
      grantCharacterXp(novice, novice.xpToNext);
    }
    maxTierAbilityPoints(novice, 0);
    world.handleMessage(novice.id, { type: 'allocate_sp', nodeId: 'rg_focus_mastery' }, 1600);
    expect(getSkillRank(novice, 'rg_focus_mastery')).toBe(1);

    // Exact Lv.30 SP math: Starter (20) + 1st Job (42) === 62 total earned by Lv.30 (1st Job)
    expect(getTotalEarnedSp(30, 1)).toBe(62);
    for (const cid of ['knight', 'wizard', 'ranger'] as const) {
      expect(getTierMaxPoints(cid, 0) + getTierMaxPoints(cid, 1)).toBe(getTotalEarnedSp(30, 1));
    }
  });

  it('auto-upgrades job Main Attacks on 1st & 2nd Job and lets players swap unlocked Main Attacks via set_basic_attack', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const archer = await world.addPlayer('SlingToBow', 'ranger', (m) => msgs.push(m));

    // Beginner Bowman starts with Slingshot Shot (5.4t orb projectile)
    expect(getEquippedBasicAttack(archer).id).toBe('basic_ranger_slingshot');
    expect(computePlayerStats(archer).attackRange).toBeCloseTo(BASIC_ATTACKS.basic_ranger_slingshot.range, 2);

    // Reject swapping to locked 1st Job Swift Arrow as Lv.1 Beginner
    world.handleMessage(archer.id, { type: 'set_basic_attack', attackId: 'basic_ranger_arrow' }, 1000);
    expect(getEquippedBasicAttack(archer).id).toBe('basic_ranger_slingshot');

    // Level to 10 & advance to 1st Job Bowman -> auto-replaces Main Attack with Swift Arrow (7.2t arrow)
    let safety = 0;
    while (archer.level < FIRST_JOB_UNLOCK_LEVEL && safety++ < 40) {
      grantCharacterXp(archer, archer.xpToNext);
    }
    world.handleMessage(archer.id, { type: 'advance_first_job' }, 1100);
    expect(getEquippedBasicAttack(archer).id).toBe('basic_ranger_arrow');
    expect(computePlayerStats(archer).attackRange).toBeCloseTo(BASIC_ATTACKS.basic_ranger_arrow.range, 2);

    // Can manually swap back to Slingshot Shot and fire a pebble ('orb') instead of an 'arrow'!
    world.handleMessage(archer.id, { type: 'set_basic_attack', attackId: 'basic_ranger_slingshot' }, 1200);
    expect(getEquippedBasicAttack(archer).id).toBe('basic_ranger_slingshot');
    expect(computePlayerStats(archer).attackRange).toBeCloseTo(BASIC_ATTACKS.basic_ranger_slingshot.range, 2);

    world.tick(2000);
    world.handleMessage(archer.id, { type: 'attack_aim', aimX: 0, aimY: 1, active: true }, 2010);
    world.tick(2030);
    world.handleMessage(archer.id, { type: 'attack_aim', aimX: 0, aimY: 1, active: false }, 2040);
    const slingState = [...msgs].reverse().find((m) => m.type === 'state');
    const slingProj =
      slingState && slingState.type === 'state'
        ? slingState.snapshot.projectiles.find((p) => p.ownerId === archer.id)
        : undefined;
    expect(slingProj?.style).toBe('orb');

    // Swap back to Swift Arrow -> fires an 'arrow'!
    world.handleMessage(archer.id, { type: 'set_basic_attack', attackId: 'basic_ranger_arrow' }, 3000);
    world.tick(3050);
    world.handleMessage(archer.id, { type: 'attack_aim', aimX: 0, aimY: 1, active: true }, 3080);
    world.tick(3100);
    world.handleMessage(archer.id, { type: 'attack_aim', aimX: 0, aimY: 1, active: false }, 3110);
    const arrowState = [...msgs].reverse().find((m) => m.type === 'state');
    const arrowProj =
      arrowState && arrowState.type === 'state'
        ? arrowState.snapshot.projectiles.find((p) => p.ownerId === archer.id && p.style === 'arrow')
        : undefined;
    expect(arrowProj?.style).toBe('arrow');

    // Level to 30 & choose Marksman -> auto-replaces Main Attack with Deadeye Arrow!
    while (archer.level < SUBCLASS_UNLOCK_LEVEL && safety++ < 120) {
      grantCharacterXp(archer, archer.xpToNext);
    }
    world.handleMessage(archer.id, { type: 'choose_subclass', subClass: 'sniper' }, 4000);
    expect(getEquippedBasicAttack(archer).id).toBe('basic_sniper_deadeye');
  });

  it('provides tiered Lv.1-9 Beginner Sticks, Toy Wands, and Slingshots in early monster drops and equips them at jobTier 0', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const knight = await world.addPlayer('StickKnight', 'knight', () => {});
    const wizard = await world.addPlayer('ToyMage', 'wizard', () => {});
    const ranger = await world.addPlayer('SlingScout', 'ranger', () => {});

    // Verify Lv.1-9 monsters drop upgraded Beginner Sticks, Toy Wands, Slingshots & Training Lid
    const earlyDropIds = new Set<string>();
    for (const monId of ['emerald_slime', 'wild_boar', 'briar_spider', 'timber_wolf', 'goblin_cutthroat', 'goblin_scout', 'meadow_skeleton', 'crypt_skeleton', 'bone_archer']) {
      for (const drop of MONSTER_TEMPLATES[monId].drops) {
        earlyDropIds.add(drop.templateId);
      }
    }
    for (const tplId of [
      'gnarled_oak_branch',
      'ironbark_stick',
      'pot_lid_buckler',
      'sparkler_toy_wand',
      'moonbeam_toy_wand',
      'oak_slingshot',
      'catacomb_slingshot'
    ]) {
      expect(earlyDropIds.has(tplId)).toBe(true);
      expect(ITEM_TEMPLATES[tplId]?.requiredJobTier).toBe(0);
    }

    // Level Beginners to Lv.7 so they can equip rare/epic Lv.4 & Lv.7 Beginner weapons while still jobTier 0
    for (const p of [knight, wizard, ranger]) {
      let s = 0;
      while (p.level < 7 && s++ < 25) grantCharacterXp(p, p.xpToNext);
      expect(getPlayerJobTier(p)).toBe(0);
    }

    const epicStick = createItemInstance('ironbark_stick', { id: 'rare_stick_1', rarity: 'epic' });
    const lid = createItemInstance('pot_lid_buckler', { id: 'rare_lid_1', rarity: 'rare' });
    const epicWand = createItemInstance('moonbeam_toy_wand', { id: 'rare_wand_1', rarity: 'epic' });
    const epicSling = createItemInstance('catacomb_slingshot', { id: 'rare_sling_1', rarity: 'epic' });
    knight.inventory.push(epicStick, lid);
    wizard.inventory.push(epicWand);
    ranger.inventory.push(epicSling);

    world.handleMessage(knight.id, { type: 'equip_item', itemId: epicStick.id }, 1000);
    world.handleMessage(knight.id, { type: 'equip_item', itemId: lid.id }, 1020);
    world.handleMessage(wizard.id, { type: 'equip_item', itemId: epicWand.id }, 1040);
    world.handleMessage(ranger.id, { type: 'equip_item', itemId: epicSling.id }, 1060);

    expect(knight.equipment.weapon?.templateId).toBe('ironbark_stick');
    expect(knight.equipment.weapon?.rarity).toBe('epic');
    expect(knight.equipment.offhand?.templateId).toBe('pot_lid_buckler');
    expect(wizard.equipment.weapon?.templateId).toBe('moonbeam_toy_wand');
    expect(ranger.equipment.weapon?.templateId).toBe('catacomb_slingshot');

    // Advancing Knight to 1st Job at Lv.10 replaces Beginner Stick & Training Lid with real 1st Job gear!
    let s = 0;
    while (knight.level < FIRST_JOB_UNLOCK_LEVEL && s++ < 25) grantCharacterXp(knight, knight.xpToNext);
    world.handleMessage(knight.id, { type: 'advance_first_job' }, 2000);
    expect(knight.equipment.weapon?.templateId).toBe('iron_runeblade');
    expect(knight.equipment.offhand?.templateId).toBe('oak_buckler');
  });

  it('reports exact class, job tier, level, skill, and stat requirements via checkItemEquipRequirements and handleEquipItem', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('GlacierKnight', 'knight', (m) => msgs.push(m));
    let s = 0;
    while (knight.level < 19 && s++ < 60) grantCharacterXp(knight, knight.xpToNext);
    world.handleMessage(knight.id, { type: 'advance_first_job' }, 1000);
    expect(knight.level).toBe(19);
    expect(getPlayerJobTier(knight)).toBe(1);

    // Glacier Vanguard Greatsword requires Knight + 1st Job + Lv.84 -> Lv.19 Knight gets clear level error!
    const glacierSword = createItemInstance('glacier_greatsword', { id: 'test_glacier_1', rarity: 'rare' });
    knight.inventory.push(glacierSword);
    const check19 = checkItemEquipRequirements(knight, glacierSword);
    expect(check19.ok).toBe(false);
    expect(check19.classMet).toBe(true);
    expect(check19.jobMet).toBe(true);
    expect(check19.levelMet).toBe(false);
    expect(check19.minLevel).toBe(84);
    expect(check19.requiredJobTier).toBe(1);
    expect(check19.reasons[0]).toContain('Requires Character Level 84 (you are Level 19)');

    msgs.length = 0;
    world.handleMessage(knight.id, { type: 'equip_item', itemId: glacierSword.id }, 1100);
    expect(knight.equipment.weapon?.id).not.toBe(glacierSword.id);
    expect(
      msgs.some(
        (m) =>
          m.type === 'toast' &&
          m.tone === 'warning' &&
          m.text.includes('Cannot equip Glacier Vanguard Greatsword') &&
          m.text.includes('Requires Character Level 84 (you are Level 19)')
      )
    ).toBe(true);

    // Reaching Level 84 allows equipping Glacier Vanguard Greatsword cleanly!
    while (knight.level < 84 && s++ < 200) grantCharacterXp(knight, knight.xpToNext);
    expect(checkItemEquipRequirements(knight, glacierSword).ok).toBe(true);
    world.handleMessage(knight.id, { type: 'equip_item', itemId: glacierSword.id }, 1200);
    expect(knight.equipment.weapon?.id).toBe(glacierSword.id);

    // Lv.1 Beginner Bowman trying to equip Glacier Vanguard Greatsword sees ALL 3 reasons (class, 1st Job, Level)!
    const newbieBow = await world.addPlayer('NewbieBow', 'ranger', () => {});
    const multiCheck = checkItemEquipRequirements(newbieBow, glacierSword);
    expect(multiCheck.ok).toBe(false);
    expect(multiCheck.classMet).toBe(false);
    expect(multiCheck.jobMet).toBe(false);
    expect(multiCheck.levelMet).toBe(false);
    expect(multiCheck.reasons.length).toBe(3);
  });

  it('supports Party Finder (LFG) posting with auto-party creation, min-level gating, 1-tap join, and unlisting', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const leaderMsgs: ServerMessage[] = [];
    const lowMsgs: ServerMessage[] = [];
    const highMsgs: ServerMessage[] = [];

    const leader = await world.addPlayer('LfgLeader', 'knight', (m) => leaderMsgs.push(m));
    const lowHero = await world.addPlayer('LfgLow', 'wizard', (m) => lowMsgs.push(m));
    const highHero = await world.addPlayer('LfgHigh', 'ranger', (m) => highMsgs.push(m));

    let s = 0;
    while (leader.level < 12 && s++ < 40) grantCharacterXp(leader, leader.xpToNext);
    while (highHero.level < 12 && s++ < 80) grantCharacterXp(highHero, highHero.xpToNext);

    // Solo player posting to Party Finder auto-creates a party and publishes the LFG listing
    world.handleMessage(
      leader.id,
      { type: 'party_set_lfg', lfg: { activity: 'rift', minLevel: 10, note: 'Fast Tier 1 Rift' } },
      5000
    );
    expect(leader.partyId).toBeTruthy();
    const postedState = [...leaderMsgs].reverse().find((m) => m.type === 'state' && m.parties);
    const listedParty =
      postedState && postedState.type === 'state'
        ? postedState.parties?.find((p) => p.id === leader.partyId)
        : undefined;
    expect(listedParty?.lfg?.activity).toBe('rift');
    expect(listedParty?.lfg?.minLevel).toBe(10);
    expect(listedParty?.lfg?.note).toBe('Fast Tier 1 Rift');

    // Lv.1 player is blocked from joining a Lv.10+ LFG listing
    world.handleMessage(lowHero.id, { type: 'party_join', partyId: leader.partyId! }, 5100);
    expect(lowHero.partyId).toBeNull();
    expect(
      lowMsgs.some((m) => m.type === 'toast' && m.text.includes('requires Lv.10+'))
    ).toBe(true);

    // Lv.12 player joins seamlessly via 1-tap party_join
    world.handleMessage(highHero.id, { type: 'party_join', partyId: leader.partyId! }, 5200);
    expect(highHero.partyId).toBe(leader.partyId);

    // Non-leader cannot unlist; leader can unlist cleanly
    world.handleMessage(highHero.id, { type: 'party_set_lfg', lfg: null }, 5300);
    world.tick(5350);
    const stillListed = [...leaderMsgs].reverse().find((m) => m.type === 'state' && m.parties);
    expect(
      stillListed && stillListed.type === 'state'
        ? stillListed.parties?.find((p) => p.id === leader.partyId)?.lfg?.activity
        : null
    ).toBe('rift');

    world.handleMessage(leader.id, { type: 'party_set_lfg', lfg: null }, 5400);
    const unlistedState = [...leaderMsgs].reverse().find((m) => m.type === 'state' && m.parties);
    expect(
      unlistedState && unlistedState.type === 'state'
        ? unlistedState.parties?.find((p) => p.id === leader.partyId)?.lfg
        : 'missing'
    ).toBeNull();
  });

  it('triggers Boss Phase 2 at 50% HP with Ward Shield and allows interrupting channeled boss casts for +25% vulnerability', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const knight = await world.addPlayer('Breaker', 'knight', (m) => msgs.push(m));
    let s = 0;
    while (knight.level < 15 && s++ < 50) grantCharacterXp(knight, knight.xpToNext);
    world.handleMessage(knight.id, { type: 'advance_first_job' }, 1000);

    // Move knight to meadows and spawn a boss right beside them
    const zonesMap = (world as unknown as { zones: Map<string, any> }).zones;
    const meadows = zonesMap.get('meadows');
    knight.zoneId = 'meadows';
    knight.x = 12;
    knight.y = 12;

    const boss = (world as unknown as { spawnMonsterInZone: Function }).spawnMonsterInZone(
      meadows,
      'crypt_warden_boss',
      13,
      12,
      {
        isBoss: true,
        hpScale: 1
      }
    );
    expect(boss.bossPhase).toBe(1);

    // Put boss into an interruptible channeled cast
    boss.telegraph = {
      x: boss.x,
      y: boss.y,
      radius: 4.1,
      innerRadius: 1.65,
      shape: 'ring',
      color: '#38bdf8',
      startedAt: 2000,
      triggersAt: 3600,
      label: 'Frostwave Ring',
      interruptible: true
    };
    world.handleMessage(knight.id, { type: 'cast_spell', spellId: 'knight_mystic_taunt' }, 2200);
    expect(boss.telegraph).toBeNull();
    expect(boss.vulnerableUntil).toBeGreaterThan(2200);
    expect(boss.staggeredUntil).toBeGreaterThan(2200);

    // Drop boss below 50% HP -> triggers Phase 2 with bonus Ward shield!
    boss.hp = Math.floor(boss.maxHp * 0.52);
    boss.eliteShieldHp = 0;
    const sp = (world as unknown as { players: Map<string, any> }).players.get(knight.id);
    (world as unknown as { applyDamageToMonster: Function }).applyDamageToMonster(
      sp,
      meadows,
      boss,
      2.5,
      0,
      '#fff',
      2500,
      false,
      true,
      false,
      'knight_radiant_cleave'
    );
    expect(boss.bossPhase).toBe(2);
    expect(boss.eliteShieldHp).toBeGreaterThanOrEqual(40);
  });

  it('triggers Thermal Shatter, Venom Rupture, and Radiant Retribution elemental/class party combos', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.01); // low rng guarantees crit for Venom Rupture!
    const events: Array<{ text?: string; sourcePlayerId?: string; sourceLabel?: string }> = [];
    const mage = await world.addPlayer('ComboMage', 'wizard', (m) => {
      if (m.type === 'effects') events.push(...m.events);
    });
    const knight = await world.addPlayer('ComboTank', 'knight', () => {});
    const ranger = await world.addPlayer('ComboBow', 'ranger', () => {});

    for (const p of [mage, knight, ranger]) {
      let s = 0;
      while (p.level < 30 && s++ < 120) grantCharacterXp(p, p.xpToNext);
    }
    world.handleMessage(mage.id, { type: 'advance_first_job' }, 1000);
    world.handleMessage(knight.id, { type: 'advance_first_job' }, 1000);
    world.handleMessage(ranger.id, { type: 'advance_first_job' }, 1000);
    world.handleMessage(knight.id, { type: 'choose_subclass', subClass: 'paladin' }, 1010);

    // Put all 3 in a party inside meadows
    world.handleMessage(knight.id, { type: 'party_create' }, 1020);
    world.handleMessage(mage.id, { type: 'party_join', partyId: knight.partyId! }, 1030);
    world.handleMessage(ranger.id, { type: 'party_join', partyId: knight.partyId! }, 1040);

    const zonesMap = (world as unknown as { zones: Map<string, any> }).zones;
    const playersMap = (world as unknown as { players: Map<string, any> }).players;
    const meadows = zonesMap.get('meadows');
    for (const p of [mage, knight, ranger]) {
      p.zoneId = 'meadows';
      p.x = 12;
      p.y = 12;
    }
    mage.x = 10.2;
    const target = (world as unknown as { spawnMonsterInZone: Function }).spawnMonsterInZone(
      meadows,
      'crypt_warden_boss',
      13,
      12,
      {
        isBoss: true,
        hpScale: 5
      }
    );
    const applyDmg = (world as unknown as { applyDamageToMonster: Function }).applyDamageToMonster.bind(world);

    // 1) Thermal Shatter: Frost primes Chill, Fire detonates Thermal Shatter!
    applyDmg(playersMap.get(mage.id), meadows, target, 1, 0, '#38bdf8', 2000, false, true, false, 'wizard_frost_nova');
    expect(target.chilledUntil).toBeGreaterThan(2000);
    applyDmg(playersMap.get(mage.id), meadows, target, 1, 0, '#f97316', 3300, false, true, false, 'pyro_inferno_meteor');
    world.tick(3350);
    expect(events.some((e) => e.text?.includes('THERMAL SHATTER!'))).toBe(true);

    // 2) Venom Rupture: Poison primes target, Crit detonates Venom Rupture!
    target.poisonedUntil = 12000;
    applyDmg(playersMap.get(ranger.id), meadows, target, 1, 1.0, '#4ade80', 5000, false, true, false, 'ranger_piercing_shot');
    world.tick(5050);
    expect(events.some((e) => e.text?.includes('VENOM RUPTURE!'))).toBe(true);

    // 3) Radiant Retribution: Taunted target hit by Smite heals party!
    mage.hp = Math.floor(mage.maxHp * 0.5);
    const mageHpBefore = mage.hp;
    target.tauntUntil = 12000;
    applyDmg(playersMap.get(knight.id), meadows, target, 1, 0, '#fde047', 6500, false, true, false, 'paladin_holy_smite');
    world.tick(6550);
    expect(events.some((e) => e.text?.includes('RADIANT RETRIBUTION!'))).toBe(true);
    expect(mage.hp).toBeGreaterThan(mageHpBefore);
    expect(
      events.some((e) => e.sourcePlayerId === mage.id && e.sourceLabel === 'Thermal Shatter')
    ).toBe(true);
    expect(
      events.some((e) => e.sourcePlayerId === knight.id && e.sourceLabel === 'Radiant Retribution')
    ).toBe(true);
  });

  it('supports Endgame Skilling Gear Loop: Rune Imbue socketing, Smithing Rare+ Reforging, and 10m Well-Fed / Boss Elixirs', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.42);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('MasterCrafter', 'knight', (m) => msgs.push(m));

    // Place hero inside Orin's Forge beside Orin the Forgemaster
    hero.zoneId = 'valenhold_forge';
    const forgeMap = (world as unknown as { zones: Map<string, any> }).zones.get('valenhold_forge').map;
    const orin = forgeMap.npcs.find((n: any) => n.role === 'blacksmith');
    hero.x = orin.x;
    hero.y = orin.y + 1;
    hero.gold = 2000;
    hero.skills.runecrafting.level = 5;

    const rareBlade = createItemInstance('moonlit_claymore', { id: 'rare_blade_1', rarity: 'rare' });
    rareBlade.bonusStats = { attack: 1 };
    const emberRune = createItemInstance('ember_surge_rune', { id: 'rune_1', quantity: 1 });
    const stone = createItemInstance('starlight_stone', { id: 'stone_1', quantity: 2 });
    const elixir = createItemInstance('elixir_might', { id: 'elix_1', quantity: 1 });
    const meal = createItemInstance('starlight_salmon_stew', { id: 'meal_1', quantity: 1 });
    hero.inventory.push(rareBlade, emberRune, stone, elixir, meal);

    const atkBefore = getEffectiveItemStats(rareBlade).attack ?? 0;

    // 1) Socket Runecrafting Ember Imbue into rareBlade -> adds +6 ATK/+6 MAG/+3% Crit and +40 RC XP
    world.handleMessage(
      hero.id,
      { type: 'forge_imbue_rune', itemId: rareBlade.id, runeTemplateId: 'ember_surge_rune' },
      3000
    );
    expect(rareBlade.imbuedRune?.id).toBe('ember_surge_rune');
    expect((getEffectiveItemStats(rareBlade).attack ?? 0) - atkBefore).toBe(6);

    // 2) Reforge Rare+ bonus affixes via Smithing -> updates bonusStats safely & grants Smithing XP
    const smithXpBefore = hero.skills.smithing.xp;
    world.handleMessage(hero.id, { type: 'forge_reforge_item', itemId: rareBlade.id }, 3100);
    expect(hero.skills.smithing.xp).toBeGreaterThan(smithXpBefore);
    expect(Object.keys(rareBlade.bonusStats).length).toBeGreaterThanOrEqual(2);

    // 3) Cooked meals & Herblore Elixirs grant full 10-minute (600,000ms) Well-Fed / Boss Elixir duration
    world.handleMessage(hero.id, { type: 'use_item', itemId: elixir.id }, 4000);
    world.handleMessage(hero.id, { type: 'use_item', itemId: meal.id }, 4100);
    const elixirBuff = hero.buffs.find((b) => b.icon === 'elixir_might');
    const mealBuff = hero.buffs.find((b) => b.icon === 'starlight_salmon_stew');
    expect(elixirBuff && elixirBuff.expiresAt - 4000).toBeGreaterThanOrEqual(600_000);
    expect(mealBuff && mealBuff.expiresAt - 4100).toBeGreaterThanOrEqual(600_000);
  });

  it('populates Death Recap on defeat, blocks actions while downed, and revives in Valenhold with 5s Sanctuary Grace invulnerability', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.45);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('RecapKnight', 'knight', (m) => msgs.push(m));

    // Place hero in Meadows right beside a live monster
    const meadows = (world as unknown as { zones: Map<string, any> }).zones.get('meadows');
    const playersMap = (world as unknown as { players: Map<string, any> }).players;
    const sp = playersMap.get(hero.id);
    hero.zoneId = 'meadows';
    const mon = Array.from(meadows.monsters.values())[0] as any;
    hero.x = mon.x;
    hero.y = mon.y;
    hero.hp = 12;

    const applyHit = (world as unknown as { applyMonsterHitToPlayer: Function }).applyMonsterHitToPlayer.bind(world);
    applyHit(mon, 200, sp, meadows, 5000, false, 'melee');

    // Hero is downed with a populated Death Recap instead of an abrupt teleport
    expect(hero.hp).toBe(0);
    expect(hero.deathRecap).toBeTruthy();
    expect(hero.deathRecap?.killerName).toBe(mon.name);
    expect(hero.deathRecap?.recentHits.length).toBeGreaterThan(0);
    expect(hero.zoneId).toBe('meadows');

    // Movement and attacks are ignored while downed
    const downedX = hero.x;
    world.handleMessage(hero.id, { type: 'move_vec', dx: 1, dy: 0 }, 5100);
    world.tick(5250);
    expect(hero.x).toBe(downedX);

    // Reviving warps back to Valenhold at full HP/MP and grants 5s Sanctuary Grace invulnerability
    world.handleMessage(hero.id, { type: 'revive_in_town' }, 6000);
    expect(hero.deathRecap).toBeNull();
    expect(hero.zoneId).toBe('valenhold');
    expect(hero.hp).toBe(hero.maxHp);
    expect(hero.mp).toBe(hero.maxMp);
    expect(hero.invulnUntil).toBe(11000);
    const graceBuff = hero.buffs.find((b) => b.id === 'sanctuary_grace');
    expect(graceBuff).toBeTruthy();
    expect(graceBuff?.expiresAt).toBe(11000);

    // Incoming monster damage is blocked during the 5s Sanctuary Grace window
    const hpBeforeGraceHit = hero.hp;
    applyHit(mon, 200, sp, meadows, 7500, false, 'melee');
    expect(hero.hp).toBe(hpBeforeGraceHit);
  });

  it('registers Lv.60+ Sunlit Temple PQ and Lv.120+ Obsidian Crucible PQ with level gating and themed instanced maps', async () => {
    expect(PQ_LIST.some((p) => p.id === 'desert_temple' && p.minLevel === 60)).toBe(true);
    expect(PQ_LIST.some((p) => p.id === 'obsidian_crucible' && p.minLevel === 120)).toBe(true);
    expect(
      PQ_DEFINITIONS.desert_temple.stages.some((s) => s.spawns.some((sp) => sp.templateId === 'pharaoh_archon_boss'))
    ).toBe(true);
    expect(
      PQ_DEFINITIONS.obsidian_crucible.stages.some((s) =>
        s.spawns.some((sp) => sp.templateId === 'obsidian_overlord_boss')
      )
    ).toBe(true);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    const msgs: ServerMessage[] = [];
    const leader = await world.addPlayer('PqHero', 'knight', (m) => msgs.push(m));
    leader.zoneId = 'valenhold';
    world.handleMessage(leader.id, { type: 'party_create', name: 'Raiders' }, 1000);

    // Lv.59 cannot enter Lv.60+ Sunlit Temple PQ
    leader.level = 59;
    world.handleMessage(leader.id, { type: 'pq_enter', pqId: 'desert_temple' }, 1100);
    expect(leader.zoneId).toBe('valenhold');

    // Lv.60 enters Sunlit Temple PQ cleanly
    leader.level = 60;
    world.handleMessage(leader.id, { type: 'pq_enter', pqId: 'desert_temple' }, 1200);
    expect(leader.zoneId).toContain('pq_desert_temple');
    world.handleMessage(leader.id, { type: 'pq_leave' }, 1300);
    expect(leader.zoneId).toBe('valenhold');

    // Lv.119 cannot enter Lv.120+ Obsidian Crucible PQ, Lv.120 succeeds
    leader.level = 119;
    world.handleMessage(leader.id, { type: 'pq_enter', pqId: 'obsidian_crucible' }, 1400);
    expect(leader.zoneId).toBe('valenhold');

    leader.level = 120;
    world.handleMessage(leader.id, { type: 'pq_enter', pqId: 'obsidian_crucible' }, 1500);
    expect(leader.zoneId).toContain('pq_obsidian_crucible');
  });

  it('salvages Rare+ equipment at Orins Forge into Starlight Stones, Rune Essence, gold, and Smithing XP while rejecting Common/locked/remote items', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('Salvager', 'knight', (m) => msgs.push(m));

    const commonSword = createItemInstance('iron_runeblade', { id: 'salv_common', rarity: 'common' });
    const lockedEpic = createItemInstance('moonlit_claymore', { id: 'salv_locked', rarity: 'epic' });
    lockedEpic.locked = true;
    const epicBlade = createItemInstance('moonlit_claymore', { id: 'salv_epic', rarity: 'epic' });
    epicBlade.upgradeLevel = 3;
    hero.inventory.push(commonSword, lockedEpic, epicBlade);

    // Remote salvage outside Orin's Forge is rejected
    hero.zoneId = 'valenhold';
    world.handleMessage(hero.id, { type: 'forge_salvage_item', itemId: epicBlade.id }, 1000);
    expect(hero.inventory.some((i) => i.id === epicBlade.id)).toBe(true);

    // Walk into Orin's Forge beside Orin
    hero.zoneId = 'valenhold_forge';
    const forgeMap = (world as unknown as { zones: Map<string, any> }).zones.get('valenhold_forge').map;
    const orin = forgeMap.npcs.find((n: any) => n.role === 'blacksmith');
    hero.x = orin.x;
    hero.y = orin.y + 1;

    // Common and locked items cannot be salvaged
    world.handleMessage(hero.id, { type: 'forge_salvage_item', itemId: commonSword.id }, 1100);
    world.handleMessage(hero.id, { type: 'forge_salvage_item', itemId: lockedEpic.id }, 1200);
    expect(hero.inventory.some((i) => i.id === commonSword.id)).toBe(true);
    expect(hero.inventory.some((i) => i.id === lockedEpic.id)).toBe(true);

    // Epic +3 blade salvages cleanly for exact expected materials, gold, and Smithing XP
    const expected = getEquipmentSalvageYield(epicBlade)!;
    expect(expected).toBeTruthy();
    const goldBefore = hero.gold;
    const smithXpBefore = hero.skills.smithing.xp;
    const stonesBefore = hero.inventory.find((i) => i.templateId === 'starlight_stone')?.quantity ?? 0;
    const essenceBefore = hero.inventory.find((i) => i.templateId === 'rune_essence')?.quantity ?? 0;
    world.handleMessage(hero.id, { type: 'forge_salvage_item', itemId: epicBlade.id }, 1300);

    expect(hero.inventory.some((i) => i.id === epicBlade.id)).toBe(false);
    expect(hero.gold).toBe(goldBefore + expected.gold);
    expect(hero.skills.smithing.xp).toBeGreaterThanOrEqual(smithXpBefore + expected.smithingXp);
    const stonesAfter = hero.inventory.find((i) => i.templateId === 'starlight_stone')?.quantity ?? 0;
    const essenceAfter = hero.inventory.find((i) => i.templateId === 'rune_essence')?.quantity ?? 0;
    expect(stonesAfter - stonesBefore).toBe(expected.stones);
    expect(essenceAfter - essenceBefore).toBe(expected.essence);
  });

  it('tracks recent merchant sales up to MAX_SHOP_BUYBACK_ITEMS and restores sold gear via buyback_item beside Bram', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('BuybackHero', 'ranger', (m) => msgs.push(m));

    hero.zoneId = 'valenhold';
    const townMap = (world as unknown as { zones: Map<string, any> }).zones.get('valenhold').map;
    const bram = townMap.npcs.find((n: any) => n.role === 'merchant');
    hero.x = bram.x;
    hero.y = bram.y + 1;

    const rareBow = createItemInstance('windrunner_longbow', { id: 'bb_bow_1', rarity: 'rare' });
    rareBow.upgradeLevel = 2;
    rareBow.bonusStats = { attack: 9, critChance: 4 };
    hero.inventory.push(rareBow);

    const goldBeforeSell = hero.gold;
    world.handleMessage(hero.id, { type: 'sell_item', itemId: rareBow.id }, 1000);
    expect(hero.inventory.some((i) => i.id === rareBow.id)).toBe(false);
    const soldPrice = hero.gold - goldBeforeSell;
    expect(soldPrice).toBeGreaterThan(0);
    expect(hero.buybackItems?.length).toBe(1);
    const buybackEntry = hero.buybackItems![0];
    expect(buybackEntry.item.templateId).toBe('windrunner_longbow');
    expect(buybackEntry.soldPrice).toBe(soldPrice);

    // Buyback restores exact upgraded item & bonus stats at exact sold price
    world.handleMessage(hero.id, { type: 'buyback_item', itemId: buybackEntry.item.id }, 1100);
    expect(hero.gold).toBe(goldBeforeSell);
    expect(hero.buybackItems?.length).toBe(0);
    const restored = hero.inventory.find((i) => i.templateId === 'windrunner_longbow' && i.upgradeLevel === 2);
    expect(restored?.upgradeLevel).toBe(2);
    expect(restored?.bonusStats.attack).toBe(9);

    // Cap buyback history at MAX_SHOP_BUYBACK_ITEMS (10)
    for (let i = 0; i < MAX_SHOP_BUYBACK_ITEMS + 3; i++) {
      const it = createItemInstance('iron_runeblade', { id: `bb_cap_${i}`, rarity: 'common' });
      hero.inventory.push(it);
      world.handleMessage(hero.id, { type: 'sell_item', itemId: it.id }, 1200 + i * 10);
    }
    expect(hero.buybackItems?.length).toBe(MAX_SHOP_BUYBACK_ITEMS);

    // Selling a stack with explicit quantity sells exact count & records full stack in Buyback
    const pots = createItemInstance('health_potion', { id: 'stack_pot_1', quantity: 10 });
    hero.inventory.push(pots);
    const goldBeforeStack = hero.gold;
    const unitVal = Math.max(1, pots.sellValue);
    world.handleMessage(hero.id, { type: 'sell_item', itemId: pots.id, quantity: 3 }, 2000);
    expect(pots.quantity).toBe(7);
    expect(hero.gold).toBe(goldBeforeStack + unitVal * 3);
    expect(hero.buybackItems?.[0].item.quantity).toBe(3);
    expect(hero.buybackItems?.[0].soldPrice).toBe(unitVal * 3);

    world.handleMessage(hero.id, { type: 'sell_item', itemId: pots.id, quantity: 7 }, 2100);
    expect(hero.inventory.some((i) => i.id === pots.id)).toBe(false);
    expect(hero.gold).toBe(goldBeforeStack + unitVal * 10);
    expect(hero.buybackItems?.[0].item.quantity).toBe(7);
    expect(hero.buybackItems?.[0].soldPrice).toBe(unitVal * 7);
  });

  it('enforces a gold Royal Transfer Fee on Shared Account Vault deposits/withdrawals and shares stored items across characters on the same account', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    const bankMap = (world as unknown as { zones: Map<string, any> }).zones.get('valenhold_bank').map;
    const cedric = bankMap.npcs.find((n: any) => n.role === 'banker');

    const msgsA: ServerMessage[] = [];
    const stateA = createNewPlayer('VaultAlpha', 'knight', { skipTutorial: true });
    stateA.accountId = 'acct_royal_vault_test';
    stateA.zoneId = 'valenhold_bank';
    stateA.x = cedric.x;
    stateA.y = cedric.y + 1;
    const rareArmor = createItemInstance('squire_hauberk', { id: 'shared_armor_1', rarity: 'rare' });
    rareArmor.upgradeLevel = 2;
    stateA.inventory.push(rareArmor);
    const expectedFee = getSharedVaultTransferFee(rareArmor, 1);
    expect(expectedFee).toBe(150); // Rare base 100g + 2 * 25g upgrade = 150g

    // Insufficient gold blocks Shared Account Vault deposit
    stateA.gold = expectedFee - 1;
    const charA = await world.addLoadedPlayer(stateA, (m) => msgsA.push(m));
    world.handleMessage(charA.id, { type: 'shared_bank_deposit', itemId: rareArmor.id }, 1000);
    expect(charA.sharedBank?.length ?? 0).toBe(0);
    expect(charA.inventory.some((i) => i.id === rareArmor.id)).toBe(true);

    // Sufficient gold deposits item & deducts exact Royal Transfer Fee
    charA.gold = 500;
    world.handleMessage(charA.id, { type: 'shared_bank_deposit', itemId: rareArmor.id }, 1100);
    expect(charA.gold).toBe(500 - expectedFee);
    expect(charA.inventory.some((i) => i.id === rareArmor.id)).toBe(false);
    expect(charA.sharedBank?.length).toBe(1);
    expect(charA.sharedBank?.length).toBeLessThanOrEqual(MAX_SHARED_BANK_SIZE);
    await world.removePlayer(charA.id);

    // Second character on the SAME account sees the item in Shared Account Vault and pays fee to withdraw it
    const msgsB: ServerMessage[] = [];
    const stateB = createNewPlayer('VaultBeta', 'wizard', { skipTutorial: true });
    stateB.accountId = 'acct_royal_vault_test';
    stateB.zoneId = 'valenhold_bank';
    stateB.x = cedric.x;
    stateB.y = cedric.y + 1;
    stateB.gold = 400;
    const charB = await world.addLoadedPlayer(stateB, (m) => msgsB.push(m));
    const vaulted = charB.sharedBank?.find((i) => i.templateId === 'squire_hauberk' && i.upgradeLevel === 2);
    expect(vaulted).toBeTruthy();

    world.handleMessage(charB.id, { type: 'shared_bank_withdraw', itemId: vaulted!.id }, 2000);
    expect(charB.gold).toBe(400 - expectedFee);
    expect(charB.sharedBank?.length).toBe(0);
    expect(charB.inventory.some((i) => i.templateId === 'squire_hauberk' && i.upgradeLevel === 2)).toBe(true);
  });

  it('adds Wheaten Terrier to Valenhold Pet Sanctuary and delivers Grand Exchange sale alerts & friend-online notifications', async () => {
    // 1. Wheaten Terrier definition & Sanctuary adoption
    expect(PET_DEFS.wheaten_terrier).toBeTruthy();
    expect(PET_DEFS.wheaten_terrier.name).toBe('Wheaten Terrier');
    expect(PET_DEFS.wheaten_terrier.adoptCostGold).toBe(260);
    expect(PET_LIST.some((p) => p.id === 'wheaten_terrier')).toBe(true);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    const petMap = (world as unknown as { zones: Map<string, any> }).zones.get('valenhold_pet_sanctuary').map;
    const willow = petMap.npcs.find((n: any) => n.role === 'pet_keeper');

    const msgsSeller: ServerMessage[] = [];
    const seller = await world.addPlayer('PetLover', 'ranger', (m) => msgsSeller.push(m));
    seller.zoneId = 'valenhold_pet_sanctuary';
    seller.x = willow.x;
    seller.y = willow.y + 1;
    seller.gold = 600;

    world.handleMessage(seller.id, { type: 'pet_adopt', petId: 'wheaten_terrier' }, 1000);
    expect(seller.ownedPets).toContain('wheaten_terrier');
    expect(seller.gold).toBe(340);
    world.handleMessage(seller.id, { type: 'pet_set_active', petId: 'wheaten_terrier' }, 1100);
    expect(seller.activePetId).toBe('wheaten_terrier');

    // 2. Online friend receives friend_online notification on login
    const msgsBuyer: ServerMessage[] = [];
    const buyer = await world.addPlayer('BuddyHero', 'knight', (m) => msgsBuyer.push(m));
    world.handleMessage(seller.id, { type: 'friend_add', targetName: 'BuddyHero' }, 1200);
    await world.removePlayer(buyer.id);

    msgsSeller.length = 0;
    const buyerRejoined = await world.addPlayer('BuddyHero', 'knight', (m) => msgsBuyer.push(m));
    expect(
      msgsSeller.some((m) => m.type === 'friend_online' && m.friendName === 'BuddyHero')
    ).toBe(true);

    // 3. Online Grand Exchange sale emits market_sale_alert and updates unreadMarketMailCount
    const geMap = (world as unknown as { zones: Map<string, any> }).zones.get('valenhold').map;
    const clerk = geMap.npcs.find((n: any) => n.role === 'exchange_clerk');
    seller.zoneId = 'valenhold';
    seller.x = clerk.x;
    seller.y = clerk.y + 1;
    buyerRejoined.zoneId = 'valenhold';
    buyerRejoined.x = clerk.x + 1;
    buyerRejoined.y = clerk.y + 1;
    buyerRejoined.gold = 500;

    const listedSword = createItemInstance('iron_runeblade', { id: 'ge_alert_sword', rarity: 'rare' });
    seller.inventory.push(listedSword);
    world.handleMessage(seller.id, { type: 'market_list_item', itemId: listedSword.id, priceGold: 100 }, 2000);
    const mktMsg = msgsSeller.filter((m) => m.type === 'market_state').pop();
    const listingId = mktMsg && mktMsg.type === 'market_state' ? mktMsg.market.listings[0]?.id : '';
    expect(listingId).toBeTruthy();

    msgsSeller.length = 0;
    world.handleMessage(buyerRejoined.id, { type: 'market_buy', listingId }, 2100);
    expect(msgsSeller.some((m) => m.type === 'market_sale_alert' && m.unreadCount === 1)).toBe(true);
    expect(seller.unreadMarketMailCount).toBe(1);

    world.handleMessage(seller.id, { type: 'market_claim' }, 2200);
    expect(seller.unreadMarketMailCount).toBe(0);
  });

  it('adds Balinese Cat, Orange Cat, and Cornish Rex to Valenhold Pet Sanctuary for adoption and summoning', async () => {
    expect(PET_DEFS.balinese_cat).toBeTruthy();
    expect(PET_DEFS.balinese_cat.name).toBe('Balinese Cat');
    expect(PET_DEFS.balinese_cat.adoptCostGold).toBe(240);

    expect(PET_DEFS.orange_cat).toBeTruthy();
    expect(PET_DEFS.orange_cat.name).toBe('Orange Cat');
    expect(PET_DEFS.orange_cat.adoptCostGold).toBe(140);

    expect(PET_DEFS.cornish_rex).toBeTruthy();
    expect(PET_DEFS.cornish_rex.name).toBe('Cornish Rex');
    expect(PET_DEFS.cornish_rex.adoptCostGold).toBe(280);

    expect(PET_LIST.some((p) => p.id === 'balinese_cat')).toBe(true);
    expect(PET_LIST.some((p) => p.id === 'orange_cat')).toBe(true);
    expect(PET_LIST.some((p) => p.id === 'cornish_rex')).toBe(true);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.4);
    const petMap = (world as unknown as { zones: Map<string, any> }).zones.get('valenhold_pet_sanctuary').map;
    const willow = petMap.npcs.find((n: any) => n.role === 'pet_keeper');

    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('CatCollector', 'wizard', (m) => msgs.push(m));
    hero.zoneId = 'valenhold_pet_sanctuary';
    hero.x = willow.x;
    hero.y = willow.y + 1;
    hero.gold = 1000;

    world.handleMessage(hero.id, { type: 'pet_adopt', petId: 'balinese_cat' }, 1000);
    world.handleMessage(hero.id, { type: 'pet_adopt', petId: 'orange_cat' }, 1100);
    world.handleMessage(hero.id, { type: 'pet_adopt', petId: 'cornish_rex' }, 1200);

    expect(hero.ownedPets).toContain('balinese_cat');
    expect(hero.ownedPets).toContain('orange_cat');
    expect(hero.ownedPets).toContain('cornish_rex');
    expect(hero.gold).toBe(1000 - 240 - 140 - 280);

    world.handleMessage(hero.id, { type: 'pet_set_active', petId: 'cornish_rex' }, 1300);
    expect(hero.activePetId).toBe('cornish_rex');
  });

  it('activates monster Burn/Poison DoTs & Chill slow, Cleanse Draught Purity Ward, and 2nd-Job Subclass Respec (#4)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const wiz = await world.addPlayer('ArchMageRespec', 'wizard', (m) => msgs.push(m));
    wiz.level = 32;
    wiz.jobTier = 2;
    wiz.subClass = 'pyromancer';
    wiz.skillRanks = { pyro_meteor_mastery: 2 };
    wiz.unspentSp = 0;
    wiz.actionBars = [['pyro_inferno_meteor', 'pyro_flame_aura', 'wizard_frost_nova']];
    wiz.activeActionBar = 0;
    wiz.inventory.push(createItemInstance('subclass_respec_scroll', { id: 'tome_1', quantity: 1 }));
    wiz.inventory.push(createItemInstance('cleanse_draught', { id: 'cleanse_1', quantity: 1 }));

    // 1. Cleanse Draught purges debuffs & grants 3s Purity Ward
    wiz.buffs.push({
      id: 'debuff_burn',
      name: 'Searing Burn',
      kind: 'debuff',
      expiresAt: 10_000,
      dotDamagePerTick: 25
    });
    world.handleMessage(wiz.id, { type: 'use_item', itemId: 'cleanse_1' }, 2000);
    expect(wiz.buffs.some((b) => b.kind === 'debuff')).toBe(false);
    expect(wiz.buffs.some((b) => b.id === 'buff_purity_ward' && b.expiresAt === 5000)).toBe(true);

    // 2. Monster Burn DoT ticks damage every 1s in tickZone
    const meadows = (world as unknown as { zones: Map<string, any> }).zones.get('meadows');
    wiz.zoneId = 'meadows';
    const targetMon = Array.from(meadows.monsters.values())[0] as any;
    expect(targetMon).toBeTruthy();
    const hpBeforeDot = targetMon.hp;
    targetMon.burningUntil = 9000;
    targetMon.burnSourcePlayerId = wiz.id;
    targetMon.burnDamage = 35;
    targetMon.lastStatusDotAt = 0;
    world.tick(3000);
    expect(targetMon.hp).toBe(hpBeforeDot - 35);

    // 3. 2nd-Job Subclass Respec consumes Tome of Reawakening, refunds old subclass points & swaps spells
    world.handleMessage(wiz.id, { type: 'respec_subclass', subClass: 'cryomancer' }, 3100);
    expect(wiz.subClass).toBe('cryomancer');
    expect(wiz.unspentSp).toBe(2);
    expect(wiz.skillRanks?.pyro_meteor_mastery).toBeUndefined();
    expect(wiz.inventory.some((i) => i.templateId === 'subclass_respec_scroll')).toBe(false);
    expect(wiz.actionBars?.[0]).toContain('cryo_glacial_blizzard');
  });

  it('scales Trial/Rift HP dynamically for groups, tracks bestSoloTrialWave, and supports Rift Tiers 6–14 & Lv.9–12 Caldera skilling (#2, #3, #5)', async () => {
    expect(MAX_RIFT_TIER).toBe(14);
    const t10 = generateProceduralRift('rift_t10_test', 10, 424242);
    expect(t10.tierConfig.tier).toBe(10);
    expect(t10.tierConfig.bossTemplateId).toBe('obsidian_overlord_boss');
    expect(PET_DEFS.forge_sprite).toBeTruthy();
    expect(PET_DEFS.dewdrop_frog).toBeTruthy();
    expect(PET_DEFS.rune_owl).toBeTruthy();
    expect(ITEM_TEMPLATES.caldera_obsidian_helm.setId).toBe('caldera_sovereign');
    expect(ITEM_TEMPLATES.frostguard_helm.setId).toBe('frostguard_regalia');
    expect(ITEM_TEMPLATES.prospector_helm.setId).toBe('ironpeak_artisan');
    expect(ITEM_TEMPLATES.herbalist_hood.setId).toBe('mystic_artisan');

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.01);
    const msgsA: ServerMessage[] = [];
    const msgsB: ServerMessage[] = [];
    const soloHero = await world.addPlayer('SoloChamp', 'knight', (m) => msgsA.push(m));
    const duoLeader = await world.addPlayer('DuoLeader', 'knight', (m) => msgsB.push(m));
    const duoMate = await world.addPlayer('DuoMate', 'wizard', () => {});
    soloHero.level = 20;
    duoLeader.level = 20;
    duoMate.level = 20;

    // Solo Trial Arena HP vs 2-player Party Trial Arena HP
    world.handleMessage(soloHero.id, { type: 'trial_enter' }, 1000);
    const soloZone = (world as unknown as { zones: Map<string, any> }).zones.get(soloHero.zoneId);
    const soloMonHp = (Array.from(soloZone.monsters.values())[0] as any).maxHp;

    world.handleMessage(duoLeader.id, { type: 'party_create', name: 'DuoTrial' }, 1100);
    world.handleMessage(duoLeader.id, { type: 'party_invite', targetName: duoMate.name }, 1120);
    const invitePartyId = duoLeader.partyId!;
    world.handleMessage(duoMate.id, { type: 'party_respond_invite', partyId: invitePartyId, accept: true }, 1140);
    world.handleMessage(duoLeader.id, { type: 'trial_enter' }, 1200);
    const duoZone = (world as unknown as { zones: Map<string, any> }).zones.get(duoLeader.zoneId);
    const duoMonHp = (Array.from(duoZone.monsters.values())[0] as any).maxHp;

    expect(duoMonHp).toBeGreaterThan(soloMonHp);

    // Clear Solo Trial Wave 1 -> records bestSoloTrialWave = 1
    for (const m of soloZone.monsters.values()) {
      m.hp = 0;
    }
    (world as unknown as { checkTrialWaveCleared: (z: any, now: number) => void }).checkTrialWaveCleared(soloZone, 1500);
    expect(soloHero.bestTrialWave).toBe(1);
    expect(soloHero.bestSoloTrialWave).toBe(1);

    // Frostpeak Diary grants +4% Crit Chance & +0.08 Crit Damage
    const statsBefore = computePlayerStats(soloHero, 1600);
    soloHero.claimedDiaries = ['diary_frostpeak'];
    const statsAfter = computePlayerStats(soloHero, 1600);
    expect(statsAfter.critChance).toBe(statsBefore.critChance + 4);
    expect(statsAfter.critDamageMultiplier).toBeCloseTo(statsBefore.critDamageMultiplier + 0.08, 2);
  });

  it('supports Grand Exchange 2.0 Buy Orders, price-improvement matching, 72h expiry sweep, and price guide stats (#6)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    await world.init();

    const msgsBuyer: ServerMessage[] = [];
    const msgsSeller: ServerMessage[] = [];
    const buyer = await world.addPlayer('OrderBuyer', 'knight', (m) => msgsBuyer.push(m));
    const seller = await world.addPlayer('OrderSeller', 'ranger', (m) => msgsSeller.push(m));
    buyer.gold = 2000;
    seller.gold = 100;
    const ironStack = createItemInstance('iron_bar', { id: 'sell_iron_1', quantity: 5 });
    seller.inventory.push(ironStack);

    // 1. Buyer posts a Buy Order for 3x Iron Bar @ max 80g each -> 240g escrowed
    world.handleMessage(
      buyer.id,
      { type: 'market_place_buy_order', templateId: 'iron_bar', quantity: 3, maxUnitPrice: 80 },
      10_000
    );
    expect(buyer.gold).toBe(2000 - 240);

    // 2. Seller lists 5x Iron Bar for 300g total (60g ea <= 80g bid) -> 3 auto-fill immediately, 2 remain listed!
    world.handleMessage(
      seller.id,
      { type: 'market_list_item', itemId: ironStack.id, priceGold: 300, quantity: 5 },
      11_000
    );

    const lastMarketBuyer = [...msgsBuyer].reverse().find((m) => m.type === 'market_state');
    expect(lastMarketBuyer && lastMarketBuyer.type === 'market_state').toBe(true);
    if (lastMarketBuyer && lastMarketBuyer.type === 'market_state') {
      // Price guide computed from the 3x fill @ 60g ea
      expect(lastMarketBuyer.market.priceStats?.iron_bar?.medianUnitPrice).toBe(60);
      expect(lastMarketBuyer.market.priceStats?.iron_bar?.volume).toBe(3);
      // Remaining 2x listed
      expect(lastMarketBuyer.market.listings.length).toBe(1);
      expect(lastMarketBuyer.market.listings[0].item.quantity).toBe(2);
      // Buyer mailbox holds bought 3x iron_bar + 60g price-improvement refund (3 * (80-60))
      expect(lastMarketBuyer.market.mailbox.some((m) => m.kind === 'buy_order_item' && m.item?.quantity === 3)).toBe(true);
      expect(lastMarketBuyer.market.mailbox.some((m) => m.kind === 'buy_order_refund' && m.gold === 60)).toBe(true);
    }

    // 3. Buyer claims GE mailbox -> receives 3x iron_bar & +60g price savings!
    world.handleMessage(buyer.id, { type: 'market_claim' }, 12_000);
    expect(buyer.gold).toBe(2000 - 240 + 60);
    expect(buyer.inventory.find((i) => i.templateId === 'iron_bar')?.quantity).toBe(3);

    // 4. Advance clock past 72h -> seller's remaining 2x listing expires and returns to seller's GE Mailbox!
    world.tick(11_000 + 72 * 60 * 60 * 1000 + 60_000);
    world.handleMessage(seller.id, { type: 'market_query' }, 11_000 + 72 * 60 * 60 * 1000 + 61_000);
    const expiredSnap = [...msgsSeller].reverse().find((m) => m.type === 'market_state');
    expect(expiredSnap && expiredSnap.type === 'market_state' && expiredSnap.market.listings.length).toBe(0);
    expect(
      expiredSnap &&
        expiredSnap.type === 'market_state' &&
        expiredSnap.market.mailbox.some((m) => m.kind === 'returned_item' && m.item?.templateId === 'iron_bar')
    ).toBe(true);
  });

  it('supports Guild Vault, Treasury, Private Guild Hall + Hearth Brazier, and Weekly Guild Bounties (#7)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    await world.init();

    const leader = await world.addPlayer('GuildBoss', 'knight', () => {});
    const member = await world.addPlayer('GuildMate', 'wizard', () => {});
    leader.gold = 5000;
    member.gold = 500;

    // Create guild & invite member
    world.handleMessage(leader.id, { type: 'guild_create', name: 'Iron Dawn', tag: 'IRON' }, 1000);
    expect(leader.guildId).toBeTruthy();
    world.handleMessage(leader.id, { type: 'guild_invite', targetName: member.name }, 1100);
    world.handleMessage(member.id, { type: 'guild_respond_invite', guildId: leader.guildId!, accept: true }, 1200);

    // Member deposits 200g & 1 item into Guild Vault; regular member cannot withdraw, leader CAN withdraw!
    const donateOre = createItemInstance('copper_ore', { id: 'donate_ore_1', quantity: 4 });
    member.inventory.push(donateOre);
    world.handleMessage(member.id, { type: 'guild_gold_deposit', amount: 200 }, 1300);
    world.handleMessage(member.id, { type: 'guild_bank_deposit', itemId: donateOre.id }, 1350);
    expect(member.gold).toBe(300);
    expect(member.inventory.some((i) => i.id === donateOre.id)).toBe(false);

    const guildObj = (world as unknown as { guilds: Map<string, any> }).guilds.get(leader.guildId!);
    expect(guildObj.treasuryGold).toBe(200);
    expect(guildObj.bank.length).toBe(1);
    const bankItemId = guildObj.bank[0].id;

    // Member withdraw denied
    world.handleMessage(member.id, { type: 'guild_gold_withdraw', amount: 50 }, 1400);
    expect(guildObj.treasuryGold).toBe(200);
    // Leader withdraw succeeds
    world.handleMessage(leader.id, { type: 'guild_bank_withdraw', itemId: bankItemId }, 1450);
    expect(guildObj.bank.length).toBe(0);
    expect(leader.inventory.some((i) => i.templateId === 'copper_ore' && i.quantity === 4)).toBe(true);

    // Enter Private Guild Hall & light Hearth Brazier
    world.handleMessage(leader.id, { type: 'guild_enter_hall' }, 1500);
    expect(leader.zoneId).toBe(`guild_hall_${leader.guildId}`);
    world.handleMessage(leader.id, { type: 'guild_hall_brazier' }, 1600);
    expect(leader.buffs.some((b) => b.id === 'guild_hearth_brazier' && b.attackBonus === 10)).toBe(true);
    world.handleMessage(leader.id, { type: 'guild_leave_hall' }, 1700);
    expect(leader.zoneId).toBe('valenhold');

    // Weekly Guild Bounty progress & claim awards Guild XP + Treasury Gold!
    (world as unknown as { recordGuildMilestone: (sp: any, stat: string, delta: number, now: number) => void }).recordGuildMilestone(
      (world as unknown as { players: Map<string, any> }).players.get(leader.id),
      'questsCompleted',
      4,
      1800
    );
    const treasuryBefore = guildObj.treasuryGold;
    world.handleMessage(leader.id, { type: 'guild_claim_weekly_bounty', bountyId: 'weekly_quests' }, 1900);
    expect(guildObj.treasuryGold).toBe(treasuryBefore + 750);
    expect(guildObj.weeklyBounties.bounties.find((b: any) => b.id === 'weekly_quests')?.claimed).toBe(true);
  });

  it('supports Offline Player Mail, Block List suppression, and Duel Rules (noPotions, equalized, wagerGold) (#8)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    await world.init();

    const msgsA: ServerMessage[] = [];
    const msgsB: ServerMessage[] = [];
    const alice = await world.addPlayer('AliceHero', 'knight', (m) => msgsA.push(m));
    const bob = await world.addPlayer('BobHero', 'ranger', (m) => msgsB.push(m));
    alice.gold = 1000;
    bob.gold = 1000;
    const giftRing = createItemInstance('signet_of_lutik', { id: 'mail_gift_ring' });
    alice.inventory.push(giftRing);

    // 1. Offline Player Mail: Bob disconnects, Alice sends mail with 150g + ring, Bob reconnects & claims!
    world.removePlayer(bob.id);
    world.handleMessage(
      alice.id,
      {
        type: 'mail_send',
        recipientName: 'BobHero',
        subject: 'Loot Share',
        body: 'From our rift run!',
        gold: 150,
        itemId: giftRing.id
      },
      2000
    );
    expect(alice.gold).toBe(1000 - 150 - 10); // 10g postage + 150g attached
    expect(alice.inventory.some((i) => i.id === giftRing.id)).toBe(false);

    const bobRejoined = await world.addPlayer('BobHero', 'ranger', (m) => msgsB.push(m));
    expect(bobRejoined.unreadPlayerMailCount).toBe(1);
    world.handleMessage(bobRejoined.id, { type: 'mail_query' }, 2100);
    const inboxMsg = [...msgsB].reverse().find((m) => m.type === 'mail_inbox');
    expect(inboxMsg && inboxMsg.type === 'mail_inbox' && inboxMsg.inbox.length).toBe(1);
    const mailId = inboxMsg && inboxMsg.type === 'mail_inbox' ? inboxMsg.inbox[0].id : '';
    const bobGoldBefore = bobRejoined.gold;
    world.handleMessage(bobRejoined.id, { type: 'mail_claim', mailId }, 2200);
    expect(bobRejoined.gold).toBe(bobGoldBefore + 150);
    expect(bobRejoined.inventory.some((i) => i.templateId === 'signet_of_lutik')).toBe(true);

    // 2. Block List suppresses whispers & chat
    world.handleMessage(bobRejoined.id, { type: 'player_block', targetName: 'AliceHero' }, 2300);
    const chatCountBefore = msgsB.filter((m) => m.type === 'chat').length;
    world.handleMessage(alice.id, { type: 'whisper', targetName: 'BobHero', text: 'Should be blocked' }, 2350);
    world.handleMessage(alice.id, { type: 'chat', channel: 'global', text: 'Global blocked too' }, 2360);
    expect(msgsB.filter((m) => m.type === 'chat').length).toBe(chatCountBefore);

    // Unblock Bob -> Alice so they can duel
    world.handleMessage(bobRejoined.id, { type: 'player_unblock', targetName: 'AliceHero' }, 2400);

    // 3. Duel Rules: noPotions + equalized + 100g wager
    alice.zoneId = 'valenhold';
    bobRejoined.zoneId = 'valenhold';
    alice.x = 12;
    alice.y = 12;
    bobRejoined.x = 13;
    bobRejoined.y = 12;
    const pot = createItemInstance('health_potion', { id: 'duel_hp_pot', quantity: 2 });
    alice.inventory.push(pot);
    const alicePreGold = alice.gold;
    const bobPreGold = bobRejoined.gold;

    world.handleMessage(
      alice.id,
      {
        type: 'duel_request',
        targetPlayerId: bobRejoined.id,
        rules: { noPotions: true, equalized: true, wagerGold: 100 }
      },
      3000
    );
    world.handleMessage(bobRejoined.id, { type: 'duel_respond', requesterId: alice.id, accept: true }, 3100);
    // Both players escrowed 100g
    expect(alice.gold).toBe(alicePreGold - 100);
    expect(bobRejoined.gold).toBe(bobPreGold - 100);

    // Attempt potion during noPotions duel -> blocked!
    world.handleMessage(alice.id, { type: 'use_item', itemId: pot.id }, 3200);
    expect(alice.inventory.find((i) => i.id === pot.id)?.quantity).toBe(2);

    // Bob forfeits -> Alice collects full 200g wager pot!
    world.handleMessage(bobRejoined.id, { type: 'duel_forfeit' }, 6500);
    expect(alice.gold).toBe(alicePreGold + 100);
    expect(bobRejoined.gold).toBe(bobPreGold - 100);
  });

  it('routes quest items into the dedicated 100-slot questItems inventory and strictly blocks banking, selling, GE, trade, and mail', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.45);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('QuestKeeper', 'knight', (m) => msgs.push(m));
    const partner = await world.addPlayer('TradeBuddy', 'ranger', () => {});

    // Place hero in Valenhold Bank so bank actions are allowed by proximity
    hero.zoneId = 'valenhold_bank';
    const bankMap = (world as unknown as { zones: Map<string, any> }).zones.get('valenhold_bank').map;
    const banker = bankMap.npcs.find((n: any) => n.role === 'banker');
    hero.x = banker.x;
    hero.y = banker.y + 1;
    hero.gold = 5000;

    // Fill normal Backpack to 100% capacity with non-stackable equipment
    hero.inventory.length = 0;
    for (let i = 0; i < MAX_INVENTORY_SIZE; i++) {
      hero.inventory.push(createItemInstance('wooden_stick', { id: `pack_full_${i}`, rarity: 'common' }));
    }
    expect(hero.inventory.length).toBe(MAX_INVENTORY_SIZE);

    // Quest item still fits cleanly because it routes to dedicated 100-slot questItems pouch!
    expect(canFitItemInInventory(hero, { templateId: 'quest_brass_lures', kind: 'quest' })).toBe(true);
    const added = (world as unknown as { addItemToInventory: Function }).addItemToInventory(
      hero,
      createItemInstance('quest_brass_lures', { id: 'quest_lure_1', quantity: 2 })
    );
    expect(added).toBe(true);
    expect(hero.inventory.length).toBe(MAX_INVENTORY_SIZE);
    expect(hero.inventory.some((i) => i.templateId === 'quest_brass_lures')).toBe(false);
    const questEntry = (hero.questItems ?? []).find((q) => q.templateId === 'quest_brass_lures');
    expect(questEntry).toBeDefined();
    expect(questEntry!.quantity).toBe(2);

    // Quest item is never included in Sell All bag summary
    expect(isBagSellAllItem(createItemInstance('quest_brass_lures', { id: 'q_sell_check' }))).toBe(false);

    // Even if a legacy quest item somehow sits in inventory, banking/selling/GE/trade/mail strictly reject it
    const strayQuest = createItemInstance('quest_waxed_twine', { id: 'stray_quest_1', quantity: 1 });
    hero.inventory[0] = strayQuest;
    const questId = questEntry!.id;

    // 1) Personal Bank deposit (single, batch, deposit_all) blocked for both questItems id & stray kind==='quest'
    world.handleMessage(hero.id, { type: 'bank_deposit', itemId: questId }, 1000);
    world.handleMessage(hero.id, { type: 'bank_deposit', itemId: strayQuest.id }, 1010);
    world.handleMessage(hero.id, { type: 'bank_deposit_batch', itemIds: [questId, strayQuest.id] }, 1020);
    expect(
      (hero.bank ?? []).some((i) => i.templateId === 'quest_brass_lures' || i.templateId === 'quest_waxed_twine')
    ).toBe(false);

    // Deposit All moves normal items but leaves quest items untouched
    world.handleMessage(hero.id, { type: 'bank_deposit_all' }, 1030);
    expect((hero.bank ?? []).some((i) => i.kind === 'quest')).toBe(false);
    expect(hero.inventory.some((i) => i.id === strayQuest.id)).toBe(true);
    expect((hero.questItems ?? []).some((q) => q.id === questId)).toBe(true);

    // 2) Account Shared Vault deposit blocked
    hero.accountId = 'acct_quest_test';
    world.handleMessage(hero.id, { type: 'shared_bank_deposit', itemId: questId }, 1040);
    world.handleMessage(hero.id, { type: 'shared_bank_deposit', itemId: strayQuest.id }, 1050);
    expect(msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('cannot be banked'))).toBe(true);

    // 3) Guild Vault deposit blocked
    world.handleMessage(hero.id, { type: 'guild_create', name: 'QuestGuard', tag: 'QG' }, 1060);
    world.handleMessage(hero.id, { type: 'guild_bank_deposit', itemId: questId }, 1070);
    world.handleMessage(hero.id, { type: 'guild_bank_deposit', itemId: strayQuest.id }, 1080);

    // 4) Vendor Sell & Grand Exchange listing blocked
    hero.zoneId = 'valenhold';
    hero.x = 30;
    hero.y = 22;
    world.handleMessage(hero.id, { type: 'sell_item', itemId: questId }, 1090);
    world.handleMessage(hero.id, { type: 'sell_item', itemId: strayQuest.id }, 1100);
    world.handleMessage(hero.id, { type: 'market_list_item', itemId: questId, priceGold: 50 }, 1110);
    world.handleMessage(hero.id, { type: 'market_list_item', itemId: strayQuest.id, priceGold: 50 }, 1120);
    expect(hero.inventory.some((i) => i.id === strayQuest.id)).toBe(true);
    expect(msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('cannot be sold'))).toBe(true);
    expect(
      msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('cannot be listed on the grand exchange'))
    ).toBe(true);

    // 5) Mail attachment blocked
    world.handleMessage(
      hero.id,
      { type: 'mail_send', recipientName: partner.name, subject: 'Quest', body: 'Try send', itemId: strayQuest.id },
      1130
    );
    expect(hero.inventory.some((i) => i.id === strayQuest.id)).toBe(true);
    expect(msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('cannot be mailed'))).toBe(true);

    // 6) Safe Trade toggle blocked
    hero.zoneId = 'valenhold';
    partner.zoneId = 'valenhold';
    hero.x = 12;
    hero.y = 12;
    partner.x = 13;
    partner.y = 12;
    world.handleMessage(hero.id, { type: 'trade_request', targetPlayerId: partner.id }, 1200);
    world.handleMessage(partner.id, { type: 'trade_respond', fromPlayerId: hero.id, accept: true }, 1210);
    world.handleMessage(hero.id, { type: 'trade_toggle_item', itemId: strayQuest.id }, 1220);
    world.handleMessage(hero.id, { type: 'trade_toggle_item', itemId: questId }, 1230);
    expect(hero.inventory.some((i) => i.id === strayQuest.id)).toBe(true);
    expect((hero.questItems ?? []).some((q) => q.id === questId)).toBe(true);
    expect(msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('cannot be traded'))).toBe(true);

    // 7) 100-slot internal cap enforced cleanly on normalize & canFitItemInInventory
    expect(MAX_QUEST_INVENTORY_SIZE).toBe(100);
    hero.questItems = Array.from({ length: MAX_QUEST_INVENTORY_SIZE }, (_, idx) => ({
      id: `qslot_${idx}`,
      name: `Quest Relic ${idx}`,
      icon: 'quest',
      description: 'Relic',
      quantity: 1
    }));
    expect(canFitItemInInventory(hero, { templateId: 'quest_hatchet_head', kind: 'quest' })).toBe(false);
    // Loading a player with stray quest items in inventory/bank migrates them into questItems automatically
    const migrated = normalizeLoadedPlayer({
      ...hero,
      questItems: [],
      inventory: [createItemInstance('quest_pick_head', { id: 'legacy_inv_q' })],
      bank: [createItemInstance('quest_hatchet_head', { id: 'legacy_bank_q' })]
    });
    expect(migrated.inventory.some((i) => i.kind === 'quest')).toBe(false);
    expect((migrated.bank ?? []).some((i) => i.kind === 'quest')).toBe(false);
    expect((migrated.questItems ?? []).some((q) => q.templateId === 'quest_pick_head')).toBe(true);
    expect((migrated.questItems ?? []).some((q) => q.templateId === 'quest_hatchet_head')).toBe(true);
  });

  it('prevents geared Lv.20 heroes from one-shotting Lv.31-38 monsters and ensures threatening damage & healthy same-level pacing', () => {
    const classes: Array<{ classId: 'knight' | 'wizard' | 'ranger'; weaponId: string; spellPower: number }> = [
      { classId: 'knight', weaponId: 'sunsteel_longsword', spellPower: 2.2 },
      { classId: 'wizard', weaponId: 'sunsteel_staff', spellPower: 2.3 },
      { classId: 'ranger', weaponId: 'sunsteel_longbow', spellPower: 2.1 }
    ];

    const magmaHound = MONSTER_TEMPLATES.caldera_magma_hound; // Lv.31
    const ashSentinel = MONSTER_TEMPLATES.caldera_ash_sentinel; // Lv.33
    const pyroAcolyte = MONSTER_TEMPLATES.caldera_pyro_acolyte; // Lv.35
    const infernalBehemoth = MONSTER_TEMPLATES.caldera_infernal_behemoth; // Lv.37

    for (const cfg of classes) {
      const hero = createNewPlayer(`Hero_${cfg.classId}`, cfg.classId);
      while (hero.level < 20) grantCharacterXp(hero, hero.xpToNext);
      hero.jobTier = 1;
      // Full Epic +5 Lv.18-20 gear loadout
      const weapon = createItemInstance(cfg.weaponId, { id: `w_${cfg.classId}`, rarity: 'epic', rng: () => 0.9 });
      weapon.upgradeLevel = 5;
      const armor = createItemInstance('sunsteel_plate', { id: `a_${cfg.classId}`, rarity: 'epic', rng: () => 0.9 });
      armor.upgradeLevel = 5;
      const helm = createItemInstance('dune_sunhelm', { id: `h_${cfg.classId}`, rarity: 'epic', rng: () => 0.9 });
      helm.upgradeLevel = 5;
      const boots = createItemInstance('dune_strider_boots', { id: `b_${cfg.classId}`, rarity: 'epic', rng: () => 0.9 });
      boots.upgradeLevel = 5;
      const cape = createItemInstance('frostpeak_diary_cape', { id: `c_${cfg.classId}`, rarity: 'epic', rng: () => 0.9 });
      cape.upgradeLevel = 5;
      hero.equipment.weapon = weapon;
      hero.equipment.armor = armor;
      hero.equipment.helm = helm;
      hero.equipment.boots = boots;
      hero.equipment.cape = cape;

      const stats = computePlayerStats(hero);
      expect(stats.critChance).toBeLessThanOrEqual(65);
      expect(stats.critDamageMultiplier).toBeLessThanOrEqual(2.15);

      // Even a forced max-power ability crit against Lv.31+ Caldera monsters must be glancing & nowhere near a one-shot!
      for (const mon of [magmaHound, ashSentinel, pyroAcolyte, infernalBehemoth]) {
        const hit = rollPlayerDamage(hero, mon.defense, {
          powerMultiplier: cfg.spellPower,
          extraCritChance: 100,
          targetLevel: mon.level,
          rng: () => 0.5
        });
        expect(hit.glancing).toBe(true);
        expect(hit.damage).toBeLessThan(Math.floor(mon.maxHp * 0.25));

        // Lv.31+ monsters deal serious damage back to Lv.20 geared heroes (never trivial 1-damage ticks!)
        const incomingDmg = rollMonsterDamage(mon.attack, stats.defense, () => 0.5, {
          monsterLevel: mon.level,
          playerLevel: hero.level
        });
        expect(incomingDmg).toBeGreaterThanOrEqual(150);
      }
    }

    // Same-level Lv.1 Emerald Slime takes multiple hits (not 1-shot by starter hero)
    const novice = createNewPlayer('Lv1Check', 'knight');
    const slime = MONSTER_TEMPLATES.emerald_slime;
    const lv1Hit = rollPlayerDamage(novice, slime.defense, {
      powerMultiplier: 1.0,
      targetLevel: slime.level,
      rng: () => 0.5
    });
    expect(lv1Hit.glancing).toBeFalsy();
    expect(lv1Hit.damage).toBeLessThan(Math.floor(slime.maxHp * 0.35));
  });

  it('requires spending all previous job tier ability points before allocating into 1st Job or 2nd Job trees', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const archer = await world.addPlayer('TierGateBow', 'ranger', (m) => msgs.push(m));

    // Level to 10 & advance to 1st Job WITHOUT spending all Beginner points (spend 17/20 -> 3 left)
    let safety = 0;
    while (archer.level < FIRST_JOB_UNLOCK_LEVEL && safety++ < 40) {
      grantCharacterXp(archer, archer.xpToNext);
    }
    world.handleMessage(archer.id, { type: 'advance_first_job' }, 1000);
    // Spend 17 Beginner points (leaving 3 Beginner points unspent out of 20)
    const starterBranchIds = new Set(getSkillBranchesForTier('ranger', 0).map((b) => b.id));
    const starterNodes = getSkillNodesForClass('ranger', archer.subClass).filter((n) => starterBranchIds.has(n.branchId));
    let spent = 0;
    for (const node of starterNodes) {
      while ((archer.skillRanks?.[node.id] ?? 0) < node.maxRank && spent < 17) {
        const res = canAllocateSkillNode(archer, node.id);
        if (!res.ok) break;
        world.handleMessage(archer.id, { type: 'allocate_sp', nodeId: node.id }, 1050 + spent);
        spent++;
      }
    }
    expect(getTierPointsSpent(archer, 0)).toBe(17);

    // 1st Job gate reports exact remaining count & blocks allocation
    const gate1 = getPriorTierPointGate(archer, 1);
    expect(gate1.blocked).toBe(true);
    expect(gate1.requiredTier).toBe(0);
    expect(gate1.remaining).toBe(3);
    expect(gate1.message).toBe(
      'Spend 3 more ability points on Beginner abilities before you can apply points to 1st Job abilities.'
    );
    const firstJobBranchIds = new Set(getSkillBranchesForTier('ranger', 1).map((b) => b.id));
    const firstJobNode = getSkillNodesForClass('ranger', archer.subClass).find((n) => firstJobBranchIds.has(n.branchId))!;
    expect(canAllocateSkillNode(archer, firstJobNode.id).ok).toBe(false);
    msgs.length = 0;
    world.handleMessage(archer.id, { type: 'allocate_sp', nodeId: firstJobNode.id }, 1200);
    expect(getSkillRank(archer, firstJobNode.id)).toBe(0);
    expect(
      msgs.some(
        (m) =>
          m.type === 'toast' &&
          m.text === 'Spend 3 more ability points on Beginner abilities before you can apply points to 1st Job abilities.'
      )
    ).toBe(true);

    // Max the remaining 3 Beginner points (20/20) -> 1st Job immediately unlocks!
    maxTierAbilityPoints(archer, 0);
    expect(getPriorTierPointGate(archer, 1).blocked).toBe(false);
    world.handleMessage(archer.id, { type: 'allocate_sp', nodeId: firstJobNode.id }, 1300);
    expect(getSkillRank(archer, firstJobNode.id)).toBe(1);

    // Advance to Lv.30 2nd Job (Sniper) while 1st Job still has unspent points -> 2nd Job tree is gated!
    while (archer.level < SUBCLASS_UNLOCK_LEVEL && safety++ < 120) {
      grantCharacterXp(archer, archer.xpToNext);
    }
    world.handleMessage(archer.id, { type: 'choose_subclass', subClass: 'sniper' }, 1400);
    const remaining1st = getTierMaxPoints('ranger', 1) - getTierPointsSpent(archer, 1);
    expect(remaining1st).toBeGreaterThan(0);
    const gate2 = getPriorTierPointGate(archer, 2);
    expect(gate2.blocked).toBe(true);
    expect(gate2.requiredTier).toBe(1);
    expect(gate2.remaining).toBe(remaining1st);
    expect(gate2.message).toContain(`Spend ${remaining1st} more ability point`);
    expect(gate2.message).toContain('on 1st Job abilities before you can apply points to 2nd Job abilities.');

    const secondJobBranchIds = new Set(getSkillBranchesForTier('ranger', 2, 'sniper').map((b) => b.id));
    const secondJobNode = getSkillNodesForClass('ranger', 'sniper').find((n) => secondJobBranchIds.has(n.branchId))!;
    world.handleMessage(archer.id, { type: 'allocate_sp', nodeId: secondJobNode.id }, 1500);
    expect(getSkillRank(archer, secondJobNode.id)).toBe(0);

    // Complete 1st Job (42/42) -> 2nd Job immediately unlocks!
    maxTierAbilityPoints(archer, 1);
    expect(getPriorTierPointGate(archer, 2).blocked).toBe(false);
    world.handleMessage(archer.id, { type: 'allocate_sp', nodeId: secondJobNode.id }, 1600);
    expect(getSkillRank(archer, secondJobNode.id)).toBe(1);
  });

  it('closes trade bait-and-switch exploits via TRADE_ALLOWED_ACTIONS allowlist and locked item snapshots', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const aliceMsgs: ServerMessage[] = [];
    const bobMsgs: ServerMessage[] = [];
    const alice = await world.addPlayer('TradeAlice', 'knight', (m) => aliceMsgs.push(m));
    const bob = await world.addPlayer('TradeBob', 'ranger', (m) => bobMsgs.push(m));

    const sword = createItemInstance('iron_runeblade', { id: 'trade_sword_1', rarity: 'rare' });
    const ring = createItemInstance('iron_coif', { id: 'trade_ring_1', rarity: 'rare' });
    alice.inventory.push(sword);
    alice.gold = 500;
    bob.inventory.push(ring);
    bob.gold = 500;

    // Position both players together in Valenhold near NPCs so bank/forge/market actions would otherwise pass proximity
    alice.zoneId = 'valenhold';
    bob.zoneId = 'valenhold';
    alice.x = 18;
    alice.y = 14;
    bob.x = 19;
    bob.y = 14;

    world.handleMessage(alice.id, { type: 'trade_request', targetPlayerId: bob.id }, 1000);
    world.handleMessage(bob.id, { type: 'trade_respond', fromPlayerId: alice.id, accept: true }, 1050);
    world.handleMessage(alice.id, { type: 'trade_toggle_item', itemId: sword.id }, 1100);
    world.handleMessage(bob.id, { type: 'trade_toggle_item', itemId: ring.id }, 1120);

    // Every disallowed inventory-mutating action is blocked while an active trade is open
    const disallowedMessages: Array<Parameters<GameWorld['handleMessage']>[1]> = [
      { type: 'sell_item', itemId: sword.id },
      { type: 'bank_deposit', itemId: sword.id },
      { type: 'forge_salvage_item', itemId: sword.id },
      { type: 'market_list_item', itemId: sword.id, priceGold: 100 },
      { type: 'mail_send', recipientName: 'TradeBob', subject: 'Bait', body: 'Switch', itemId: sword.id }
    ];
    for (let i = 0; i < disallowedMessages.length; i++) {
      world.handleMessage(alice.id, disallowedMessages[i], 1200 + i * 20);
      expect(alice.inventory.some((it) => it.id === sword.id)).toBe(true);
    }

    // Lock both sides, verify snapshot integrity blocks tampering, then complete legitimate swap cleanly
    world.handleMessage(alice.id, { type: 'trade_lock' }, 1400);
    world.handleMessage(bob.id, { type: 'trade_lock' }, 1420);

    // Mutate item upgradeLevel behind the scenes to test locked-snapshot tampering guard
    sword.upgradeLevel = 9;
    bobMsgs.length = 0;
    world.handleMessage(alice.id, { type: 'trade_confirm' }, 1440);
    world.handleMessage(bob.id, { type: 'trade_confirm' }, 1460);
    // Trade refuses swap, resets both locks, and warns partner to re-verify
    expect(bob.inventory.some((it) => it.id === sword.id)).toBe(false);
    expect(alice.inventory.some((it) => it.id === sword.id)).toBe(true);
    expect(bobMsgs.some((m) => m.type === 'toast' && m.text.includes('partner item changed since locking'))).toBe(true);

    // Re-lock and confirm the now-verified offers in the open session -> atomic swap succeeds!
    world.handleMessage(alice.id, { type: 'trade_lock' }, 1680);
    world.handleMessage(bob.id, { type: 'trade_lock' }, 1700);
    world.handleMessage(alice.id, { type: 'trade_confirm' }, 1720);
    world.handleMessage(bob.id, { type: 'trade_confirm' }, 1740);
    expect(alice.inventory.some((it) => it.id === sword.id)).toBe(false);
    expect(bob.inventory.some((it) => it.id === ring.id)).toBe(false);
    expect(bob.inventory.some((it) => it.templateId === 'iron_runeblade' && it.upgradeLevel === 9)).toBe(true);
    expect(alice.inventory.some((it) => it.templateId === 'iron_coif')).toBe(true);
  });

  it('executes Lv.34 signature 2nd-Job spells (cleanse, bleed, exposed, ice shatter) and registers all 6 new Wave 4 Legendary Aspects', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);

    const promoteLv34 = async (name: string, classId: 'knight' | 'wizard' | 'ranger', subClass: PlayerState['subClass']) => {
      const p = await world.addPlayer(name, classId, () => {});
      let guard = 0;
      while (p.level < 34 && guard++ < 120) {
        grantCharacterXp(p, p.xpToNext);
      }
      world.handleMessage(p.id, { type: 'advance_first_job' }, 100);
      world.handleMessage(p.id, { type: 'choose_subclass', subClass: subClass! }, 150);
      p.hp = p.maxHp;
      p.mp = p.maxMp;
      return p;
    };

    // 1. Paladin: paladin_aegis_consecration heals AND cleanses active debuffs
    const paladin = await promoteLv34('Paladin34', 'knight', 'paladin');
    paladin.hp = Math.floor(paladin.maxHp * 0.5);
    paladin.buffs = [
      { id: 'test_poison', name: 'Venom', kind: 'debuff', expiresAt: 50_000, dotDamagePerTick: 12 },
      { id: 'test_boon', name: 'Valor', kind: 'buff', expiresAt: 50_000, attackBonus: 5 }
    ];
    const hpBefore = paladin.hp;
    world.handleMessage(paladin.id, { type: 'cast_spell', spellId: 'paladin_aegis_consecration' }, 5000);
    expect(paladin.hp).toBeGreaterThan(hpBefore);
    expect((paladin.buffs ?? []).some((b) => b.kind === 'debuff')).toBe(false);
    expect((paladin.buffs ?? []).some((b) => b.id === 'test_boon')).toBe(true);

    // Shared combat arena target in meadows
    const meadows = (world as unknown as { zones: Map<string, any> }).zones.get('meadows');
    const targetMon = Array.from(meadows.monsters.values())[0] as any;
    targetMon.maxHp = 500_000;
    targetMon.hp = 500_000;

    // 2. Berserker: berserker_crimson_rend inflicts bleedingUntil
    const berserker = await promoteLv34('Zerk34', 'knight', 'berserker');
    berserker.zoneId = 'meadows';
    berserker.x = targetMon.x - 1;
    berserker.y = targetMon.y;
    berserker.targetId = targetMon.id;
    world.handleMessage(berserker.id, { type: 'cast_spell', spellId: 'berserker_crimson_rend', aimX: 1, aimY: 0 }, 6000);
    expect((targetMon.bleedingUntil ?? 0)).toBeGreaterThan(6000);

    // 3. Sniper: sniper_marked_barrage fires a projectile that inflicts exposedUntil on impact
    const sniper = await promoteLv34('Sniper34', 'ranger', 'sniper');
    sniper.zoneId = 'meadows';
    sniper.x = targetMon.x - 2;
    sniper.y = targetMon.y;
    sniper.targetId = targetMon.id;
    world.handleMessage(sniper.id, { type: 'cast_spell', spellId: 'sniper_marked_barrage', aimX: 1, aimY: 0 }, 7000);
    for (let t = 7050; t <= 7500; t += 50) {
      world.tick(t);
    }
    expect((targetMon.exposedUntil ?? 0)).toBeGreaterThan(7000);

    // 4. Cryomancer: cryo_shatter_lance deals boosted Ice Shatter damage against a chilled monster
    const cryo = await promoteLv34('Cryo34', 'wizard', 'cryomancer');
    cryo.zoneId = 'meadows';
    cryo.x = targetMon.x - 2;
    cryo.y = targetMon.y;
    cryo.targetId = targetMon.id;
    targetMon.chilledUntil = 0;
    targetMon.vulnerableUntil = 0;
    targetMon.exposedUntil = 0;
    targetMon.bleedingUntil = 0;
    const hpPreNormal = targetMon.hp;
    world.handleMessage(cryo.id, { type: 'cast_spell', spellId: 'cryo_shatter_lance', aimX: 1, aimY: 0 }, 8000);
    for (let t = 8050; t <= 8500; t += 50) {
      world.tick(t);
    }
    const normalDmg = hpPreNormal - targetMon.hp;
    expect(normalDmg).toBeGreaterThan(0);

    // Reset cooldown & chill target -> shatter lance triggers amplified shatter hit!
    cryo.spellCooldowns = {};
    cryo.mp = cryo.maxMp;
    targetMon.chilledUntil = 25_000;
    targetMon.vulnerableUntil = 0;
    targetMon.exposedUntil = 0;
    targetMon.bleedingUntil = 0;
    const hpPreShatter = targetMon.hp;
    world.handleMessage(cryo.id, { type: 'cast_spell', spellId: 'cryo_shatter_lance', aimX: 1, aimY: 0 }, 15_000);
    for (let t = 15_050; t <= 15_500; t += 50) {
      world.tick(t);
    }
    const shatterDmg = hpPreShatter - targetMon.hp;
    expect(shatterDmg).toBeGreaterThan(normalDmg);

    // 5. All 6 Wave 4 Legendary Aspects exist in LEGENDARY_ASPECTS
    const expectedNewAspects = [
      'aspect_siphon_ward',
      'aspect_thermal_echo',
      'aspect_hemorrhage',
      'aspect_sanctuary_aegis',
      'aspect_venom_bloom',
      'aspect_deadeye_surge'
    ];
    for (const id of expectedNewAspects) {
      expect(LEGENDARY_ASPECTS[id as keyof typeof LEGENDARY_ASPECTS]).toBeDefined();
    }
  });

  it('deposits QUEST_ITEM_DROP_RULES drops straight into questItems even when regular backpack is full', async () => {
    const store = new MemoryCharacterStore();
    // Deterministic rng=0.1 ensures drop chance (0.85) triggers on first kill
    const world = new GameWorld(store, () => 0.1);
    const hero = await world.addPlayer('BriarHunter', 'knight', () => {});
    hero.level = 10;
    hero.quests = {
      quest_briar_hunt: { status: 'in_progress', stage: 0 }
    };

    // Completely fill regular backpack to MAX_INVENTORY_SIZE
    hero.inventory = Array.from({ length: MAX_INVENTORY_SIZE }, (_, idx) =>
      createItemInstance('iron_coif', { id: `filler_${idx}`, rarity: 'common' })
    );
    expect(hero.inventory.length).toBe(MAX_INVENTORY_SIZE);
    hero.questItems = [];

    // Move hero into briarwood_thicket and slay a monster
    const briarZone = (world as unknown as { zones: Map<string, any> }).zones.get('briarwood_thicket');
    expect(briarZone).toBeDefined();
    const mon = Array.from(briarZone.monsters.values())[0] as any;
    hero.zoneId = 'briarwood_thicket';
    hero.x = mon.x - 1;
    hero.y = mon.y;
    mon.hp = 1;

    world.handleMessage(hero.id, { type: 'target', monsterId: mon.id, hold: true }, 5000);
    world.tick(5250);
    world.tick(5500);
    expect(QUEST_ITEM_DROP_RULES.some((r) => r.questId === 'quest_briar_hunt' && r.itemTemplateId === 'quest_briar_fang')).toBe(true);
    expect((hero.questItems ?? []).some((q) => q.templateId === 'quest_briar_fang')).toBe(true);
    expect(hero.inventory.length).toBe(MAX_INVENTORY_SIZE);
    expect(hero.inventory.some((it) => it.templateId === 'quest_briar_fang')).toBe(false);
  });

  it('supports Glacier Citadel PQ, upgraded Slayer Helms & Boss Contracts, Endless Trial Shop, Guild Hall Upgrades, Pet Perks, and 100%-valid Collection Log Milestones', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('EndgameHero', 'knight', () => {});
    hero.level = 80;
    hero.gold = 50_000;

    // 1. Glacier Citadel PQ definition & entry spawns Glacier Citadel map + has glacier_sovereign_boss in stage 3
    const glacierPq = PQ_DEFINITIONS.glacier_citadel;
    expect(glacierPq).toBeDefined();
    expect(glacierPq.stages[2].spawns.some((s) => s.templateId === 'glacier_sovereign_boss')).toBe(true);
    expect(MONSTER_TEMPLATES.glacier_sovereign_boss).toBeDefined();
    world.handleMessage(hero.id, { type: 'pq_enter', pqId: 'glacier_citadel' }, 1000);
    expect(hero.zoneId.startsWith('pq_glacier_citadel')).toBe(true);
    world.handleMessage(hero.id, { type: 'pq_leave' }, 1100);
    expect(hero.zoneId).toBe('valenhold');

    // 2. Upgraded Slayer Helms prerequisite chain (slayer_helm -> imbued -> obsidian) + boss_slayer unlock
    hero.slayerPoints = 2000;
    hero.slayerUnlocks = [];
    // Cannot jump straight to imbued_slayer_helm without slayer_helm
    world.handleMessage(hero.id, { type: 'slayer_buy_unlock', unlockId: 'imbued_slayer_helm' }, 1200);
    expect(hero.slayerUnlocks).not.toContain('imbued_slayer_helm');
    world.handleMessage(hero.id, { type: 'slayer_buy_unlock', unlockId: 'slayer_helm' }, 1220);
    world.handleMessage(hero.id, { type: 'slayer_buy_unlock', unlockId: 'imbued_slayer_helm' }, 1240);
    world.handleMessage(hero.id, { type: 'slayer_buy_unlock', unlockId: 'obsidian_slayer_helm' }, 1260);
    world.handleMessage(hero.id, { type: 'slayer_buy_unlock', unlockId: 'boss_slayer' }, 1280);
    expect(hero.slayerUnlocks).toEqual(
      expect.arrayContaining(['slayer_helm', 'imbued_slayer_helm', 'obsidian_slayer_helm', 'boss_slayer'])
    );
    expect(hero.inventory.some((i) => i.templateId === 'slayer_helm_imbued')).toBe(true);
    expect(hero.inventory.some((i) => i.templateId === 'slayer_helm_obsidian')).toBe(true);

    // 3. Endless Trial Arena Token Shop (trial_buy_reward)
    const offer = TRIAL_SHOP_STOCK[0];
    hero.arenaTokens = offer.tokenCost + 5;
    world.handleMessage(hero.id, { type: 'trial_buy_reward', templateId: offer.templateId }, 1300);
    expect(hero.arenaTokens).toBe(5);
    expect(hero.inventory.some((i) => i.templateId === offer.templateId)).toBe(true);

    // 4. Guild Hall Treasury Upgrades (guild_hall_upgrade + live Guild Hall station hot-refresh)
    world.handleMessage(hero.id, { type: 'guild_create', name: 'Frost Vanguard', tag: 'FRST' }, 1400);
    expect(hero.guildId).toBeTruthy();
    const guild = (world as unknown as { guilds: Map<string, any> }).guilds.get(hero.guildId!);
    guild.level = 5;
    guild.treasuryGold = 20_000;
    world.handleMessage(hero.id, { type: 'guild_enter_hall' }, 1450);
    expect(hero.zoneId).toBe(`guild_hall_${guild.id}`);
    const cauldronDef = GUILD_HALL_UPGRADES.find((u) => u.id === 'alchemy_cauldron')!;
    world.handleMessage(hero.id, { type: 'guild_hall_upgrade', upgradeId: 'alchemy_cauldron' }, 1500);
    expect(guild.hallUpgrades).toContain('alchemy_cauldron');
    expect(guild.treasuryGold).toBe(20_000 - cauldronDef.costTreasuryGold);
    const hallZone = (world as unknown as { zones: Map<string, any> }).zones.get(hero.zoneId);
    expect(hallZone.resourceNodes.some((n: any) => n.kind === 'cauldron')).toBe(true);

    // 5. All 14 Pets in PET_DEFS have thematic passive perks
    expect(PET_LIST.length).toBeGreaterThanOrEqual(14);
    for (const pet of PET_LIST) {
      expect(PET_DEFS[pet.id].perk.summary.length).toBeGreaterThan(5);
      const hasNumericEffect = Boolean(
        pet.perk.goldBonusPct ||
          pet.perk.dropLuckBonus ||
          pet.perk.moveSpeedBonus ||
          pet.perk.combatXpBonusPct ||
          pet.perk.slayerPointsBonusPct ||
          pet.perk.skillXpBonusPct ||
          pet.perk.skillDoubleYieldChance
      );
      expect(hasNumericEffect, `Pet ${pet.id} missing numeric perk bonus`).toBe(true);
    }

    // 6. Collection Log integrity: EVERY entry in COLLECTION_LOG_CATEGORIES resolves to a real Item, Pet, or Mount,
    // and getCollectionLogBonus scales cleanly across 0/25/50/75/100% milestones
    const allLogIds = Array.from(new Set(COLLECTION_LOG_CATEGORIES.flatMap((c) => c.templateIds)));
    expect(allLogIds.length).toBeGreaterThan(40);
    for (const entryId of allLogIds) {
      if (entryId.startsWith('pet:')) {
        const petId = entryId.slice(4);
        expect(PET_DEFS[petId as keyof typeof PET_DEFS], `Missing PET_DEFS for ${entryId}`).toBeDefined();
      } else if (entryId.startsWith('mount:')) {
        const mountId = entryId.slice(6);
        expect(MOUNT_DEFS[mountId as keyof typeof MOUNT_DEFS], `Missing MOUNT_DEFS for ${entryId}`).toBeDefined();
      } else {
        expect(ITEM_TEMPLATES[entryId], `Missing ITEM_TEMPLATES for ${entryId}`).toBeDefined();
      }
    }

    expect(COLLECTION_LOG_MILESTONES.map((m) => m.pct)).toEqual([25, 50, 75, 100]);
    const zeroBonus = getCollectionLogBonus({ collectionLog: {}, ownedPets: [], ownedMounts: [] });
    expect(zeroBonus.dropLuckBonus).toBe(0);
    expect(zeroBonus.highestMilestone).toBeNull();

    const itemOnlyIds = allLogIds.filter((id) => !id.startsWith('pet:') && !id.startsWith('mount:'));
    const petIds = allLogIds.filter((id) => id.startsWith('pet:')).map((id) => id.slice(4)) as PlayerState['ownedPets'];
    const mountIds = allLogIds
      .filter((id) => id.startsWith('mount:'))
      .map((id) => id.slice(6)) as PlayerState['ownedMounts'];
    const fullBonus = getCollectionLogBonus({
      collectionLog: Object.fromEntries(itemOnlyIds.map((id) => [id, 1])),
      ownedPets: petIds,
      ownedMounts: mountIds
    });
    expect(fullBonus.pct).toBe(100);
    expect(fullBonus.dropLuckBonus).toBe(0.25);
    expect(fullBonus.goldBonus).toBe(0.15);
    expect(fullBonus.highestMilestone?.pct).toBe(100);
  });

  it('enforces spot-specific fishing tools with seamless bag auto-use, fills Angler Creel then OSRS unstacked backpack slots, cooks across slots, and stacks raw fish in Bank Vault', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('OsrsAngler', 'knight', (m) => msgs.push(m));
    hero.skills.fishing.level = 15;
    hero.skills.cooking.level = 5;
    hero.x = 1;
    hero.y = 15;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_mirrorlake' }, 900);
    expect(hero.zoneId).toBe('mirrorlake');

    // Stand beside fish_mirror_shallow_2 (Net Shoal, requiredToolStyle: 'net') on East Main Pier at (20, 11)
    hero.x = 20;
    hero.y = 11;
    hero.equipment.weapon = createItemInstance('riverwood_rod', { id: 'rod_equipped', quantity: 1 });
    hero.inventory = [];

    // 1. Trying to fish Net Shoal with a Fishing Rod and NO Cast Net in bag -> blocked with required tool message!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_2' }, 1000);
    expect(hero.activeSkill).toBeNull();
    expect(msgs.some((m) => m.type === 'fishing_start')).toBe(false);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Cast Net'))).toBe(true);

    // 2. Put Small Cast Net in bag while holding a Fishing Rod -> seamlessly auto-uses Cast Net from Bag without unequipping weapon!
    hero.inventory.push(createItemInstance('small_cast_net', { id: 'net_in_bag', quantity: 1 }));
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_2' }, 1200);
    expect(hero.activeSkill).toBe('fishing');
    expect(hero.equipment.weapon?.templateId).toBe('riverwood_rod');
    const start1 = msgs.find((m) => m.type === 'fishing_start');
    expect(start1 && start1.type === 'fishing_start' && start1.session.toolStyle === 'net').toBe(true);
    expect(start1 && start1.type === 'fishing_start' && start1.session.toolTemplateId === 'small_cast_net').toBe(true);

    // 3. Catching raw fish fills Angler's Creel first, then overflows into individual OSRS unstacked backpack slots (quantity 1 each)!
    const invCountBefore = hero.inventory.length;
    world.handleMessage(
      hero.id,
      { type: 'fishing_resolve', sessionId: (start1 as Extract<ServerMessage, { type: 'fishing_start' }>).session.sessionId, success: true, perfect: false },
      3500
    );
    expect(getResourcePouchUsed(hero.resourcePouches, 'fish')).toBe(1);
    expect(hero.inventory.length).toBe(invCountBefore);
    expect(getConsumableQuantity(hero, 'raw_perch') + getConsumableQuantity(hero, 'raw_trout')).toBe(1);

    // Fill remaining Angler's Creel capacity so the next catch overflows 1-per-slot into Backpack!
    const { capacity: creelCap } = getResourcePouchCapacity(hero.skills.fishing.level);
    addToResourcePouch(hero, 'raw_perch', creelCap - 1);
    expect(getResourcePouchUsed(hero.resourcePouches, 'fish')).toBe(creelCap);

    // 4. Fill backpack to MAX_INVENTORY_SIZE - 1, catch one more fish -> overflows into last Backpack slot, reports bagFull: true & blocks next cast!
    while (hero.inventory.length < MAX_INVENTORY_SIZE - 1) {
      hero.inventory.push(createItemInstance('raw_perch', { id: `filler_perch_${hero.inventory.length}`, quantity: 1 }));
    }
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_2' }, 4000);
    const start2 = msgs.find((m) => m.type === 'fishing_start') as Extract<ServerMessage, { type: 'fishing_start' }>;
    expect(start2).toBeDefined();
    msgs.length = 0;
    world.handleMessage(
      hero.id,
      { type: 'fishing_resolve', sessionId: start2.session.sessionId, success: true, perfect: false },
      6200
    );
    expect(hero.inventory.length).toBe(MAX_INVENTORY_SIZE);
    const overflowFish = hero.inventory[hero.inventory.length - 1];
    expect(overflowFish.quantity).toBe(1);
    expect(overflowFish.templateId === 'raw_perch' || overflowFish.templateId === 'raw_trout').toBe(true);
    const fullEnd = msgs.find((m) => m.type === 'fishing_end') as Extract<ServerMessage, { type: 'fishing_end' }>;
    expect(fullEnd?.reason).toBe('caught');
    expect(fullEnd?.bagFull).toBe(true);
    expect(fullEnd?.bagUsed).toBe(MAX_INVENTORY_SIZE);

    // Trying to recast with both Angler's Creel and Backpack full is blocked cleanly!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_2' }, 6600);
    expect(hero.activeSkill).toBeNull();
    expect(msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('full'))).toBe(true);

    // 5. Multi-slot cooking consumes unstacked raw_perch across slots cleanly!
    hero.resourcePouches = {};
    hero.inventory = [
      createItemInstance('raw_perch', { id: 'cook_p1', quantity: 1 }),
      createItemInstance('raw_perch', { id: 'cook_p2', quantity: 1 }),
      createItemInstance('raw_perch', { id: 'cook_p3', quantity: 1 }),
      createItemInstance('oak_log', { id: 'cook_oak1', quantity: 1 }),
      createItemInstance('oak_log', { id: 'cook_oak2', quantity: 1 }),
      createItemInstance('oak_log', { id: 'cook_oak3', quantity: 1 })
    ];
    hero.x = 27;
    hero.y = 15; // Next to Mirrorlake Lakeside Hearth (27, 14)
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 2 }, 7000);
    let cookT = 7000;
    for (let step = 0; step < 6 && hero.activeSkill === 'cooking' && typeof hero.skillAnimUntil === 'number'; step++) {
      cookT = hero.skillAnimUntil + 20;
      world.tick(cookT);
    }
    expect(hero.inventory.filter((i) => i.templateId === 'raw_perch').length).toBe(1);
    expect(hero.inventory.some((i) => i.templateId === 'grilled_perch' && i.quantity === 2)).toBe(true);

    // 6. Bank Vault stacks OSRS non-stackable raw fish into 1 bank slot & unpacks back to individual bag slots on withdraw!
    hero.x = 30;
    hero.y = 10;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_mirrorlake_town' }, cookT + 200);
    expect(hero.zoneId).toBe('valenhold');
    hero.x = 9;
    hero.y = 12;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_enter_valenhold_bank' }, cookT + 300);
    expect(hero.zoneId).toBe('valenhold_bank');
    hero.x = 8;
    hero.y = 6;
    hero.inventory = [
      createItemInstance('raw_perch', { id: 'bank_p1', quantity: 1 }),
      createItemInstance('raw_perch', { id: 'bank_p2', quantity: 1 })
    ];
    world.handleMessage(hero.id, { type: 'bank_deposit', itemId: 'bank_p1' }, cookT + 400);
    world.handleMessage(hero.id, { type: 'bank_deposit', itemId: 'bank_p2' }, cookT + 500);
    expect(hero.inventory.length).toBe(0);
    expect(hero.bank?.length).toBe(1);
    expect(hero.bank?.[0].templateId).toBe('raw_perch');
    expect(hero.bank?.[0].quantity).toBe(2);

    world.handleMessage(hero.id, { type: 'bank_withdraw', itemId: hero.bank![0].id, quantity: 2 }, cookT + 600);
    expect(hero.bank?.length).toBe(0);
    expect(hero.inventory.length).toBe(2);
    expect(hero.inventory.every((i) => i.templateId === 'raw_perch' && i.quantity === 1)).toBe(true);
  });

  it('supports configurable test-server XP multipliers (10x Character XP & 4x Skill XP) while defaulting production GameWorld to 1x', async () => {
    const defaultWorld = new GameWorld(new MemoryCharacterStore(), () => 0.5);
    expect(defaultWorld.xpMultiplier).toBe(1);
    expect(defaultWorld.skillXpMultiplier).toBe(1);

    const testWorld = new GameWorld(new MemoryCharacterStore(), () => 0.5, {
      xpMultiplier: 10,
      skillXpMultiplier: 4
    });
    expect(testWorld.xpMultiplier).toBe(10);
    expect(testWorld.skillXpMultiplier).toBe(4);

    const msgs: ServerMessage[] = [];
    const rookie = await testWorld.addPlayer('FastRookie', 'knight', (m) => msgs.push(m));
    expect(rookie.level).toBe(1);
    expect(rookie.xp).toBe(0);

    // Move to Whispering Meadows and slay 2 Lv.1 Emerald Slimes (base 28 XP each -> 280 XP each at 10x -> Lv.2 in 2 kills!)
    rookie.discoveredZones = ['valenhold', 'meadows'];
    rookie.x = 42;
    rookie.y = 15;
    testWorld.handleMessage(rookie.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    expect(rookie.zoneId).toBe('meadows');
    const meadowsZone = (testWorld as unknown as { zones: Map<string, any> }).zones.get('meadows');
    const slimes = Array.from(meadowsZone.monsters.values()).filter((m: any) => m.templateId === 'emerald_slime');
    expect(slimes.length).toBeGreaterThanOrEqual(2);

    // Slay 1st slime -> +320 XP (Lv.1->2 is 300 XP, so reaches Lv.2 with 20 XP overflow!)
    const s1 = slimes[0] as any;
    s1.hp = 1;
    rookie.x = s1.x - 1;
    rookie.y = s1.y;
    rookie.aimX = 1;
    rookie.aimY = 0;
    testWorld.handleMessage(rookie.id, { type: 'target', monsterId: s1.id }, 1200);
    testWorld.tick(1300);
    expect(rookie.level).toBe(2);
    expect(rookie.xp).toBe(20);

    // Slay 2nd slime -> +320 XP -> Lv.2 with 340 XP!
    const s2 = slimes[1] as any;
    s2.hp = 1;
    rookie.x = s2.x - 1;
    rookie.y = s2.y;
    testWorld.handleMessage(rookie.id, { type: 'target', monsterId: s2.id }, 2500);
    testWorld.tick(2600);
    expect(rookie.level).toBe(2);
    expect(rookie.xp).toBe(340);

    // Verify 4x Fishing Skill XP scales cleanly on test server (1 Raw Silver Perch = 25 * 4 = 100 Fishing XP -> Lv.2 in 1 catch!)
    rookie.zoneId = 'mirrorlake';
    rookie.x = 19;
    rookie.y = 10;
    rookie.equipment.weapon = createItemInstance('wooden_fishing_pole', { id: 'fast_pole', quantity: 1 });
    msgs.length = 0;
    testWorld.handleMessage(rookie.id, { type: 'interact_node', nodeId: 'fish_mirror_shallow_1' }, 3000);
    const fStart = msgs.find((m) => m.type === 'fishing_start') as Extract<ServerMessage, { type: 'fishing_start' }>;
    expect(fStart).toBeDefined();
    msgs.length = 0;
    testWorld.handleMessage(
      rookie.id,
      { type: 'fishing_resolve', sessionId: fStart.session.sessionId, success: true, perfect: false },
      5200
    );
    const fEnd = msgs.find((m) => m.type === 'fishing_end') as Extract<ServerMessage, { type: 'fishing_end' }>;
    expect(fEnd?.xp).toBeGreaterThanOrEqual(80); // 4x base fish XP!
    expect(rookie.skills.fishing.level).toBeGreaterThanOrEqual(2);
  });
});








