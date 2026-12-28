import { describe, expect, it } from 'vitest';
import {
  DEFAULT_WEIGHTY_COMBAT_FEEL,
  PLAYER_SPEED_TILES_PER_SEC,
  createNewPlayer,
  moveContinuous,
  type PlayerState,
  type TileType,
  type ZoneMapData
} from '@lutik/shared';
import { CombatActionPredictor, MovementReconciler, applySmoothReconciliation } from '../prediction';

function makeOpenMap(width = 30, height = 30, walls: Array<{ x: number; y: number }> = []): ZoneMapData {
  const tiles: TileType[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => 'grass' as TileType)
  );
  for (let x = 0; x < width; x++) {
    tiles[0][x] = 'wall';
    tiles[height - 1][x] = 'wall';
  }
  for (let y = 0; y < height; y++) {
    tiles[y][0] = 'wall';
    tiles[y][width - 1] = 'wall';
  }
  for (const w of walls) {
    if (w.y >= 0 && w.y < height && w.x >= 0 && w.x < width) {
      tiles[w.y][w.x] = 'wall';
    }
  }
  return {
    id: 'test_meadow',
    name: 'Test Meadow',
    subtitle: 'High-Ping QA',
    width,
    height,
    isSafeZone: false,
    spawnX: 10,
    spawnY: 10,
    tiles,
    npcs: [],
    portals: [],
    resourceNodes: []
  };
}

function makeHero(classId: 'knight' | 'ranger' | 'wizard', overrides: Partial<PlayerState> = {}): PlayerState {
  const base = createNewPlayer(`Test${classId}`, classId);
  return {
    ...base,
    x: 10,
    y: 10,
    aimX: 1,
    aimY: 0,
    mp: 120,
    maxMp: 120,
    combatFeel: { ...DEFAULT_WEIGHTY_COMBAT_FEEL },
    ...overrides
  };
}

