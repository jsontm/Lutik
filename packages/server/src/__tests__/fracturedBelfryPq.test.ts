import { describe, expect, it } from 'vitest';
import {
  computePlayerStats,
  createItemInstance,
  GameWorld,
  getAvailablePqMilestoneClaims,
  ITEM_TEMPLATES,
  MAX_INVENTORY_SIZE,
  MemoryCharacterStore,
  PQ_DEFINITIONS,
  PQ_LIST,
  PQ_SHOP_STOCK,
  type ObeliskState,
  type PortalState,
  type ServerMessage,
  type ZoneMapData
} from '@lutik/shared';

interface LiveStageRuntime {
  stageIndex: number;
  zoneId: string;
  spawned: boolean;
  cleared: boolean;
  progress: number;
  goal: number;
  hint?: string;
  reliquaryRewards?: Record<string, 'pass' | 'mimic'>;
  lanternsLit?: number;
  shadowKills?: number;
  weightSolution?: number[];
  weightLocked?: boolean[];
  weightChecks?: number;
  starSafeCols?: number[];
  starRowCleared?: boolean[];
  chimesNextOrder?: number;
  chimeStunUsed?: boolean;
}

interface LivePqRuntime {
  instanceId: string;
  isMultiZone?: boolean;
  stageIndex?: number;
  progress?: number;
  stageZoneIds?: string[];
  stageRuntimes?: LiveStageRuntime[];
  completed: boolean;
  failed: boolean;
  returnAt: number | null;
  bonusRoomActive?: boolean;
}

interface LiveZone {
  id: string;
  map: ZoneMapData;
  monsters: Map<
    string,
    {
      id: string;
      templateId: string;
      isBoss: boolean;
      hp: number;
      maxHp: number;
      x: number;
      y: number;
      stunnedUntil?: number;
      bossPhase?: number;
    }
  >;
  loot: Map<string, { id: string; x: number; y: number; item?: { templateId: string } }>;
  obelisks: ObeliskState[];
  pqBonusChests: Array<{ id: string; x: number; y: number; opened: boolean }>;
  pq: LivePqRuntime | null;
  pqStageIdx?: number;
}

function getLiveZones(world: GameWorld): Map<string, LiveZone> {
  return (world as unknown as { zones: Map<string, LiveZone> }).zones;
}

function findPortal(zone: LiveZone, id: string): PortalState {
  const p = zone.map.portals.find((pt) => pt.id === id);
  if (!p) throw new Error(`Portal ${id} not found in ${zone.id}`);
  return p;
}

