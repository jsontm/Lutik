import type { PlayerState } from '@lutik/shared';

interface MistWisp {
  xFrac: number;
  yFrac: number;
  speed: number;
  widthFrac: number;
  phase: number;
}

interface DawnSpray {
  xFrac: number;
  yFrac: number;
  speedX: number;
  speedY: number;
  phase: number;
  size: number;
}

const MIST_WISPS: MistWisp[] = Array.from({ length: 7 }, (_, i) => ({
  xFrac: ((i * 19 + 7) % 100) / 100,
  yFrac: 0.14 + (i % 4) * 0.19,
  speed: 0.012 + (i % 3) * 0.006,
  widthFrac: 0.24 + (i % 3) * 0.08,
  phase: i * 1.15
}));

const DAWN_SPRAY: DawnSpray[] = Array.from({ length: 20 }, (_, i) => ({
  xFrac: (((i * 61) % 92) + 4) / 100,
  yFrac: (((i * 37) % 72) + 8) / 100,
  speedX: 0.01 + (i % 4) * 0.004,
  speedY: -0.008 - (i % 3) * 0.004,
  phase: i * 0.84,
  size: i % 3 === 0 ? 3 : 2
}));

interface PrologueBeat {
  kicker: string;
  title: string;
  body: string;
  buttonLabel: string;
}

export interface StarfallIntroElements {
  overlay: HTMLElement;
  canvas: HTMLCanvasElement;
  eyelidTop: HTMLElement;
  eyelidBottom: HTMLElement;
  card: HTMLElement;
  flavorEl: HTMLElement;
  beginBtn: HTMLButtonElement;
  skipBtn: HTMLButtonElement;
}

/**
 * Grounded 2-beat Starfall shipwreck prologue rendered transparently over the
 * LIVE pixel-art Starfall Landing world (showing the actual beached Dawnrunner
 * hull, surf wreckage, and your newly-created hero on the shore).
 */
export class StarfallIntroOverlay {
  private readonly els: StarfallIntroElements;
  private readonly onDismiss?: () => void;
  private readonly kickerEl: HTMLElement | null;
  private readonly titleEl: HTMLElement | null;
  private readonly stepEl: HTMLElement | null;

  private active = false;
  private dismissing = false;
  private cardRevealed = false;
  private beatIdx = 0;
  private beats: PrologueBeat[] = [];
  private startMs = 0;
  private rafId: number | null = null;
  private dismissTimer: ReturnType<typeof setTimeout> | null = null;
  private resizeHandler: (() => void) | null = null;
  private keyHandler: ((ev: KeyboardEvent) => void) | null = null;

