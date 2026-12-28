import type { MonsterState } from '@lutik/shared';
import type { TapPickResult } from './renderer';

export interface StickVector {
  vx: number;
  vy: number;
}

export interface DynamicJoystickOptions {
  canvas: HTMLCanvasElement;
  baseEl: HTMLElement;
  knobEl: HTMLElement;
  hintEl: HTMLElement;
  isBlocked: () => boolean;
  pickEntity: (clientX: number, clientY: number) => TapPickResult | null;
  onStickInput: (vec: StickVector) => void;
  onStickNetwork: (vec: StickVector) => void;
  onEntityTap: (hit: Exclude<TapPickResult, { kind: 'tile' }>) => void;
  onMonsterPressStart?: (monster: MonsterState) => void;
  onMonsterPressEnd?: () => void;
  onMonsterTapOnce?: (monster: MonsterState) => void;
  onGroundTap?: (tile?: { x: number; y: number }) => boolean;
  onStickActivate?: () => void;
}

const DEADZONE_PX = 8;
const DRAG_PROMOTE_PX = 13;
const CORNER_MONSTER_HOLD_MS = 180;
const CORNER_GROUND_HOLD_MS = 155;
const NETWORK_THROTTLE_MS = 28;
const SHARP_TURN_FLOOR_MS = 16;

/**
 * Dynamic floating 360-degree analog joystick:
 * - Activates anywhere in the bottom-left (or bottom-right in left-handed mode) corner zone.
 * - Anchors right where the user touches (clamped inside iOS safe-area insets) on drag or hold,
 *   while allowing quick taps in the corner zone to pass through to world ground/entity taps.
 * - Outputs smooth continuous 360-degree velocity vectors (vx, vy) with proportional speed.
 * - Multi-touch safe (tracks joystick pointer and monster-hold pointer independently so the
 *   right thumb can tap/hold monsters/NPCs/spells while the left thumb steers).
 */
