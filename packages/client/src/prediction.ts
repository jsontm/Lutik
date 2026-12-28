import {
  COMBAT_COMBO_RESET_MS,
  PLAYER_SPEED_TILES_PER_SEC,
  SPELLS,
  buildActiveCombatAction,
  checkSpellWeaponRequirement,
  clampMovementDistanceRatio,
  computePlayerStats,
  getActiveSpellMutatorId,
  getBasicAttackFeelProfile,
  getEffectiveAttackCooldownMs,
  getEffectiveBasicAttack,
  getEffectiveCombatFeel,
  getEffectiveMainSpell,
  getPlayerJobTier,
  getPlayerMoveSpeedMultiplier,
  getSkillRank,
  getSpellFeelProfile,
  getSpellJobTier,
  hasMutator,
  isBoxWalkable,
  isSpellBoundOnAnyBar,
  moveContinuous,
  type ActiveCombatAction,
  type CombatActionKind,
  type PlayerState,
  type ZoneMapData
} from '@lutik/shared';

export interface StickInputEntry {
  seq: number;
  vx: number;
  vy: number;
  atMs: number;
  baseSpeedMult: number;
}

interface ActionSpeedWindow {
  startMs: number;
  endMs: number;
  moveSpeedMult: number;
}

interface PredictedStepImpulse {
  atMs: number;
  dirX: number;
  dirY: number;
  dist: number;
}

export interface ReconciliationInput {
  map: ZoneMapData;
  curX: number;
  curY: number;
  authX: number;
  authY: number;
  liveStickVx: number;
  liveStickVy: number;
  baseSpeedMult: number;
  nowMs: number;
  snapshotReceivedAtMs: number;
  /** Optional authoritative server timestamp (snapshot.serverTime) for jitter-free replay anchoring */
  snapshotServerTimeMs?: number;
  /** Optional exact ms integrated by server since applying ackMoveSeq (overrides RTT guessing) */
  ackMoveElapsedMs?: number;
  rttMs: number;
  isServerDashingOrBlink: boolean;
}

export interface ReconciliationResult {
  targetX: number;
  targetY: number;
  /** Exponential blend rate per second (0 = hold position while unacked stop is in flight) */
  pullRate: number;
  /** Snap immediately if distance from cur to target exceeds this threshold */
  snapThreshold: number;
  /** Ignore tiny sub-pixel residual drift below this deadzone */
  deadzone: number;
  mode: 'unacked_stop_hold' | 'replayed' | 'settled_stop' | 'server_driven';
}

export interface SmoothReconcileStepParams {
  map: ZoneMapData;
  curX: number;
  curY: number;
  authX: number;
  authY: number;
  recon: ReconciliationResult;
  dtSec: number;
  stickVx: number;
  stickVy: number;
  forwardStepDist: number;
}

/**
 * Applies a single reconciliation frame smoothly with:
 * - Zero deadzone cliff (smooth excess-only ramp past `deadzone`)
 * - Monotonic anti-rubber-band clamp while actively moving (never pulls backward or freezes
 *   against the player's held direction — excess lead dissolves invisibly via a mild pace trim)
 * - Collision-safe sliding so reconciliation never clips the hero into solid tiles or props.
 */
export function applySmoothReconciliation(params: SmoothReconcileStepParams): { x: number; y: number } {
  const { map, curX, curY, authX, authY, recon, dtSec, stickVx, stickVy, forwardStepDist } = params;
  const rawDrift = Math.hypot(authX - curX, authY - curY);
  const dx = recon.targetX - curX;
  const dy = recon.targetY - curY;
  const err = Math.hypot(dx, dy);

  if (rawDrift > 5.5) {
    // Genuine server teleport / portal / respawn snap
    return { x: authX, y: authY };
  }
  if (err > recon.snapThreshold) {
    // Severe movement desync: snap to latency-replayed target instead of raw delayed authX
    return { x: recon.targetX, y: recon.targetY };
  }
  if (recon.pullRate <= 0 || err <= recon.deadzone || dtSec <= 0) {
    return { x: curX, y: curY };
  }

  const excess = err - recon.deadzone;
  const pull = 1 - Math.exp(-recon.pullRate * dtSec);
  const stepMag = excess * pull;
  let stepX = (dx / err) * stepMag;
  let stepY = (dy / err) * stepMag;

  const stickMag = Math.hypot(stickVx, stickVy);
  if (recon.mode === 'replayed' && stickMag >= 0.05 && forwardStepDist > 1e-5) {
    const ux = stickVx / stickMag;
    const uy = stickVy / stickMag;
    let along = stepX * ux + stepY * uy;
    let perpX = stepX - along * ux;
    let perpY = stepY - along * uy;

    // Never yank backward or stall while walking forward; gently trim/boost forward pace instead
    const maxBack = forwardStepDist * 0.32;
    const maxFwd = forwardStepDist * 0.45;
    if (along < -maxBack) along = -maxBack;
    else if (along > maxFwd) along = maxFwd;

    const maxPerp = Math.max(forwardStepDist * 0.65, 0.04);
    const perpMag = Math.hypot(perpX, perpY);
    if (perpMag > maxPerp) {
      const s = maxPerp / perpMag;
      perpX *= s;
      perpY *= s;
    }

    stepX = along * ux + perpX;
    stepY = along * uy + perpY;
  }

  const candX = curX + stepX;
  const candY = curY + stepY;
  if (isBoxWalkable(map, candX, candY)) {
    return { x: candX, y: candY };
  }
  const stepLen = Math.hypot(stepX, stepY);
  if (stepLen <= 1e-6) {
    return { x: curX, y: curY };
  }
  return moveContinuous(map, curX, curY, stepX / stepLen, stepY / stepLen, 1, stepLen);
}

const MAX_STICK_HISTORY = 64;
const MAX_ACTION_WINDOWS = 16;
const MAX_STEP_IMPULSES = 16;
const HISTORY_RETENTION_MS = 2600;
const MAX_EST_RTT_MS = 480;
const MAX_SNAPSHOT_AGE_MS = 280;
const MAX_REPLAY_WINDOW_MS = 580;

/**
 * Latency-aware local movement reconciler.
 *
 * Tracks monotonically sequenced `move_stick` packets, predicted combat-action speed locks,
 * and melee step-in impulses so the client can replay authoritative snapshots forward across
 * round-trip latency without pulling the player backward on stops, corner turns, or swings.
 */
export class MovementReconciler {
  private nextSeq = 1;
  private lastSentSeq = 0;
  private lastAckSeq = 0;
  private lastAckMoveElapsedMs: number | null = null;
  private lastStopAtMs = 0;
  private wasMoving = false;
  private serverToLocalOffsetMs: number | null = null;
  private lastOffsetSnapServerMs = -1;
  private history: StickInputEntry[] = [];
  private actionWindows: ActionSpeedWindow[] = [];
  private stepImpulses: PredictedStepImpulse[] = [];

