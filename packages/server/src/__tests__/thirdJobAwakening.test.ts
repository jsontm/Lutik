import { describe, expect, it } from 'vitest';
import {
  computePlayerStats,
  computeTelemetrySummary,
  createItemInstance,
  createNewPlayer,
  GameWorld,
  getPlayerMoveSpeedMultiplier,
  getThirdJobForSubClass,
  getThirdJobSpells,
  isSpellBoundOnAnyBar,
  MAX_RAID_DEBUFF_AMP,
  MemoryCharacterStore,
  MONSTER_TEMPLATES,
  normalizeLoadedPlayer,
  QUEST_DEFINITIONS,
  SKILL_BRANCHES,
  SKILL_TREE_NODES,
  SPELLS,
  THIRD_JOB_BONUS_SP,
  THIRD_JOB_DEFS,
  THIRD_JOB_UNLOCK_LEVEL,
  type ClassId,
  type PlayerState,
  type RaidLobbyState,
  type ServerMessage,
  type SubClassId,
  type TelemetryEventRecord,
  type ThirdJobId,
  type ZoneMapData
} from '@lutik/shared';

interface LiveMonster {
  id: string;
  templateId: string;
  name: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  isBoss?: boolean;
  isWorldBoss?: boolean;
  stunnedUntil?: number;
  chilledUntil?: number;
  burningUntil?: number;
  burnDps?: number;
  poisonedUntil?: number;
  poisonDps?: number;
  exposedUntil?: number;
  armorShatterUntil?: number;
  magicVulnUntil?: number;
  markedRaidUntil?: number;
  markedUntil?: number;
}

interface LiveGroundAura {
  id: string;
  ownerId: string;
  kind?: string;
  spellId?: string;
  x: number;
  y: number;
  radius: number;
  expiresAt: number;
}

interface LiveZone {
  id: string;
  map: ZoneMapData;
  monsters: Map<string, LiveMonster>;
  groundAuras: LiveGroundAura[];
  pq: {
    def: { id: string; isRaid?: boolean };
    participantCount: number;
    stageZoneIds?: string[];
  } | null;
  thirdJobTrial?: {
    ownerPlayerId: string;
    subClass: SubClassId;
    thirdJobId: ThirdJobId;
    phantomTemplateId: string;
    cleared: boolean;
  } | null;
}

function getLiveZones(world: GameWorld): Map<string, LiveZone> {
  return (world as unknown as { zones: Map<string, LiveZone> }).zones;
}

function getServerPlayers(world: GameWorld): Map<string, { state: PlayerState; starlightCharges?: number }> {
  return (world as unknown as { players: Map<string, { state: PlayerState; starlightCharges?: number }> }).players;
}

function spawnTestMonster(
  world: GameWorld,
  zone: LiveZone,
  templateId: string,
  x: number,
  y: number
): LiveMonster {
  const fn = (
    world as unknown as {
      spawnMonsterInZone: (z: LiveZone, tplId: string, mx: number, my: number) => LiveMonster;
    }
  ).spawnMonsterInZone.bind(world);
  return fn(zone, templateId, x, y);
}

function performBasicAttack(
  world: GameWorld,
  playerId: string,
  aimX: number,
  aimY: number,
  nowMs: number
): void {
  world.handleMessage(playerId, { type: 'attack_aim', aimX, aimY, active: true }, nowMs);
  world.tick(nowMs + 50);
  world.handleMessage(playerId, { type: 'attack_release' }, nowMs + 60);
}

let itemSeq = 1;
function equipClassWeapon(player: PlayerState): void {
  if (player.classId === 'knight') {
    player.equipment.weapon = createItemInstance('sunsteel_longsword', { id: `test_wep_${itemSeq++}` });
  } else if (player.classId === 'wizard') {
    player.equipment.weapon = createItemInstance('sunsteel_staff', { id: `test_wep_${itemSeq++}` });
  } else {
    player.equipment.weapon = createItemInstance('sunsteel_longbow', { id: `test_wep_${itemSeq++}` });
    player.inventory.push(createItemInstance('iron_arrow', { id: `test_arr_${itemSeq++}`, quantity: 200 }));
  }
}