export class DynamicJoystick {
  private activePointerId: number | null = null;
  private monsterHoldPointerId: number | null = null;
  private isStickVisible = false;
  private anchorX = 0;
  private anchorY = 0;
  private currentVx = 0;
  private currentVy = 0;
  private lastSentVx = 0;
  private lastSentVy = 0;
  private lastNetSentAt = 0;
  private netFlushTimer: ReturnType<typeof setTimeout> | null = null;
  private netFlushDueAt = 0;
  private pendingEntityTap: {
    pointerId: number;
    startX: number;
    startY: number;
    hit: Exclude<TapPickResult, { kind: 'tile' }>;
  } | null = null;
  private pendingGroundTap: {
    pointerId: number;
    startX: number;
    startY: number;
    tile?: { x: number; y: number };
  } | null = null;
  private cornerMonsterHoldTimer: ReturnType<typeof setTimeout> | null = null;
  private cornerGroundHoldTimer: ReturnType<typeof setTimeout> | null = null;
  private hintPulseTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly opts: DynamicJoystickOptions) {
    this.bindEvents();
  }

  private clearCornerMonsterTimer(): void {
    if (this.cornerMonsterHoldTimer) {
      clearTimeout(this.cornerMonsterHoldTimer);
      this.cornerMonsterHoldTimer = null;
    }
  }

  private clearCornerGroundTimer(): void {
    if (this.cornerGroundHoldTimer) {
      clearTimeout(this.cornerGroundHoldTimer);
      this.cornerGroundHoldTimer = null;
    }
  }

  private readSafeInsetPx(varName: '--safe-left' | '--safe-right' | '--safe-top' | '--safe-bottom'): number {
    if (typeof window === 'undefined' || typeof document === 'undefined') return 0;
    try {
      const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
      const val = parseFloat(raw);
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch {
      return 0;
    }
  }

  private startMonsterHold(pointerId: number, monster: MonsterState): void {
    this.monsterHoldPointerId = pointerId;
    if (this.opts.onMonsterPressStart) {
      this.opts.onMonsterPressStart(monster);
    } else {
      this.opts.onEntityTap({ kind: 'monster', monster });
    }
  }

  private endMonsterHold(): void {
    if (this.monsterHoldPointerId === null) return;
    this.monsterHoldPointerId = null;
    this.opts.onMonsterPressEnd?.();
  }

  private getMaxRadius(): number {
    return window.innerWidth >= 768 ? 48 : 40;
  }

  private leftHanded = false;

  public setLeftHanded(enabled: boolean): void {
    this.leftHanded = enabled;
  }

  public isInCornerZone(clientX: number, clientY: number): boolean {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const zoneW = w >= 768 ? Math.min(w * 0.42, 420) : Math.min(w * 0.54, 230);
    const zoneTop = w >= 768 ? h * 0.38 : h * 0.44;
    if (this.leftHanded) {
      return clientX >= w - zoneW && clientY >= zoneTop;
    }
    return clientX <= zoneW && clientY >= zoneTop;
  }

  private bindEvents(): void {
    const { canvas } = this.opts;

    canvas.addEventListener('pointerdown', (ev) => {
      if (this.opts.isBlocked()) return;
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;

      const hit = this.opts.pickEntity(ev.clientX, ev.clientY);
      const isEntity = hit !== null && hit.kind !== 'tile';
      const inCorner = this.isInCornerZone(ev.clientX, ev.clientY);

      if (this.activePointerId !== null) {
        if (isEntity) {
          if (hit.kind === 'monster') {
            this.startMonsterHold(ev.pointerId, hit.monster);
          } else {
            this.opts.onEntityTap(hit);
          }
        } else if (!inCorner) {
          this.opts.onGroundTap?.(hit?.kind === 'tile' ? { x: hit.x, y: hit.y } : undefined);
        }
        return;
      }

      // Mouse clicks on monsters anywhere on screen immediately engage press-and-hold attack
      if (hit?.kind === 'monster' && ev.pointerType === 'mouse') {
        this.startMonsterHold(ev.pointerId, hit.monster);
        return;
      }

      if (inCorner) {
        if (isEntity) {
          this.clearCornerMonsterTimer();
          this.clearCornerGroundTimer();
          this.pendingGroundTap = null;
          this.pendingEntityTap = {
            pointerId: ev.pointerId,
            startX: ev.clientX,
            startY: ev.clientY,
            hit
          };
          if (hit.kind === 'monster') {
            const monster = hit.monster;
            const pid = ev.pointerId;
            this.cornerMonsterHoldTimer = setTimeout(() => {
              this.cornerMonsterHoldTimer = null;
              if (this.pendingEntityTap && this.pendingEntityTap.pointerId === pid) {
                this.pendingEntityTap = null;
                this.startMonsterHold(pid, monster);
              }
            }, CORNER_MONSTER_HOLD_MS);
          }
          try {
            canvas.setPointerCapture(ev.pointerId);
          } catch {
            // Ignore synthetic events without pointer capture support
          }
        } else {
          // Defer stick activation briefly so quick corner taps can pass through to onGroundTap,
          // while immediate thumb drags (> DRAG_PROMOTE_PX) or brief holds pop the analog stick smoothly.
          this.clearCornerGroundTimer();
          this.clearCornerMonsterTimer();
          this.pendingEntityTap = null;
          const pid = ev.pointerId;
          const sx = ev.clientX;
          const sy = ev.clientY;
          this.pendingGroundTap = {
            pointerId: pid,
            startX: sx,
            startY: sy,
            tile: hit?.kind === 'tile' ? { x: hit.x, y: hit.y } : undefined
          };
          this.cornerGroundHoldTimer = setTimeout(() => {
            this.cornerGroundHoldTimer = null;
            if (this.pendingGroundTap && this.pendingGroundTap.pointerId === pid) {
              this.pendingGroundTap = null;
              this.activateStick(pid, sx, sy);
            }
          }, CORNER_GROUND_HOLD_MS);
          try {
            canvas.setPointerCapture(ev.pointerId);
          } catch {
            // Ignore synthetic events
          }
        }
        return;
      }

      if (isEntity) {
        if (hit.kind === 'monster') {
          this.startMonsterHold(ev.pointerId, hit.monster);
        } else {
          this.opts.onEntityTap(hit);
        }
      } else {
        const handled = this.opts.onGroundTap?.(hit?.kind === 'tile' ? { x: hit.x, y: hit.y } : undefined) ?? false;
        if (!handled) {
          this.pulseHint();
        }
      }
    });

    canvas.addEventListener('pointermove', (ev) => {
      if (this.pendingEntityTap && ev.pointerId === this.pendingEntityTap.pointerId) {
        const dist = Math.hypot(
          ev.clientX - this.pendingEntityTap.startX,
          ev.clientY - this.pendingEntityTap.startY
        );
        if (dist >= DRAG_PROMOTE_PX) {
          this.clearCornerMonsterTimer();
          const { startX, startY, pointerId } = this.pendingEntityTap;
          this.pendingEntityTap = null;
          this.activateStick(pointerId, startX, startY);
          this.updateStick(ev.clientX, ev.clientY);
        }
        return;
      }

      if (this.pendingGroundTap && ev.pointerId === this.pendingGroundTap.pointerId) {
        const dist = Math.hypot(
          ev.clientX - this.pendingGroundTap.startX,
          ev.clientY - this.pendingGroundTap.startY
        );
        if (dist >= DRAG_PROMOTE_PX) {
          this.clearCornerGroundTimer();
          const { startX, startY, pointerId } = this.pendingGroundTap;
          this.pendingGroundTap = null;
          this.activateStick(pointerId, startX, startY);
          this.updateStick(ev.clientX, ev.clientY);
        }
        return;
      }

      if (this.activePointerId === ev.pointerId && this.isStickVisible) {
        this.updateStick(ev.clientX, ev.clientY);
      }
    });

    const handleEnd = (ev: PointerEvent) => {
      if (this.monsterHoldPointerId === ev.pointerId) {
        this.endMonsterHold();
      }

      if (this.pendingEntityTap && ev.pointerId === this.pendingEntityTap.pointerId) {
        this.clearCornerMonsterTimer();
        const hit = this.pendingEntityTap.hit;
        this.pendingEntityTap = null;
        if (hit.kind === 'monster' && this.opts.onMonsterTapOnce) {
          this.opts.onMonsterTapOnce(hit.monster);
        } else {
          this.opts.onEntityTap(hit);
        }
        return;
      }

      if (this.pendingGroundTap && ev.pointerId === this.pendingGroundTap.pointerId) {
        this.clearCornerGroundTimer();
        const tile = this.pendingGroundTap.tile;
        this.pendingGroundTap = null;
        this.opts.onGroundTap?.(tile);
        return;
      }

      if (this.activePointerId === ev.pointerId) {
        this.releaseStick();
      }
    };

    const resetAllInputs = () => {
      this.clearCornerMonsterTimer();
      this.clearCornerGroundTimer();
      this.pendingGroundTap = null;
      this.endMonsterHold();
      this.releaseStick();
    };

    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    window.addEventListener('blur', resetAllInputs);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        resetAllInputs();
      }
    });
  }

  private activateStick(pointerId: number, clientX: number, clientY: number): void {
    const pad = this.getMaxRadius() + 14;
    const safeLeft = this.readSafeInsetPx('--safe-left');
    const safeRight = this.readSafeInsetPx('--safe-right');
    const safeTop = this.readSafeInsetPx('--safe-top');
    const safeBottom = this.readSafeInsetPx('--safe-bottom');
    const minX = pad + safeLeft;
    const maxX = Math.max(minX, window.innerWidth - pad - safeRight);
    const minY = pad + safeTop;
    const maxY = Math.max(minY, window.innerHeight - pad - safeBottom);
    this.activePointerId = pointerId;
    this.isStickVisible = true;
    this.anchorX = Math.max(minX, Math.min(maxX, clientX));
    this.anchorY = Math.max(minY, Math.min(maxY, clientY));

    const { baseEl, knobEl, hintEl } = this.opts;
    baseEl.style.left = `${this.anchorX}px`;
    baseEl.style.top = `${this.anchorY}px`;
    knobEl.style.transform = 'translate(-50%, -50%)';
    baseEl.hidden = false;
    baseEl.classList.add('active');
    hintEl.classList.add('stick-in-use');

    this.opts.onStickActivate?.();
  }

  private clearNetFlushTimer(): void {
    if (this.netFlushTimer) {
      clearTimeout(this.netFlushTimer);
      this.netFlushTimer = null;
    }
    this.netFlushDueAt = 0;
  }

  private dispatchStickNetwork(vx: number, vy: number, now: number): void {
    this.clearNetFlushTimer();
    this.lastSentVx = vx;
    this.lastSentVy = vy;
    this.lastNetSentAt = now;
    this.opts.onStickNetwork({ vx, vy });
  }

  private updateStick(clientX: number, clientY: number): void {
    const rawDx = clientX - this.anchorX;
    const rawDy = clientY - this.anchorY;
    const dist = Math.hypot(rawDx, rawDy);
    const maxR = this.getMaxRadius();

    const clampedDist = Math.min(dist, maxR);
    const angle = Math.atan2(rawDy, rawDx);
    const visualX = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const visualY = dist > 0 ? Math.sin(angle) * clampedDist : 0;

    this.opts.knobEl.style.transform = `translate(calc(-50% + ${visualX.toFixed(1)}px), calc(-50% + ${visualY.toFixed(1)}px))`;

    let vx = 0;
    let vy = 0;
    if (dist > DEADZONE_PX) {
      // Smooth proportional speed curve from deadzone edge -> full tilt
      const normMag = Math.min(1, (dist - DEADZONE_PX) / Math.max(1, maxR - DEADZONE_PX));
      // Slight ease-out so gentle thumb movement is responsive right away
      const speedRatio = 0.35 + 0.65 * normMag;
      vx = Math.cos(angle) * speedRatio;
      vy = Math.sin(angle) * speedRatio;
    }

    this.currentVx = vx;
    this.currentVy = vy;

    // Immediate zero-latency update for visual facing/aim responsiveness
    this.opts.onStickInput({ vx, vy });

    // Authoritative sync: fire immediately on stop, start-from-rest, sharp turn, or steady-state
    // throttle window — and ALWAYS arm a trailing flush timer (shortening any existing timer
    // down to SHARP_TURN_FLOOR_MS on rapid flicks) so local prediction and server stay 1:1.
    const now = performance.now();
    const delta = Math.hypot(vx - this.lastSentVx, vy - this.lastSentVy);
    const curMag = Math.hypot(vx, vy);
    const lastSentMag = Math.hypot(this.lastSentVx, this.lastSentVy);
    const stopped = curMag < 0.05 && lastSentMag >= 0.05;
    const started = curMag >= 0.05 && lastSentMag < 0.05;
    const elapsed = now - this.lastNetSentAt;
    const sharpTurn = delta >= 0.35 && elapsed >= SHARP_TURN_FLOOR_MS;

    if (stopped || started || sharpTurn || (delta >= 0.03 && elapsed >= NETWORK_THROTTLE_MS)) {
      this.dispatchStickNetwork(vx, vy, now);
    } else if (delta >= 0.015) {
      const targetInterval = delta >= 0.35 ? SHARP_TURN_FLOOR_MS : NETWORK_THROTTLE_MS;
      const delayMs = Math.max(6, targetInterval - elapsed);
      const desiredDueAt = now + delayMs;
      if (!this.netFlushTimer || desiredDueAt + 2 < this.netFlushDueAt) {
        this.clearNetFlushTimer();
        this.netFlushDueAt = desiredDueAt;
        this.netFlushTimer = setTimeout(() => {
          this.netFlushTimer = null;
          this.netFlushDueAt = 0;
          if (this.activePointerId === null || !this.isStickVisible) return;
          const pendingDelta = Math.hypot(
            this.currentVx - this.lastSentVx,
            this.currentVy - this.lastSentVy
          );
          if (pendingDelta >= 0.015) {
            this.dispatchStickNetwork(this.currentVx, this.currentVy, performance.now());
          }
        }, delayMs);
      }
    }
  }

  /**
   * Re-synchronizes held virtual joystick state after a server `zone_change` (which zeroes server
   * velocity and bumps `zoneEpoch`). Prevents stale `lastSentVx/Vy` from suppressing network sends
   * while `onStickInput` keeps predicting movement in the new zone.
   */
  public resyncAfterZoneChange(): void {
    this.clearNetFlushTimer();
    this.lastSentVx = 0;
    this.lastSentVy = 0;
    this.lastNetSentAt = 0;
    if (this.activePointerId !== null && this.isStickVisible && Math.hypot(this.currentVx, this.currentVy) >= 0.05) {
      const vx = this.currentVx;
      const vy = this.currentVy;
      this.opts.onStickInput({ vx, vy });
      this.dispatchStickNetwork(vx, vy, performance.now());
    }
  }

  public releaseStick(): void {
    this.clearNetFlushTimer();
    const wasMoving = this.isStickVisible || this.lastSentVx !== 0 || this.lastSentVy !== 0;
    this.activePointerId = null;
    this.isStickVisible = false;
    this.pendingEntityTap = null;
    this.currentVx = 0;
    this.currentVy = 0;
    this.lastSentVx = 0;
    this.lastSentVy = 0;

    this.opts.baseEl.classList.remove('active');
    this.opts.baseEl.hidden = true;
    this.opts.knobEl.style.transform = 'translate(-50%, -50%)';
    this.opts.hintEl.classList.remove('stick-in-use');

    if (wasMoving) {
      this.opts.onStickInput({ vx: 0, vy: 0 });
      this.opts.onStickNetwork({ vx: 0, vy: 0 });
    }
  }

  private pulseHint(): void {
    const { hintEl } = this.opts;
    hintEl.classList.add('hint-pulse');
    if (this.hintPulseTimer) clearTimeout(this.hintPulseTimer);
    this.hintPulseTimer = setTimeout(() => {
      hintEl.classList.remove('hint-pulse');
    }, 900);
  }
}