  recordStickInput(vx: number, vy: number, nowMs: number, baseSpeedMult = 1): number {
    const seq = this.nextSeq++;
    this.lastSentSeq = seq;
    const moving = Math.hypot(vx, vy) >= 0.05;
    if (this.wasMoving && !moving) {
      this.lastStopAtMs = nowMs;
    }
    this.wasMoving = moving;

    this.history.push({
      seq,
      vx,
      vy,
      atMs: nowMs,
      baseSpeedMult: Number.isFinite(baseSpeedMult) && baseSpeedMult > 0 ? baseSpeedMult : 1
    });
    this.pruneHistory(nowMs);
    return seq;
  }

  recordActionSpeedWindow(startMs: number, endMs: number, moveSpeedMult: number): void {
    if (endMs <= startMs || moveSpeedMult >= 0.999) return;
    this.actionWindows.push({
      startMs,
      endMs,
      moveSpeedMult: Math.max(0, Math.min(1, moveSpeedMult))
    });
    if (this.actionWindows.length > MAX_ACTION_WINDOWS) {
      this.actionWindows.splice(0, this.actionWindows.length - MAX_ACTION_WINDOWS);
    }
  }

  cancelActiveSpeedWindowsAt(cancelMs: number): void {
    for (const w of this.actionWindows) {
      if (w.endMs > cancelMs) {
        w.endMs = Math.max(w.startMs, cancelMs);
      }
    }
  }

  recordStepImpulse(dirX: number, dirY: number, dist: number, atMs: number): void {
    if (dist <= 0.001) return;
    const mag = Math.hypot(dirX, dirY);
    if (mag <= 0.001) return;
    this.stepImpulses.push({
      atMs,
      dirX: dirX / mag,
      dirY: dirY / mag,
      dist
    });
    if (this.stepImpulses.length > MAX_STEP_IMPULSES) {
      this.stepImpulses.splice(0, this.stepImpulses.length - MAX_STEP_IMPULSES);
    }
  }

  onServerAck(ackMoveSeq: number | undefined, ackMoveElapsedMs?: number): void {
    if (typeof ackMoveSeq !== 'number' || !Number.isFinite(ackMoveSeq) || ackMoveSeq <= 0) return;
    if (ackMoveSeq > this.lastAckSeq) {
      this.lastAckSeq = ackMoveSeq;
      this.lastAckMoveElapsedMs =
        typeof ackMoveElapsedMs === 'number' && Number.isFinite(ackMoveElapsedMs) && ackMoveElapsedMs >= 0
          ? ackMoveElapsedMs
          : null;
    } else if (ackMoveSeq === this.lastAckSeq) {
      if (typeof ackMoveElapsedMs === 'number' && Number.isFinite(ackMoveElapsedMs) && ackMoveElapsedMs >= 0) {
        this.lastAckMoveElapsedMs = ackMoveElapsedMs;
      }
    }
  }

  getLastSentSeq(): number {
    return this.lastSentSeq;
  }

  getLastAckSeq(): number {
    return this.lastAckSeq;
  }

  hasUnackedInputs(): boolean {
    return this.lastSentSeq > this.lastAckSeq;
  }

  /**
   * Integrates local movement across `[fromMs, toMs]` using the exact sub-frame stick & combat-action
   * history boundaries. Eliminates ±8-16ms frame-quantization drift on mid-frame starts, turns, and
   * stops so local prediction matches `replayFromAuthoritative` and server sub-tick stepping identically.
   */
  stepLocalMovement(
    map: ZoneMapData,
    curX: number,
    curY: number,
    fromMs: number,
    toMs: number,
    fallbackSpeedMult: number,
    liveActionMult = 1
  ): { x: number; y: number; movedDist: number } {
    if (toMs <= fromMs) {
      return { x: curX, y: curY, movedDist: 0 };
    }
    const clampedFromMs = Math.max(fromMs, toMs - 120);
    const times: number[] = [clampedFromMs, toMs];
    for (const entry of this.history) {
      if (entry.atMs > clampedFromMs && entry.atMs < toMs) times.push(entry.atMs);
    }
    for (const w of this.actionWindows) {
      if (w.startMs > clampedFromMs && w.startMs < toMs) times.push(w.startMs);
      if (w.endMs > clampedFromMs && w.endMs < toMs) times.push(w.endMs);
    }
    times.sort((a, b) => a - b);

    const boundaries: number[] = [];
    for (const t of times) {
      if (boundaries.length === 0 || t - boundaries[boundaries.length - 1] > 0.05) {
        boundaries.push(t);
      }
    }

    let x = curX;
    let y = curY;
    let movedDist = 0;

    for (let i = 0; i < boundaries.length - 1; i++) {
      const t0 = boundaries[i];
      const t1 = boundaries[i + 1];
      const dtSec = (t1 - t0) / 1000;
      if (dtSec <= 0) continue;

      const mid = (t0 + t1) * 0.5;
      const stick = this.getStickAt(mid, fallbackSpeedMult);
      if (Math.hypot(stick.vx, stick.vy) < 0.05) continue;

      let actionMult = 1;
      let hasWindow = false;
      for (const w of this.actionWindows) {
        if (w.startMs <= mid && mid < w.endMs) {
          actionMult = Math.min(actionMult, w.moveSpeedMult);
          hasWindow = true;
        }
      }
      if (!hasWindow && liveActionMult < 0.999) {
        actionMult = Math.max(0, Math.min(1, liveActionMult));
      }

      const speed = PLAYER_SPEED_TILES_PER_SEC * stick.baseSpeedMult * actionMult;
      if (speed > 0.001) {
        const next = moveContinuous(map, x, y, stick.vx, stick.vy, dtSec, speed);
        movedDist += Math.hypot(next.x - x, next.y - y);
        x = next.x;
        y = next.y;
      }
    }

    return { x, y, movedDist };
  }