describe('Fractured Belfry PQ (Lv.10–15, 9 Connected One-Way Zones & Multi-Clear Eyewear Rewards)', () => {
  it('registers Fractured Belfry PQ first in PQ_LIST with 9 stages and 3 exclusive multi-clear Eyewear milestones', () => {
    expect(PQ_LIST[0]?.id).toBe('fractured_belfry');
    const def = PQ_DEFINITIONS.fractured_belfry;
    expect(def).toBeDefined();
    expect(def.minLevel).toBe(10);
    expect(def.multiZone).toBe(true);
    expect(def.stages.length).toBe(9);
    expect(def.milestones?.length).toBe(3);

    // Ensure multi-clear exclusive spectacles cannot be bought with generic PQ tokens
    const shopIds = new Set(PQ_SHOP_STOCK.map((o) => o.templateId));
    expect(shopIds.has('belfry_apprentice_monocle')).toBe(false);
    expect(shopIds.has('cracked_astrolabe_spectacles')).toBe(false);
    expect(shopIds.has('gilded_astrolabe_spectacles')).toBe(false);

    // Ensure all 3 rewards use the new 'eyewear' equipment slot
    expect(ITEM_TEMPLATES.belfry_apprentice_monocle.slot).toBe('eyewear');
    expect(ITEM_TEMPLATES.cracked_astrolabe_spectacles.slot).toBe('eyewear');
    expect(ITEM_TEMPLATES.gilded_astrolabe_spectacles.slot).toBe('eyewear');
  });

  it('runs a 3-player party through all 9 strictly one-way chambers, puzzles, minibosses, final boss, bonus vault, and cleanup', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.35);
    const leaderMsgs: ServerMessage[] = [];
    const p2Msgs: ServerMessage[] = [];
    const p3Msgs: ServerMessage[] = [];

    const p1 = await world.addPlayer('BelfryLead', 'knight', (m) => leaderMsgs.push(m));
    const p2 = await world.addPlayer('BelfryMage', 'wizard', (m) => p2Msgs.push(m));
    const p3 = await world.addPlayer('BelfryBow', 'ranger', (m) => p3Msgs.push(m));

    // Level gate: Lv.9 cannot enter
    p1.level = 9;
    world.handleMessage(p1.id, { type: 'pq_enter', pqId: 'fractured_belfry' }, 500);
    expect(p1.zoneId).not.toContain('fractured_belfry');

    // Raise party to Lv.12 and form a 3-player party
    for (const hero of [p1, p2, p3]) {
      hero.level = 12;
      hero.baseStats = { str: 36, dex: 24, int: 24, vit: 28 };
      hero.hp = hero.maxHp;
      hero.mp = hero.maxMp;
    }
    world.handleMessage(p1.id, { type: 'party_create' }, 700);
    expect(p1.partyId).toBeTruthy();
    world.handleMessage(p2.id, { type: 'party_join', partyId: p1.partyId! }, 750);
    world.handleMessage(p3.id, { type: 'party_join', partyId: p1.partyId! }, 800);

    // Enter Fractured Belfry PQ!
    let now = 1000;
    world.handleMessage(p1.id, { type: 'pq_enter', pqId: 'fractured_belfry' }, now);
    now += 50;
    world.tick(now);

    const zones = getLiveZones(world);
    const stage0 = zones.get(p1.zoneId)!;
    expect(stage0).toBeDefined();
    expect(stage0.pq?.isMultiZone).toBe(true);
    const stageZoneIds = stage0.pq!.stageZoneIds!;
    expect(stageZoneIds.length).toBe(9);
    expect(world.getStats().activePqInstances).toBe(1);
    expect(p1.zoneId).toBe(stageZoneIds[0]);
    expect(p2.zoneId).toBe(stageZoneIds[0]);
    expect(p3.zoneId).toBe(stageZoneIds[0]);

    // Verify strictly one-way forward topology across all 9 zones (no backward portals!)
    for (let idx = 0; idx < 8; idx++) {
      const z = zones.get(stageZoneIds[idx]!)!;
      const nextPortal = findPortal(z, 'portal_pq_next');
      expect(nextPortal.targetZoneId).toBe(stageZoneIds[idx + 1]);
      expect(nextPortal.locked).toBe(true);
      if (idx > 0) {
        expect(z.map.portals.some((pt) => pt.targetZoneId === stageZoneIds[idx - 1])).toBe(false);
      }
    }
    const vaultZone = zones.get(stageZoneIds[8]!)!;
    expect(vaultZone.map.portals.some((pt) => pt.id === 'portal_pq_next')).toBe(false);
    expect(vaultZone.map.portals.some((pt) => pt.targetZoneId === 'valenhold')).toBe(true);

    // Locked North Portal refuses early entry in Stage 1
    const s0Portal = findPortal(stage0, 'portal_pq_next');
    p1.x = s0Portal.x;
    p1.y = s0Portal.y;
    now += 500;
    world.handleMessage(p1.id, { type: 'use_portal', portalId: s0Portal.id }, now);
    expect(p1.zoneId).toBe(stageZoneIds[0]);

    const walkPartyThroughNextPortal = (fromZone: LiveZone) => {
      const portal = findPortal(fromZone, 'portal_pq_next');
      expect(portal.locked).toBe(false);
      now += 1500;
      for (const hero of [p1, p2, p3]) {
        hero.x = portal.x;
        hero.y = portal.y;
        world.handleMessage(hero.id, { type: 'use_portal', portalId: portal.id }, now);
      }
      now += 60;
      world.tick(now);
    };

    // ── STAGE 1: Belfry Vestibule (Collect 10 Belfry Gear Passes) ──
    const s1Mobs = Array.from(stage0.monsters.values());
    expect(s1Mobs.length).toBeGreaterThanOrEqual(10);
    for (let i = 0; i < 10; i++) {
      const m = s1Mobs[i]!;
      m.hp = 1;
      p1.x = m.x - 1;
      p1.y = m.y;
      now += 1400;
      world.handleMessage(p1.id, { type: 'target', monsterId: m.id, hold: false }, now);
      now += 60;
      world.tick(now);
      for (const loot of Array.from(stage0.loot.values())) {
        if (loot.item?.templateId === 'belfry_pass') {
          p1.x = loot.x;
          p1.y = loot.y;
          now += 60;
          world.handleMessage(p1.id, { type: 'pickup_loot', lootId: loot.id }, now);
        }
      }
    }
    now += 60;
    world.tick(now);
    expect(stage0.pq!.stageRuntimes![0]!.cleared).toBe(true);
    expect(findPortal(stage0, 'portal_pq_next').locked).toBe(false);
    walkPartyThroughNextPortal(stage0);
    expect(p1.zoneId).toBe(stageZoneIds[1]);
    expect(p2.zoneId).toBe(stageZoneIds[1]);
    expect(p3.zoneId).toBe(stageZoneIds[1]);

    // ── STAGE 2: Vault of Cracked Reliquaries (5 Passes + 3 Mimic Traps) ──
    const stage1 = zones.get(stageZoneIds[1]!)!;
    expect(stage1.obelisks.filter((o) => o.kind === 'reliquary').length).toBe(8);
    let mimicCount = 0;
    for (const rel of stage1.obelisks) {
      if (stage1.pq!.stageRuntimes![1]!.cleared) break;
      const beforeMobs = stage1.monsters.size;
      p1.x = rel.x;
      p1.y = rel.y + 1;
      now += 200;
      world.handleMessage(p1.id, { type: 'interact_obelisk', obeliskId: rel.id }, now);
      if (rel.stateTag === 'wrong') {
        mimicCount += 1;
        expect(stage1.monsters.size).toBeGreaterThan(beforeMobs);
      }
    }
    expect(stage1.pq!.stageRuntimes![1]!.cleared).toBe(true);
    expect(mimicCount).toBeLessThanOrEqual(3);
    walkPartyThroughNextPortal(stage1);
    expect(p1.zoneId).toBe(stageZoneIds[2]);

    // ── STAGE 3: Gallery of the Twin Sentinels (Miniboss #1 + 2 Aegis Pylons) ──
    const stage2 = zones.get(stageZoneIds[2]!)!;
    const captain = Array.from(stage2.monsters.values()).find((m) => m.templateId === 'brass_automaton_captain')!;
    expect(captain).toBeDefined();
    const pylons = stage2.obelisks.filter((o) => o.kind === 'pylon');
    expect(pylons.length).toBe(2);

    // Hit Captain while shielded (2 pylons standing) vs after shattering both pylons
    const hpBeforeShieldHit = captain.hp;
    p1.x = captain.x - 1;
    p1.y = captain.y;
    now += 1500;
    world.handleMessage(p1.id, { type: 'target', monsterId: captain.id, hold: false }, now);
    now += 60;
    world.tick(now);
    const shieldedDmg = hpBeforeShieldHit - captain.hp;
    expect(shieldedDmg).toBeGreaterThan(0);

    // Shatter both Aegis Pylons
    for (const py of pylons) {
      p2.x = py.x;
      p2.y = py.y + 1;
      now += 200;
      world.handleMessage(p2.id, { type: 'interact_obelisk', obeliskId: py.id }, now);
      expect(py.activated).toBe(true);
      expect(py.stateTag).toBe('shattered');
    }

    // Now hit unshielded vulnerable Captain and confirm significantly higher damage
    const hpBeforeUnshielded = captain.hp;
    now += 1500;
    world.handleMessage(p1.id, { type: 'target', monsterId: captain.id, hold: false }, now);
    now += 60;
    world.tick(now);
    const unshieldedDmg = hpBeforeUnshielded - captain.hp;
    expect(unshieldedDmg).toBeGreaterThan(shieldedDmg * 1.5);

    // Finish off the Captain
    captain.hp = 1;
    now += 1500;
    world.handleMessage(p1.id, { type: 'target', monsterId: captain.id, hold: false }, now);
    now += 60;
    world.tick(now);
    expect(stage2.pq!.stageRuntimes![2]!.cleared).toBe(true);
    walkPartyThroughNextPortal(stage2);
    expect(p1.zoneId).toBe(stageZoneIds[3]);

    // ── STAGE 4: The Shadowed Passage (Dark Chamber: 3 Lanterns + 6 Shadow Lurkers) ──
    const stage3 = zones.get(stageZoneIds[3]!)!;
    expect(stage3.map.isDarkChamber).toBe(true);
    const lanterns = stage3.obelisks.filter((o) => o.kind === 'lantern');
    expect(lanterns.length).toBe(3);
    for (const lan of lanterns) {
      p1.x = lan.x;
      p1.y = lan.y + 1;
      now += 200;
      world.handleMessage(p1.id, { type: 'interact_obelisk', obeliskId: lan.id }, now);
      expect(lan.activated).toBe(true);
      expect(lan.stateTag).toBe('lit');
    }
    const lurkers = Array.from(stage3.monsters.values()).filter((m) => m.templateId === 'shadow_lurker');
    expect(lurkers.length).toBeGreaterThanOrEqual(6);
    for (let i = 0; i < 6; i++) {
      const m = lurkers[i]!;
      m.hp = 1;
      p1.x = m.x - 1;
      p1.y = m.y;
      now += 1500;
      world.handleMessage(p1.id, { type: 'target', monsterId: m.id, hold: false }, now);
      now += 60;
      world.tick(now);
    }
    expect(stage3.pq!.stageRuntimes![3]!.cleared).toBe(true);
    walkPartyThroughNextPortal(stage3);
    expect(p1.zoneId).toBe(stageZoneIds[4]);

    // ── STAGE 5: Hall of Echoing Weights (3-Player Physical Pressure-Plate Mastermind) ──
    const stage4 = zones.get(stageZoneIds[4]!)!;
    const plates = stage4.obelisks.filter((o) => o.kind === 'weight_plate');
    const arbiter = stage4.obelisks.find((o) => o.kind === 'arbiter')!;
    expect(plates.length).toBe(5);
    expect(arbiter).toBeDefined();
    const sol = stage4.pq!.stageRuntimes![4]!.weightSolution!;
    expect(sol.length).toBe(3);

    // Pick a deliberately wrong combination (swap one solution plate for a non-solution plate)
    const nonSol = [0, 1, 2, 3, 4].filter((i) => !sol.includes(i));
    const wrongCombo = [sol[0]!, sol[1]!, nonSol[0]!];
    p1.x = plates[wrongCombo[0]!]!.x;
    p1.y = plates[wrongCombo[0]!]!.y;
    p2.x = plates[wrongCombo[1]!]!.x;
    p2.y = plates[wrongCombo[1]!]!.y;
    p3.x = plates[wrongCombo[2]!]!.x;
    p3.y = plates[wrongCombo[2]!]!.y;
    now += 100;
    world.tick(now);
    // Live tick marks occupied plates!
    expect(plates[wrongCombo[0]!]!.stateTag).toBe('occupied');
    expect(plates[wrongCombo[1]!]!.stateTag).toBe('occupied');
    expect(plates[wrongCombo[2]!]!.stateTag).toBe('occupied');

    const mobsBeforeWrongCheck = stage4.monsters.size;
    // p1 taps Arbiter while remaining ON their plate!
    now += 200;
    world.handleMessage(p1.id, { type: 'interact_obelisk', obeliskId: arbiter.id }, now);
    expect(stage4.pq!.stageRuntimes![4]!.cleared).toBe(false);
    expect(stage4.pq!.stageRuntimes![4]!.hint).toContain('2 of 3 plates correct');
    expect(stage4.monsters.size).toBeGreaterThan(mobsBeforeWrongCheck); // Clockwork Mites spawned

    // Now stand all 3 players on the exact solution plates & tap Arbiter!
    p1.x = plates[sol[0]!]!.x;
    p1.y = plates[sol[0]!]!.y;
    p2.x = plates[sol[1]!]!.x;
    p2.y = plates[sol[1]!]!.y;
    p3.x = plates[sol[2]!]!.x;
    p3.y = plates[sol[2]!]!.y;
    now += 200;
    world.handleMessage(p1.id, { type: 'interact_obelisk', obeliskId: arbiter.id }, now);
    expect(stage4.pq!.stageRuntimes![4]!.cleared).toBe(true);
    expect(arbiter.stateTag).toBe('correct');
    walkPartyThroughNextPortal(stage4);
    expect(p1.zoneId).toBe(stageZoneIds[5]);

    // ── STAGE 6: The Ascending Star-Walk (5-Row Abyss-Gapped Stepping Stones) ──
    const stage5 = zones.get(stageZoneIds[5]!)!;
    const starTiles = stage5.obelisks.filter((o) => o.kind === 'star_tile');
    expect(starTiles.length).toBe(15);
    const safeCols = stage5.pq!.stageRuntimes![5]!.starSafeCols!;
    expect(safeCols.length).toBe(5);

    // Step onto a wrong tile on Row 0 -> shocked (non-lethal) & marked crimson 'wrong'
    const wrongCol0 = (safeCols[0]! + 1) % 3;
    const wrongTile0 = starTiles.find((t) => t.row === 0 && t.col === wrongCol0)!;
    const hpBeforeShock = p1.hp;
    p1.x = wrongTile0.x - 1;
    p1.y = wrongTile0.y;
    now += 1000;
    world.handleMessage(p1.id, { type: 'step', dir: 'right' }, now);
    expect(wrongTile0.stateTag).toBe('wrong');
    expect(p1.hp).toBeLessThan(hpBeforeShock);
    expect(p1.hp).toBeGreaterThanOrEqual(1);

    // Climb all 5 rows via the true Star Tiles -> Row 0 via walk-over step, Rows 1..4 via tap interact!
    for (let r = 0; r < 5; r++) {
      const safeTile = starTiles.find((t) => t.row === r && t.col === safeCols[r])!;
      now += 650;
      if (r === 0) {
        p1.x = safeTile.x - 1;
        p1.y = safeTile.y;
        world.handleMessage(p1.id, { type: 'step', dir: 'right' }, now);
      } else {
        p1.x = safeTile.x;
        p1.y = safeTile.y;
        world.handleMessage(p1.id, { type: 'interact_obelisk', obeliskId: safeTile.id }, now);
      }
      expect(safeTile.activated).toBe(true);
      expect(safeTile.stateTag).toBe('correct');
    }
    expect(stage5.pq!.stageRuntimes![5]!.cleared).toBe(true);
    walkPartyThroughNextPortal(stage5);
    expect(p1.zoneId).toBe(stageZoneIds[6]);

    // ── STAGE 7: Antechamber of the Bell-Ringer (Miniboss #2 + Ordered Chimes I -> II -> III) ──
    const stage6 = zones.get(stageZoneIds[6]!)!;
    const chrono = Array.from(stage6.monsters.values()).find((m) => m.templateId === 'belfry_chronomancer')!;
    expect(chrono).toBeDefined();
    const chimes = stage6.obelisks.filter((o) => o.kind === 'chime');
    expect(chimes.length).toBe(3);

    // Ringing Chime II first fails and resets order
    p1.x = chimes[1]!.x;
    p1.y = chimes[1]!.y + 1;
    now += 200;
    world.handleMessage(p1.id, { type: 'interact_obelisk', obeliskId: chimes[1]!.id }, now);
    expect(stage6.pq!.stageRuntimes![6]!.chimesNextOrder).toBe(0);

    // Ring I -> II -> III in order -> triggers Harmonic Shatter (20% burst + 5s stun!)
    const chronoHpBeforeChimes = chrono.hp;
    for (let i = 0; i < 3; i++) {
      p1.x = chimes[i]!.x;
      p1.y = chimes[i]!.y + 1;
      now += 200;
      world.handleMessage(p1.id, { type: 'interact_obelisk', obeliskId: chimes[i]!.id }, now);
    }
    expect(stage6.pq!.stageRuntimes![6]!.chimeStunUsed).toBe(true);
    expect(chrono.hp).toBeLessThan(chronoHpBeforeChimes);
    expect((chrono.stunnedUntil ?? 0)).toBeGreaterThan(now);

    // Slay Chronomancer -> opens North Portal to Final Boss!
    chrono.hp = 1;
    p1.x = chrono.x - 1;
    p1.y = chrono.y;
    now += 1500;
    world.handleMessage(p1.id, { type: 'target', monsterId: chrono.id, hold: false }, now);
    now += 60;
    world.tick(now);
    expect(stage6.pq!.stageRuntimes![6]!.cleared).toBe(true);
    walkPartyThroughNextPortal(stage6);
    expect(p1.zoneId).toBe(stageZoneIds[7]);

    // ── STAGE 8: The Shattered Orrery (Final Boss Horologium + Phase 2 Rift Shades) ──
    const stage7 = zones.get(stageZoneIds[7]!)!;
    const boss = Array.from(stage7.monsters.values()).find((m) => m.templateId === 'horologium_boss')!;
    expect(boss).toBeDefined();

    // Bring Horologium below 50% HP to verify Phase 2 triggers Ward + Rift Shade summons
    boss.hp = Math.floor(boss.maxHp * 0.45);
    p1.x = boss.x - 1;
    p1.y = boss.y;
    now += 1500;
    world.handleMessage(p1.id, { type: 'target', monsterId: boss.id, hold: false }, now);
    now += 60;
    world.tick(now);
    expect(boss.bossPhase).toBe(2);
    expect((boss as { eliteShieldHp?: number }).eliteShieldHp ?? 0).toBeGreaterThan(0);
    expect(Array.from(stage7.monsters.values()).some((m) => m.templateId === 'rift_shade')).toBe(true);

    // Break Phase 2 Ward & slay Horologium -> PQ Completed, Clear count incremented for all 3, 10 Vault Chests spawned in Stage 9!
    (boss as { eliteShieldHp?: number }).eliteShieldHp = 0;
    boss.hp = 1;
    now += 1500;
    world.handleMessage(p1.id, { type: 'target', monsterId: boss.id, hold: false }, now);
    now += 60;
    world.tick(now);
    expect(stage7.pq!.completed).toBe(true);
    expect(stage7.pq!.bonusRoomActive).toBe(true);
    expect(p1.pqClearsById?.fractured_belfry).toBe(1);
    expect(p2.pqClearsById?.fractured_belfry).toBe(1);
    expect(p3.pqClearsById?.fractured_belfry).toBe(1);
    expect(vaultZone.pqBonusChests.length).toBe(10);

    // ── STAGE 9: The Gilded Bell-Vault (45s Bonus Treasure Room) ──
    walkPartyThroughNextPortal(stage7);
    expect(p1.zoneId).toBe(stageZoneIds[8]);
    const goldBeforeVault = p1.gold;
    for (let i = 0; i < 3; i++) {
      const ch = vaultZone.pqBonusChests[i]!;
      p1.x = ch.x;
      p1.y = ch.y + 1;
      now += 200;
      world.handleMessage(p1.id, { type: 'pq_open_chest', chestId: ch.id }, now);
      expect(ch.opened).toBe(true);
    }
    expect(p1.gold).toBeGreaterThan(goldBeforeVault);

    // Advance clock past returnAt -> all 3 return to Valenhold AND all 9 connected chambers are deleted!
    const returnTime = stage7.pq!.returnAt! + 100;
    world.tick(returnTime);
    expect(p1.zoneId).toBe('valenhold');
    expect(p2.zoneId).toBe('valenhold');
    expect(p3.zoneId).toBe('valenhold');
    for (const zId of stageZoneIds) {
      expect(zones.has(zId)).toBe(false);
    }
    expect(world.getStats().activePqInstances).toBe(0);
  });

  it('allows a solo player to solve Stage 5 Weight Plates using up to 2 Brass Counterweights', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.42);
    const solo = await world.addPlayer('SoloSolver', 'knight', () => {});
    solo.level = 12;

    world.handleMessage(solo.id, { type: 'pq_enter', pqId: 'fractured_belfry' }, 1000);
    const zones = getLiveZones(world);
    const run = zones.get(solo.zoneId)!.pq!;
    const stage5Zone = zones.get(run.stageZoneIds![4]!)!;

    // Move solo player directly into Stage 5 and spawn it
    (world as unknown as { spawnMultiZonePqStage: (r: LivePqRuntime, idx: number) => void }).spawnMultiZonePqStage(run, 4);
    solo.zoneId = stage5Zone.id;

    const plates = stage5Zone.obelisks.filter((o) => o.kind === 'weight_plate');
    const arbiter = stage5Zone.obelisks.find((o) => o.kind === 'arbiter')!;
    const sol = run.stageRuntimes![4]!.weightSolution!;

    // Place 2 Brass Counterweights on solution plates 0 and 1
    for (const idx of [sol[0]!, sol[1]!]) {
      solo.x = plates[idx]!.x;
      solo.y = plates[idx]!.y + 1;
      world.handleMessage(solo.id, { type: 'interact_obelisk', obeliskId: plates[idx]!.id }, 2000 + idx * 100);
      expect(plates[idx]!.stateTag).toBe('locked_weight');
    }
    // Stand physically on solution plate 2 and tap Arbiter!
    solo.x = plates[sol[2]!]!.x;
    solo.y = plates[sol[2]!]!.y;
    world.handleMessage(solo.id, { type: 'interact_obelisk', obeliskId: arbiter.id }, 2600);
    expect(run.stageRuntimes![4]!.cleared).toBe(true);
    expect(findPortal(stage5Zone, 'portal_pq_next').locked).toBe(false);
  });

  it('enforces multi-clear exclusive Eyewear milestone claims (3, repeatable 10, and 25 clears) and applies eyewear stats & appearance', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('GlassesHero', 'ranger', (m) => msgs.push(m));
    hero.level = 15;
    hero.pqClearsById = { fractured_belfry: 2 };

    const milestones = PQ_DEFINITIONS.fractured_belfry.milestones!;
    const m3 = milestones[0]!;
    const m10 = milestones[1]!;
    const m25 = milestones[2]!;

    // At 2 clears: cannot claim 3-clear Monocle
    expect(getAvailablePqMilestoneClaims(m3, 2, 0)).toBe(0);
    world.handleMessage(hero.id, { type: 'pq_claim_milestone', pqId: 'fractured_belfry', milestoneId: m3.id }, 1000);
    expect(hero.inventory.some((i) => i.templateId === 'belfry_apprentice_monocle')).toBe(false);

    // At 3 clears: claim Monocle once (non-repeatable)
    hero.pqClearsById.fractured_belfry = 3;
    expect(getAvailablePqMilestoneClaims(m3, 3, 0)).toBe(1);
    world.handleMessage(hero.id, { type: 'pq_claim_milestone', pqId: 'fractured_belfry', milestoneId: m3.id }, 1100);
    expect(hero.inventory.filter((i) => i.templateId === 'belfry_apprentice_monocle').length).toBe(1);
    // Second claim rejected
    world.handleMessage(hero.id, { type: 'pq_claim_milestone', pqId: 'fractured_belfry', milestoneId: m3.id }, 1200);
    expect(hero.inventory.filter((i) => i.templateId === 'belfry_apprentice_monocle').length).toBe(1);

    // At 9 clears: cannot claim 10-clear Cracked Astrolabe Spectacles
    hero.pqClearsById.fractured_belfry = 9;
    world.handleMessage(hero.id, { type: 'pq_claim_milestone', pqId: 'fractured_belfry', milestoneId: m10.id }, 1300);
    expect(hero.inventory.some((i) => i.templateId === 'cracked_astrolabe_spectacles')).toBe(false);

    // At 10 clears: claim Cracked Astrolabe Spectacles!
    hero.pqClearsById.fractured_belfry = 10;
    world.handleMessage(hero.id, { type: 'pq_claim_milestone', pqId: 'fractured_belfry', milestoneId: m10.id }, 1400);
    const firstSpecs = hero.inventory.find((i) => i.templateId === 'cracked_astrolabe_spectacles');
    expect(firstSpecs).toBeDefined();
    expect(firstSpecs!.scrollSlotsRemaining).toBe(7);

    // Repeatable at 20 clears!
    hero.pqClearsById.fractured_belfry = 20;
    expect(getAvailablePqMilestoneClaims(m10, 20, 1)).toBe(1);
    world.handleMessage(hero.id, { type: 'pq_claim_milestone', pqId: 'fractured_belfry', milestoneId: m10.id }, 1500);
    expect(hero.inventory.filter((i) => i.templateId === 'cracked_astrolabe_spectacles').length).toBe(2);

    // At 25 clears: claim Mythic Gilded Astrolabe Spectacles!
    hero.pqClearsById.fractured_belfry = 25;
    world.handleMessage(hero.id, { type: 'pq_claim_milestone', pqId: 'fractured_belfry', milestoneId: m25.id }, 1600);
    expect(hero.inventory.some((i) => i.templateId === 'gilded_astrolabe_spectacles')).toBe(true);

    // Equip Cracked Astrolabe Spectacles in 'eyewear' slot and verify stats & broadcast appearance!
    const statsBefore = computePlayerStats(hero, 1700);
    world.handleMessage(hero.id, { type: 'equip_item', itemId: firstSpecs!.id }, 1700);
    expect(hero.equipment.eyewear?.templateId).toBe('cracked_astrolabe_spectacles');
    const statsAfter = computePlayerStats(hero, 1750);
    expect(statsAfter.attackPower).toBeGreaterThan(statsBefore.attackPower);
    expect(statsAfter.defense).toBeGreaterThan(statsBefore.defense);
    expect(statsAfter.maxHp).toBeGreaterThan(statsBefore.maxHp);
    expect(statsAfter.critChance).toBeGreaterThan(statsBefore.critChance);

    // Verify broadcasted PublicPlayer equipped appearance includes eyewear
    world.tick(1800);
    const lastState = [...msgs].reverse().find((m) => m.type === 'state');
    const publicSelf = lastState?.type === 'state' ? lastState.snapshot.players.find((p) => p.id === hero.id) : null;
    expect(publicSelf?.equipped?.eyewear).toBe('cracked_astrolabe_spectacles');
  });

  it('credits Belfry Gear Passes and Vault PQ Coupons during companion pet auto-loot even with a full bag and mythic loot filter', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('PetPassHero', 'knight', () => {});
    hero.level = 20;
    hero.activePetId = 'balinese_cat';
    hero.petAutoLoot = true;
    hero.lootSettings = { autoGoldPickup: true, minLootRarity: 'mythic' };

    // Completely fill regular backpack to MAX_INVENTORY_SIZE with non-stackable gear
    hero.inventory = [];
    for (let i = 0; i < MAX_INVENTORY_SIZE; i++) {
      hero.inventory.push(createItemInstance('belfry_apprentice_monocle', { id: `filler_${i}` }));
    }
    expect(hero.inventory.length).toBe(MAX_INVENTORY_SIZE);

    let now = 20_000;
    world.handleMessage(hero.id, { type: 'pq_enter', pqId: 'fractured_belfry' }, now);
    const zones = getLiveZones(world);
    const stage0 = zones.get(hero.zoneId)!;
    expect(stage0.pq?.isMultiZone).toBe(true);

    // Kill 11 Stage 1 monsters while standing adjacent without manual pickup_loot — let the Balinese Cat sweep every drop
    const mobs = Array.from(stage0.monsters.values());
    expect(mobs.length).toBeGreaterThanOrEqual(11);
    for (let i = 0; i < 11; i++) {
      const m = mobs[i]!;
      m.hp = 1;
      hero.x = m.x - 1;
      hero.y = m.y;
      now += 1500;
      world.handleMessage(hero.id, { type: 'target', monsterId: m.id, hold: false }, now);
      now += 60;
      world.tick(now);
      now += 60;
      world.tick(now);
    }

    expect(stage0.pq!.stageRuntimes![0]!.progress).toBe(10);
    expect(stage0.pq!.stageRuntimes![0]!.cleared).toBe(true);
    expect(findPortal(stage0, 'portal_pq_next').locked).toBe(false);
    // Neither the 10 counted passes nor the 11th leftover pass should ever enter the player's bag
    expect(hero.inventory.some((i) => i.templateId === 'belfry_pass')).toBe(false);
    expect(hero.inventory.length).toBe(MAX_INVENTORY_SIZE);

    // Leave Fractured Belfry and verify single-zone coupon_collect PQ (Runic Vault) behaves identically
    now += 1500;
    world.handleMessage(hero.id, { type: 'pq_leave' }, now);
    now += 1500;
    world.handleMessage(hero.id, { type: 'pq_enter', pqId: 'kerning_vault' }, now);
    const vaultZone = zones.get(hero.zoneId)!;
    expect(vaultZone.pq).not.toBeNull();
    expect(vaultZone.pq!.stageIndex).toBe(0);

    const vaultMobs = Array.from(vaultZone.monsters.values());
    expect(vaultMobs.length).toBeGreaterThanOrEqual(5);
    for (let i = 0; i < 5; i++) {
      const m = vaultMobs[i]!;
      m.hp = 1;
      hero.x = m.x - 1;
      hero.y = m.y;
      now += 1500;
      world.handleMessage(hero.id, { type: 'target', monsterId: m.id, hold: false }, now);
      now += 60;
      world.tick(now);
      now += 60;
      world.tick(now);
    }

    // 5 Vault PQ Coupons swept by pet auto-loot should advance Stage 1 -> Stage 2 without entering inventory
    expect(vaultZone.pq!.stageIndex).toBe(1);
    expect(hero.inventory.some((i) => i.templateId === 'pq_coupon')).toBe(false);
    expect(hero.inventory.length).toBe(MAX_INVENTORY_SIZE);
  });
});