describe('MovementReconciler (High-Ping Latency-Aware Movement)', () => {
  it('holds position with ZERO backward pullback when stopping at 240ms RTT until stop ACK arrives', () => {
    const map = makeOpenMap();
    const reconciler = new MovementReconciler();
    const rttMs = 240;
    const oneWayMs = rttMs / 2;
    const speed = PLAYER_SPEED_TILES_PER_SEC;

    // Start walking East at t = 0 (seq = 1)
    const seq1 = reconciler.recordStickInput(1, 0, 0, 1);
    expect(seq1).toBe(1);

    // Client walks East for 1000ms at 60fps
    let curX = 10;
    let curY = 10;
    const dtSec = 1 / 60;
    for (let i = 0; i < 60; i++) {
      const next = moveContinuous(map, curX, curY, 1, 0, dtSec, speed);
      curX = next.x;
      curY = next.y;
    }
    const stoppedX = curX;
    expect(stoppedX).toBeCloseTo(10 + speed * 1.0, 2);

    // Release movement key at t = 1000ms (seq = 2)
    const seq2 = reconciler.recordStickInput(0, 0, 1000, 1);
    expect(seq2).toBe(2);

    // Server snapshots arrive at t = 1050, 1100, 1150, 1200 BEFORE server ACKs seq 2!
    // Server started moving at t = 120ms, so at t_gen = now - 120ms, server walked (now - 240) ms.
    reconciler.onServerAck(seq1);
    for (const nowMs of [1050, 1100, 1150, 1200]) {
      const serverWalkSec = (nowMs - rttMs) / 1000;
      const authX = 10 + speed * serverWalkSec;
      const recon = reconciler.computeReconciliationTarget({
        map,
        curX,
        curY,
        authX,
        authY: 10,
        liveStickVx: 0,
        liveStickVy: 0,
        baseSpeedMult: 1,
        nowMs,
        snapshotReceivedAtMs: nowMs,
        rttMs,
        isServerDashingOrBlink: false
      });

      expect(recon.mode).toBe('unacked_stop_hold');
      expect(recon.pullRate).toBe(0);
      // Even replayed target matches stoppedX closely (no false snap!)
      expect(Math.abs(recon.targetX - stoppedX)).toBeLessThan(0.05);
      expect(curX).toBe(stoppedX);
    }

    // At t = 1250ms, server ACKs seq 2! Server walked from 120ms -> 1120ms = 1.000s -> exact stoppedX!
    reconciler.onServerAck(seq2);
    const ackRecon = reconciler.computeReconciliationTarget({
      map,
      curX,
      curY,
      authX: 10 + speed * 1.0,
      authY: 10,
      liveStickVx: 0,
      liveStickVy: 0,
      baseSpeedMult: 1,
      nowMs: 1250,
      snapshotReceivedAtMs: 1250,
      rttMs,
      isServerDashingOrBlink: false
    });
    expect(ackRecon.mode).toBe('settled_stop');
    expect(Math.abs(ackRecon.targetX - curX)).toBeLessThan(0.03);
    expect(oneWayMs).toBe(120);
  });

  it('replays 90-degree corner turns smoothly across unacked and ACKed boundaries at 240ms RTT', () => {
    const map = makeOpenMap();
    const reconciler = new MovementReconciler();
    const rttMs = 240;
    const speed = PLAYER_SPEED_TILES_PER_SEC;

    // Walk East from t = 0..800ms (seq 1), then turn South at t = 800ms (seq 2)
    const seq1 = reconciler.recordStickInput(1, 0, 0, 1);
    const seq2 = reconciler.recordStickInput(0, 1, 800, 1);
    reconciler.onServerAck(seq1);

    // At t = 900ms, client is at (10 + 0.8*v, 10 + 0.1*v).
    // Server snapshot generated at t_gen = 780ms (walked East 660ms = 0.66*v, still ACK=1).
    const clientAt900X = 10 + 0.8 * speed;
    const clientAt900Y = 10 + 0.1 * speed;
    const reconUnacked = reconciler.computeReconciliationTarget({
      map,
      curX: clientAt900X,
      curY: clientAt900Y,
      authX: 10 + 0.66 * speed,
      authY: 10,
      liveStickVx: 0,
      liveStickVy: 1,
      baseSpeedMult: 1,
      nowMs: 900,
      snapshotReceivedAtMs: 900,
      rttMs,
      isServerDashingOrBlink: false
    });
    expect(reconUnacked.mode).toBe('replayed');
    expect(reconUnacked.targetX).toBeCloseTo(clientAt900X, 2);
    expect(reconUnacked.targetY).toBeCloseTo(clientAt900Y, 2);

    // At t = 1050ms, server has ACKed seq 2 (walked East 0.8s + South 0.01s),
    // even if EMA RTT is slightly overestimated (290ms > 240ms), ACK lower-bound prevents replaying East!
    reconciler.onServerAck(seq2);
    const reconAcked = reconciler.computeReconciliationTarget({
      map,
      curX: 10 + 0.8 * speed,
      curY: 10 + 0.25 * speed,
      authX: 10 + 0.8 * speed,
      authY: 10 + 0.01 * speed,
      liveStickVx: 0,
      liveStickVy: 1,
      baseSpeedMult: 1,
      nowMs: 1050,
      snapshotReceivedAtMs: 1050,
      rttMs: 290,
      isServerDashingOrBlink: false
    });
    expect(reconAcked.targetX).toBeCloseTo(10 + 0.8 * speed, 2);
    expect(reconAcked.targetY).toBeCloseTo(10 + 0.26 * speed, 2);
  });

  it('accounts for Knight predicted swing lock and step-in impulse during replay while holding movement', () => {
    const map = makeOpenMap();
    const reconciler = new MovementReconciler();
    const rttMs = 240;
    const speed = PLAYER_SPEED_TILES_PER_SEC;

    const seq1 = reconciler.recordStickInput(1, 0, 0, 1);
    reconciler.onServerAck(seq1);

    // At t = 500ms, Knight swings while holding East: +0.22 step-in & 0% move speed for [500, 825]
    reconciler.recordStepImpulse(1, 0, 0.22, 500);
    reconciler.recordActionSpeedWindow(500, 825, 0);

    // At t = 740ms, client is planted at 10 + 0.5*speed + 0.22.
    // Server snapshot generated at t_gen = 620ms (just before server received swing at 620ms): authX = 10 + 0.5*speed.
    const expectedX = 10 + 0.5 * speed + 0.22;
    const recon = reconciler.computeReconciliationTarget({
      map,
      curX: expectedX,
      curY: 10,
      authX: 10 + 0.5 * speed,
      authY: 10,
      liveStickVx: 1,
      liveStickVy: 0,
      baseSpeedMult: 1,
      nowMs: 740,
      snapshotReceivedAtMs: 740,
      rttMs,
      isServerDashingOrBlink: false
    });
    expect(recon.targetX).toBeCloseTo(expectedX, 2);

    // At t = 900ms (simStart = 660ms > 500ms), server already applied +0.22 and is still paused
    // at expectedX, while client resumed walking East from 825..900ms (75ms).
    const resumedX = expectedX + 0.075 * speed;
    const reconPost = reconciler.computeReconciliationTarget({
      map,
      curX: resumedX,
      curY: 10,
      authX: expectedX,
      authY: 10,
      liveStickVx: 1,
      liveStickVy: 0,
      baseSpeedMult: 1,
      nowMs: 900,
      snapshotReceivedAtMs: 900,
      rttMs,
      isServerDashingOrBlink: false
    });
    expect(reconPost.targetX).toBeCloseTo(resumedX, 2);
  });

  it('seeds a stopped baseline on zone_change reset so first move in a new zone never projects phantom pre-move velocity', () => {
    const map = makeOpenMap();
    const reconciler = new MovementReconciler();
    const rttMs = 240;
    const speed = PLAYER_SPEED_TILES_PER_SEC;

    // Previously moving in Zone A
    reconciler.recordStickInput(1, 0, 0, 1);
    reconciler.onServerAck(1);

    // Zone transition at t = 1000ms resets reconciler with stopped baseline at t = 1000ms
    reconciler.reset(1000);

    // Player stands still for 1 second, then presses East at t = 2000ms (seq = 2)
    const seq2 = reconciler.recordStickInput(1, 0, 2000, 1);
    expect(seq2).toBe(2);

    // 50ms later (t = 2050ms), client walked 50ms East while server is still at spawn x = 2.0
    const expectedX = 2 + 0.05 * speed;
    const recon = reconciler.computeReconciliationTarget({
      map,
      curX: expectedX,
      curY: 9,
      authX: 2,
      authY: 9,
      liveStickVx: 1,
      liveStickVy: 0,
      baseSpeedMult: 1,
      nowMs: 2050,
      snapshotReceivedAtMs: 2050,
      rttMs,
      isServerDashingOrBlink: false
    });
    // Must replay only [2000, 2050] (50ms), NEVER [1810, 2000] phantom velocity!
    expect(recon.targetX).toBeCloseTo(expectedX, 2);
  });

  it('tracks held stick seamlessly right after zone_change without rubberbanding even when RTT is underestimated', () => {
    const map = makeOpenMap();
    const reconciler = new MovementReconciler();
    const speed = PLAYER_SPEED_TILES_PER_SEC;

    // Walking East in Zone A
    reconciler.recordStickInput(1, 0, 0, 1);
    reconciler.onServerAck(1);

    // Zone B entered at t = 1000ms; held stick immediately resyncs with fresh seq 2 at t = 1000ms
    reconciler.reset(1000);
    const seq2 = reconciler.recordStickInput(1, 0, 1000, 1);
    expect(seq2).toBe(2);

    // Before seq 2 is ACKed, server snapshots report spawn x = 2.0 with stale ackMoveSeq = 1
    for (const [nowMs, estRtt] of [
      [1050, 240],
      [1150, 240],
      [1200, 120] // underestimated RTT spike!
    ] as const) {
      const elapsedSec = (nowMs - 1000) / 1000;
      const curX = 2 + elapsedSec * speed;
      const recon = reconciler.computeReconciliationTarget({
        map,
        curX,
        curY: 9,
        authX: 2,
        authY: 9,
        liveStickVx: 1,
        liveStickVy: 0,
        baseSpeedMult: 1,
        nowMs,
        snapshotReceivedAtMs: nowMs,
        rttMs: estRtt,
        isServerDashingOrBlink: false
      });
      expect(recon.targetX).toBeCloseTo(curX, 2);
    }
  });
});