  private resolveEffectiveSnapshotTime(
    nowMs: number,
    snapshotReceivedAtMs: number,
    snapshotServerTimeMs: number | undefined
  ): number {
    if (typeof snapshotServerTimeMs === 'number' && Number.isFinite(snapshotServerTimeMs) && snapshotServerTimeMs > 0) {
      const rawOffset = snapshotReceivedAtMs - snapshotServerTimeMs;
      if (
        this.serverToLocalOffsetMs === null ||
        Math.abs(rawOffset - this.serverToLocalOffsetMs) > 1200
      ) {
        this.serverToLocalOffsetMs = rawOffset;
        this.lastOffsetSnapServerMs = snapshotServerTimeMs;
      } else if (snapshotServerTimeMs !== this.lastOffsetSnapServerMs) {
        // Track the minimum-jitter baseline offset: adapt rapidly downward when fast packets arrive,
        // and very slowly upward so transient Wi-Fi/5G delay spikes never yank recon.target backward!
        this.lastOffsetSnapServerMs = snapshotServerTimeMs;
        const delta = rawOffset - this.serverToLocalOffsetMs;
        const alpha = delta < 0 ? 0.55 : 0.04;
        this.serverToLocalOffsetMs += delta * alpha;
      }
      const anchored = snapshotServerTimeMs + this.serverToLocalOffsetMs;
      const clampedAnchored = Math.min(snapshotReceivedAtMs, Math.max(snapshotReceivedAtMs - 340, anchored));
      return Math.max(nowMs - MAX_SNAPSHOT_AGE_MS, clampedAnchored);
    }
    const snapshotAge = Math.min(MAX_SNAPSHOT_AGE_MS, Math.max(0, nowMs - snapshotReceivedAtMs));
    return nowMs - snapshotAge;
  }

  computeReconciliationTarget(input: ReconciliationInput): ReconciliationResult {
    const {
      map,
      curX,
      curY,
      authX,
      authY,
      liveStickVx,
      liveStickVy,
      baseSpeedMult,
      nowMs,
      snapshotReceivedAtMs,
      snapshotServerTimeMs,
      ackMoveElapsedMs,
      rttMs,
      isServerDashingOrBlink
    } = input;

    this.pruneHistory(nowMs);

    if (isServerDashingOrBlink) {
      return {
        targetX: authX,
        targetY: authY,
        pullRate: 24,
        snapThreshold: 4.5,
        deadzone: 0.01,
        mode: 'server_driven'
      };
    }

    const stickMag = Math.hypot(liveStickVx, liveStickVy);
    const hasUnacked = this.hasUnackedInputs();
    const estRtt = Math.min(MAX_EST_RTT_MS, Math.max(0, Number.isFinite(rttMs) ? rttMs : 0));
    const effSnapReceivedAt = this.resolveEffectiveSnapshotTime(
      nowMs,
      snapshotReceivedAtMs,
      snapshotServerTimeMs
    );
    const resolvedAckElapsed =
      typeof ackMoveElapsedMs === 'number' && Number.isFinite(ackMoveElapsedMs) && ackMoveElapsedMs >= 0
        ? ackMoveElapsedMs
        : this.lastAckMoveElapsedMs;

    // 1. Player just stopped and the stop packet hasn't been ACKed by the server yet.
    // Hold steady instead of pulling backward toward an in-progress authoritative position.
    if (
      stickMag < 0.05 &&
      hasUnacked &&
      this.lastStopAtMs > 0 &&
      nowMs - this.lastStopAtMs < Math.max(520, estRtt + 260)
    ) {
      const replayed = this.replayFromAuthoritative(
        map,
        authX,
        authY,
        effSnapReceivedAt,
        nowMs,
        estRtt,
        liveStickVx,
        liveStickVy,
        baseSpeedMult,
        resolvedAckElapsed
      );
      return {
        targetX: replayed.x,
        targetY: replayed.y,
        pullRate: 0,
        snapThreshold: 3.0,
        deadzone: 0.05,
        mode: 'unacked_stop_hold'
      };
    }

    // 2. Actively moving (or moving with unacked corner turns in flight):
    // Replay authoritative position forward using exact server-integrated elapsed time (or RTT fallback).
    if (stickMag >= 0.05) {
      const replayed = this.replayFromAuthoritative(
        map,
        authX,
        authY,
        effSnapReceivedAt,
        nowMs,
        estRtt,
        liveStickVx,
        liveStickVy,
        baseSpeedMult,
        resolvedAckElapsed
      );
      const replayErr = Math.hypot(replayed.x - curX, replayed.y - curY);
      const basePull = hasUnacked ? 1.8 : 2.8;
      const pullRate =
        replayErr > 0.65
          ? Math.min(5.5, basePull + (replayErr - 0.65) * 3.0)
          : basePull;
      return {
        targetX: replayed.x,
        targetY: replayed.y,
        pullRate,
        snapThreshold: 3.0,
        deadzone: 0.12,
        mode: 'replayed'
      };
    }

    // 3. Stopped and all stick inputs ACKed: settle gently onto the server's final stopping tile
    // right after a stop, or glide smoothly for server-driven pathing (e.g. click-to-approach).
    if (this.lastStopAtMs > 0 && nowMs - this.lastStopAtMs < estRtt + 280) {
      return {
        targetX: authX,
        targetY: authY,
        pullRate: 5.5,
        snapThreshold: 2.6,
        deadzone: 0.05,
        mode: 'settled_stop'
      };
    }

    return {
      targetX: authX,
      targetY: authY,
      pullRate: 16,
      snapThreshold: 2.4,
      deadzone: 0.02,
      mode: 'server_driven'
    };
  }

  reset(nowMs?: number): void {
    this.lastAckSeq = this.lastSentSeq;
    this.lastAckMoveElapsedMs = null;
    this.lastStopAtMs = 0;
    this.wasMoving = false;
    this.serverToLocalOffsetMs = null;
    this.lastOffsetSnapServerMs = -1;
    this.history.length = 0;
    if (typeof nowMs === 'number' && Number.isFinite(nowMs)) {
      // Seed an explicit stopped baseline at zone entry so replay never projects phantom
      // movement from before the player's first move input in the new zone.
      this.history.push({
        seq: this.lastAckSeq,
        vx: 0,
        vy: 0,
        atMs: nowMs,
        baseSpeedMult: 1
      });
    }
    this.actionWindows.length = 0;
    this.stepImpulses.length = 0;
  }

  private pruneHistory(nowMs: number): void {
    const cutoff = nowMs - HISTORY_RETENTION_MS;
    if (this.history.length > 1) {
      let dropCount = 0;
      while (dropCount < this.history.length - 1 && this.history[dropCount + 1].atMs <= cutoff) {
        dropCount++;
      }
      if (dropCount > 0) {
        this.history.splice(0, dropCount);
      }
    }
    if (this.history.length > MAX_STICK_HISTORY) {
      this.history.splice(0, this.history.length - MAX_STICK_HISTORY);
    }
    if (this.actionWindows.length > 0) {
      this.actionWindows = this.actionWindows.filter((w) => w.endMs > cutoff);
    }
    if (this.stepImpulses.length > 0) {
      this.stepImpulses = this.stepImpulses.filter((imp) => imp.atMs > cutoff);
    }
  }