async function createAwakenedHero(
  world: GameWorld,
  name: string,
  classId: ClassId,
  subClass: SubClassId,
  zoneId = 'meadows',
  onMsg?: (m: ServerMessage) => void
): Promise<PlayerState> {
  const thirdDef = getThirdJobForSubClass(subClass)!;
  const p = await world.addPlayer(name, classId, onMsg ?? (() => {}));
  p.level = 70;
  p.jobTier = 3;
  p.subClass = subClass;
  p.thirdJob = thirdDef.id;
  p.questFlags = {
    ...p.questFlags,
    third_job_mirror_cleared: true,
    [`third_job_mirror_cleared_${subClass}`]: true
  };
  p.zoneId = zoneId;
  p.x = 12;
  p.y = 12;
  p.mp = 999;
  p.maxMp = 999;
  p.hp = 2000;
  p.maxHp = 2000;
  p.gold = 100_000;
  const thirdSpells = getThirdJobSpells(thirdDef.id).map((s) => s.id);
  const extraBySub: Record<SubClassId, string[]> = {
    paladin: ['knight_shield_block', 'paladin_holy_smite', 'paladin_divine_aegis'],
    berserker: ['berserker_whirlwind', 'berserker_crimson_rend', 'berserker_bloodlust'],
    pyromancer: ['pyro_cinder_nova', 'pyro_inferno_meteor', 'wizard_arcane_bolt'],
    cryomancer: ['wizard_frost_nova', 'cryo_shatter_lance', 'cryo_glacial_blizzard'],
    sniper: ['sniper_deadeye_shot', 'sniper_marked_barrage', 'ranger_dodge_roll'],
    warden: ['ranger_dodge_roll', 'warden_shadow_veil', 'warden_venom_barrage']
  };
  p.actionBars = [
    [...thirdSpells, ...(extraBySub[subClass] ?? [])].slice(0, 5),
    ['beginner_nimble_step', '', '', '', '']
  ];
  equipClassWeapon(p);
  return p;
}

