import type { TapPickResult } from './renderer';

export interface MoveVector {
  dx: -1 | 0 | 1;
  dy: -1 | 0 | 1;
}

export interface DynamicJoystickOptions {
  canvas: HTMLCanvasElement;
  baseEl: HTMLElement;
  knobEl: HTMLElement;
  hintEl: HTMLElement;
  isBlocked: () => boolean;
  pickEntity: (clientX: number, clientY: number) => TapPickResult | null;
  onMoveVec: (vec: MoveVector) => void;
  onEntityTap: (hit: Exclude<TapPickResult, { kind: 'tile' }>) => void;
  onStickActivate?: () => void;
}

const DEADZONE_PX = 10;
const DRAG_PROMOTE_PX = 14;
const STEP_EMIT_MS = 135;

/**
 * Brawl Stars-style dynamic floating analog joystick:
 * - Activates when touching inside the bottom-left corner zone.
 * - Anchors directly where the user first touches (dynamically appearing there).
 * - Multi-touch safe (tracks a single pointerId so the right thumb can tap monsters/spells freely).
 * - Prioritizes tapping NPCs/monsters/portals/obelisks/loot if the user taps without dragging.
 */
export class DynamicJoystick {
  private activePointerId: number | null = null;
  private isStickVisible = false;
  private anchorX = 0;
  private anchorY = 0;
  private currentVec: MoveVector = { dx: 0, dy: 0 };
  private emitTimer: ReturnType<typeof setInterval> | null = null;
  private lastEmitAt = 0;
  private pendingEntityTap: {
    pointerId: number;
    startX: number;
    startY: number;
    hit: Exclude<TapPickResult, { kind: 'tile' }>;
  } | null = null;
  private hintPulseTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly opts: DynamicJoystickOptions) {
    this.bindEvents();
  }

  private getMaxRadius(): number {
    return window.innerWidth >= 768 ? 48 : 40;
  }

  public isInCornerZone(clientX: number, clientY: number): boolean {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const zoneW = w >= 768 ? Math.min(w * 0.42, 420) : Math.min(w * 0.54, 230);
    const zoneTop = w >= 768 ? h * 0.38 : h * 0.44;
    return clientX <= zoneW && clientY >= zoneTop;
  }

  private bindEvents(): void {
    const { canvas } = this.opts;

    canvas.addEventListener('pointerdown', (ev) => {
      if (this.opts.isBlocked()) return;
      // Ignore secondary mouse buttons
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;

      const hit = this.opts.pickEntity(ev.clientX, ev.clientY);
      const isEntity = hit !== null && hit.kind !== 'tile';
      const inCorner = this.isInCornerZone(ev.clientX, ev.clientY);

      // If another finger already owns the joystick, allow second thumb to tap entities freely!
      if (this.activePointerId !== null) {
        if (isEntity) {
          this.opts.onEntityTap(hit);
        }
        return;
      }

      if (inCorner) {
        if (isEntity) {
          // Wait briefly to see if this is a quick tap on an NPC/monster or a drag to walk
          this.pendingEntityTap = {
            pointerId: ev.pointerId,
            startX: ev.clientX,
            startY: ev.clientY,
            hit
          };
          try {
            canvas.setPointerCapture(ev.pointerId);
          } catch {
            // Ignore synthetic events without pointer capture support
          }
        } else {
          // Empty ground in corner zone -> immediately anchor & show dynamic analog stick!
          this.activateStick(ev.pointerId, ev.clientX, ev.clientY);
          try {
            canvas.setPointerCapture(ev.pointerId);
          } catch {
            // Ignore synthetic events
          }
        }
        return;
      }

      // Outside bottom-left movement corner: tap entities to auto-attack or interact
      if (isEntity) {
        this.opts.onEntityTap(hit);
      } else {
        this.pulseHint();
      }
    });

    canvas.addEventListener('pointermove', (ev) => {
      if (this.pendingEntityTap && ev.pointerId === this.pendingEntityTap.pointerId) {
        const dist = Math.hypot(
          ev.clientX - this.pendingEntityTap.startX,
          ev.clientY - this.pendingEntityTap.startY
        );
        if (dist >= DRAG_PROMOTE_PX) {
          const { startX, startY, pointerId } = this.pendingEntityTap;
          this.pendingEntityTap = null;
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
      if (this.pendingEntityTap && ev.pointerId === this.pendingEntityTap.pointerId) {
        const hit = this.pendingEntityTap.hit;
        this.pendingEntityTap = null;
        this.opts.onEntityTap(hit);
        return;
      }

      if (this.activePointerId === ev.pointerId) {
        this.releaseStick();
      }
    };

    canvas.addEventListener('pointerup', handleEnd);
    canvas.addEventListener('pointercancel', handleEnd);
    window.addEventListener('blur', () => this.releaseStick());
  }

  private activateStick(pointerId: number, clientX: number, clientY: number): void {
    const pad = this.getMaxRadius() + 14;
    this.activePointerId = pointerId;
    this.isStickVisible = true;
    this.anchorX = Math.max(pad, Math.min(window.innerWidth - pad, clientX));
    this.anchorY = Math.max(pad, Math.min(window.innerHeight - pad, clientY));
    this.currentVec = { dx: 0, dy: 0 };

    const { baseEl, knobEl, hintEl } = this.opts;
    baseEl.style.left = `${this.anchorX}px`;
    baseEl.style.top = `${this.anchorY}px`;
    knobEl.style.transform = 'translate(-50%, -50%)';
    baseEl.hidden = false;
    baseEl.classList.add('active');
    hintEl.classList.add('stick-in-use');

    this.opts.onStickActivate?.();
    this.startEmitLoop();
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

    if (dist < DEADZONE_PX) {
      this.currentVec = { dx: 0, dy: 0 };
      return;
    }

    // Quantize 360° analog angle cleanly into 8 directions (45° sectors)
    const sector = Math.round(angle / (Math.PI / 4));
    const normalized = ((sector % 8) + 8) % 8;
    const table: MoveVector[] = [
      { dx: 1, dy: 0 }, // 0: East
      { dx: 1, dy: 1 }, // 1: South-East
      { dx: 0, dy: 1 }, // 2: South
      { dx: -1, dy: 1 }, // 3: South-West
      { dx: -1, dy: 0 }, // 4: West
      { dx: -1, dy: -1 }, // 5: North-West
      { dx: 0, dy: -1 }, // 6: North
      { dx: 1, dy: -1 } // 7: North-East
    ];
    const nextVec = table[normalized];
    const changed = nextVec.dx !== this.currentVec.dx || nextVec.dy !== this.currentVec.dy;
    this.currentVec = nextVec;

    // Immediate step when entering movement or changing direction so responsiveness feels instant
    const now = performance.now();
    if (changed && now - this.lastEmitAt >= 90) {
      this.emitNow();
    }
  }

  private startEmitLoop(): void {
    if (this.emitTimer) clearInterval(this.emitTimer);
    this.emitTimer = setInterval(() => {
      if (!this.isStickVisible) return;
      if (this.currentVec.dx !== 0 || this.currentVec.dy !== 0) {
        this.emitNow();
      }
    }, STEP_EMIT_MS);
  }

  private emitNow(): void {
    if (this.currentVec.dx === 0 && this.currentVec.dy === 0) return;
    this.lastEmitAt = performance.now();
    this.opts.onMoveVec(this.currentVec);
  }

  public releaseStick(): void {
    this.activePointerId = null;
    this.isStickVisible = false;
    this.pendingEntityTap = null;
    this.currentVec = { dx: 0, dy: 0 };
    if (this.emitTimer) {
      clearInterval(this.emitTimer);
      this.emitTimer = null;
    }
    this.opts.baseEl.classList.remove('active');
    this.opts.baseEl.hidden = true;
    this.opts.knobEl.style.transform = 'translate(-50%, -50%)';
    this.opts.hintEl.classList.remove('stick-in-use');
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