  private replayFromAuthoritative(
    map: ZoneMapData,
    authX: number,
    authY: number,
    effSnapReceivedAt: number,
    nowMs: number,
    estRtt: number,
    _liveStickVx: number,
    _liveStickVy: number,
    fallbackSpeedMult: number,
    ackMoveElapsedMs: number | null
  ): { x: number; y: number } {
    let ackedEntry: StickInputEntry | null = null;
    let firstUnacked: StickInputEntry | null = null;
    for (const entry of this.history) {
      if (entry.seq <= this.lastAckSeq) {
        ackedEntry = entry;
      } else if (!firstUnacked) {
        firstUnacked = entry;
      }
    }

    // If RTT has not been measured yet while unacked inputs are already in flight, infer a safe lower bound
    const effectiveRtt =
      estRtt > 0
        ? estRtt
        : firstUnacked
          ? Math.min(300, Math.max(0, nowMs - firstUnacked.atMs))
          : 0;

    let simStart: number;
    if (
      ackedEntry &&
      ackedEntry.seq === this.lastAckSeq &&
      ackMoveElapsedMs !== null &&
      ackMoveElapsedMs >= 0
    ) {
      // Exact server-integrated timeline anchor: cancels clock offset, asymmetric U/V latency,
      // ping staleness, and downlink jitter identically! Guard against rare server NTP jumps.
      const exactStart = ackedEntry.atMs + ackMoveElapsedMs;
      simStart = exactStart <= nowMs + 200 ? exactStart : effSnapReceivedAt - effectiveRtt;
    } else {
      simStart = effSnapReceivedAt - effectiveRtt;
    }

    // Use exact ACK sequence boundaries to eliminate over/under-projection across turns and stops
    if (ackedEntry && simStart < ackedEntry.atMs) {
      simStart = ackedEntry.atMs;
    }
    if (firstUnacked && simStart > firstUnacked.atMs) {
      simStart = firstUnacked.atMs;
    }
    if (nowMs - simStart > MAX_REPLAY_WINDOW_MS) {
      simStart = nowMs - MAX_REPLAY_WINDOW_MS;
    }
    if (simStart >= nowMs) {
      return { x: authX, y: authY };
    }

    // Collect sorted event boundaries inside (simStart, nowMs)
    const times: number[] = [simStart, nowMs];
    for (const entry of this.history) {
      if (entry.atMs > simStart && entry.atMs < nowMs) times.push(entry.atMs);
    }
    for (const w of this.actionWindows) {
      if (w.startMs > simStart && w.startMs < nowMs) times.push(w.startMs);
      if (w.endMs > simStart && w.endMs < nowMs) times.push(w.endMs);
    }
    for (const imp of this.stepImpulses) {
      if (imp.atMs > simStart && imp.atMs < nowMs) times.push(imp.atMs);
    }
    times.sort((a, b) => a - b);

    // Deduplicate timestamps within 0.05ms
    const boundaries: number[] = [];
    for (const t of times) {
      if (boundaries.length === 0 || t - boundaries[boundaries.length - 1] > 0.05) {
        boundaries.push(t);
      }
    }

    let x = authX;
    let y = authY;

    // Apply any step impulses that occurred in [simStart, nowMs]
    const appliedImpulseIndices = new Set<number>();

    for (let i = 0; i < boundaries.length - 1; i++) {
      const t0 = boundaries[i];
      const t1 = boundaries[i + 1];

      for (let k = 0; k < this.stepImpulses.length; k++) {
        if (appliedImpulseIndices.has(k)) continue;
        const imp = this.stepImpulses[k];
        if (imp.atMs >= simStart - 0.05 && imp.atMs <= t0 + 0.05) {
          appliedImpulseIndices.add(k);
          const stepped = moveContinuous(map, x, y, imp.dirX, imp.dirY, 1, imp.dist);
          x = stepped.x;
          y = stepped.y;
        }
      }

      const dtSec = (t1 - t0) / 1000;
      if (dtSec <= 0) continue;

      const mid = (t0 + t1) * 0.5;
      const stick = this.getStickAt(mid, fallbackSpeedMult);
      if (Math.hypot(stick.vx, stick.vy) < 0.05) continue;

      let actionMult = 1;
      for (const w of this.actionWindows) {
        if (w.startMs <= mid && mid < w.endMs) {
          actionMult = Math.min(actionMult, w.moveSpeedMult);
        }
      }
      const speed = PLAYER_SPEED_TILES_PER_SEC * stick.baseSpeedMult * actionMult;
      if (speed > 0.001) {
        const next = moveContinuous(map, x, y, stick.vx, stick.vy, dtSec, speed);
        x = next.x;
        y = next.y;
      }
    }

    // Apply any step impulse right at nowMs
    for (let k = 0; k < this.stepImpulses.length; k++) {
      if (appliedImpulseIndices.has(k)) continue;
      const imp = this.stepImpulses[k];
      if (imp.atMs >= simStart - 0.05 && imp.atMs <= nowMs + 0.05) {
        appliedImpulseIndices.add(k);
        const stepped = moveContinuous(map, x, y, imp.dirX, imp.dirY, 1, imp.dist);
        x = stepped.x;
        y = stepped.y;
      }
    }

    return { x, y };
  }

  private getStickAt(
    tMs: number,
    fallbackSpeedMult: number
  ): { vx: number; vy: number; baseSpeedMult: number } {
    let active: StickInputEntry | null = null;
    for (const entry of this.history) {
      if (entry.atMs <= tMs + 0.05) {
        active = entry;
      } else {
        break;
      }
    }
    if (active) {
      return { vx: active.vx, vy: active.vy, baseSpeedMult: active.baseSpeedMult };
    }
    // Before any recorded stick input in the current zone, the server has velocity (0, 0).
    // Never project liveStickVx backwards before the input was actually sent!
    return {
      vx: 0,
      vy: 0,
      baseSpeedMult: fallbackSpeedMult > 0 ? fallbackSpeedMult : 1
    };
  }
}

export interface PredictedBasicAttackResult {
  kind: 'basic' | 'main_spell';
  action: ActiveCombatAction | null;
  stepImpulse: number;
  moveSpeedMult: number;
  dirX: number;
  dirY: number;
  basicAttackId?: string;
  spellId?: string;
  isHoldingSkillingTool: boolean;
  isMelee: boolean;
}

export type PredictedSpellCastResult =
  | {
      kind: 'dodge_roll';
      spellId: string;
      dirX: number;
      dirY: number;
      dashDurationMs: number;
      dashSpeed: number;
      color: string;
      canceledAction: boolean;
    }
  | {
      kind: 'blink';
      spellId: string;
      fromX: number;
      fromY: number;
      toX: number;
      toY: number;
      dirX: number;
      dirY: number;
      color: string;
      canceledAction: boolean;
    }
  | {
      kind: 'action';
      spellId: string;
      action: ActiveCombatAction | null;
      stepImpulse: number;
      moveSpeedMult: number;
      dirX: number;
      dirY: number;
      color: string;
    };