describe('Lv.70 Live Third Job Awakening, Mirror Trial, 12 Active Spells & 6 Keystones', () => {
  it('defines all 6 Lv.70 Awakening Quests, 18 Tier-3 Tree Nodes, 12 Active Spells & 6 Phantom Bosses', () => {
    const subClasses: SubClassId[] = [
      'paladin',
      'berserker',
      'pyromancer',
      'cryomancer',
      'sniper',
      'warden'
    ];
    for (const sc of subClasses) {
      const third = getThirdJobForSubClass(sc);
      expect(third, `missing 3rd job for ${sc}`).toBeTruthy();
      expect(MONSTER_TEMPLATES[third!.phantomTemplateId], `missing phantom boss for ${sc}`).toBeTruthy();
      expect(MONSTER_TEMPLATES[third!.phantomTemplateId].level).toBe(THIRD_JOB_UNLOCK_LEVEL);
      expect(MONSTER_TEMPLATES[third!.phantomTemplateId].isBoss).toBe(true);

      const q = QUEST_DEFINITIONS[`quest_3rd_job_${sc}`];
      expect(q, `missing quest_3rd_job_${sc}`).toBeTruthy();
      expect(q.requirements?.minLevel).toBe(THIRD_JOB_UNLOCK_LEVEL);
      expect(q.requirements?.subClass).toBe(sc);
      expect(q.stages.length).toBe(3);

      const spells = getThirdJobSpells(third!.id);
      expect(spells.length).toBe(2);
      for (const sp of spells) {
        expect(sp.jobTier).toBe(3);
        expect(sp.unlockLevel).toBe(THIRD_JOB_UNLOCK_LEVEL);
        expect(sp.requiredThirdJob).toBe(third!.id);
      }

      const branches = SKILL_BRANCHES.filter((b) => b.requiredThirdJob === third!.id);
      expect(branches.length).toBe(3);
      const nodes = SKILL_TREE_NODES.filter((n) => branches.some((b) => b.id === n.branchId));
      expect(nodes.length).toBe(3);
    }
    expect(Object.keys(THIRD_JOB_DEFS).length).toBe(6);
  });

  it('runs the solo Mirror Sanctum Trial, unseals exit on Phantom defeat, awakens 3rd Job (+5 SP, auto-bind, telemetry) & stays within healthy DPS uplift', async () => {
    const telemetryEvents: TelemetryEventRecord[] = [];
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.42, {
      maxLiveEra: 10,
      onTelemetryEvent: (ev: TelemetryEventRecord) => {
        telemetryEvents.push(ev);
      }
    });
    const toasts: string[] = [];
    const p = await world.addPlayer('TrialPaladin', 'knight', (m: ServerMessage) => {
      if (m.type === 'toast') toasts.push(m.text);
    });
    p.level = 70;
    p.jobTier = 2;
    p.subClass = 'paladin';
    p.zoneId = 'valenhold';
    p.x = 16;
    p.y = 14;
    p.unspentSp = 4;
    equipClassWeapon(p);

    const preStats = computePlayerStats(p, 10_000);

    // Cannot awaken before clearing Mirror Trial
    world.handleMessage(p.id, { type: 'awaken_third_job' }, 10_000);
    expect(p.thirdJob).toBeNull();
    expect(toasts.some((t) => t.includes('Mirror Trial first'))).toBe(true);

    // Enter solo Mirror Sanctum Trial
    world.handleMessage(p.id, { type: 'start_third_job_trial' }, 10_100);
    expect(p.zoneId.startsWith('mirror_trial_')).toBe(true);
    const trialZone = getLiveZones(world).get(p.zoneId)!;
    expect(trialZone).toBeTruthy();
    expect(trialZone.thirdJobTrial?.phantomTemplateId).toBe('phantom_templar');
    expect(trialZone.map.portals.every((pt) => pt.locked === true)).toBe(true);
    expect(trialZone.monsters.size).toBe(1);

    const phantom = Array.from(trialZone.monsters.values())[0]!;
    expect(phantom.templateId).toBe('phantom_templar');

    // Defeat the Phantom via live attack
    p.x = phantom.x;
    p.y = phantom.y + 1.1;
    phantom.hp = 1;
    performBasicAttack(world, p.id, 0, -1, 10_500);
    expect(phantom.hp).toBeLessThanOrEqual(0);
    expect(trialZone.thirdJobTrial?.cleared).toBe(true);
    expect(trialZone.map.portals.every((pt) => !pt.locked)).toBe(true);
    expect(p.questFlags?.third_job_mirror_cleared).toBe(true);
    expect(p.questFlags?.third_job_mirror_cleared_paladin).toBe(true);

    // Awaken 3rd Job
    const spBefore = p.unspentSp ?? 0;
    world.handleMessage(p.id, { type: 'awaken_third_job' }, 11_000);
    expect(p.jobTier).toBe(3);
    expect(p.thirdJob).toBe('templar');
    expect(p.unspentSp).toBe(spBefore + THIRD_JOB_BONUS_SP);
    expect(isSpellBoundOnAnyBar(p, 'templar_solar_hammerfall')).toBe(true);
    expect(isSpellBoundOnAnyBar(p, 'templar_sanctuary_dome')).toBe(true);

    // Telemetry funnel recorded third_job_awakened
    expect(telemetryEvents.some((e) => e.event === 'third_job_awakened')).toBe(true);
    const summary = computeTelemetrySummary(telemetryEvents, { nowMs: 12_000, windowDays: 7 });
    expect(summary.onboardingFunnel.thirdJobAwakened).toBe(1);

    // Healthy Lv.70 stat/DPS uplift (noticeable boost, never runaway 2x power creep)
    const postStats = computePlayerStats(p, 11_000);
    const atkRatio = postStats.attackPower / Math.max(1, preStats.attackPower);
    expect(atkRatio).toBeGreaterThan(1.03);
    expect(atkRatio).toBeLessThan(1.35);
    expect(postStats.defense).toBeGreaterThan(preStats.defense);
    expect(postStats.maxHp).toBeGreaterThan(preStats.maxHp);
  });

  it('executes Starloom Templar & Crimson Warlord 3rd Job spells and keystones live', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.01, { maxLiveEra: 10 }); // deterministic crit roll
    const zone = getLiveZones(world).get('meadows')!;

    // --- 1. Starloom Templar (Solar Hammerfall, Sanctuary Dome, Unbreakable Bulwark) ---
    const templar = await createAwakenedHero(world, 'SolTemplar', 'knight', 'paladin');
    const ally = await createAwakenedHero(world, 'TemplarAlly', 'wizard', 'pyromancer');
    world.handleMessage(templar.id, { type: 'party_create' }, 1000);
    world.handleMessage(templar.id, { type: 'party_invite', targetName: ally.name }, 1100);
    world.handleMessage(ally.id, { type: 'party_respond_invite', accept: true, partyId: templar.partyId! }, 1200);

    templar.skillRanks = { ...templar.skillRanks, key_templar_bulwark: 2 };
    templar.x = 12;
    templar.y = 12;
    ally.x = 13;
    ally.y = 12;
    ally.hp = 600;
    ally.maxHp = 1500;

    const target = spawnTestMonster(world, zone, 'iron_golem', 12, 10.5);
    target.hp = 20_000;
    target.maxHp = 20_000;

    // Build 3 Starlight Charges via Block + Solar Hammerfall + Sanctuary Dome
    world.handleMessage(templar.id, { type: 'cast_spell', spellId: 'knight_shield_block', aimX: 0, aimY: -1 }, 2000);
    world.handleMessage(templar.id, { type: 'cast_spell', spellId: 'templar_solar_hammerfall', aimX: 0, aimY: -1 }, 2500);
    expect(templar.shieldHp).toBeGreaterThan(0);
    world.handleMessage(templar.id, { type: 'cast_spell', spellId: 'templar_sanctuary_dome', aimX: 0, aimY: -1 }, 3000);
    expect(zone.groundAuras.some((a) => a.kind === 'templar_sanctuary_dome')).toBe(true);
    expect(getServerPlayers(world).get(templar.id)?.starlightCharges).toBe(3);

    // Cast Holy Smite at 3 Starlight Charges -> consumes charges, stuns target & heals wounded party ally!
    const allyHpBefore = ally.hp;
    world.handleMessage(templar.id, { type: 'cast_spell', spellId: 'paladin_holy_smite', aimX: 0, aimY: -1 }, 3500);
    expect(getServerPlayers(world).get(templar.id)?.starlightCharges).toBe(0);
    expect(target.stunnedUntil ?? 0).toBeGreaterThan(3500);
    expect(ally.hp).toBeGreaterThan(allyHpBefore);

    // --- 2. Crimson Warlord (Sunder Earth, Avatar of Fury, Blood-Forged Momentum) ---
    const warlord = await createAwakenedHero(world, 'CrimWarlord', 'knight', 'berserker');
    warlord.skillRanks = { ...warlord.skillRanks, key_warlord_momentum: 3 };
    warlord.x = 18;
    warlord.y = 12;

    const sunderDummy = spawnTestMonster(world, zone, 'iron_golem', 18, 10.4);
    sunderDummy.hp = 20_000;
    sunderDummy.maxHp = 20_000;
    sunderDummy.isBoss = true;

    // Sunder Earth applies Armor Shatter
    world.handleMessage(warlord.id, { type: 'cast_spell', spellId: 'warlord_sunder_earth', aimX: 0, aimY: -1 }, 5000);
    expect(sunderDummy.armorShatterUntil ?? 0).toBeGreaterThan(5000);

    // Avatar of Fury grants Unstoppable (ignores negative moveSpeedBonus), faster attackCooldownMs & 20% Lifesteal
    warlord.buffs.push({
      id: 'test_slow',
      name: 'Chilled',
      iconKey: 'frost',
      description: 'Slowed',
      expiresAt: 20_000,
      moveSpeedBonus: -0.35
    });
    const slowedSpeed = getPlayerMoveSpeedMultiplier(warlord, 5100);
    const slowedStats = computePlayerStats(warlord, 5100);
    world.handleMessage(warlord.id, { type: 'cast_spell', spellId: 'warlord_avatar_of_fury', aimX: 0, aimY: -1 }, 5200);
    const furySpeed = getPlayerMoveSpeedMultiplier(warlord, 5300);
    const furyStats = computePlayerStats(warlord, 5300);
    expect(furySpeed).toBeGreaterThan(slowedSpeed);
    expect(furyStats.attackCooldownMs).toBeLessThan(slowedStats.attackCooldownMs);

    warlord.hp = 800;
    warlord.maxHp = 2000;
    // Boss below 35% HP crit refunds Whirlwind & Crimson Rend CD + heals via Avatar Lifesteal!
    sunderDummy.hp = Math.floor(sunderDummy.maxHp * 0.25);
    warlord.spellCooldowns.berserker_whirlwind = 15_000;
    warlord.spellCooldowns.berserker_crimson_rend = 15_000;
    performBasicAttack(world, warlord.id, 0, -1, 6000);
    expect(warlord.hp).toBeGreaterThan(800);
    expect(warlord.spellCooldowns.berserker_whirlwind).toBeLessThan(15_000);
    expect(warlord.spellCooldowns.berserker_crimson_rend).toBeLessThan(15_000);

    // Kill refund check
    const weakMob = spawnTestMonster(world, zone, 'iron_golem', 18, 11.0);
    weakMob.hp = 1;
    warlord.spellCooldowns.berserker_whirlwind = 20_000;
    performBasicAttack(world, warlord.id, 0, -1, 7500);
    expect(weakMob.hp).toBeLessThanOrEqual(0);
    expect(warlord.spellCooldowns.berserker_whirlwind).toBeLessThan(20_000);
  });

  it('executes Solar & Glacial Archmage 3rd Job spells and keystones live', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.42, { maxLiveEra: 10 });
    const zone = getLiveZones(world).get('meadows')!;

    // --- 3. Solar Archmage (Supernova Pillar, Solar Singularity, Thermal Cascade) ---
    const pyro = await createAwakenedHero(world, 'SolarMage', 'wizard', 'pyromancer');
    pyro.skillRanks = { ...pyro.skillRanks, key_fire_cascade: 2 };
    pyro.x = 24;
    pyro.y = 20;

    // Solar Singularity aims at (24, 16.5) (castDist = 3.5 north of pyro) on open meadow grass
    const addMob = spawnTestMonster(world, zone, 'iron_golem', 26.0, 16.5);
    addMob.hp = 20_000;
    addMob.maxHp = 20_000;
    addMob.burningUntil = 30_000;
    addMob.burnDps = 60;

    // 1st Fire cast: Solar Singularity applies Magic Vulnerability & pulls add inward toward singularity center
    const distBeforePull = Math.hypot(addMob.x - 24, addMob.y - 16.5);
    world.handleMessage(
      pyro.id,
      { type: 'cast_spell', spellId: 'fire_solar_singularity', aimX: 0, aimY: -1 },
      2000
    );
    expect(addMob.magicVulnUntil ?? 0).toBeGreaterThan(2000);
    expect(Math.hypot(addMob.x - 24, addMob.y - 16.5)).toBeLessThan(distBeforePull);

    // 2nd Fire cast: Supernova Pillar detonates Burn stacks!
    const hpBeforeSupernova = addMob.hp;
    const dxS = addMob.x - pyro.x;
    const dyS = addMob.y - pyro.y;
    const distS = Math.hypot(dxS, dyS);
    world.handleMessage(
      pyro.id,
      {
        type: 'cast_spell',
        spellId: 'fire_supernova_pillar',
        aimX: dxS / Math.max(0.01, distS),
        aimY: dyS / Math.max(0.01, distS),
        distanceRatio: Math.min(1, distS / SPELLS.fire_supernova_pillar.range)
      },
      2600
    );
    expect(addMob.hp).toBeLessThan(hpBeforeSupernova);

    // 3rd Fire cast: triggers Thermal Cascade 4s ember pool aura + ticks enemy DoT!
    world.handleMessage(
      pyro.id,
      { type: 'cast_spell', spellId: 'pyro_cinder_nova', aimX: 0, aimY: -1 },
      3200
    );
    const emberAura = zone.groundAuras.find((a) => a.ownerId === pyro.id && a.kind === 'thermal_cascade_ember');
    expect(emberAura).toBeTruthy();

    // Place a monster inside the ember aura and tick world so ember pool burns it
    const emberVictim = spawnTestMonster(world, zone, 'iron_golem', emberAura!.x, emberAura!.y);
    emberVictim.hp = 5000;
    emberVictim.maxHp = 5000;
    world.tick(4500);
    expect(emberVictim.hp).toBeLessThan(5000);

    // --- 4. Glacial Archmage (Absolute Zero Lance, Rime Tempest, Shatter Resonance) ---
    const cryo = await createAwakenedHero(world, 'GlacialMage', 'wizard', 'cryomancer');
    cryo.skillRanks = { ...cryo.skillRanks, key_ice_resonance: 2 };
    cryo.x = 20;
    cryo.y = 14;

    // Compare Absolute Zero Lance vs unchilled vs chilled target (+40% bonus)
    const dryTarget = spawnTestMonster(world, zone, 'iron_golem', 20, 11.5);
    dryTarget.hp = 20_000;
    dryTarget.maxHp = 20_000;
    world.handleMessage(cryo.id, { type: 'cast_spell', spellId: 'ice_absolute_zero_lance', aimX: 0, aimY: -1 }, 10_000);
    for (let t = 10_050; t <= 10_500; t += 50) world.tick(t);
    const dryDmg = 20_000 - dryTarget.hp;
    expect(dryDmg).toBeGreaterThan(0);

    const chilledTarget = spawnTestMonster(world, zone, 'iron_golem', 20, 11.5);
    chilledTarget.hp = 20_000;
    chilledTarget.maxHp = 20_000;
    chilledTarget.isBoss = true;
    chilledTarget.chilledUntil = 40_000;
    zone.monsters.delete(dryTarget.id);

    cryo.spellCooldowns.ice_absolute_zero_lance = 0;
    cryo.spellCooldowns.wizard_frost_nova = 30_000;
    cryo.mp = 400;
    cryo.maxMp = 999;
    world.handleMessage(cryo.id, { type: 'cast_spell', spellId: 'ice_absolute_zero_lance', aimX: 0, aimY: -1 }, 18_000);
    for (let t = 18_050; t <= 18_500; t += 50) world.tick(t);
    const chilledDmg = 20_000 - chilledTarget.hp;
    expect(chilledDmg).toBeGreaterThan(dryDmg * 1.25);
    // Shatter Resonance trimmed Frost Nova CD and restored MP
    expect(cryo.spellCooldowns.wizard_frost_nova).toBeLessThan(30_000);
    expect(cryo.mp).toBeGreaterThan(400 - SPELLS.ice_absolute_zero_lance.mpCost);

    // Rime Tempest places aura circle
    world.handleMessage(cryo.id, { type: 'cast_spell', spellId: 'ice_rime_tempest', aimX: 0, aimY: -1 }, 19_000);
    expect(zone.groundAuras.some((a) => a.kind === 'ice_rime_tempest')).toBe(true);
  });

  it('executes Starlight Marksman & Eclipse Pathfinder 3rd Job spells and keystones live', async () => {
    // Use RNG = 0.99 so normal attacks NEVER crit unless guaranteedCrit is active!
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.99, { maxLiveEra: 10 });
    const zone = getLiveZones(world).get('meadows')!;

    // --- 5. Starlight Marksman (True-Sight Volley, Piercing Starbolt, Horizon Cadence) ---
    const sniper = await createAwakenedHero(world, 'StarSniper', 'ranger', 'sniper');
    sniper.skillRanks = { ...sniper.skillRanks, key_marksman_cadence: 2 };
    sniper.x = 8;
    sniper.y = 12;

    const farTarget = spawnTestMonster(world, zone, 'iron_golem', 14.2, 12); // 6.2 tiles away (> 4.5t!)
    farTarget.hp = 30_000;
    farTarget.maxHp = 30_000;

    // True-Sight Volley applies 8-player Raid Mark (markedRaidUntil)
    world.handleMessage(sniper.id, { type: 'cast_spell', spellId: 'marksman_true_sight_volley', aimX: 1, aimY: 0 }, 2000);
    for (let t = 2050; t <= 2700; t += 50) world.tick(t);
    expect(farTarget.markedRaidUntil ?? 0).toBeGreaterThan(2000);

    // Piercing Starbolt lands guaranteed Crit on Marked target even when RNG=0.99!
    const hpBeforeMarked = farTarget.hp;
    world.handleMessage(sniper.id, { type: 'cast_spell', spellId: 'marksman_piercing_starbolt', aimX: 1, aimY: 0 }, 3000);
    for (let t = 3050; t <= 3700; t += 50) world.tick(t);
    const markedStarboltDmg = hpBeforeMarked - farTarget.hp;

    // Compare against unmarked target at same distance (non-crit with RNG=0.99)
    farTarget.markedRaidUntil = 0;
    farTarget.markedUntil = 0;
    sniper.spellCooldowns.marksman_piercing_starbolt = 0;
    const hpBeforeUnmarked = farTarget.hp;
    world.handleMessage(sniper.id, { type: 'cast_spell', spellId: 'marksman_piercing_starbolt', aimX: 1, aimY: 0 }, 4000);
    for (let t = 4050; t <= 4700; t += 50) world.tick(t);
    const unmarkedStarboltDmg = hpBeforeUnmarked - farTarget.hp;
    expect(markedStarboltDmg).toBeGreaterThan(unmarkedStarboltDmg * 1.35);

    // --- 6. Eclipse Pathfinder (Blightstorm Arrows, Gale Banner, Shadowstep Reflex) ---
    const warden = await createAwakenedHero(world, 'EclWarden', 'ranger', 'warden');
    warden.skillRanks = { ...warden.skillRanks, key_pathfinder_reflex: 2 };
    warden.x = 12;
    warden.y = 18;

    const pMob1 = spawnTestMonster(world, zone, 'iron_golem', 14.5, 18);
    const pMob2 = spawnTestMonster(world, zone, 'iron_golem', 15.2, 18.6);
    pMob1.hp = 20_000;
    pMob1.maxHp = 20_000;
    pMob1.poisonedUntil = 30_000;
    pMob1.poisonDps = 55;
    pMob2.hp = 20_000;
    pMob2.maxHp = 20_000;

    // Blightstorm Arrows spreads poison from pMob1 to pMob2 & deals instant venom tick
    world.handleMessage(
      warden.id,
      { type: 'cast_spell', spellId: 'pathfinder_blightstorm_arrows', aimX: 1, aimY: 0, distanceRatio: 0.4 },
      6000
    );
    expect(pMob2.poisonedUntil ?? 0).toBeGreaterThan(6000);

    // Gale Banner plants 8P aura granting +18% move speed, +15% attack speed, -15% dash CDR
    world.handleMessage(warden.id, { type: 'cast_spell', spellId: 'pathfinder_gale_banner', aimX: 1, aimY: 0 }, 6500);
    world.tick(7000);
    expect(warden.buffs.some((b) => b.id === 'aura_pathfinder_gale_banner' && b.dashCdrPct === 0.15)).toBe(true);

    // Shadowstep Reflex: casting Dodge Roll fires twin shadow bolts forward that damage & refresh 6s poison
    zone.monsters.clear();
    warden.x = 20;
    warden.y = 20;
    const reflexTarget = spawnTestMonster(world, zone, 'iron_golem', 26.2, 20.3);
    reflexTarget.hp = 20_000;
    reflexTarget.maxHp = 20_000;
    reflexTarget.poisonedUntil = 0;
    world.handleMessage(warden.id, { type: 'cast_spell', spellId: 'ranger_dodge_roll', aimX: 1, aimY: 0 }, 8000);
    for (let t = 8050; t <= 8800; t += 50) world.tick(t);
    expect(reflexTarget.hp).toBeLessThan(20_000);
    expect(reflexTarget.poisonedUntil ?? 0).toBeGreaterThan(8000);
  });

  it('propagates 8-player Raid-Wide auras across separate parties inside an 8P Raid and strictly caps Raid Debuff Amp at 1.35x', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.5, { maxLiveEra: 10 });
    const lobbies = new Map<string, RaidLobbyState | null>();
    const raiders: PlayerState[] = [];

    const specs: Array<{ cls: ClassId; sub: SubClassId }> = [
      { cls: 'knight', sub: 'paladin' },
      { cls: 'wizard', sub: 'cryomancer' },
      { cls: 'ranger', sub: 'warden' },
      { cls: 'ranger', sub: 'sniper' },
      { cls: 'knight', sub: 'berserker' },
      { cls: 'wizard', sub: 'pyromancer' },
      { cls: 'knight', sub: 'paladin' },
      { cls: 'wizard', sub: 'pyromancer' }
    ];

    for (let i = 0; i < 8; i++) {
      const p = await createAwakenedHero(
        world,
        `Raider${i + 1}`,
        specs[i]!.cls,
        specs[i]!.sub,
        'valenhold',
        (m: ServerMessage) => {
          if (m.type === 'raid_lobby_state') lobbies.set(`Raider${i + 1}`, m.lobby);
        }
      );
      raiders.push(p);
    }

    // Put Raider 1 in Party A and Raider 8 in Party B (completely different parties!)
    const now = 10_000;
    world.handleMessage(raiders[0]!.id, { type: 'party_create' }, now);
    world.handleMessage(raiders[7]!.id, { type: 'party_create' }, now);
    expect(raiders[0]!.partyId).not.toBe(raiders[7]!.partyId);

    // Launch an 8-player ashen_citadel_raid instance
    world.handleMessage(raiders[0]!.id, { type: 'raid_create', pqId: 'ashen_citadel_raid' }, now + 50);
    const lobby = lobbies.get('Raider1')!;
    expect(lobby).toBeTruthy();
    for (let i = 1; i < 8; i++) {
      world.handleMessage(raiders[i]!.id, { type: 'raid_join', lobbyId: lobby.id }, now + 100 + i * 20);
    }
    for (let i = 0; i < 8; i++) {
      world.handleMessage(raiders[i]!.id, { type: 'raid_ready', ready: true }, now + 260 + i * 10);
    }
    world.handleMessage(raiders[0]!.id, { type: 'raid_launch' }, now + 400);

    const raidZoneId = raiders[0]!.zoneId;
    const raidZone = getLiveZones(world).get(raidZoneId)!;
    expect(raidZone.pq?.def.isRaid).toBe(true);
    for (const r of raiders) {
      expect(r.zoneId).toBe(raidZoneId);
      r.x = 12;
      r.y = 12;
      r.mp = 999;
    }

    // Cast all 3 Raid-Wide 8P auras from different players: Templar Dome, Glacial Rime Tempest, Pathfinder Gale Banner
    const castNow = now + 1000;
    world.handleMessage(raiders[0]!.id, { type: 'cast_spell', spellId: 'templar_sanctuary_dome', aimX: 1, aimY: 0 }, castNow);
    world.handleMessage(raiders[1]!.id, { type: 'cast_spell', spellId: 'ice_rime_tempest', aimX: 1, aimY: 0 }, castNow + 100);
    world.handleMessage(raiders[2]!.id, { type: 'cast_spell', spellId: 'pathfinder_gale_banner', aimX: 1, aimY: 0 }, castNow + 200);
    world.tick(castNow + 600);

    // ALL 8 raiders — including Raider 8 in Party B — receive all 3 raid-wide aura buffs!
    for (const r of raiders) {
      const ids = new Set(r.buffs.map((b) => b.id));
      expect(ids.has('aura_templar_sanctuary_dome'), `${r.name} missing Sanctuary Dome`).toBe(true);
      expect(ids.has('aura_ice_rime_tempest'), `${r.name} missing Rime Tempest`).toBe(true);
      expect(ids.has('aura_pathfinder_gale_banner'), `${r.name} missing Gale Banner`).toBe(true);
    }

    // Verify MAX_RAID_DEBUFF_AMP (1.35x) strict cap when stacking Exposed (+18%) + Armor Shatter (+15%) + True-Sight Mark (+15%)
    const dummy = spawnTestMonster(world, raidZone, 'iron_golem', 12, 10.6);
    dummy.hp = 100_000;
    dummy.maxHp = 100_000;

    // Baseline physical hit (no debuffs)
    const physAttacker = raiders[4]!; // Crimson Warlord
    physAttacker.x = 12;
    physAttacker.y = 11.6;
    const hp0 = dummy.hp;
    performBasicAttack(world, physAttacker.id, 0, -1, castNow + 2000);
    const baseHit = hp0 - dummy.hp;
    expect(baseHit).toBeGreaterThan(0);

    // Stack ALL 3 physical raid debuffs (raw sum = +48%, must clamp strictly at +35% = MAX_RAID_DEBUFF_AMP!)
    dummy.exposedUntil = castNow + 20_000;
    dummy.armorShatterUntil = castNow + 20_000;
    dummy.markedRaidUntil = castNow + 20_000;
    const hp1 = dummy.hp;
    performBasicAttack(world, physAttacker.id, 0, -1, castNow + 4000);
    const cappedHit = hp1 - dummy.hp;

    // Allow tiny integer rounding margin (+/- 3%) while proving it NEVER hits the uncapped 1.48x multiplier!
    const actualRatio = cappedHit / baseHit;
    expect(actualRatio).toBeGreaterThan(1.28);
    expect(actualRatio).toBeLessThanOrEqual(MAX_RAID_DEBUFF_AMP + 0.03);
  });

  it('remaps thirdJob, refunds Tier-3 SP & swaps Tier-3 spells on respec_subclass, and safely hydrates legacy saves', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.42, { maxLiveEra: 10 });
    const p = await createAwakenedHero(world, 'RespecKnight', 'knight', 'paladin', 'valenhold');
    p.actionBars = [
      ['paladin_holy_smite', 'templar_solar_hammerfall', 'templar_sanctuary_dome', '', ''],
      ['knight_shield_block', '', '', '', '']
    ];
    p.skillRanks = {
      ...p.skillRanks,
      tmp_hammerfall_mastery: 3,
      key_templar_bulwark: 2
    };
    const spBefore = p.unspentSp ?? 0;

    world.handleMessage(p.id, { type: 'respec_subclass', subClass: 'berserker' }, 5000);
    expect(p.subClass).toBe('berserker');
    expect(p.thirdJob).toBe('warlord');
    expect(p.jobTier).toBe(3);
    expect(p.skillRanks.tmp_hammerfall_mastery).toBeUndefined();
    expect(p.skillRanks.key_templar_bulwark).toBeUndefined();
    expect(p.unspentSp).toBe(spBefore + 5);
    expect(isSpellBoundOnAnyBar(p, 'templar_solar_hammerfall')).toBe(false);
    expect(isSpellBoundOnAnyBar(p, 'warlord_sunder_earth')).toBe(true);
    expect(isSpellBoundOnAnyBar(p, 'warlord_avatar_of_fury')).toBe(true);

    // Legacy save hydration: missing thirdJob stays null & Lv.1-69 untouched
    const legacy = createNewPlayer('LegacyHero', 'wizard');
    legacy.level = 55;
    legacy.jobTier = 2;
    legacy.subClass = 'pyromancer';
    delete (legacy as unknown as Record<string, unknown>).thirdJob;
    const normLegacy = normalizeLoadedPlayer(legacy);
    expect(normLegacy.thirdJob).toBeNull();
    expect(normLegacy.jobTier).toBe(2);
    expect(normLegacy.subClass).toBe('pyromancer');

    // Mismatched thirdJob sanitized to null
    const bad = createNewPlayer('CorruptHero', 'wizard');
    bad.level = 70;
    bad.jobTier = 3;
    bad.subClass = 'pyromancer';
    bad.thirdJob = 'templar';
    const normBad = normalizeLoadedPlayer(bad);
    expect(normBad.thirdJob).toBeNull();
    expect(normBad.jobTier).toBe(2);

    // Valid Tier-3 save retains jobTier === 3
    const valid = createNewPlayer('ValidAwakened', 'ranger');
    valid.level = 72;
    valid.jobTier = 2; // intentionally lower, should upgrade to 3 from valid thirdJob
    valid.subClass = 'sniper';
    valid.thirdJob = 'marksman';
    const normValid = normalizeLoadedPlayer(valid);
    expect(normValid.thirdJob).toBe('marksman');
    expect(normValid.jobTier).toBe(3);
  });
});
