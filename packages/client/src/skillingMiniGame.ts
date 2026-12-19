import {
  getFishingToolStyle,
  type ClientMessage,
  type FishingSessionInfo,
  type FishingToolStyle,
  type WoodcuttingSessionInfo
} from '@lutik/shared';
import { audio } from './audio';
import {
  computeDynamicReelFeel,
  FISHING_TIMING,
  getFishingActionButtonLabel,
  getFishingIntroStatusText,
  getFishingToolStyleLabel,
  getFishSpeciesProfile,
  normalizeFishingBiteDelayMs,
  resolveFishingIntroPhase,
  resolveFishingOutroPhase,
  type FishingAnimPhase,
  type FishingVisualSnapshot,
  type FishSpeciesVisualProfile
} from './fishingAnimation';
import { getItemSpriteDataUrl } from './itemSprites';

interface FishingRuntime {
  session: FishingSessionInfo;
  toolStyle: FishingToolStyle;
  fishProfile: FishSpeciesVisualProfile;
  effectiveBiteDelayMs: number;
  phase: 'waiting' | 'reeling' | 'outro' | 'result';
  outroOutcome?: 'caught' | 'escaped';
  outroStartedAt: number;
  outroFishName?: string;
  outroXp?: number;
  lastIntroStage: 'draw_rod' | 'bait' | 'cast_back' | 'cast_fwd' | 'wait';
  bagStowSfxPlayed: boolean;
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
  fishBurstMult: number;
  fishSpeedNorm: number;
  progress: number; // 0..1
  inZoneMs: number;
  totalReelMs: number;
  lastTickSfxAt: number;
  reelCrankRad: number;
  reelSpeed: number;
  tension: number;
  fishSurging: boolean;
  paceLabel: string;
  /** Mid-reel breach jump timer (active for jumper species like Trout, Salmon & Koi!) */
  breachStartedAt: number;
  breachDurationMs: number;
  breachFlip: number;
  targetX?: number;
  targetY?: number;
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
  private onFishingVisualChange: ((snapshot: FishingVisualSnapshot | null) => void) | null = null;
  private onCycleFishingTool: ((nodeId: string | null) => void) | null = null;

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
  private readonly fishToolSwapBtn: HTMLButtonElement | null;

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
    this.fishToolSwapBtn = document.getElementById('btn-fish-tool-swap') as HTMLButtonElement | null;

    this.wcRoot = document.getElementById('woodcut-overlay')!;
    this.wcIcon = document.getElementById('wc-icon') as HTMLImageElement;
    this.wcTitle = document.getElementById('wc-title')!;
    this.wcHpText = document.getElementById('wc-hp-text')!;
    this.wcPointer = document.getElementById('wc-pointer')!;
    this.wcStrikeBtn = document.getElementById('btn-wc-strike') as HTMLButtonElement;
    this.wcCancelBtn = document.getElementById('btn-wc-cancel') as HTMLButtonElement;

