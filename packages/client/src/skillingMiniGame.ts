import type { ClientMessage, FishingSessionInfo, WoodcuttingSessionInfo } from '@lutik/shared';
import { audio } from './audio';
import { getItemSpriteDataUrl } from './itemSprites';

interface FishingRuntime {
  session: FishingSessionInfo;
  phase: 'waiting' | 'reeling' | 'result';
  startedAt: number;
  reelStartedAt: number;
  holding: boolean;
  // Horizontal track normalized 0..1
  barPos: number; // left edge of catch zone
  barVel: number;
  barWidth: number;
  fishPos: number;
  fishTarget: number;
  fishNextRetargetAt: number;
  progress: number; // 0..1
  inZoneMs: number;
  totalReelMs: number;
  lastTickSfxAt: number;
  resultText?: string;
  resultOk?: boolean;
}

export class SkillingMiniGameController {
  private fishing: FishingRuntime | null = null;
  private woodcut: WoodcuttingSessionInfo | null = null;
  private wcMarker = 0.15;
  private wcDir = 1;
  private wcFeedbackUntil = 0;
  private wcFeedbackText = '';
  private wcFeedbackOk = true;
  private lastNodeIdForRecast: string | null = null;
  private rafId: number | null = null;
  private lastFrameMs = 0;

  // DOM refs (bound lazily from index.html)
  private readonly fishRoot: HTMLElement;
  private readonly fishIcon: HTMLImageElement;
  private readonly fishTitle: HTMLElement;
  private readonly fishSub: HTMLElement;
  private readonly fishStatus: HTMLElement;
  private readonly fishTrack: HTMLElement;
  private readonly fishZone: HTMLElement;
  private readonly fishMarker: HTMLElement;
  private readonly fishProgressFill: HTMLElement;
  private readonly fishReelBtn: HTMLButtonElement;
  private readonly fishRecastBtn: HTMLButtonElement;
  private readonly fishCancelBtn: HTMLButtonElement;

  private readonly wcRoot: HTMLElement;
  private readonly wcIcon: HTMLImageElement;
  private readonly wcTitle: HTMLElement;
  private readonly wcHpText: HTMLElement;
  private readonly wcPointer: HTMLElement;
  private readonly wcStrikeBtn: HTMLButtonElement;
  private readonly wcCancelBtn: HTMLButtonElement;

  constructor(private readonly send: (msg: ClientMessage) => void) {
    this.fishRoot = document.getElementById('fishing-minigame')!;
    this.fishIcon = document.getElementById('fish-mg-icon') as HTMLImageElement;
    this.fishTitle = document.getElementById('fish-mg-title')!;
    this.fishSub = document.getElementById('fish-mg-sub')!;
    this.fishStatus = document.getElementById('fish-mg-status')!;
    this.fishTrack = document.getElementById('fish-mg-track')!;
    this.fishZone = document.getElementById('fish-mg-zone')!;
    this.fishMarker = document.getElementById('fish-mg-fish')!;
    this.fishProgressFill = document.getElementById('fish-mg-progress-fill')!;
    this.fishReelBtn = document.getElementById('btn-fish-reel') as HTMLButtonElement;
    this.fishRecastBtn = document.getElementById('btn-fish-recast') as HTMLButtonElement;
    this.fishCancelBtn = document.getElementById('btn-fish-cancel') as HTMLButtonElement;

    this.wcRoot = document.getElementById('woodcut-overlay')!;
    this.wcIcon = document.getElementById('wc-icon') as HTMLImageElement;
    this.wcTitle = document.getElementById('wc-title')!;
    this.wcHpText = document.getElementById('wc-hp-text')!;
    this.wcPointer = document.getElementById('wc-pointer')!;
    this.wcStrikeBtn = document.getElementById('btn-wc-strike') as HTMLButtonElement;
    this.wcCancelBtn = document.getElementById('btn-wc-cancel') as HTMLButtonElement;

    this.wireEvents();
  }

  private wireEvents(): void {
    const startHold = (ev: Event) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (!this.fishing || this.fishing.phase === 'result') return;
      this.fishing.holding = true;
      this.fishReelBtn.classList.add('is-holding');
    };
    const endHold = () => {
      if (this.fishing) {
        this.fishing.holding = false;
      }
      this.fishReelBtn.classList.remove('is-holding');
    };