describe('CombatActionPredictor (Client-Side Swings, Spells, Dodge Roll & Blink)', () => {
  it('predicts Knight 3-hit combo immediately, deduplicates SFX, and claims delayed server combatAction without rewind or double-lock', () => {
    const map = makeOpenMap();
    const predictor = new CombatActionPredictor();
    const knight = makeHero('knight');
    const rttMs = 240;

    // Swing 1 at tLocal = 1000ms (server clock baseline 50_000)
    const pred1 = predictor.predictBasicAttack(knight, map, 10, 10, 1, 0, 1000, rttMs, 50_000);
    expect(pred1).not.toBeNull();
    expect(pred1?.kind).toBe('basic');
    expect(pred1?.action?.kind).toBe('swipe_l');
    expect(pred1?.action?.comboStep).toBe(1);
    expect(pred1?.stepImpulse).toBeGreaterThan(0.15);
    expect(pred1?.moveSpeedMult).toBe(0);

    // Movement locks IMMEDIATELY at frame 0 (no 240ms wait!)
    expect(predictor.getEffectiveMoveSpeedMultiplier(knight, 50_000, 1020)).toBe(0);

    // Visual combat action uses local clock immediately
    const vis0 = predictor.getVisualCombatAction(knight, null, 50_000, 1050, false, 1050, 50_000);
    expect(vis0.isPredicted).toBe(true);
    expect(vis0.action?.kind).toBe('swipe_l');
    expect(vis0.actionNow).toBe(1050);

    // Server attack SFX suppression triggers once on arrival, then resets
    expect(predictor.shouldSuppressServerAttackSfx(1240, rttMs)).toBe(true);
    expect(predictor.shouldSuppressServerAttackSfx(1250, rttMs)).toBe(false);

    // At tLocal = 1240ms (1 RTT later), server snapshot arrives carrying the delayed swipe_l
    // (startedAt = 50_120, endsAt = 50_445; client serverNow = 50_240)
    const serverKnight: PlayerState = {
      ...knight,
      lastAttackAt: 50_120,
      attackAnimUntil: 50_445,
      combatAction: {
        kind: 'swipe_l',
        startedAt: 50_120,
        endsAt: 50_445,
        windupMs: 86,
        moveSpeedMult: 0,
        comboStep: 1,
        spellId: pred1!.basicAttackId,
        dirX: 1,
        dirY: 0,
        dodgeCancelable: true
      }
    };
    predictor.onServerState(serverKnight, 1240, rttMs);

    // Still playing smooth predicted swipe_l at tLocal = 1260 (NO rewind to server windup!)
    const visMid = predictor.getVisualCombatAction(
      serverKnight,
      serverKnight.combatAction ?? null,
      50_260,
      1260,
      false,
      1260,
      50_260
    );
    expect(visMid.isPredicted).toBe(true);
    expect(visMid.action?.startedAt).toBe(1000);

    // At tLocal = 1350ms, predicted swipe_l (endsAt = 1325) has finished, while server's delayed
    // combatAction (endsAt = 50_445) is STILL active at serverNow = 50_350.
    // Because we claimed it, Knight MUST NOT double-lock or replay swipe_l!
    expect(predictor.getEffectiveMoveSpeedMultiplier(serverKnight, 50_350, 1350)).toBeGreaterThanOrEqual(1);
    const visAfter = predictor.getVisualCombatAction(
      serverKnight,
      serverKnight.combatAction ?? null,
      50_350,
      1350,
      false,
      1350,
      50_350
    );
    expect(visAfter.action).toBeNull();

    // Swing 2 (swipe_r) & Swing 3 (poke) chain cleanly at 240ms RTT!
    const pred2 = predictor.predictBasicAttack(serverKnight, map, 10.22, 10, 1, 0, 1750, rttMs, 50_750);
    expect(pred2?.action?.kind).toBe('swipe_r');
    expect(pred2?.action?.comboStep).toBe(2);

    const serverKnight2: PlayerState = { ...serverKnight, lastAttackAt: 50_870 };
    const pred3 = predictor.predictBasicAttack(serverKnight2, map, 10.46, 10, 1, 0, 2500, rttMs, 51_500);
    expect(pred3?.action?.kind).toBe('poke');
    expect(pred3?.action?.comboStep).toBe(3);
  });

  it('cancels active swing lock immediately on Dodge Roll and steps predicted dash smoothly', () => {
    const map = makeOpenMap();
    const predictor = new CombatActionPredictor();
    const knight = makeHero('knight', {
      actionBars: [['beginner_wild_swing', 'beginner_nimble_step', 'beginner_quick_patch']],
      equippedSpells: ['beginner_wild_swing', 'beginner_nimble_step', 'beginner_quick_patch']
    });

    // Start swinging
    const swing = predictor.predictBasicAttack(knight, map, 10, 10, 1, 0, 1000, 240, 50_000);
    expect(swing?.action?.kind).toBe('swipe_l');
    expect(predictor.getEffectiveMoveSpeedMultiplier(knight, 50_020, 1020)).toBe(0);

    // Dodge South mid-swing
    const dodge = predictor.predictSpellCast(
      knight,
      map,
      10,
      10,
      'beginner_nimble_step',
      0,
      1,
      1,
      1040,
      240,
      50_040
    );
    expect(dodge?.kind).toBe('dodge_roll');
    if (dodge?.kind === 'dodge_roll') {
      expect(dodge.canceledAction).toBe(true);
      expect(dodge.dashDurationMs).toBe(210);
    }

    // Swing lock broken immediately & dash steps smoothly South!
    expect(predictor.getEffectiveMoveSpeedMultiplier(knight, 50_050, 1050)).toBeGreaterThanOrEqual(1);
    expect(predictor.isPredictedDashActive(1050)).toBe(true);
    expect(predictor.isPredictedInvuln(1050)).toBe(true);
    expect(predictor.isInMobilityGrace(1050)).toBe(true);

    let x = 10;
    let y = 10;
    for (let t = 1040; t < 1250; t += 16) {
      const step = predictor.stepPredictedDash(map, x, y, 0.016, t);
      x = step.x;
      y = step.y;
    }
    expect(y).toBeGreaterThan(12.2);
    expect(predictor.shouldSuppressServerMobilitySfx('dodge', 1280, 240)).toBe(true);
  });

  it('raycasts Wizard Arcane Blink identically to server, stops cleanly before walls, and holds grace until confirmed', () => {
    const mapWithWall = makeOpenMap(30, 30, [
      { x: 13, y: 10 },
      { x: 13, y: 9 },
      { x: 13, y: 11 }
    ]);
    const predictor = new CombatActionPredictor();
    const wiz = makeHero('wizard', {
      level: 12,
      jobTier: 1,
      actionBars: [['wizard_blink', 'wizard_fireball', 'wizard_frost_nova']],
      equippedSpells: ['wizard_blink', 'wizard_fireball', 'wizard_frost_nova']
    });

    // Blink East from x=10 toward wall at x=13 -> must stop safely before the wall!
    const blockedBlink = predictor.predictSpellCast(
      wiz,
      mapWithWall,
      10,
      10,
      'wizard_blink',
      1,
      0,
      1,
      1000,
      240,
      50_000
    );
    expect(blockedBlink?.kind).toBe('blink');
    if (blockedBlink?.kind === 'blink') {
      expect(blockedBlink.toX).toBeGreaterThan(11.4);
      expect(blockedBlink.toX).toBeLessThan(12.6);
    }
    expect(predictor.isInMobilityGrace(1120)).toBe(true);

    // Server confirms blink by advancing invulnUntil -> clears pending blink grace promptly
    predictor.onServerState({ ...wiz, x: 12.1, invulnUntil: 50_480 }, 1240, 240);
    expect(predictor.isInMobilityGrace(1300)).toBe(false);

    // Blink West into open corridor -> full ~3.8 tile distance!
    const openBlink = predictor.predictSpellCast(
      { ...wiz, spellCooldowns: {} },
      mapWithWall,
      10,
      10,
      'wizard_blink',
      -1,
      0,
      1,
      4000,
      240,
      53_000
    );
    expect(openBlink?.kind).toBe('blink');
    if (openBlink?.kind === 'blink') {
      expect(10 - openBlink.toX).toBeGreaterThan(3.5);
    }
  });

  it('refuses to predict spells or attacks when mounted, dead, or lacking MP', () => {
    const map = makeOpenMap();
    const predictor = new CombatActionPredictor();

    const mountedKnight = makeHero('knight', { activeMountId: 'meadow_pony' });
    expect(predictor.predictBasicAttack(mountedKnight, map, 10, 10, 1, 0, 1000, 240, 50_000)).toBeNull();

    const oomWizard = makeHero('wizard', {
      level: 12,
      jobTier: 1,
      mp: 0,
      actionBars: [['wizard_blink', 'wizard_fireball']],
      equippedSpells: ['wizard_blink', 'wizard_fireball']
    });
    expect(
      predictor.predictSpellCast(oomWizard, map, 10, 10, 'wizard_blink', 1, 0, 1, 1000, 240, 50_000)
    ).toBeNull();
  });

  it('stays rock-solid without backward rubber-band jumps across 90ms Wi-Fi jitter spikes and bursty snapshots', () => {
    const map = makeOpenMap();
    const reconciler = new MovementReconciler();
    const speed = PLAYER_SPEED_TILES_PER_SEC;
    const baseRttMs = 100; // 50ms up, 50ms down baseline

    // Start walking East at local t = 0 (server receives at server t = 50_050)
    const seq1 = reconciler.recordStickInput(1, 0, 0, 1);
    reconciler.onServerAck(seq1);

    // Baseline snapshot at serverTime = 50_200 arrives on time at local t = 250 (150ms of server walk)
    const snap1 = reconciler.computeReconciliationTarget({
      map,
      curX: 10 + 0.25 * speed,
      curY: 10,
      authX: 10 + 0.15 * speed,
      authY: 10,
      liveStickVx: 1,
      liveStickVy: 0,
      baseSpeedMult: 1,
      nowMs: 250,
      snapshotReceivedAtMs: 250,
      snapshotServerTimeMs: 50_200,
      rttMs: baseRttMs,
      isServerDashingOrBlink: false
    });
    expect(snap1.targetX).toBeCloseTo(10 + 0.25 * speed, 2);

    // Next snapshot (serverTime = 50_250, walked 200ms) is delayed +90ms by mobile Wi-Fi jitter!
    // Arrives at local t = 390 instead of 300. Client is already at 10 + 0.39 * speed.
    // Without server-clock anchoring, raw snapshotReceivedAtMs = 390 would replay only 100ms
    // instead of 190ms and yank the player backward by 90ms * speed!
    const snap2 = reconciler.computeReconciliationTarget({
      map,
      curX: 10 + 0.39 * speed,
      curY: 10,
      authX: 10 + 0.20 * speed,
      authY: 10,
      liveStickVx: 1,
      liveStickVy: 0,
      baseSpeedMult: 1,
      nowMs: 390,
      snapshotReceivedAtMs: 390,
      snapshotServerTimeMs: 50_250,
      rttMs: baseRttMs,
      isServerDashingOrBlink: false
    });
    expect(Math.abs(snap2.targetX - (10 + 0.39 * speed))).toBeLessThan(0.03);

    // Coalesced burst snapshot (serverTime = 50_300, walked 250ms) arrives 10ms later at local t = 400!
    const snap3 = reconciler.computeReconciliationTarget({
      map,
      curX: 10 + 0.40 * speed,
      curY: 10,
      authX: 10 + 0.25 * speed,
      authY: 10,
      liveStickVx: 1,
      liveStickVy: 0,
      baseSpeedMult: 1,
      nowMs: 400,
      snapshotReceivedAtMs: 400,
      snapshotServerTimeMs: 50_300,
      rttMs: baseRttMs,
      isServerDashingOrBlink: false
    });
    expect(Math.abs(snap3.targetX - (10 + 0.40 * speed))).toBeLessThan(0.03);
  });

  it('uses ackMoveElapsedMs to stay exact under asymmetric latency, wildly wrong RTT estimates, and +140ms downlink spikes', () => {
    const map = makeOpenMap();
    const reconciler = new MovementReconciler();
    const speed = PLAYER_SPEED_TILES_PER_SEC;

    // Asymmetric cellular link: 160ms uplink, 30ms downlink (true RTT = 190ms),
    // while stale ping badge falsely reports 45ms!
    const seq1 = reconciler.recordStickInput(1, 0, 1000, 1);

    // Server received seq1 at S = 50_160; tick at S = 50_200 -> 40ms integrated.
    // Arrives at client t = 1230 with stale rttMs = 45 (145ms too low!)
    reconciler.onServerAck(seq1, 40);
    const r1 = reconciler.computeReconciliationTarget({
      map,
      curX: 10 + 0.23 * speed,
      curY: 10,
      authX: 10 + 0.04 * speed,
      authY: 10,
      liveStickVx: 1,
      liveStickVy: 0,
      baseSpeedMult: 1,
      nowMs: 1230,
      snapshotReceivedAtMs: 1230,
      snapshotServerTimeMs: 50_200,
      rttMs: 45,
      isServerDashingOrBlink: false
    });
    expect(Math.abs(r1.targetX - (10 + 0.23 * speed))).toBeLessThan(0.001);

    // Next tick at S = 50_250 (90ms integrated) suffers a +140ms downlink spike, arriving at t = 1420,
    // while stale RTT estimate spikes wildly to 360ms!
    reconciler.onServerAck(seq1, 90);
    const r2 = reconciler.computeReconciliationTarget({
      map,
      curX: 10 + 0.42 * speed,
      curY: 10,
      authX: 10 + 0.09 * speed,
      authY: 10,
      liveStickVx: 1,
      liveStickVy: 0,
      baseSpeedMult: 1,
      nowMs: 1420,
      snapshotReceivedAtMs: 1420,
      snapshotServerTimeMs: 50_250,
      rttMs: 360,
      isServerDashingOrBlink: false
    });
    expect(Math.abs(r2.targetX - (10 + 0.42 * speed))).toBeLessThan(0.001);
  });

  it('stepLocalMovement integrates mid-frame starts, turns, and stops identically to server sub-tick replay', () => {
    const map = makeOpenMap();
    const reconciler = new MovementReconciler();
    const speed = PLAYER_SPEED_TILES_PER_SEC;

    // Frame boundaries every 16.667ms; player inputs occur MID-FRAME!
    let curX = 10;
    let curY = 10;
    reconciler.reset(0);

    // Start East at t = 8ms, turn South at t = 108ms, stop at t = 208ms (exact 100ms East + 100ms South)
    const seq1 = reconciler.recordStickInput(1, 0, 8, 1);
    const seq2 = reconciler.recordStickInput(0, 1, 108, 1);
    const seq3 = reconciler.recordStickInput(0, 0, 208, 1);
    expect(seq1).toBe(1);
    expect(seq2).toBe(2);
    expect(seq3).toBe(3);

    const dtMs = 16.6667;
    for (let t = 0; t < 250; t += dtMs) {
      const next = reconciler.stepLocalMovement(map, curX, curY, t, t + dtMs, 1, 1);
      curX = next.x;
      curY = next.y;
    }

    expect(curX - 10).toBeCloseTo(speed * 0.1, 4);
    expect(curY - 10).toBeCloseTo(speed * 0.1, 4);
  });

  it('applySmoothReconciliation never pulls backward while walking East even under severe 250ms cellular uplink stall', () => {
    const map = makeOpenMap();
    const reconciler = new MovementReconciler();
    const speed = PLAYER_SPEED_TILES_PER_SEC;
    reconciler.reset(0);

    // Player starts walking East at t = 0
    const seq1 = reconciler.recordStickInput(1, 0, 0, 1);
    let curX = 10;
    let curY = 10;
    let prevX = curX;

    // Simulate a harsh discrepancy where server fell 0.65 tiles behind (e.g. severe transient uplink stall)
    const dtMs = 16.6667;
    let backwardFrames = 0;
    for (let f = 0; f < 60; f++) {
      const t0 = f * dtMs;
      const t1 = (f + 1) * dtMs;
      const stepped = reconciler.stepLocalMovement(map, curX, curY, t0, t1, 1, 1);
      curX = stepped.x;
      curY = stepped.y;

      // Feed authoritative snapshot that is 0.65 tiles behind true predicted position (still < snapThreshold)
      const authDelayMs = 150;
      const elapsedOnServer = Math.max(0, t1 - authDelayMs);
      reconciler.onServerAck(seq1, elapsedOnServer);
      const authX = 10 + (elapsedOnServer / 1000) * speed - 0.65;

      const recon = reconciler.computeReconciliationTarget({
        map,
        curX,
        curY,
        authX,
        authY: 10,
        liveStickVx: 1,
        liveStickVy: 0,
        baseSpeedMult: 1,
        nowMs: t1,
        snapshotReceivedAtMs: t1,
        rttMs: 150,
        isServerDashingOrBlink: false
      });

      const next = applySmoothReconciliation({
        map,
        curX,
        curY,
        authX,
        authY: 10,
        recon,
        dtSec: dtMs / 1000,
        stickVx: 1,
        stickVy: 0,
        forwardStepDist: stepped.movedDist
      });
      curX = next.x;
      curY = next.y;

      if (curX < prevX - 1e-6) {
        backwardFrames++;
      }
      prevX = curX;
    }

    // Zero backward frames across a full second of continuous walking!
    expect(backwardFrames).toBe(0);
    // And the 0.65-tile lead smoothly converged closer to the server target via gentle forward pace trim
    const finalTargetX = 10 + ((60 * dtMs) / 1000) * speed - 0.65;
    expect(Math.abs(curX - finalTargetX)).toBeLessThan(0.28);
  });
});