  constructor(els: StarfallIntroElements, onDismiss?: () => void) {
    this.els = els;
    this.onDismiss = onDismiss;
    this.kickerEl = els.card.querySelector('.starfall-intro-kicker-text');
    this.titleEl = els.card.querySelector('.starfall-intro-title');
    this.stepEl = els.card.querySelector('.starfall-intro-step');

    this.els.overlay.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
    });

    this.els.beginBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.advanceOrDismiss();
    });

    this.els.skipBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.dismiss();
    });
  }

  public isActive(): boolean {
    return this.active;
  }

  public show(player: PlayerState): void {
    this.hideImmediate();

    const heroName = player.name || 'Adventurer';

    const wreckLine =
      player.classId === 'ranger'
        ? `${heroName} booked passage aboard the Valenhold packet sloop Dawnrunner to join the Heartland Rangers, until a sudden violet-lit squall drove the ship onto Starfall’s outer reef before dawn. Your quiver sank with the hull — leaving only a salt-worn cedar bow washed up beside the wreckage.`
        : player.classId === 'wizard'
          ? `${heroName} booked passage aboard the Valenhold packet sloop Dawnrunner to study beneath the Arcane Spire, until an unnatural violet squall drove the ship onto Starfall’s outer reef before dawn. Your satchel sank with the hull — leaving only a weathered ash rod washed up beside the wreckage.`
          : `${heroName} booked passage aboard the Valenhold packet sloop Dawnrunner to swear into Valenhold’s Guild, until a freak violet-lit squall drove the ship onto Starfall’s outer reef before dawn. Your sea chest sank with the hull — leaving only a splintered oak spar washed up beside the wreckage.`;

    this.beats = [
      {
        kicker: 'Prologue • Sapphire Strait',
        title: 'The Wreck of the Dawnrunner',
        body: wreckLine,
        buttonLabel: 'Continue →'
      },
      {
        kicker: 'Starfall Landing • Dawn',
        title: 'Lanterns Up the Cove',
        body: 'Woodsmoke curls from a coastal watchhouse just east of the wreckage, where Elder Lyra waves a storm lantern toward the beach. Gather your bearings and head up the shore path to find passage to Valenhold.',
        buttonLabel: 'Head Ashore →'
      }
    ];
    this.beatIdx = 0;
    this.applyBeat(0);

    this.active = true;
    this.dismissing = false;
    this.cardRevealed = false;
    this.startMs = 0;

    document.body.classList.add('starfall-intro-active');
    this.els.overlay.classList.remove('is-fading-out');
    this.els.card.classList.remove('is-visible');
    this.els.eyelidTop.style.transition = 'none';
    this.els.eyelidBottom.style.transition = 'none';
    this.els.eyelidTop.style.transform = 'translateY(0%)';
    this.els.eyelidBottom.style.transform = 'translateY(0%)';
    this.els.overlay.hidden = false;

    this.syncCanvasSize();

    this.resizeHandler = () => this.syncCanvasSize();
    window.addEventListener('resize', this.resizeHandler);

    this.keyHandler = (ev: KeyboardEvent) => {
      if (!this.active) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        this.dismiss();
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        if (this.cardRevealed) {
          this.advanceOrDismiss();
        } else {
          this.startMs = performance.now() - 1200;
        }
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    requestAnimationFrame(() => {
      if (!this.active) return;
      this.els.eyelidTop.style.transition = 'transform 1.05s cubic-bezier(0.22, 1, 0.36, 1)';
      this.els.eyelidBottom.style.transition = 'transform 1.05s cubic-bezier(0.22, 1, 0.36, 1)';
      this.rafId = requestAnimationFrame((ts) => this.renderLoop(ts));
    });
  }

  private applyBeat(idx: number): void {
    const beat = this.beats[idx];
    if (!beat) return;
    if (this.kickerEl) this.kickerEl.textContent = beat.kicker;
    if (this.titleEl) this.titleEl.textContent = beat.title;
    if (this.stepEl) this.stepEl.textContent = `${idx + 1} / ${this.beats.length}`;
    this.els.flavorEl.textContent = beat.body;
    this.els.beginBtn.textContent = beat.buttonLabel;
  }

  private advanceOrDismiss(): void {
    if (!this.active || this.dismissing) return;
    if (this.beatIdx + 1 < this.beats.length) {
      this.beatIdx += 1;
      this.applyBeat(this.beatIdx);
      return;
    }
    this.dismiss();
  }

  public dismiss(): void {
    if (!this.active || this.dismissing) return;
    this.dismissing = true;
    document.body.classList.remove('starfall-intro-active');
    this.els.overlay.classList.add('is-fading-out');
    this.detachListeners();

    this.dismissTimer = setTimeout(() => {
      this.hideImmediate();
      this.onDismiss?.();
    }, 380);
  }

  public hideImmediate(): void {
    this.active = false;
    this.dismissing = false;
    this.cardRevealed = false;
    document.body.classList.remove('starfall-intro-active');
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.dismissTimer !== null) {
      clearTimeout(this.dismissTimer);
      this.dismissTimer = null;
    }
    this.detachListeners();
    this.els.overlay.hidden = true;
    this.els.overlay.classList.remove('is-fading-out');
    this.els.card.classList.remove('is-visible');
  }

  private detachListeners(): void {
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = null;
    }
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
  }

  private syncCanvasSize(): void {
    const vw = Math.max(320, window.innerWidth || 800);
    const vh = Math.max(220, window.innerHeight || 480);
    const logicalW = Math.min(1280, Math.round(vw));
    const logicalH = Math.min(760, Math.round(vh));
    if (this.els.canvas.width !== logicalW || this.els.canvas.height !== logicalH) {
      this.els.canvas.width = logicalW;
      this.els.canvas.height = logicalH;
    }
  }

  private renderLoop(ts: number): void {
    if (!this.active) return;
    if (!this.startMs) this.startMs = ts;
    const elapsed = Math.max(0, (ts - this.startMs) / 1000);

    this.drawAtmosphericVeil(elapsed);

    if (elapsed < 0.25) {
      this.els.eyelidTop.style.transform = 'translateY(-10%)';
      this.els.eyelidBottom.style.transform = 'translateY(10%)';
    } else {
      // Smoothly open straight onto the real live pixel-art shipwreck cove
      this.els.eyelidTop.style.transform = 'translateY(-118%)';
      this.els.eyelidBottom.style.transform = 'translateY(118%)';
    }

    if (elapsed >= 0.85 && !this.cardRevealed) {
      this.cardRevealed = true;
      this.els.card.classList.add('is-visible');
    }

    this.rafId = requestAnimationFrame((nextTs) => this.renderLoop(nextTs));
  }

  /**
   * Renders ONLY a subtle translucent coastal dawn atmosphere (fading storm-edge
   * vignette, warm eastern sunrise rays, and drifting sea mist) over the live
   * game world underneath — never obscuring the real pixel-art beach or hero.
   */
  private drawAtmosphericVeil(elapsed: number): void {
    const ctx = this.els.canvas.getContext('2d');
    if (!ctx) return;

    const W = this.els.canvas.width;
    const H = this.els.canvas.height;
    ctx.clearRect(0, 0, W, H);

    const dawnClear = Math.min(1, elapsed / 2.2);

    // 1. Subtle fading violet-indigo post-storm edge vignette framing the live world
    const outerVig = ctx.createRadialGradient(
      W * 0.48,
      H * 0.44,
      Math.min(W, H) * 0.22,
      W * 0.5,
      H * 0.5,
      Math.max(W, H) * 0.72
    );
    outerVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    outerVig.addColorStop(0.68, `rgba(14, 18, 34, ${(0.22 - dawnClear * 0.08).toFixed(2)})`);
    outerVig.addColorStop(1, `rgba(7, 9, 18, ${(0.64 - dawnClear * 0.16).toFixed(2)})`);
    ctx.fillStyle = outerVig;
    ctx.fillRect(0, 0, W, H);

    // 2. Warm golden sunrise wash streaming gently from the eastern horizon (Starfall Village side)
    const eastGlow = ctx.createRadialGradient(W * 0.92, H * 0.18, 12, W * 0.92, H * 0.18, Math.max(W, H) * 0.64);
    eastGlow.addColorStop(0, `rgba(254, 240, 138, ${(0.18 * dawnClear).toFixed(2)})`);
    eastGlow.addColorStop(0.45, `rgba(251, 191, 36, ${(0.08 * dawnClear).toFixed(2)})`);
    eastGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = eastGlow;
    ctx.fillRect(0, 0, W, H);

    // 3. Soft low-opacity coastal sea-mist wisps drifting inland
    for (const wisp of MIST_WISPS) {
      const x = (((wisp.xFrac + elapsed * wisp.speed) % 1.35) - 0.18) * W;
      const y = wisp.yFrac * H + Math.sin(elapsed * 0.7 + wisp.phase) * 8;
      const rw = wisp.widthFrac * W;
      const rh = Math.max(18, H * 0.055);
      const mistGrad = ctx.createRadialGradient(x, y, 2, x, y, rw * 0.5);
      mistGrad.addColorStop(0, `rgba(226, 232, 240, ${(0.075 - dawnClear * 0.025).toFixed(3)})`);
      mistGrad.addColorStop(1, 'rgba(226, 232, 240, 0)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(x - rw * 0.5, y - rh, rw, rh * 2);
    }

    // 4. Delicate sunlit sea-spray & morning pollen glints
    for (const p of DAWN_SPRAY) {
      const mx = (((p.xFrac + elapsed * p.speedX) % 1) + 1) % 1;
      const my = (((p.yFrac + elapsed * p.speedY) % 1) + 1) % 1;
      const alpha = (0.14 + 0.34 * ((Math.sin(elapsed * 2.6 + p.phase) + 1) * 0.5)) * dawnClear;
      ctx.fillStyle = `rgba(254, 243, 199, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(mx * W), Math.round(my * H), p.size, p.size);
    }
  }
}