    this.fishReelBtn.addEventListener('pointerdown', startHold);
    this.fishTrack.addEventListener('pointerdown', startHold);
    window.addEventListener('pointerup', endHold);
    window.addEventListener('pointercancel', endHold);

    this.fishCancelBtn.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      this.cancelFishing();
    });

    this.fishRecastBtn.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const nodeId = this.lastNodeIdForRecast;
      this.hideFishing();
      if (nodeId) {
        this.send({ type: 'interact_node', nodeId });
      }
    });

    this.wcStrikeBtn.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      this.triggerWoodcutStrike();
    });

    this.wcCancelBtn.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      this.woodcut = null;
      this.wcRoot.hidden = true;
      this.send({ type: 'woodcut_cancel' });
      this.stopLoopIfIdle();
    });
  }

  isFishingActive(): boolean {
    return this.fishing !== null && this.fishing.phase !== 'result';
  }

  isWoodcuttingActive(): boolean {
    return this.woodcut !== null;
  }

  handleSpaceDown(): boolean {
    if (this.fishing) {
      if (this.fishing.phase === 'result') {
        const nodeId = this.lastNodeIdForRecast;
        this.hideFishing();
        if (nodeId) this.send({ type: 'interact_node', nodeId });
        return true;
      }
      this.fishing.holding = true;
      this.fishReelBtn.classList.add('is-holding');
      return true;
    }
    if (this.woodcut) {
      this.triggerWoodcutStrike();
      return true;
    }
    return false;
  }

  handleSpaceUp(): boolean {
    if (this.fishing) {
      this.fishing.holding = false;
      this.fishReelBtn.classList.remove('is-holding');
      return true;
    }
    return false;
  }

  handleEscape(): boolean {
    if (this.fishing) {
      this.cancelFishing();
      return true;
    }
    if (this.woodcut) {
      this.woodcut = null;
      this.wcRoot.hidden = true;
      this.send({ type: 'woodcut_cancel' });
      this.stopLoopIfIdle();
      return true;
    }
    return false;
  }

  startFishing(session: FishingSessionInfo): void {
    this.woodcut = null;
    this.wcRoot.hidden = true;
    this.lastNodeIdForRecast = session.nodeId;

    // Wider catch zone with higher Pole Tier & Fishing Level
    const barWidth = Math.min(
      0.44,
      0.24 + (session.poleTier - 1) * 0.065 + Math.min(0.08, (session.fishingLevel - 1) * 0.01)
    );
    const now = performance.now();
    this.fishing = {
      session,
      phase: 'waiting',
      startedAt: now,
      reelStartedAt: 0,
      holding: false,
      barPos: Math.max(0.05, 0.5 - barWidth / 2),
      barVel: 0,
      barWidth,
      fishPos: 0.45 + (Math.random() - 0.5) * 0.2,
      fishTarget: 0.55,
      fishNextRetargetAt: now + 900,
      progress: 0.34,
      inZoneMs: 0,
      totalReelMs: 0,
      lastTickSfxAt: 0
    };

    this.fishIcon.src = getItemSpriteDataUrl(session.fishTemplateId);
    this.fishIcon.classList.add('fish-mystery');
    this.fishTitle.textContent = session.spotName;
    this.fishSub.textContent = `Fishing Lv.${session.fishingLevel} • Pole T${session.poleTier}`;
    this.fishStatus.textContent = 'Waiting for a bite...';
    this.fishStatus.className = 'fish-mg-status waiting';
    this.fishReelBtn.hidden = false;
    this.fishReelBtn.textContent = 'HOLD TO REEL';
    this.fishReelBtn.disabled = true;
    this.fishRecastBtn.hidden = true;
    this.fishRoot.hidden = false;
    this.fishZone.style.width = `${Math.round(barWidth * 100)}%`;
    this.fishProgressFill.style.width = '34%';
    this.syncFishingDom();
    this.ensureLoop();
  }

  endFishing(reason: 'caught' | 'escaped' | 'canceled', fishName?: string, xp?: number): void {
    if (reason === 'canceled') {
      this.hideFishing();
      return;
    }
    if (!this.fishing) return;
    this.fishing.phase = 'result';
    this.fishing.holding = false;
    this.fishReelBtn.classList.remove('is-holding');
    this.fishIcon.classList.remove('fish-mystery');
    if (reason === 'caught') {
      this.fishStatus.textContent = `Caught ${fishName ?? this.fishing.session.fishName}! (+${xp ?? 0} XP)`;
      this.fishStatus.className = 'fish-mg-status caught';
      this.fishProgressFill.style.width = '100%';
    } else {
      this.fishStatus.textContent = 'The fish slipped away!';
      this.fishStatus.className = 'fish-mg-status escaped';
      this.fishProgressFill.style.width = '0%';
    }
    this.fishReelBtn.hidden = true;
    this.fishRecastBtn.hidden = false;
    this.stopLoopIfIdle();
  }

  hideFishing(): void {
    this.fishing = null;
    this.fishRoot.hidden = true;
    this.fishReelBtn.classList.remove('is-holding');
    this.stopLoopIfIdle();
  }

  cancelFishing(): void {
    const active = this.isFishingActive();
    this.hideFishing();
    if (active) {
      this.send({ type: 'fishing_cancel' });
    }
  }

  setWoodcutState(session: WoodcuttingSessionInfo | null): void {
    if (!session) {
      this.woodcut = null;
      this.wcRoot.hidden = true;
      this.stopLoopIfIdle();
      return;
    }
    this.hideFishing();
    this.woodcut = session;
    const isMining = session.mode === 'mining';
    this.wcIcon.src = getItemSpriteDataUrl(session.logTemplateId);
    this.wcTitle.textContent = isMining ? `Mining ${session.treeName}` : `Chopping ${session.treeName}`;
    this.wcHpText.textContent = isMining
      ? `Ore ${session.hp} / ${session.maxHp} • Pick T${session.axeTier}`
      : `Timber ${session.hp} / ${session.maxHp} • Axe T${session.axeTier}`;
    this.wcStrikeBtn.textContent = isMining ? 'STRIKE ORE! (Space)' : 'STRIKE! (Space)';
    this.wcRoot.hidden = false;
    this.ensureLoop();
  }

  private triggerWoodcutStrike(): void {
    if (!this.woodcut) return;
    const isMining = this.woodcut.mode === 'mining';
    const inSweetSpot = this.wcMarker >= 0.36 && this.wcMarker <= 0.64;
    if (inSweetSpot) {
      this.wcFeedbackOk = true;
      this.wcFeedbackText = isMining ? 'ORE CRIT! 2×' : 'TIMBER CRIT! 2×';
      this.wcFeedbackUntil = performance.now() + 550;
      audio.playChop(true);
      this.send({ type: 'woodcut_sweetspot', nodeId: this.woodcut.nodeId });
    } else {
      this.wcFeedbackOk = false;
      this.wcFeedbackText = 'Wait for gold zone!';
      this.wcFeedbackUntil = performance.now() + 450;
      audio.playWarning();
    }
  }

  private ensureLoop(): void {
    if (this.rafId !== null) return;
    this.lastFrameMs = performance.now();
    const step = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.004, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      this.tick(now, dtSec);
      if (this.isFishingActive() || this.woodcut !== null) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(step);
  }

  private stopLoopIfIdle(): void {
    if (!this.isFishingActive() && this.woodcut === null && this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick(now: number, dtSec: number): void {
    if (this.fishing && this.fishing.phase !== 'result') {
      const f = this.fishing;
      if (f.phase === 'waiting') {
        if (now - f.startedAt >= f.session.biteDelayMs) {
          f.phase = 'reeling';
          f.reelStartedAt = now;
          this.fishReelBtn.disabled = false;
          this.fishStatus.textContent = '! BITE ! Hold REEL (or Space) to keep fish in the green zone!';
          this.fishStatus.className = 'fish-mg-status reeling';
          audio.playSplash();
        }
      } else if (f.phase === 'reeling') {
        const diff = f.session.difficulty; // 0.28..0.88
        // 1. Player catch-zone bar physics (smooth Stardew-like inertia!)
        const accel = f.holding ? 2.15 : -1.85;
        f.barVel += accel * dtSec;
        f.barVel *= Math.exp(-3.4 * dtSec);
        f.barPos += f.barVel * dtSec;
        const maxBarPos = 1 - f.barWidth;
        if (f.barPos < 0) {
          f.barPos = 0;
          f.barVel = Math.max(0, -f.barVel * 0.25);
        } else if (f.barPos > maxBarPos) {
          f.barPos = maxBarPos;
          f.barVel = Math.min(0, -f.barVel * 0.25);
        }

        // 2. Fish AI swimming pattern (scales smoothly with difficulty)
        if (now >= f.fishNextRetargetAt) {
          const span = 0.25 + diff * 0.55;
          const nextTarget = Math.max(0.06, Math.min(0.94, f.fishPos + (Math.random() * 2 - 1) * span));
          f.fishTarget = nextTarget;
          f.fishNextRetargetAt = now + Math.max(420, 1450 - diff * 850 + Math.random() * 480);
        }
        const fishSpeed = 0.22 + diff * 0.42;
        const fishDelta = f.fishTarget - f.fishPos;
        const stepDist = fishSpeed * dtSec;
        if (Math.abs(fishDelta) <= stepDist) {
          f.fishPos = f.fishTarget;
        } else {
          f.fishPos += Math.sign(fishDelta) * stepDist;
        }

        // 3. Check catch-zone overlap & fill progress!
        const inZone = f.fishPos >= f.barPos - 0.025 && f.fishPos <= f.barPos + f.barWidth + 0.025;
        f.totalReelMs += dtSec * 1000;
        const graceActive = now - f.reelStartedAt < 650;
        if (inZone) {
          f.inZoneMs += dtSec * 1000;
          f.progress = Math.min(1, f.progress + 0.34 * dtSec);
          if (now - f.lastTickSfxAt >= 190) {
            f.lastTickSfxAt = now;
            audio.playReelTick(f.progress);
          }
        } else if (!graceActive) {
          const drainRate = 0.11 + diff * 0.09;
          f.progress = Math.max(0, f.progress - drainRate * dtSec);
        }

        this.fishZone.classList.toggle('in-zone', inZone);
        this.syncFishingDom();

        if (f.progress >= 1) {
          const perfect = f.inZoneMs / Math.max(1, f.totalReelMs) >= 0.78;
          f.phase = 'result';
          this.fishReelBtn.classList.remove('is-holding');
          audio.playCatch();
          this.send({
            type: 'fishing_resolve',
            sessionId: f.session.sessionId,
            success: true,
            perfect
          });
        } else if (f.progress <= 0) {
          f.phase = 'result';
          this.fishReelBtn.classList.remove('is-holding');
          audio.playWarning();
          this.send({
            type: 'fishing_resolve',
            sessionId: f.session.sessionId,
            success: false
          });
        }
      }
    }

    if (this.woodcut) {
      // Smooth back-and-forth sweet-spot sweep (~1.25s per traverse)
      this.wcMarker += this.wcDir * 0.78 * dtSec;
      if (this.wcMarker >= 0.96) {
        this.wcMarker = 0.96;
        this.wcDir = -1;
      } else if (this.wcMarker <= 0.04) {
        this.wcMarker = 0.04;
        this.wcDir = 1;
      }
      this.wcPointer.style.left = `${(this.wcMarker * 100).toFixed(1)}%`;
      const inSweet = this.wcMarker >= 0.36 && this.wcMarker <= 0.64;
      this.wcStrikeBtn.classList.toggle('in-sweet', inSweet);
      if (now < this.wcFeedbackUntil) {
        this.wcStrikeBtn.textContent = this.wcFeedbackText;
        this.wcStrikeBtn.classList.toggle('sweet-miss', !this.wcFeedbackOk);
      } else {
        this.wcStrikeBtn.textContent = inSweet
          ? 'STRIKE NOW!'
          : this.woodcut.mode === 'mining'
            ? 'CRIT STRIKE (SPC)'
            : 'CRIT CHOP (SPC)';
        this.wcStrikeBtn.classList.remove('sweet-miss');
      }
    }
  }

  private syncFishingDom(): void {
    if (!this.fishing) return;
    this.fishZone.style.left = `${(this.fishing.barPos * 100).toFixed(1)}%`;
    this.fishZone.style.width = `${(this.fishing.barWidth * 100).toFixed(1)}%`;
    this.fishMarker.style.left = `${(this.fishing.fishPos * 100).toFixed(1)}%`;
    this.fishProgressFill.style.width = `${Math.round(this.fishing.progress * 100)}%`;
  }
}