    this.wireEvents();
  }

  setFishingVisualListener(cb: ((snapshot: FishingVisualSnapshot | null) => void) | null): void {
    this.onFishingVisualChange = cb;
  }

  setFishingToolCycleHandler(cb: ((nodeId: string | null) => void) | null): void {
    this.onCycleFishingTool = cb;
  }

  setFishingToolSwapSummary(label: string | null): void {
    if (!this.fishToolSwapBtn) return;
    if (label) {
      this.fishToolSwapBtn.textContent = label;
      this.fishToolSwapBtn.hidden = false;
    } else {
      this.fishToolSwapBtn.hidden = true;
    }
  }

  private emitFishingVisual(snapshot: FishingVisualSnapshot | null): void {
    this.onFishingVisualChange?.(snapshot);
  }

  private wireEvents(): void {
    const startHold = (ev: Event) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (!this.fishing || this.fishing.phase !== 'reeling') return;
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

    this.fishToolSwapBtn?.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const nodeId = this.lastNodeIdForRecast;
      this.cancelFishing();
      this.onCycleFishingTool?.(nodeId);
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
    return this.fishing !== null && (this.fishing.phase === 'waiting' || this.fishing.phase === 'reeling');
  }

  private isFishingLoopNeeded(): boolean {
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
      if (this.fishing.phase === 'reeling') {
        this.fishing.holding = true;
        this.fishReelBtn.classList.add('is-holding');
      }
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

  startFishing(session: FishingSessionInfo, targetPos?: { x: number; y: number }): void {
    this.woodcut = null;
    this.wcRoot.hidden = true;
    this.lastNodeIdForRecast = session.nodeId;

    const toolStyle: FishingToolStyle = session.toolStyle ?? getFishingToolStyle(session.toolTemplateId);
    const fishProfile = getFishSpeciesProfile(session.fishTemplateId);

    // Wider catch zone with higher Tool Tier, Fishing Level, and optimal Tool Match!
    const matchBonus = session.toolMatched ? 0.045 : 0;
    const barWidth = Math.min(
      0.48,
      0.24 + (session.poleTier - 1) * 0.065 + Math.min(0.08, (session.fishingLevel - 1) * 0.01) + matchBonus
    );
    const now = performance.now();
    const effectiveBiteDelayMs = normalizeFishingBiteDelayMs(session);
    this.fishing = {
      session,
      toolStyle,
      fishProfile,
      effectiveBiteDelayMs,
      phase: 'waiting',
      outroStartedAt: 0,
      lastIntroStage: 'draw_rod',
      bagStowSfxPlayed: false,
      startedAt: now,
      reelStartedAt: 0,
      holding: false,
      barPos: Math.max(0.05, 0.5 - barWidth / 2),
      barVel: 0,
      barWidth,
      fishPos: 0.45 + (Math.random() - 0.5) * 0.2,
      fishTarget: 0.55,
      fishNextRetargetAt: now + 900,
      fishBurstMult: 1,
      fishSpeedNorm: 0.35,
      progress: 0.34,
      inZoneMs: 0,
      totalReelMs: 0,
      lastTickSfxAt: 0,
      reelCrankRad: 0,
      reelSpeed: 0,
      tension: 0.15,
      fishSurging: false,
      paceLabel: '',
      breachStartedAt: 0,
      breachDurationMs: 560,
      breachFlip: 1,
      targetX: targetPos?.x,
      targetY: targetPos?.y
    };

    audio.playRodDraw();

    this.fishIcon.src = getItemSpriteDataUrl(session.fishTemplateId);
    this.fishIcon.classList.add('fish-mystery');
    this.fishTitle.textContent = session.spotName;
    const styleLabel = getFishingToolStyleLabel(toolStyle);
    this.fishSub.textContent = `Lv.${session.fishingLevel} • ${styleLabel}${session.toolMatched ? ' ★' : ''}`;
    this.fishStatus.textContent = getFishingIntroStatusText('draw_rod', toolStyle);
    this.fishStatus.className = 'fish-mg-status waiting';
    this.fishReelBtn.hidden = false;
    this.fishReelBtn.textContent = getFishingActionButtonLabel(toolStyle);
    this.fishReelBtn.disabled = true;
    this.fishRecastBtn.hidden = true;
    this.fishRoot.hidden = false;
    this.fishZone.style.width = `${Math.round(barWidth * 100)}%`;
    this.fishProgressFill.style.width = '34%';
    this.syncFishingDom();
    this.emitFishingVisual(this.buildVisualSnapshot(this.fishing, 'draw_rod', 0, 0, now));
    this.ensureLoop();
  }

  endFishing(reason: 'caught' | 'escaped' | 'canceled', fishName?: string, xp?: number): void {
    if (reason === 'canceled') {
      this.hideFishing();
      return;
    }
    if (!this.fishing) return;
    const f = this.fishing;
    f.holding = false;
    this.fishReelBtn.classList.remove('is-holding');
    this.fishIcon.classList.remove('fish-mystery');

    // Run the visible catch leap -> put in bag outro animation right on the hero!
    f.phase = 'outro';
    f.outroOutcome = reason;
    f.outroStartedAt = performance.now();
    f.outroFishName = fishName ?? f.session.fishName;
    f.outroXp = xp ?? 0;
    f.bagStowSfxPlayed = false;
    f.breachStartedAt = 0;

    if (reason === 'caught') {
      this.fishStatus.textContent = `Caught ${f.outroFishName}! Putting in bag...`;
      this.fishStatus.className = 'fish-mg-status caught';
      this.fishProgressFill.style.width = '100%';
      audio.playSplash();
      this.emitFishingVisual(this.buildVisualSnapshot(f, 'catch_leap', 0, 0, f.outroStartedAt));
    } else {
      this.fishStatus.textContent = 'The fish slipped away!';
      this.fishStatus.className = 'fish-mg-status escaped';
      this.fishProgressFill.style.width = '0%';
      this.emitFishingVisual(this.buildVisualSnapshot(f, 'escaped', 0, 0, f.outroStartedAt));
    }
    this.fishReelBtn.hidden = true;
    this.fishRecastBtn.hidden = false;
    this.ensureLoop();
  }

  hideFishing(): void {
    this.fishing = null;
    this.fishRoot.hidden = true;
    this.fishReelBtn.classList.remove('is-holding');
    this.emitFishingVisual(null);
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

  private buildVisualSnapshot(
    f: FishingRuntime,
    phase: FishingAnimPhase,
    phaseProgress: number,
    teaseNibble: number,
    nowMs: number
  ): FishingVisualSnapshot {
    const inZone = f.fishPos >= f.barPos - 0.025 && f.fishPos <= f.barPos + f.barWidth + 0.025;
    let breachArc = 0;
    if (phase === 'reeling' && f.breachStartedAt > 0) {
      const bt = (nowMs - f.breachStartedAt) / Math.max(1, f.breachDurationMs);
      if (bt >= 0 && bt < 1) {
        breachArc = Math.sin(bt * Math.PI);
      } else {
        f.breachStartedAt = 0;
      }
    }
    return {
      sessionId: f.session.sessionId,
      nodeId: f.session.nodeId,
      phase,
      phaseProgress: Math.max(0, Math.min(1, phaseProgress)),
      catchProgress: f.progress,
      reelSpeed: f.reelSpeed,
      reelCrankRad: f.reelCrankRad,
      tension: f.tension,
      holding: f.holding,
      inZone,
      fishSurging: f.fishSurging,
      fishLateral: (f.fishPos - 0.5) * 2,
      breachArc,
      breachFlip: f.breachFlip,
      fishTemplateId: f.session.fishTemplateId,
      fishName: f.outroFishName ?? f.session.fishName,
      fishProfile: f.fishProfile,
      toolStyle: f.toolStyle,
      toolTemplateId: f.session.toolTemplateId,
      toolName: f.session.toolName,
      toolMatched: f.session.toolMatched,
      poleTier: f.session.poleTier,
      targetX: f.targetX,
      targetY: f.targetY,
      teaseNibble,
      reelPaceLabel: f.paceLabel
    };
  }

  private ensureLoop(): void {
    if (this.rafId !== null) return;
    this.lastFrameMs = performance.now();
    const step = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.004, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      this.tick(now, dtSec);
      if (this.isFishingLoopNeeded() || this.woodcut !== null) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(step);
  }

  private stopLoopIfIdle(): void {
    if (!this.isFishingLoopNeeded() && this.woodcut === null && this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick(now: number, dtSec: number): void {
    if (this.fishing && this.fishing.phase !== 'result') {
      const f = this.fishing;
      if (f.phase === 'waiting') {
        const elapsed = now - f.startedAt;
        if (elapsed >= f.effectiveBiteDelayMs) {
          f.phase = 'reeling';
          f.reelStartedAt = now;
          f.tension = 0.85;
          f.reelSpeed = 0.65;
          this.fishReelBtn.disabled = false;
          const strikePrompt =
            f.toolStyle === 'net'
              ? '! NET FULL ! Hold to haul it in!'
              : f.toolStyle === 'spear'
                ? '! SPEARED ! Hold to wrestle it up!'
                : f.toolStyle === 'harpoon'
                  ? '! HARPOONED ! Hold to heave the rope!'
                  : f.toolStyle === 'fly_rod'
                    ? '! SURFACE STRIKE ! Hold to strip line!'
                    : '! BITE ! Hold REEL to haul it in!';
          this.fishStatus.textContent = strikePrompt;
          this.fishStatus.className = 'fish-mg-status reeling';
          audio.playFishBite();
          this.emitFishingVisual(this.buildVisualSnapshot(f, 'bite', 0, 0, now));
        } else {
          const intro = resolveFishingIntroPhase(elapsed, f.effectiveBiteDelayMs, f.session.fishTemplateId);
          if (intro.phase !== f.lastIntroStage) {
            f.lastIntroStage = intro.phase;
            this.fishStatus.textContent = getFishingIntroStatusText(intro.phase, f.toolStyle);
            if (intro.phase === 'bait') {
              audio.playBaitHook();
            } else if (intro.phase === 'cast_back' && f.toolStyle === 'fly_rod') {
              audio.playFlyWhip();
            } else if (intro.phase === 'cast_fwd') {
              if (f.toolStyle === 'net') audio.playNetThrow();
              else if (f.toolStyle === 'fly_rod') audio.playFlyWhip();
              else if (f.toolStyle === 'spear') audio.playSpearPlunge();
              else if (f.toolStyle === 'harpoon') audio.playHarpoonLaunch();
              else audio.playRodCast();
            } else if (intro.phase === 'wait') {
              audio.playSplash();
            }
          }
          this.emitFishingVisual(
            this.buildVisualSnapshot(f, intro.phase, intro.phaseProgress, intro.teaseNibble, now)
          );
        }
      } else if (f.phase === 'reeling') {
        const diff = f.session.difficulty; // 0.28..0.92
        const reelElapsed = now - f.reelStartedAt;
        const prof = f.fishProfile;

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

        // 2. Species-shaped Fish AI swimming pattern (nibblers hop, sweepers glide wide, lungers pause & dart!)
        if (now >= f.fishNextRetargetAt) {
          const isBurst = Math.random() < 0.3 + diff * 0.22 + (prof.fightStyle === 'lunger' ? 0.14 : 0);
          const isCalm = !isBurst && Math.random() < (prof.fightStyle === 'sweeper' ? 0.56 : 0.4);
          f.fishBurstMult = isBurst
            ? prof.fightStyle === 'lunger' || prof.fightStyle === 'volcanic_thrasher'
              ? 1.65
              : 1.45
            : isCalm
              ? 0.55
              : 1.0;
          const spanScale = prof.fightStyle === 'nibbler' ? 0.72 : prof.fightStyle === 'sweeper' ? 1.24 : 1.0;
          const span = (0.2 + diff * 0.48) * spanScale * (isBurst ? 1.18 : isCalm ? 0.68 : 1.0);
          const nextTarget = Math.max(0.06, Math.min(0.94, f.fishPos + (Math.random() * 2 - 1) * span));
          f.fishTarget = nextTarget;
          const rhythmMs =
            prof.fightStyle === 'nibbler'
              ? 760
              : prof.fightStyle === 'sweeper'
                ? 1350
                : isBurst
                  ? 660
                  : isCalm
                    ? 1280
                    : 1020;
          f.fishNextRetargetAt = now + Math.max(360, rhythmMs - diff * 390 + Math.random() * 420);
        }
        const baseFishSpeed = (0.22 + diff * 0.42) * f.fishBurstMult;
        const fishDelta = f.fishTarget - f.fishPos;
        const stepDist = baseFishSpeed * dtSec;
        if (Math.abs(fishDelta) <= stepDist) {
          f.fishPos = f.fishTarget;
          f.fishSpeedNorm = Math.max(0.12, f.fishSpeedNorm * 0.85);
        } else {
          f.fishPos += Math.sign(fishDelta) * stepDist;
          f.fishSpeedNorm = Math.min(1, baseFishSpeed / 0.85);
        }

        // Trigger acrobatic mid-reel breach leaps for jumper species (Brook Trout, Starlight Salmon, Koi, etc.)!
        if (
          reelElapsed > 650 &&
          f.breachStartedAt === 0 &&
          prof.breachChancePerSec > 0 &&
          Math.random() < prof.breachChancePerSec * dtSec
        ) {
          f.breachStartedAt = now;
          f.breachDurationMs = 520 + Math.round(prof.breachHeight * 140);
          f.breachFlip = Math.random() < 0.5 ? 1 : -1;
          audio.playFishBreach();
        }

        // 3. Check catch-zone overlap & dynamic varying-speed reeling feel!
        const inZone = f.fishPos >= f.barPos - 0.025 && f.fishPos <= f.barPos + f.barWidth + 0.025;
        const reelFeel = computeDynamicReelFeel({
          holding: f.holding,
          inZone,
          fishSpeedNorm: f.fishSpeedNorm,
          progress: f.progress,
          difficulty: diff,
          wavePhase: reelElapsed / (420 / Math.max(0.7, prof.thrashFreq * 0.8)),
          toolStyle: f.toolStyle,
          fishTemplateId: f.session.fishTemplateId
        });
        f.reelSpeed = reelFeel.reelSpeed;
        f.tension = reelFeel.tension;
        f.fishSurging = reelFeel.fishSurging;
        f.paceLabel = reelFeel.paceLabel;
        f.reelCrankRad += f.reelSpeed * dtSec * 14.5;

        f.totalReelMs += dtSec * 1000;
        const graceActive = reelElapsed < 650;
        if (inZone) {
          f.inZoneMs += dtSec * 1000;
          const gainRate = 0.28 + f.reelSpeed * 0.085;
          f.progress = Math.min(1, f.progress + gainRate * dtSec);
          const tickIntervalMs = Math.max(95, Math.round(285 - f.reelSpeed * 130));
          if (now - f.lastTickSfxAt >= tickIntervalMs) {
            f.lastTickSfxAt = now;
            audio.playReelTick(f.progress, f.reelSpeed);
          }
        } else if (!graceActive) {
          const drainRate = 0.11 + diff * 0.09;
          f.progress = Math.max(0, f.progress - drainRate * dtSec);
        }

        const isBiteJolt = reelElapsed < FISHING_TIMING.biteJoltMs;
        if (!isBiteJolt) {
          const prefix =
            f.toolStyle === 'net'
              ? '! NETTED !'
              : f.toolStyle === 'spear'
                ? '! SPEARED !'
                : f.toolStyle === 'harpoon'
                  ? '! HOOKED !'
                  : '! FISH ON !';
          this.fishStatus.textContent = `${prefix} ${f.paceLabel}`;
          this.fishStatus.className = f.fishSurging
            ? 'fish-mg-status surging'
            : f.reelSpeed >= 1.0
              ? 'fish-mg-status fast-reel'
              : 'fish-mg-status reeling';
        }

        this.fishZone.classList.toggle('in-zone', inZone);
        this.syncFishingDom();
        this.emitFishingVisual(
          this.buildVisualSnapshot(
            f,
            isBiteJolt ? 'bite' : 'reeling',
            isBiteJolt ? reelElapsed / FISHING_TIMING.biteJoltMs : f.progress,
            0,
            now
          )
        );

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
      } else if (f.phase === 'outro' && f.outroOutcome) {
        const outro = resolveFishingOutroPhase(now - f.outroStartedAt, f.outroOutcome);
        if (outro.phase === 'bag_stow' && !f.bagStowSfxPlayed) {
          f.bagStowSfxPlayed = true;
          audio.playBagStow();
        }
        if (outro.done) {
          f.phase = 'result';
          if (f.outroOutcome === 'caught') {
            this.fishStatus.textContent = `Caught ${f.outroFishName ?? f.session.fishName}! (+${f.outroXp ?? 0} XP)`;
            this.fishStatus.className = 'fish-mg-status caught';
          }
          this.emitFishingVisual(null);
          this.stopLoopIfIdle();
        } else {
          this.emitFishingVisual(this.buildVisualSnapshot(f, outro.phase, outro.phaseProgress, 0, now));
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
