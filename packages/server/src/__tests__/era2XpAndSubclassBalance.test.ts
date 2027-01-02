import { describe, expect, it } from 'vitest';
import {
  BASIC_ATTACKS,
  computePlayerStats,
  createItemInstance,
  GameWorld,
  getSkillNodesForClass,
  ITEM_TEMPLATES,
  MAX_CHARACTER_LEVEL,
  MemoryCharacterStore,
  PQ_DEFINITIONS,
  QUEST_DEFINITIONS,
  SPELLS,
  SUBCLASS_DEFS,
  xpForNextLevel,
  type ClassId,
  type ServerMessage,
  type SubClassId
} from '@lutik/shared';

interface SubclassSimSpec {
  sub: SubClassId;
  cls: ClassId;
  weapon: string;
  armor: string;
  helm: string;
  basic: string;
  buff: string;
  spells: string[];
  muts: string[];
  passives: string[];
  stats: { str: number; dex: number; int: number; vit: number };
}

const SUBCLASS_SPECS: SubclassSimSpec[] = [
  {
    sub: 'paladin',
    cls: 'knight',
    weapon: 'ironfang_warcleaver',
    armor: 'ironfang_vanguard_plate',
    helm: 'ironfang_vanguard_helm',
    basic: 'basic_paladin_smite',
    buff: 'paladin_divine_aegis',
    spells: ['paladin_holy_smite', 'paladin_aegis_consecration', 'knight_radiant_cleave'],
    muts: ['pld_mut_smite_pillar', 'pld_mut_aegis_wrath', 'pld_mut_purify_rebuke'],
    passives: ['pld_pass_light', 'pld_pass_bulwark', 'pld_pass_vanguard'],
    stats: { str: 85, dex: 24, int: 10, vit: 45 }
  },
  {
    sub: 'berserker',
    cls: 'knight',
    weapon: 'ironfang_warcleaver',
    armor: 'ironfang_vanguard_plate',
    helm: 'ironfang_vanguard_helm',
    basic: 'basic_berserker_cleave',
    buff: 'berserker_bloodlust',
    spells: ['berserker_whirlwind', 'berserker_crimson_rend', 'knight_radiant_cleave'],
    muts: ['bsk_mut_bloodlust_fury', 'bsk_mut_whirl_vortex', 'bsk_mut_rend_artery'],
    passives: ['bsk_pass_rage', 'bsk_pass_carnage', 'bsk_pass_butcher'],
    stats: { str: 85, dex: 24, int: 10, vit: 45 }
  },
  {
    sub: 'pyromancer',
    cls: 'wizard',
    weapon: 'ironfang_hexstaff',
    armor: 'hexweave_mantle',
    helm: 'hexweave_hood',
    basic: 'basic_pyro_flare',
    buff: 'pyro_flame_aura',
    spells: ['pyro_inferno_meteor', 'pyro_cinder_nova', 'wizard_starfall'],
    muts: ['pyro_mut_meteor_refund', 'pyro_mut_mantle_flare', 'pyro_mut_nova_wildfire'],
    passives: ['pyro_pass_cinder', 'pyro_pass_ignite', 'pyro_pass_inferno'],
    stats: { str: 10, dex: 24, int: 85, vit: 45 }
  },
  {
    sub: 'cryomancer',
    cls: 'wizard',
    weapon: 'ironfang_hexstaff',
    armor: 'hexweave_mantle',
    helm: 'hexweave_hood',
    basic: 'basic_cryo_lance',
    buff: 'cryo_frost_armor',
    spells: ['cryo_glacial_blizzard', 'cryo_shatter_lance', 'wizard_frost_nova'],
    muts: ['cryo_mut_blizzard_whiteout', 'cryo_mut_armor_shatter', 'cryo_mut_lance_split'],
    passives: ['cryo_pass_winter', 'cryo_pass_glacier', 'cryo_pass_permafrost'],
    stats: { str: 10, dex: 24, int: 85, vit: 45 }
  },
  {
    sub: 'sniper',
    cls: 'ranger',
    weapon: 'ironfang_siegebow',
    armor: 'timberland_stalker_jerkin',
    helm: 'timberland_stalker_cap',
    basic: 'basic_sniper_deadeye',
    buff: 'sniper_eagle_eye',
    spells: ['sniper_marked_barrage', 'sniper_deadeye_shot', 'ranger_piercing_shot'],
    muts: ['snp_mut_deadeye_burst', 'snp_mut_eyes_apex', 'snp_mut_mark_pierce'],
    passives: ['snp_pass_precision', 'snp_pass_reach', 'snp_pass_bulls'],
    stats: { str: 24, dex: 85, int: 10, vit: 45 }
  },
  {
    sub: 'warden',
    cls: 'ranger',
    weapon: 'ironfang_siegebow',
    armor: 'timberland_stalker_jerkin',
    helm: 'timberland_stalker_cap',
    basic: 'basic_warden_twinshot',
    buff: 'warden_shadow_veil',
    spells: ['warden_venom_barrage', 'warden_eclipse_snare', 'ranger_volley'],
    muts: ['wrd_mut_barrage_pierce', 'wrd_mut_veil_ambush', 'wrd_mut_snare_night'],
    passives: ['wrd_pass_venom', 'wrd_pass_stalker', 'wrd_pass_eclipse'],
    stats: { str: 24, dex: 85, int: 10, vit: 45 }
  }
];