export interface VisualCombatActionState {
  action: ActiveCombatAction | null;
  /** Timestamp to pass into resolveCombatActionVisual (local ms if predicted, server ms if server) */
  actionNow: number;
  isPredicted: boolean;
  /** True when the player should show the basic attack animation flag */
  isAttackAnim: boolean;
}

interface PredictedDashState {
  vx: number;
  vy: number;
  speed: number;
  startedAtLocal: number;
  endsAtLocal: number;
}

interface RecentPredictedActionRecord {
  kind: CombatActionKind;
  spellId?: string;
  startedAtLocal: number;
  endsAtLocal: number;
  claimed: boolean;
}

/**
 * Client-side predictor for `combatAction` swings, spells, step-in lunges, and mobility
 * abilities (`dodge_roll` & `blink`), with seamless server reconciliation and SFX deduplication.
 */
export class CombatActionPredictor {
  private predictedAction: ActiveCombatAction | null = null;
  private predictedAttackAnimUntilLocal = 0;
  private predictedDash: PredictedDashState | null = null;
  private predictedInvulnUntilLocal = 0;
  private mobilityGraceUntilLocal = 0;
  private preMobilityServerInvulnUntil = 0;
  private hasPendingBlink = false;

  private comboStep = 0;
  private comboExpiresAtLocal = 0;
  private nextBasicAttackReadyLocal = 0;
  private localSpellReadyAt = new Map<string, number>();

  private recentPredictedActions: RecentPredictedActionRecord[] = [];
  private lastSeenServerActionStartedAt = 0;
  private claimedServerActionStartedAts: number[] = [];
  private canceledServerActionStartedAt = 0;

  private lastPredictedBasicAttackAtLocal = 0;
  private lastPredictedMainSpellSfx: { spellId: string; atLocal: number } | null = null;
  private lastPredictedMobilitySfxAt: Record<'blink' | 'dodge', number> = { blink: 0, dodge: 0 };
  private lastPredictedMobilityEffectAt: Record<'blink' | 'dodge', number> = { blink: 0, dodge: 0 };

  predictBasicAttack(
    player: PlayerState,
    map: ZoneMapData,
    curX: number,
    curY: number,
    aimX: number,
    aimY: number,
    nowLocal: number,
    rttMs: number,
    serverNowEstimate: number
  ): PredictedBasicAttackResult | null {
    if (player.hp <= 0 || player.deathRecap || player.activeMountId) return null;
    if (this.predictedDash && nowLocal < this.predictedDash.endsAtLocal) return null;
    if (nowLocal < this.nextBasicAttackReadyLocal) return null;

    const aimMag = Math.hypot(aimX, aimY);
    const fallbackMag = Math.hypot(player.aimX, player.aimY);
    const nx = aimMag >= 0.05 ? aimX / aimMag : fallbackMag >= 0.05 ? player.aimX / fallbackMag : 1;
    const ny = aimMag >= 0.05 ? aimY / aimMag : fallbackMag >= 0.05 ? player.aimY / fallbackMag : 0;

    const stats = computePlayerStats(player, serverNowEstimate);
    const estRtt = Math.min(360, Math.max(0, Number.isFinite(rttMs) ? rttMs : 0));
    // A packet sent now will arrive at the server at roughly `serverNowEstimate + estRtt`
    const serverArriveNow = serverNowEstimate + estRtt;

    // Smart Main-Button Spell delegation (mirrors world.ts executeBasicAttack)
    const mainSpell = !stats.isHoldingSkillingTool ? getEffectiveMainSpell(player) : null;
    const mainSpellReady = Boolean(
      mainSpell &&
        serverArriveNow >= (player.spellCooldowns[mainSpell.id] ?? 0) - 20 &&
        nowLocal >= (this.localSpellReadyAt.get(mainSpell.id) ?? 0) &&
        player.mp >= mainSpell.mpCost
    );
    const effAtkCdMs = mainSpellReady
      ? Math.min(getEffectiveAttackCooldownMs(player, stats.attackCooldownMs, this.comboStep), 220)
      : getEffectiveAttackCooldownMs(player, stats.attackCooldownMs, this.comboStep);

    // Prevent drifting ahead of server attack cadence while holding Attack
    if (player.lastAttackAt > 0 && serverArriveNow - player.lastAttackAt < effAtkCdMs - 30) {
      return null;
    }

    if (mainSpell && mainSpellReady) {
      const spellPred = this.predictSpellCast(
        player,
        map,
        curX,
        curY,
        mainSpell.id,
        nx,
        ny,
        undefined,
        nowLocal,
        rttMs,
        serverNowEstimate
      );
      if (spellPred && spellPred.kind === 'action') {
        this.nextBasicAttackReadyLocal = nowLocal + effAtkCdMs;
        this.lastPredictedMainSpellSfx = { spellId: mainSpell.id, atLocal: nowLocal };
        return {
          kind: 'main_spell',
          action: spellPred.action,
          stepImpulse: spellPred.stepImpulse,
          moveSpeedMult: spellPred.moveSpeedMult,
          dirX: spellPred.dirX,
          dirY: spellPred.dirY,
          spellId: mainSpell.id,
          isHoldingSkillingTool: false,
          isMelee: false
        };
      }
    }

    const basicAtk = getEffectiveBasicAttack(player);
    const comboCycleLen = basicAtk.id === 'basic_berserker_cleave' ? 2 : 3;
    const nextComboIdx = nowLocal <= this.comboExpiresAtLocal ? (this.comboStep + 1) % comboCycleLen : 0;
    this.comboStep = nextComboIdx;
    this.comboExpiresAtLocal = nowLocal + COMBAT_COMBO_RESET_MS;

    const tuning = getEffectiveCombatFeel(player);
    const basicProfile = getBasicAttackFeelProfile(
      player,
      basicAtk.mode === 'melee' ? 'melee' : 'projectile',
      stats.isHoldingSkillingTool,
      nextComboIdx,
      tuning,
      basicAtk.id
    );
    const adjustedProfile =
      basicProfile.kind === 'bow_draw'
        ? (() => {
            const maxWindup = Math.max(140, stats.attackCooldownMs - 110);
            const windupMs = Math.min(basicProfile.windupMs, maxWindup);
            const durationMs = Math.max(windupMs + 140, Math.min(basicProfile.durationMs, stats.attackCooldownMs - 20));
            return { ...basicProfile, windupMs, durationMs };
          })()
        : basicProfile;

    const action = buildActiveCombatAction(adjustedProfile, nx, ny, nowLocal, {
      comboStep: nextComboIdx + 1,
      spellId: basicAtk.id
    });
    this.setPredictedAction(action, nowLocal);
    this.predictedAttackAnimUntilLocal = Math.max(
      this.predictedAttackAnimUntilLocal,
      nowLocal + (stats.isUnarmed ? 250 : 280),
      action.endsAt
    );
    const nextCdMs = getEffectiveAttackCooldownMs(player, stats.attackCooldownMs, nextComboIdx);
    this.nextBasicAttackReadyLocal = nowLocal + nextCdMs;
    this.lastPredictedBasicAttackAtLocal = nowLocal;

    return {
      kind: 'basic',
      action,
      stepImpulse: tuning.mode === 'weighty' ? adjustedProfile.stepImpulse : 0,
      moveSpeedMult: tuning.mode === 'weighty' ? adjustedProfile.moveSpeedMult : 1,
      dirX: action.dirX,
      dirY: action.dirY,
      basicAttackId: basicAtk.id,
      isHoldingSkillingTool: stats.isHoldingSkillingTool,
      isMelee: basicAtk.mode === 'melee' || stats.isHoldingSkillingTool
    };
  }