function makeTestEquip(templateId: string) {
  return ITEM_TEMPLATES[templateId]
    ? createItemInstance(templateId, { id: `test_${templateId}`, rarity: 'epic', quantity: 1, rng: () => 0.5 })
    : undefined;
}

interface LiveMon {
  id: string;
  x: number;
  y: number;
  spawnX: number;
  spawnY: number;
  hp: number;
  maxHp: number;
  speed: number;
  attack: number;
  defense: number;
  aggroRange: number;
  attackRange: number;
  attackCooldownMs: number;
  isBoss: boolean;
  level: number;
  aiState: string;
  exposedUntil?: number;
  burningUntil?: number;
}

async function runSubclassSimulation(spec: SubclassSimSpec, numTargets: number): Promise<{ dps: number; maxHp: number; defense: number; drPct: number }> {
  const store = new MemoryCharacterStore();
  let step = 0;
  const rng = () => ((step++ * 37) % 100) / 100;
  const world = new GameWorld(store, rng);
  const p = await world.addPlayer(`Sim_${spec.sub}`, spec.cls, () => {}, {
    startOnTutorial: false,
    skipTutorial: true
  });
  p.level = 34;
  p.jobTier = 2;
  p.subClass = spec.sub;
  p.basicAttackId = spec.basic;
  p.baseStats = { ...spec.stats };
  p.skills.combat.level = 34;
  p.skills.defense.level = 34;
  p.equipment.weapon = makeTestEquip(spec.weapon);
  const armor = makeTestEquip(spec.armor);
  if (armor) p.equipment.armor = armor;
  const helm = makeTestEquip(spec.helm);
  if (helm) p.equipment.helm = helm;
  p.actionBars = [[spec.buff, ...spec.spells, '']];
  p.activeActionBar = 0;
  p.skillRanks = p.skillRanks ?? {};
  for (const m of spec.muts) p.skillRanks[m] = 1;
  for (const ps of spec.passives) p.skillRanks[ps] = 2;
  for (const n of getSkillNodesForClass(spec.cls, spec.sub)) {
    if (n.kind === 'mastery' && n.spellId && spec.spells.includes(n.spellId)) {
      p.skillRanks[n.id] = 2;
    }
  }

  p.zoneId = 'ironfang_fortress';
  const zones = (world as unknown as { zones: Map<string, { monsters: Map<string, LiveMon> }> }).zones;
  for (const [zId, z] of zones.entries()) {
    if (zId !== 'ironfang_fortress') z.monsters.clear();
  }
  const zone = zones.get('ironfang_fortress')!;
  const allMons = Array.from(zone.monsters.values());
  const targets = allMons.slice(0, numTargets);
  for (const m of allMons.slice(numTargets)) zone.monsters.delete(m.id);

  const baseX = 16;
  const baseY = 13;
  p.x = baseX;
  p.y = baseY;
  const dist = spec.cls === 'knight' ? 1.4 : 3.6;
  targets.forEach((mon, i) => {
    mon.x = baseX + dist + (i % 2) * 0.4;
    mon.y = baseY + (i - Math.floor(numTargets / 2)) * 0.65;
    mon.spawnX = mon.x;
    mon.spawnY = mon.y;
    mon.hp = 500_000;
    mon.maxHp = 500_000;
    mon.speed = 0;
    mon.attack = 1;
    mon.defense = 22;
    mon.aggroRange = 0;
    mon.attackRange = 0;
    mon.attackCooldownMs = 99_999;
    mon.isBoss = numTargets === 1;
    mon.level = 34;
    mon.aiState = 'idle';
  });

  // Isolate combat simulation RNG from world zone initialization counts
  step = 1;
  let now = Date.now() + 2_000;
  let totalDmg = 0;
  const initialStats = computePlayerStats(p, now);
  p.hp = initialStats.maxHp;
  p.maxHp = initialStats.maxHp;
  p.mp = initialStats.maxMp;
  p.maxMp = initialStats.maxMp;

  world.handleMessage(p.id, { type: 'cast_spell', spellId: spec.buff, aimX: 1, aimY: 0 }, now);
  now += 250;
  world.tick(now);

  for (let t = 0; t < 18_000; t += 100) {
    now += 100;
    p.mp = p.maxMp;
    const aimDx = targets[0]!.x - p.x;
    const aimDy = targets[0]!.y - p.y;
    const aimLen = Math.hypot(aimDx, aimDy) || 1;
    const aimX = aimDx / aimLen;
    const aimY = aimDy / aimLen;

    if ((p.spellCooldowns[spec.buff] ?? 0) <= now) {
      world.handleMessage(p.id, { type: 'cast_spell', spellId: spec.buff, aimX, aimY }, now);
    }
    let cast = false;
    for (const sid of spec.spells) {
      if ((p.spellCooldowns[sid] ?? 0) <= now) {
        world.handleMessage(p.id, { type: 'cast_spell', spellId: sid, aimX, aimY }, now);
        cast = true;
        break;
      }
    }
    if (!cast) {
      world.handleMessage(p.id, { type: 'target', monsterId: targets[0]!.id, hold: false }, now);
    }
    world.tick(now);
    for (const mon of targets) {
      if (mon.hp < 500_000) {
        totalDmg += 500_000 - mon.hp;
        mon.hp = 500_000;
      }
    }
  }

  const endStats = computePlayerStats(p, now);
  return {
    dps: Math.round(totalDmg / 18),
    maxHp: endStats.maxHp,
    defense: endStats.defense,
    drPct: Math.round(endStats.damageReductionPct * 100)
  };
}

describe('Issue #162: Retuned Lv.20+ XP Curve & 2nd-Job (Lv.30) Subclass Balance', () => {
  it('preserves Era 1 (Lv.1->20 = 193,563 XP) identically while stretching Lv.20->40 (~2.33x) and aligning Era 2+ quest & PQ XP', () => {
    expect(xpForNextLevel(1)).toBe(300);
    expect(xpForNextLevel(10)).toBe(9971);
    expect(xpForNextLevel(19)).toBe(22325);
    expect(xpForNextLevel(MAX_CHARACTER_LEVEL)).toBe(0);

    // Era 1 (Lv.1->20) stays 100% unchanged
    let era1Total = 0;
    for (let lv = 1; lv < 20; lv++) era1Total += xpForNextLevel(lv);
    expect(era1Total).toBe(193_563);

    // Smooth boundary transition at Lv.19 -> Lv.20 (no sudden cliff)
    const lv19 = xpForNextLevel(19);
    const lv20 = xpForNextLevel(20);
    expect(lv20).toBeGreaterThan(lv19);
    expect(lv20 / lv19).toBeLessThan(1.3);

    // Era 2 (Lv.20->40) stretches ~2.1x-2.6x over old 781,656 XP for ~30-50h runway
    let era2Total = 0;
    for (let lv = 20; lv < 40; lv++) era2Total += xpForNextLevel(lv);
    expect(era2Total).toBeGreaterThan(1_650_000);
    expect(era2Total).toBeLessThan(2_050_000);

    // Strictly monotonic from Lv.1 to Lv.199
    for (let lv = 1; lv < MAX_CHARACTER_LEVEL - 1; lv++) {
      expect(xpForNextLevel(lv + 1)).toBeGreaterThan(xpForNextLevel(lv));
    }

    // Era 2 quests & Era 2-7 PQs scale cleanly with the retuned Lv.20+ curve
    const era2QuestXp = Object.values(QUEST_DEFINITIONS)
      .filter((q) => (q.requirements.minLevel ?? 1) >= 20 && (q.requirements.minLevel ?? 1) <= 40)
      .reduce((sum, q) => sum + (q.rewards.xp ?? 0), 0);
    expect(era2QuestXp).toBeGreaterThanOrEqual(240_000);
    expect(era2QuestXp).toBeLessThan(era2Total * 0.25);

    expect(PQ_DEFINITIONS.sunken_sanctum.rewardXp).toBeGreaterThanOrEqual(22_000);
    expect(PQ_DEFINITIONS.ironfang_warfront.rewardXp).toBeGreaterThanOrEqual(28_000);
    expect(PQ_DEFINITIONS.ashen_bastion.rewardXp).toBeGreaterThan(PQ_DEFINITIONS.ironfang_warfront.rewardXp);
    expect(PQ_DEFINITIONS.desert_temple.rewardXp).toBeGreaterThan(PQ_DEFINITIONS.ashen_bastion.rewardXp);
    expect(PQ_DEFINITIONS.glacier_citadel.rewardXp).toBeGreaterThan(PQ_DEFINITIONS.desert_temple.rewardXp);
    expect(PQ_DEFINITIONS.obsidian_crucible.rewardXp).toBeGreaterThan(PQ_DEFINITIONS.glacier_citadel.rewardXp);
  });

  it('fixes Sniper Shockwave primary-target damage nerf, adds Mark shrapnel AoE + Deadeye Headshot, and prevents Warden fan_shot single-boss shotgunning', async () => {
    const runSingleShot = async (
      sub: SubClassId,
      spellId: string,
      muts: string[],
      numTargets: number,
      dist: number,
      preExpose = false
    ) => {
      const store = new MemoryCharacterStore();
      const world = new GameWorld(store, () => 0.5);
      const msgs: ServerMessage[] = [];
      const p = await world.addPlayer('ShotTester', 'ranger', (m) => msgs.push(m), {
        startOnTutorial: false,
        skipTutorial: true
      });
      p.level = 34;
      p.jobTier = 2;
      p.subClass = sub;
      p.baseStats = { str: 24, dex: 85, int: 10, vit: 45 };
      p.skills.combat.level = 34;
      p.equipment.weapon = makeTestEquip('ironfang_siegebow');
      p.actionBars = [[spellId, '', '', '', '']];
      p.activeActionBar = 0;
      p.skillRanks = p.skillRanks ?? {};
      for (const m of muts) p.skillRanks[m] = 1;
      p.zoneId = 'ironfang_fortress';
      const zones = (world as unknown as { zones: Map<string, { monsters: Map<string, LiveMon> }> }).zones;
      const zone = zones.get('ironfang_fortress')!;
      const allMons = Array.from(zone.monsters.values());
      const targets = allMons.slice(0, numTargets);
      for (const m of allMons.slice(numTargets)) zone.monsters.delete(m.id);
      p.x = 16;
      p.y = 13;
      const now = Date.now() + 2_000;
      targets.forEach((mon, i) => {
        mon.x = 16 + dist;
        mon.y = 13 + i * 1.1;
        mon.spawnX = mon.x;
        mon.spawnY = mon.y;
        mon.hp = 50_000;
        mon.maxHp = 50_000;
        mon.defense = 22;
        mon.speed = 0;
        mon.isBoss = numTargets === 1;
        mon.level = 34;
        if (preExpose) mon.exposedUntil = now + 8_000;
      });
      p.mp = 500;
      p.maxMp = 500;
      world.handleMessage(p.id, { type: 'cast_spell', spellId, aimX: 1, aimY: 0 }, now);
      for (let i = 1; i <= 8; i++) world.tick(now + i * 100);
      return {
        primaryDmg: 50_000 - targets[0]!.hp,
        secondaryDmg: targets.length > 1 ? 50_000 - targets[1]!.hp : 0,
        secondaryExposed: targets.length > 1 ? (targets[1]!.exposedUntil ?? 0) > now : false,
        msgs
      };
    };

    // 1. Sniper Shockwave mutator must preserve 100% primary target Snipe damage (not cut by 45%!)
    const baseSnipe = await runSingleShot('sniper', 'sniper_deadeye_shot', [], 1, 3.6);
    const shockSnipe = await runSingleShot('sniper', 'sniper_deadeye_shot', ['snp_mut_deadeye_burst'], 2, 3.6);
    expect(shockSnipe.primaryDmg).toBeGreaterThanOrEqual(baseSnipe.primaryDmg * 0.95);
    expect(shockSnipe.secondaryDmg).toBeGreaterThan(300);

    // 2. Sniper Mark has baseline 2.1-tile shrapnel AoE + Exposes clustered foes, and Snipe triggers Headshot on Exposed!
    const markPack = await runSingleShot('sniper', 'sniper_marked_barrage', [], 2, 3.6);
    expect(markPack.primaryDmg).toBeGreaterThan(800);
    expect(markPack.secondaryDmg).toBeGreaterThan(400);
    expect(markPack.secondaryExposed).toBe(true);

    const exposedSnipe = await runSingleShot('sniper', 'sniper_deadeye_shot', [], 1, 3.6, true);
    expect(exposedSnipe.primaryDmg).toBeGreaterThan(baseSnipe.primaryDmg * 1.45);

    // 3. Warden point-blank fan_shot diminishes repeated arrow hits on a single boss (no broken 7x shotgunning)
    const pointBlankBarrage = await runSingleShot('warden', 'warden_venom_barrage', ['wrd_mut_barrage_pierce'], 1, 2.0);
    expect(pointBlankBarrage.primaryDmg).toBeGreaterThan(700);
    expect(pointBlankBarrage.primaryDmg).toBeLessThan(2_200);
  });

  it('gives Paladin baseline offensive consecration pulses & 2-target cleave and gives Pyromancer Solar Combustion self-combo', async () => {
    expect(SUBCLASS_DEFS.paladin.bonuses.attackPct).toBeGreaterThanOrEqual(0.14);
    expect(SUBCLASS_DEFS.paladin.bonuses.cooldownReduction).toBeGreaterThanOrEqual(0.12);
    expect(BASIC_ATTACKS.basic_paladin_smite.cleaveTargets).toBe(2);
    expect(SPELLS.paladin_divine_aegis.buffSpec?.attackBonus).toBeGreaterThanOrEqual(20);

    // Paladin Sanctuary & Purify both deal baseline radiant damage even WITHOUT damage runes
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const pal = await world.addPlayer('SoloPaladin', 'knight', () => {}, {
      startOnTutorial: false,
      skipTutorial: true
    });
    pal.level = 34;
    pal.jobTier = 2;
    pal.subClass = 'paladin';
    pal.baseStats = { str: 85, dex: 24, int: 10, vit: 45 };
    pal.skills.combat.level = 34;
    pal.equipment.weapon = makeTestEquip('ironfang_warcleaver');
    pal.actionBars = [['paladin_divine_aegis', 'paladin_aegis_consecration', '', '', '']];
    pal.activeActionBar = 0;
    pal.zoneId = 'ironfang_fortress';
    const zones = (world as unknown as { zones: Map<string, { monsters: Map<string, LiveMon> }> }).zones;
    const zone = zones.get('ironfang_fortress')!;
    const mon = Array.from(zone.monsters.values())[0]!;
    pal.x = 16;
    pal.y = 13;
    mon.x = 17.4;
    mon.y = 13;
    mon.hp = 50_000;
    mon.maxHp = 50_000;
    mon.defense = 22;
    mon.speed = 0;
    pal.mp = 500;
    pal.maxMp = 500;

    const now = Date.now() + 2_000;
    world.handleMessage(pal.id, { type: 'cast_spell', spellId: 'paladin_divine_aegis', aimX: 1, aimY: 0 }, now);
    const afterSanctuary = mon.hp;
    const sanctuaryDmg = 50_000 - afterSanctuary;
    expect(sanctuaryDmg).toBeGreaterThan(180);

    world.handleMessage(pal.id, { type: 'cast_spell', spellId: 'paladin_aegis_consecration', aimX: 1, aimY: 0 }, now + 500);
    const purifyDmg = afterSanctuary - mon.hp;
    expect(purifyDmg).toBeGreaterThan(200);
    expect(purifyDmg).toBeGreaterThan(sanctuaryDmg);

    // Pyromancer Cinder Nova triggers Solar Combustion on Burning targets
    const pyroStore = new MemoryCharacterStore();
    const pyroWorld = new GameWorld(pyroStore, () => 0.5);
    const pyro = await pyroWorld.addPlayer('SoloPyro', 'wizard', () => {}, {
      startOnTutorial: false,
      skipTutorial: true
    });
    pyro.level = 34;
    pyro.jobTier = 2;
    pyro.subClass = 'pyromancer';
    pyro.baseStats = { str: 10, dex: 24, int: 85, vit: 45 };
    pyro.skills.combat.level = 34;
    pyro.equipment.weapon = makeTestEquip('ironfang_hexstaff');
    pyro.actionBars = [['pyro_cinder_nova', '', '', '', '']];
    pyro.activeActionBar = 0;
    pyro.zoneId = 'ironfang_fortress';
    const pZones = (pyroWorld as unknown as { zones: Map<string, { monsters: Map<string, LiveMon> }> }).zones;
    const pZone = pZones.get('ironfang_fortress')!;
    const pMon = Array.from(pZone.monsters.values())[0]!;
    pyro.x = 16;
    pyro.y = 13;
    pMon.x = 19.2;
    pMon.y = 13;
    pMon.hp = 50_000;
    pMon.maxHp = 50_000;
    pMon.defense = 22;
    pMon.speed = 0;
    pyro.mp = 500;
    pyro.maxMp = 500;

    pyroWorld.handleMessage(pyro.id, { type: 'cast_spell', spellId: 'pyro_cinder_nova', aimX: 1, aimY: 0 }, now);
    const coldDmg = 50_000 - pMon.hp;
    pMon.hp = 50_000;
    pMon.burningUntil = now + 10_000;
    pyro.spellCooldowns.pyro_cinder_nova = 0;
    pyroWorld.handleMessage(pyro.id, { type: 'cast_spell', spellId: 'pyro_cinder_nova', aimX: 1, aimY: 0 }, now + 2_000);
    const burnDmg = 50_000 - pMon.hp;
    expect(burnDmg).toBeGreaterThan(coldDmg * 1.3);
  });

  it('keeps all 6 Lv.34 2nd-Job subclasses inside a tight, viable solo boss & 3-mob pack combat balance envelope', async () => {
    const results: Record<string, { solo: number; pack: number; maxHp: number; defense: number; drPct: number }> = {};
    for (const spec of SUBCLASS_SPECS) {
      const solo = await runSubclassSimulation(spec, 1);
      const pack = await runSubclassSimulation(spec, 3);
      results[spec.sub] = {
        solo: solo.dps,
        pack: pack.dps,
        maxHp: solo.maxHp,
        defense: solo.defense,
        drPct: solo.drPct
      };
      // Every subclass clears 3-mob packs meaningfully faster than single-target
      expect(pack.dps, `${spec.sub} 3-mob pack DPS > 1.5x solo`).toBeGreaterThan(solo.dps * 1.5);
    }

    const soloValues = Object.values(results).map((r) => r.solo);
    const minSolo = Math.min(...soloValues);
    const maxSolo = Math.max(...soloValues);
    // Entire 6-subclass roster (including premier tank/healer Paladin!) stays within 1.85x solo DPS spread
    expect(minSolo).toBeGreaterThanOrEqual(1_250);
    expect(maxSolo / minSolo).toBeLessThanOrEqual(1.85);

    // The 5 DPS/skirmisher specs sit tightly within 1.35x of each other on single-target boss DPS
    const dpsSolo = [
      results.berserker!.solo,
      results.pyromancer!.solo,
      results.cryomancer!.solo,
      results.sniper!.solo,
      results.warden!.solo
    ];
    expect(Math.max(...dpsSolo) / Math.min(...dpsSolo)).toBeLessThanOrEqual(1.35);

    // Paladin remains the premier frontline tank (highest Max HP, Defense, and DR%)
    expect(results.paladin!.maxHp).toBeGreaterThan(results.berserker!.maxHp);
    expect(results.paladin!.defense).toBeGreaterThan(results.berserker!.defense);
    expect(results.paladin!.drPct).toBeGreaterThanOrEqual(30);
  });
});