  predictSpellCast(
    player: PlayerState,
    map: ZoneMapData,
    curX: number,
    curY: number,
    spellId: string,
    aimX: number | undefined,
    aimY: number | undefined,
    rawDistanceRatio: number | undefined,
    nowLocal: number,
    rttMs: number,
    serverNowEstimate: number
  ): PredictedSpellCastResult | null {
    if (player.hp <= 0 || player.deathRecap || player.activeMountId) return null;
    const spell = SPELLS[spellId];
    if (!spell) return null;
    if (spell.classId !== 'beginner' && spell.classId !== player.classId) return null;
    if (getPlayerJobTier(player) < getSpellJobTier(spell)) return null;
    if (spell.requiredSubClass && player.subClass !== spell.requiredSubClass) return null;
    if (player.level < spell.unlockLevel) return null;
    if (!isSpellBoundOnAnyBar(player, spellId)) return null;
    if (!checkSpellWeaponRequirement(player, spell).ok) return null;
    if (player.mp < spell.mpCost) return null;

    if (nowLocal < (this.localSpellReadyAt.get(spellId) ?? 0)) return null;
    const estRtt = Math.min(320, Math.max(0, Number.isFinite(rttMs) ? rttMs : 0));
    // Conservative 90% RTT lead so we never false-predict a spell that arrives before server cooldown ends
    const serverArriveNow = serverNowEstimate + Math.round(estRtt * 0.9);
    const readyAt = player.spellCooldowns[spellId] ?? 0;
    if (serverArriveNow < readyAt) return null;

    const hasExplicitAim =
      typeof aimX === 'number' &&
      typeof aimY === 'number' &&
      Number.isFinite(aimX) &&
      Number.isFinite(aimY) &&
      Math.hypot(aimX, aimY) >= 0.05;
    let nx: number;
    let ny: number;
    if (hasExplicitAim) {
      const m = Math.hypot(aimX!, aimY!);
      nx = aimX! / m;
      ny = aimY! / m;
    } else {
      const m = Math.hypot(player.aimX, player.aimY);
      nx = m >= 0.05 ? player.aimX / m : 1;
      ny = m >= 0.05 ? player.aimY / m : 0;
    }

    const tuning = getEffectiveCombatFeel(player);

    // 1. Dodge Roll / Nimble Step
    if (spell.kind === 'dodge_roll') {
      const isRangerRoll = spellId === 'ranger_dodge_roll';
      const isBeginnerStep = spellId === 'beginner_nimble_step';
      const rollRank = isRangerRoll
        ? getSkillRank(player, 'rg_roll_mastery')
        : isBeginnerStep
          ? getSkillRank(player, 'bg_step_mastery')
          : 0;
      const moveDistanceRatio = clampMovementDistanceRatio(rawDistanceRatio);
      const fullDist = (spell.dashDistance ?? 3.2) + rollRank * (isRangerRoll ? 0.3 : 0.25);
      const dist = fullDist * moveDistanceRatio;
      const baseDashDurationMs = isRangerRoll ? 240 : 210;
      const dashDurationMs = Math.round(baseDashDurationMs * (0.55 + 0.45 * moveDistanceRatio));
      const dashSpeed = dist / (dashDurationMs / 1000);
      const extraStepInvuln = isBeginnerStep && hasMutator(player, 'bg_mut_step_guard') ? 120 : 0;
      const invulnDurationMs =
        (spell.invulnDurationMs ?? 450) + rollRank * (isRangerRoll ? 60 : 30) + extraStepInvuln;

      const canceledAction = this.cancelActionForMobility(player, tuning);
      this.predictedDash = {
        vx: nx,
        vy: ny,
        speed: dashSpeed,
        startedAtLocal: nowLocal,
        endsAtLocal: nowLocal + dashDurationMs
      };
      this.hasPendingBlink = false;
      this.predictedInvulnUntilLocal = Math.max(this.predictedInvulnUntilLocal, nowLocal + invulnDurationMs);
      this.preMobilityServerInvulnUntil = Math.max(this.preMobilityServerInvulnUntil, player.invulnUntil);
      this.mobilityGraceUntilLocal = Math.max(
        this.mobilityGraceUntilLocal,
        nowLocal + dashDurationMs + Math.max(240, estRtt + 150)
      );
      this.lastPredictedMobilitySfxAt.dodge = nowLocal;
      this.lastPredictedMobilityEffectAt.dodge = nowLocal;
      this.localSpellReadyAt.set(spellId, nowLocal + Math.max(550, Math.round(spell.cooldownMs * 0.45)));

      return {
        kind: 'dodge_roll',
        spellId,
        dirX: nx,
        dirY: ny,
        dashDurationMs,
        dashSpeed,
        color: spell.color,
        canceledAction
      };
    }

    // 2. Wizard Arcane Blink (exact 20-sample raycast mirroring world.ts)
    if (spell.kind === 'blink') {
      const blinkRank = getSkillRank(player, 'wz_blink_mastery');
      const moveDistanceRatio = clampMovementDistanceRatio(rawDistanceRatio);
      const maxDist = ((spell.dashDistance ?? 3.8) + blinkRank * 0.3) * moveDistanceRatio;
      let bestX = curX;
      let bestY = curY;
      const samples = 20;
      for (let i = 1; i <= samples; i++) {
        const d = (maxDist * i) / samples;
        const cx = curX + nx * d;
        const cy = curY + ny * d;
        const ix = Math.floor(cx + 0.5);
        const iy = Math.floor(cy + 0.5);
        if (ix < 0 || iy < 0 || ix >= map.width || iy >= map.height) break;
        const tile = map.tiles[iy][ix];
        if (tile === 'wall' || tile === 'tree') break;
        if (isBoxWalkable(map, cx, cy)) {
          bestX = cx;
          bestY = cy;
        }
      }

      const canceledAction = this.cancelActionForMobility(player, tuning);
      this.predictedDash = null;
      this.hasPendingBlink = true;
      this.predictedInvulnUntilLocal = Math.max(
        this.predictedInvulnUntilLocal,
        nowLocal + (spell.invulnDurationMs ?? 360)
      );
      this.preMobilityServerInvulnUntil = Math.max(this.preMobilityServerInvulnUntil, player.invulnUntil);
      this.mobilityGraceUntilLocal = Math.max(
        this.mobilityGraceUntilLocal,
        nowLocal + Math.max(280, estRtt + 180)
      );
      this.lastPredictedMobilitySfxAt.blink = nowLocal;
      this.lastPredictedMobilityEffectAt.blink = nowLocal;
      this.localSpellReadyAt.set(spellId, nowLocal + Math.max(550, Math.round(spell.cooldownMs * 0.45)));

      return {
        kind: 'blink',
        spellId,
        fromX: curX,
        fromY: curY,
        toX: bestX,
        toY: bestY,
        dirX: nx,
        dirY: ny,
        color: spell.color,
        canceledAction
      };
    }

    // 3. Standard combat / utility spell
    const profile = getSpellFeelProfile(spell.id, player, tuning);
    const mutatorId = getActiveSpellMutatorId(player, spell.id);
    let action: ActiveCombatAction | null = null;
    if (profile) {
      action = buildActiveCombatAction(profile, nx, ny, nowLocal, {
        spellId: spell.id,
        mutatorId
      });
      this.setPredictedAction(action, nowLocal);
      this.predictedAttackAnimUntilLocal = Math.max(this.predictedAttackAnimUntilLocal, action.endsAt);
    }
    this.localSpellReadyAt.set(spellId, nowLocal + (spell.isSpammable ? 260 : 500));

    return {
      kind: 'action',
      spellId,
      action,
      stepImpulse: tuning.mode === 'weighty' && profile ? profile.stepImpulse : 0,
      moveSpeedMult: tuning.mode === 'weighty' && profile ? profile.moveSpeedMult : 1,
      dirX: action ? action.dirX : nx,
      dirY: action ? action.dirY : ny,
      color: spell.color
    };
  }

  /**
   * Reconcile incoming authoritative player state against recent client predictions.
   * Claims matching server `combatAction.startedAt` so animations & movement locks never
   * rewind or double-play 1 RTT later, and confirms predicted blink/dodge mobility.
   */
  onServerState(self: PlayerState, nowLocal: number, rttMs: number): void {
    if (self.hp <= 0 || self.deathRecap) {
      this.reset();
      return;
    }

    const estRtt = Math.min(500, Math.max(0, Number.isFinite(rttMs) ? rttMs : 0));
    const matchWindowMs = Math.max(850, estRtt + 550);
    this.recentPredictedActions = this.recentPredictedActions.filter(
      (rec) => nowLocal - rec.startedAtLocal <= matchWindowMs
    );

    const serverAct = self.combatAction;
    if (serverAct && serverAct.startedAt !== this.lastSeenServerActionStartedAt) {
      this.lastSeenServerActionStartedAt = serverAct.startedAt;
      const match = this.recentPredictedActions.find(
        (rec) =>
          !rec.claimed &&
          ((rec.spellId && serverAct.spellId && rec.spellId === serverAct.spellId) || rec.kind === serverAct.kind)
      );
      if (match) {
        match.claimed = true;
        this.claimedServerActionStartedAts.push(serverAct.startedAt);
        if (this.claimedServerActionStartedAts.length > 10) {
          this.claimedServerActionStartedAts.shift();
        }
      }
    }

    // Confirm predicted blink/dodge when server advances `invulnUntil`
    if (self.invulnUntil > this.preMobilityServerInvulnUntil) {
      this.preMobilityServerInvulnUntil = self.invulnUntil;
      if (this.hasPendingBlink) {
        this.hasPendingBlink = false;
        this.mobilityGraceUntilLocal = Math.min(this.mobilityGraceUntilLocal, nowLocal + 40);
      } else if (this.predictedDash && nowLocal >= this.predictedDash.endsAtLocal) {
        this.mobilityGraceUntilLocal = Math.min(this.mobilityGraceUntilLocal, nowLocal + 40);
      }
    }

    if (this.predictedDash && nowLocal >= this.predictedDash.endsAtLocal) {
      this.predictedDash = null;
    }
    if (this.predictedAction && nowLocal >= this.predictedAction.endsAt) {
      this.predictedAction = null;
    }
  }

  /**
   * Advances an active predicted dodge roll smoothly at 60/120fps using shared collision physics.
   */
  stepPredictedDash(
    map: ZoneMapData,
    curX: number,
    curY: number,
    dtSec: number,
    nowLocal: number
  ): { x: number; y: number; active: boolean } {
    const dash = this.predictedDash;
    if (!dash) return { x: curX, y: curY, active: false };
    if (nowLocal >= dash.endsAtLocal) {
      this.predictedDash = null;
      return { x: curX, y: curY, active: false };
    }
    const remainingSec = Math.max(0, (dash.endsAtLocal - nowLocal) / 1000);
    const clampedDt = Math.min(dtSec, remainingSec);
    const next = moveContinuous(map, curX, curY, dash.vx, dash.vy, clampedDt, dash.speed);
    return { x: next.x, y: next.y, active: true };
  }

  isPredictedDashActive(nowLocal: number): boolean {
    if (!this.predictedDash) return false;
    if (nowLocal >= this.predictedDash.endsAtLocal) {
      this.predictedDash = null;
      return false;
    }
    return true;
  }

  /**
   * True while a predicted blink/dodge is actively executing or waiting for server confirmation,
   * preventing stale pre-blink/pre-dodge snapshots from yanking the hero backward.
   */
  isInMobilityGrace(nowLocal: number): boolean {
    return this.isPredictedDashActive(nowLocal) || nowLocal < this.mobilityGraceUntilLocal;
  }

  isPredictedInvuln(nowLocal: number): boolean {
    return nowLocal < this.predictedInvulnUntilLocal;
  }

  /**
   * Returns base movement multiplier (buffs, talents, sets, pet, mount) WITHOUT combat-action lock.
   */
  getBaseMoveSpeedMultiplier(player: PlayerState, serverNow: number): number {
    return getPlayerMoveSpeedMultiplier({ ...player, combatAction: null }, serverNow);
  }

  /**
   * Returns effective movement multiplier accounting for active predicted combat actions
   * while ignoring already-claimed delayed server `combatAction` windows so swings never double-lock.
   */
  getEffectiveMoveSpeedMultiplier(player: PlayerState, serverNow: number, nowLocal: number): number {
    const baseMult = this.getBaseMoveSpeedMultiplier(player, serverNow);
    if (player.combatFeel?.mode !== 'weighty') {
      return baseMult;
    }
    if (this.predictedAction && nowLocal < this.predictedAction.endsAt) {
      const actionMult = Math.max(0, Math.min(1, this.predictedAction.moveSpeedMult));
      return baseMult * actionMult;
    }
    const serverAct = player.combatAction;
    if (
      serverAct &&
      serverNow < serverAct.endsAt &&
      !this.isServerActionSuppressed(serverAct.startedAt)
    ) {
      const actionMult = Math.max(0, Math.min(1, serverAct.moveSpeedMult));
      return baseMult * actionMult;
    }
    return baseMult;
  }

  /**
   * Resolves which `ActiveCombatAction` and clock timestamp the renderer should display for self.
   */
  getVisualCombatAction(
    player: PlayerState,
    serverAction: ActiveCombatAction | null,
    serverNow: number,
    nowLocal: number,
    hitstopActive: boolean,
    hitstopFrozenLocalNow: number,
    hitstopFrozenServerNow: number
  ): VisualCombatActionState {
    const isServerAnim = serverNow < player.attackAnimUntil;
    const isPredAnim = nowLocal < this.predictedAttackAnimUntilLocal;

    if (this.predictedAction && nowLocal < this.predictedAction.endsAt) {
      return {
        action: this.predictedAction,
        actionNow: hitstopActive ? hitstopFrozenLocalNow : nowLocal,
        isPredicted: true,
        isAttackAnim: true
      };
    }

    if (serverAction && !this.isServerActionSuppressed(serverAction.startedAt) && serverNow < serverAction.endsAt) {
      return {
        action: serverAction,
        actionNow: hitstopActive ? hitstopFrozenServerNow : serverNow,
        isPredicted: false,
        isAttackAnim: isServerAnim || isPredAnim
      };
    }

    return {
      action: null,
      actionNow: serverNow,
      isPredicted: false,
      isAttackAnim: isPredAnim || (isServerAnim && !this.hasRecentClaimedAction(nowLocal))
    };
  }

  shouldSuppressServerAttackSfx(nowLocal: number, rttMs: number): boolean {
    if (this.lastPredictedBasicAttackAtLocal <= 0) return false;
    const windowMs = Math.max(480, Math.min(600, rttMs) + 240);
    if (nowLocal - this.lastPredictedBasicAttackAtLocal <= windowMs) {
      this.lastPredictedBasicAttackAtLocal = 0;
      return true;
    }
    this.lastPredictedBasicAttackAtLocal = 0;
    return false;
  }

  shouldSuppressServerMainSpellSfx(spellId: string, nowLocal: number, rttMs: number): boolean {
    if (!this.lastPredictedMainSpellSfx || this.lastPredictedMainSpellSfx.spellId !== spellId) return false;
    const windowMs = Math.max(480, Math.min(600, rttMs) + 240);
    const match = nowLocal - this.lastPredictedMainSpellSfx.atLocal <= windowMs;
    this.lastPredictedMainSpellSfx = null;
    return match;
  }

  shouldSuppressServerMobilitySfx(kind: 'blink' | 'dodge', nowLocal: number, rttMs: number): boolean {
    const at = this.lastPredictedMobilitySfxAt[kind];
    if (at <= 0) return false;
    const windowMs = Math.max(550, Math.min(600, rttMs) + 260);
    if (nowLocal - at <= windowMs) {
      this.lastPredictedMobilitySfxAt[kind] = 0;
      return true;
    }
    this.lastPredictedMobilitySfxAt[kind] = 0;
    return false;
  }

  shouldSuppressServerMobilityEffect(kind: 'blink' | 'dodge', nowLocal: number, rttMs: number): boolean {
    const at = this.lastPredictedMobilityEffectAt[kind];
    if (at <= 0) return false;
    const windowMs = Math.max(550, Math.min(600, rttMs) + 260);
    if (nowLocal - at <= windowMs) {
      this.lastPredictedMobilityEffectAt[kind] = 0;
      return true;
    }
    this.lastPredictedMobilityEffectAt[kind] = 0;
    return false;
  }

  reset(): void {
    this.predictedAction = null;
    this.predictedAttackAnimUntilLocal = 0;
    this.predictedDash = null;
    this.predictedInvulnUntilLocal = 0;
    this.mobilityGraceUntilLocal = 0;
    this.preMobilityServerInvulnUntil = 0;
    this.hasPendingBlink = false;
    this.comboStep = 0;
    this.comboExpiresAtLocal = 0;
    this.nextBasicAttackReadyLocal = 0;
    this.localSpellReadyAt.clear();
    this.recentPredictedActions.length = 0;
    this.lastSeenServerActionStartedAt = 0;
    this.claimedServerActionStartedAts.length = 0;
    this.canceledServerActionStartedAt = 0;
    this.lastPredictedBasicAttackAtLocal = 0;
    this.lastPredictedMainSpellSfx = null;
    this.lastPredictedMobilitySfxAt = { blink: 0, dodge: 0 };
    this.lastPredictedMobilityEffectAt = { blink: 0, dodge: 0 };
  }

  private setPredictedAction(action: ActiveCombatAction, nowLocal: number): void {
    this.predictedAction = action;
    this.recentPredictedActions.push({
      kind: action.kind,
      spellId: action.spellId,
      startedAtLocal: nowLocal,
      endsAtLocal: action.endsAt,
      claimed: false
    });
    if (this.recentPredictedActions.length > 8) {
      this.recentPredictedActions.shift();
    }
  }

  private cancelActionForMobility(
    player: PlayerState,
    tuning: ReturnType<typeof getEffectiveCombatFeel>
  ): boolean {
    if (!tuning.dodgeCancelsAction) return false;
    let canceled = false;
    if (this.predictedAction && this.predictedAction.dodgeCancelable !== false) {
      this.predictedAction = null;
      canceled = true;
    }
    if (player.combatAction && player.combatAction.dodgeCancelable !== false) {
      this.canceledServerActionStartedAt = player.combatAction.startedAt;
      canceled = true;
    }
    return canceled;
  }

  private isServerActionSuppressed(startedAt: number): boolean {
    return (
      startedAt === this.canceledServerActionStartedAt ||
      this.claimedServerActionStartedAts.includes(startedAt)
    );
  }

  private hasRecentClaimedAction(nowLocal: number): boolean {
    return this.recentPredictedActions.some((rec) => rec.claimed && nowLocal - rec.endsAtLocal < 450);
  }
}
