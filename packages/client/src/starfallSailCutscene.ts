import type { PlayerState } from '@lutik/shared';
import { audio } from './audio';
import { equipmentMapToAppearance, getCharacterSprite } from './characterSprites';
import { renderNpcSprite48 } from './sprites';

export type SailSceneMode = 'depart' | 'strait' | 'arrive';
export type SailBeatId = 'act1_cast_off' | 'act2_sapphire_strait' | 'act3_valenhold_dock';
export type SailReplyId = 'eager' | 'grateful';

export interface SailChoiceDef {
  id: SailReplyId;
  hotkey: '1' | '2';
  label: string;
}

export interface SailBeatView {
  id: SailBeatId;
  sceneMode: SailSceneMode;
  sceneBadge: string;
  speakerName: string;
  speakerRole: string;
  stepLabel: string;
  body: string;
  choices?: SailChoiceDef[];
  buttonLabel?: string;
}

export interface StarfallSailCutsceneElements {
  overlay: HTMLElement;
  canvas: HTMLCanvasElement;
  card: HTMLElement;
  kickerEl: HTMLElement;
  titleEl: HTMLElement;
  subEl: HTMLElement;
  nextBtn: HTMLButtonElement;
  skipBtn: HTMLButtonElement;
}

interface Seabird {
  baseX: number;
  yFrac: number;
  speed: number;
  phase: number;
}

interface CloudSpec {
  baseX: number;
  yFrac: number;
  w: number;
  h: number;
  speed: number;
}

const SEABIRDS: Seabird[] = [
  { baseX: 0.24, yFrac: 0.16, speed: 0.036, phase: 0.4 },
  { baseX: 0.45, yFrac: 0.12, speed: 0.031, phase: 1.9 },
  { baseX: 0.68, yFrac: 0.20, speed: 0.044, phase: 3.1 },
  { baseX: 0.84, yFrac: 0.14, speed: 0.035, phase: 4.8 },
  { baseX: 0.56, yFrac: 0.25, speed: 0.028, phase: 2.4 }
];

const DAWN_CLOUDS: CloudSpec[] = [
  { baseX: 0.08, yFrac: 0.13, w: 68, h: 14, speed: 4.2 },
  { baseX: 0.44, yFrac: 0.09, w: 84, h: 17, speed: 3.1 },
  { baseX: 0.76, yFrac: 0.18, w: 62, h: 13, speed: 5.0 },
  { baseX: 0.28, yFrac: 0.24, w: 48, h: 11, speed: 6.2 }
];

function getClassDestinationLine(classId: PlayerState['classId']): string {
  if (classId === 'wizard') {
    return "Archmage Selene's Sapphire Spire is lit bright—looks like she's expecting a promising mage.";
  }
  if (classId === 'ranger') {
    return "Watch Captain's archers on the eastern tower will spot a sharp-eyed Ranger before we even tie off.";
  }
  return "The Knight's Fortress banners are flying high—Valenhold's Guild halls are ready for a fresh blade.";
}

/**
 * Pure dialogue builder for every beat in the interactive Starfall Isle → Valenhold Haven voyage sequence.
 * Exported so unit tests can verify class tailoring, branching continuity, and step progression directly.
 */
export function buildStarfallSailBeat(
  beatId: SailBeatId,
  player: Pick<PlayerState, 'name' | 'classId'>,
  replyChoice: SailReplyId
): SailBeatView {
  const heroName = player.name?.trim() || 'Adventurer';

  switch (beatId) {
    case 'act1_cast_off':
      return {
        id: 'act1_cast_off',
        sceneMode: 'depart',
        sceneBadge: 'Act I • Casting Off from Starfall Isle',
        speakerName: 'Harbormaster Voss',
        speakerRole: 'Master of the Valenhold Caravel',
        stepLabel: '1 / 3',
        body: `Lines cast, ${heroName}! Take one last look at Starfall Isle—days ago you washed up on that beach with salt in your boots and nothing to your name. Now look at you: forged weapon at your side, pack stocked, and King Pinch's shell cracked wide open!`,
        choices: [
          {
            id: 'eager',
            hotkey: '1',
            label: "Starfall gave me my footing—I'm ready to see what Valenhold Haven holds."
          },
          {
            id: 'grateful',
            hotkey: '2',
            label: "Couldn't have made it without Lyra, Maren, and the island crew. Thanks, Voss."
          }
        ]
      };

    case 'act2_sapphire_strait':
      return {
        id: 'act2_sapphire_strait',
        sceneMode: 'strait',
        sceneBadge: 'Act II • Crossing the Sapphire Strait',
        speakerName: 'Harbormaster Voss',
        speakerRole: 'Master of the Valenhold Caravel',
        stepLabel: '2 / 3',
        body:
          replyChoice === 'grateful'
            ? `Hah—good heart on you, ${heroName}! I'll pass your thanks back to Lyra and Maren next tide. Look east through the mist: Mirrorlake Bay — and beyond the harbor road, the stone battlements of Valenhold Haven! ${getClassDestinationLine(player.classId)}`
            : `That's the fire! Look east past the lighthouse beacon: Mirrorlake Bay — and just inland, the stone towers of Valenhold Haven, crown of the Heartland Valleys! ${getClassDestinationLine(player.classId)}`,
        buttonLabel: 'Approach Mirrorlake Harbor →'
      };

    case 'act3_valenhold_dock':
      return {
        id: 'act3_valenhold_dock',
        sceneMode: 'arrive',
        sceneBadge: 'Act III • Mirrorlake Harbor Pier',
        speakerName: 'Harbormaster Voss',
        speakerRole: 'Master of the Valenhold Caravel',
        stepLabel: '3 / 3',
        body: `Easy on the rudder... mooring lines fast to Mirrorlake Pier! Follow the harbor road straight east through the West Gate to reach Valenhold Haven — the Royal Bank, Grand Exchange, Orin's Forge, and Quartermaster Bram await inside the castle walls. Step ashore, ${heroName}—Lutik is yours!`,
        buttonLabel: 'Step Ashore at Mirrorlake Harbor →'
      };
  }
}

/**
 * Computes crisp 1:1 square-pixel logical dimensions for the dedicated voyage stage
 * so the maritime diorama fills the exact unobstructed space above the dialogue dock
 * without vertical stretching or clipping on any phone or desktop aspect ratio.
 */
export function computeSailStageResolution(stageW: number, stageH: number): { width: number; height: number } {
  const w = Math.max(240, Math.round(stageW));
  const h = Math.max(150, Math.round(stageH));
  const maxScaleForW = w / 230;
  const maxScaleForH = h / 172;
  const idealScale = w >= 900 && h >= 420 ? 2.2 : 1.75;
  const scale = Math.max(1.15, Math.min(2.6, idealScale, maxScaleForW, maxScaleForH));
  return {
    width: Math.max(210, Math.round(w / scale)),
    height: Math.max(150, Math.round(h / scale))
  };
}

export class StarfallSailCutsceneOverlay {
  private readonly els: StarfallSailCutsceneElements;
  private readonly onComplete?: () => void;

  private readonly stageEl: HTMLElement | null;
  private readonly sceneBadgeEl: HTMLElement | null;
  private readonly sceneTextEl: HTMLElement | null;
  private readonly stepEl: HTMLElement | null;
  private readonly choicesEl: HTMLElement | null;
  private readonly actionsEl: HTMLElement | null;
  private readonly portraitCanvas: HTMLCanvasElement | null;
  private readonly toggleTextBtn: HTMLButtonElement | null;

  private active = false;
  private dismissing = false;
  private textHidden = false;
  private playerRef: PlayerState | null = null;
  private currentBeatId: SailBeatId = 'act1_cast_off';
  private sceneMode: SailSceneMode = 'depart';
  private replyChoice: SailReplyId = 'eager';
  private sceneEnteredAtMs = 0;
  private startMs = 0;
  private rafId: number | null = null;
  private dismissTimer: ReturnType<typeof setTimeout> | null = null;

  private heroDeckSprite: HTMLCanvasElement | null = null;
  private vossIdle0: HTMLCanvasElement | null = null;
  private vossIdle1: HTMLCanvasElement | null = null;
  private resizeHandler: (() => void) | null = null;
  private stageResizeObserver: ResizeObserver | null = null;
  private keyHandler: ((ev: KeyboardEvent) => void) | null = null;

  constructor(els: StarfallSailCutsceneElements, onComplete?: () => void) {
    this.els = els;
    this.onComplete = onComplete;

    this.stageEl = els.overlay.querySelector<HTMLElement>('#starfall-sail-stage');
    this.sceneBadgeEl = els.overlay.querySelector<HTMLElement>('#starfall-sail-scene-badge');
    this.sceneTextEl = els.overlay.querySelector<HTMLElement>('#starfall-sail-scene-badge .starfall-intro-scene-text');
    this.stepEl = els.overlay.querySelector<HTMLElement>('#starfall-sail-step');
    this.choicesEl = els.overlay.querySelector<HTMLElement>('#starfall-sail-choices');
    this.actionsEl = els.overlay.querySelector<HTMLElement>('.starfall-intro-actions');
    this.portraitCanvas = els.overlay.querySelector<HTMLCanvasElement>('#starfall-sail-portrait');
    this.toggleTextBtn = els.overlay.querySelector<HTMLButtonElement>('#btn-starfall-sail-toggle-text');

    this.els.overlay.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
    });

    this.stageEl?.addEventListener('click', (ev) => {
      if (!this.active || this.dismissing || !this.textHidden) return;
      ev.stopPropagation();
      this.setTextHidden(false);
    });

    this.toggleTextBtn?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.setTextHidden(!this.textHidden);
    });

    this.els.nextBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.advance();
    });

    this.els.skipBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.dismiss();
    });
  }

  public isActive(): boolean {
    return this.active;
  }

  public getCurrentBeatId(): SailBeatId {
    return this.currentBeatId;
  }

  public isTextHidden(): boolean {
    return this.textHidden;
  }

  public setTextHidden(hidden: boolean): void {
    this.textHidden = hidden;
    this.els.overlay.classList.toggle('is-text-hidden', hidden);
    if (this.toggleTextBtn) {
      this.toggleTextBtn.setAttribute('aria-pressed', hidden ? 'true' : 'false');
      this.toggleTextBtn.textContent = hidden ? 'Show Text' : 'Hide Text';
    }
    this.syncCanvasSize();
  }

  public show(player: PlayerState): void {
    this.hideImmediate();

    this.playerRef = player;
    this.replyChoice = 'eager';
    this.prepareSprites(player);

    this.active = true;
    this.dismissing = false;
    this.startMs = 0;
    this.sceneEnteredAtMs = performance.now();

    document.body.classList.add('starfall-sail-active');
    this.els.overlay.classList.remove('is-fading-out');
    this.els.overlay.hidden = false;
    this.setTextHidden(false);
    this.els.card.classList.add('is-visible');

    this.applyBeat('act1_cast_off');
    this.syncCanvasSize();
    this.drawScene(0, 0);

    this.resizeHandler = () => this.syncCanvasSize();
    window.addEventListener('resize', this.resizeHandler);
    if (this.stageEl && typeof ResizeObserver !== 'undefined') {
      this.stageResizeObserver = new ResizeObserver(() => this.syncCanvasSize());
      this.stageResizeObserver.observe(this.stageEl);
    }

    this.keyHandler = (ev: KeyboardEvent) => {
      if (!this.active || this.dismissing) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        this.dismiss();
        return;
      }
      if (ev.key === 'h' || ev.key === 'H') {
        ev.preventDefault();
        this.setTextHidden(!this.textHidden);
        return;
      }
      if (this.currentBeatId === 'act1_cast_off') {
        if (ev.key === '1') {
          ev.preventDefault();
          this.selectChoice('eager');
          return;
        }
        if (ev.key === '2') {
          ev.preventDefault();
          this.selectChoice('grateful');
          return;
        }
      }
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        if (this.textHidden) {
          this.setTextHidden(false);
          return;
        }
        if (this.currentBeatId === 'act1_cast_off') {
          this.selectChoice('eager');
        } else {
          this.advance();
        }
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    try {
      audio.playSplash();
    } catch {
      // ignore audio errors in headless environments
    }

    this.rafId = requestAnimationFrame((ts) => this.renderLoop(ts));
  }

  public selectChoice(choiceId: SailReplyId): void {
    if (!this.active || this.dismissing || this.currentBeatId !== 'act1_cast_off') return;
    this.replyChoice = choiceId;
    try {
      audio.playDialogueBlip(520);
    } catch {
      // ignore audio context errors
    }
    this.applyBeat('act2_sapphire_strait');
  }

  public advance(): void {
    if (!this.active || this.dismissing) return;
    if (this.currentBeatId === 'act1_cast_off') {
      this.selectChoice('eager');
      return;
    }
    if (this.currentBeatId === 'act2_sapphire_strait') {
      try {
        audio.playDialogueBlip(580);
        audio.playSplash();
      } catch {
        // ignore audio errors
      }
      this.applyBeat('act3_valenhold_dock');
      return;
    }
    try {
      audio.playLevelUp();
    } catch {
      // ignore audio errors
    }
    this.dismiss();
  }

  public dismiss(): void {
    if (!this.active || this.dismissing) return;
    this.dismissing = true;
    document.body.classList.remove('starfall-sail-active');
    this.els.card.classList.remove('is-visible');
    this.els.overlay.classList.add('is-fading-out');
    this.detachListeners();

    this.dismissTimer = setTimeout(() => {
      this.hideImmediate();
      this.onComplete?.();
    }, 420);
  }

  public hideImmediate(): void {
    this.active = false;
    this.dismissing = false;
    this.textHidden = false;
    document.body.classList.remove('starfall-sail-active');
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.dismissTimer !== null) {
      clearTimeout(this.dismissTimer);
      this.dismissTimer = null;
    }
    this.detachListeners();
    this.els.card.classList.remove('is-visible');
    this.els.overlay.hidden = true;
    this.els.overlay.classList.remove('is-fading-out', 'is-text-hidden');
    if (this.toggleTextBtn) {
      this.toggleTextBtn.setAttribute('aria-pressed', 'false');
      this.toggleTextBtn.textContent = 'Hide Text';
    }
    delete this.els.overlay.dataset.phase;
    delete this.els.overlay.dataset.scene;
  }

  private prepareSprites(player: PlayerState): void {
    try {
      const appearance = equipmentMapToAppearance(player.equipment);
      this.heroDeckSprite = getCharacterSprite(
        player.classId,
        'idle',
        appearance,
        player.cosmetics,
        14,
        false,
        true
      );
    } catch {
      this.heroDeckSprite = null;
    }

    try {
      this.vossIdle0 = renderNpcSprite48('pq', 'idle0');
      this.vossIdle1 = renderNpcSprite48('pq', 'idle1');
    } catch {
      this.vossIdle0 = null;
      this.vossIdle1 = null;
    }
  }

  private applyBeat(beatId: SailBeatId): void {
    if (!this.playerRef) return;
    this.currentBeatId = beatId;
    const view = buildStarfallSailBeat(beatId, this.playerRef, this.replyChoice);
    this.sceneMode = view.sceneMode;
    this.sceneEnteredAtMs = performance.now();

    this.els.overlay.dataset.phase = view.sceneMode;
    this.els.overlay.dataset.scene = view.sceneMode;
    if (this.sceneTextEl) this.sceneTextEl.textContent = view.sceneBadge;
    if (this.sceneBadgeEl) this.sceneBadgeEl.classList.add('is-dawn');

    this.els.titleEl.textContent = view.speakerName;
    this.els.kickerEl.textContent = view.speakerRole;
    if (this.stepEl) this.stepEl.textContent = view.stepLabel;
    this.els.subEl.textContent = view.body;
    this.els.card.classList.add('is-visible');

    this.renderPortrait();

    if (view.choices && view.choices.length > 0 && this.choicesEl) {
      this.choicesEl.replaceChildren();
      for (const choice of view.choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'starfall-intro-choice-btn';
        btn.dataset.choiceId = choice.id;

        const keySpan = document.createElement('span');
        keySpan.className = 'starfall-intro-choice-key';
        keySpan.textContent = choice.hotkey;

        const textSpan = document.createElement('span');
        textSpan.className = 'starfall-intro-choice-label';
        textSpan.textContent = choice.label;

        btn.append(keySpan, textSpan);
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          this.selectChoice(choice.id);
        });
        this.choicesEl.appendChild(btn);
      }
      this.choicesEl.hidden = false;
      if (this.actionsEl) this.actionsEl.hidden = true;
    } else {
      if (this.choicesEl) {
        this.choicesEl.replaceChildren();
        this.choicesEl.hidden = true;
      }
      if (this.actionsEl) this.actionsEl.hidden = false;
      this.els.nextBtn.textContent = view.buttonLabel ?? 'Continue →';
    }

    // Re-sync stage dimensions after choice buttons/action button swap heights
    this.syncCanvasSize();
  }

  private renderPortrait(): void {
    const canvas = this.portraitCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    // Warm sunlit harbor sky backdrop inside Voss's portrait frame
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#225388');
    bg.addColorStop(0.55, '#599cd0');
    bg.addColorStop(1, '#f4cf8e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (this.vossIdle0) {
      // Crisp RPG bust crop tightly framing Voss's face, beard, cap & shoulders
      ctx.drawImage(this.vossIdle0, 11, 5, 26, 26, 1, 1, w - 2, h - 2);
    }
  }

  private detachListeners(): void {
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
      this.resizeHandler = null;
    }
    if (this.stageResizeObserver) {
      this.stageResizeObserver.disconnect();
      this.stageResizeObserver = null;
    }
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
  }

  private syncCanvasSize(): void {
    const stageW = this.stageEl?.clientWidth || window.innerWidth || 800;
    const stageH = this.stageEl?.clientHeight || window.innerHeight || 480;
    const { width: logicalW, height: logicalH } = computeSailStageResolution(stageW, stageH);
    if (this.els.canvas.width !== logicalW || this.els.canvas.height !== logicalH) {
      this.els.canvas.width = logicalW;
      this.els.canvas.height = logicalH;
    }
  }

  private renderLoop(ts: number): void {
    if (!this.active) return;
    if (!this.startMs) this.startMs = ts;
    const elapsed = Math.max(0, (ts - this.startMs) / 1000);
    const sceneElapsed = Math.max(0, (performance.now() - this.sceneEnteredAtMs) / 1000);

    this.drawScene(elapsed, sceneElapsed);
    this.rafId = requestAnimationFrame((nextTs) => this.renderLoop(nextTs));
  }

  private drawScene(t: number, sceneT: number): void {
    const ctx = this.els.canvas.getContext('2d');
    if (!ctx) return;

    const W = this.els.canvas.width;
    const H = this.els.canvas.height;
    ctx.imageSmoothingEnabled = false;

    const isTallPortrait = H > W * 1.15;
    const horizonY = Math.round(H * (isTallPortrait ? 0.50 : 0.46));
    const mode = this.sceneMode;

    // 1. Smooth Painterly Dawn / Morning Maritime Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 4);
    if (mode === 'depart') {
      skyGrad.addColorStop(0, '#163561');
      skyGrad.addColorStop(0.38, '#2d689e');
      skyGrad.addColorStop(0.72, '#86b8d8');
      skyGrad.addColorStop(0.90, '#e8be8c');
      skyGrad.addColorStop(1, '#f8dca2');
    } else if (mode === 'strait') {
      skyGrad.addColorStop(0, '#154378');
      skyGrad.addColorStop(0.42, '#347eb8');
      skyGrad.addColorStop(0.78, '#8ec9e8');
      skyGrad.addColorStop(1, '#fce6b0');
    } else {
      skyGrad.addColorStop(0, '#1a4c82');
      skyGrad.addColorStop(0.42, '#418bc7');
      skyGrad.addColorStop(0.78, '#a4d5ef');
      skyGrad.addColorStop(1, '#fde8b4');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, horizonY + 4);

    // Sun & layered warm golden crepuscular aura
    const sunX = Math.round(W * (mode === 'depart' ? 0.74 : mode === 'strait' ? 0.64 : 0.34));
    const sunY = Math.round(horizonY - Math.min(40, horizonY * (mode === 'depart' ? 0.34 : 0.44)));
    const glowR = Math.round(Math.min(W, H) * 0.44);
    const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, glowR);
    glow.addColorStop(0, 'rgba(255, 251, 224, 0.94)');
    glow.addColorStop(0.32, 'rgba(253, 224, 71, 0.34)');
    glow.addColorStop(0.7, 'rgba(251, 146, 60, 0.10)');
    glow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, horizonY + 12);

    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.max(8, Math.min(16, Math.round(horizonY * 0.11))), 0, Math.PI * 2);
    ctx.fill();

    // 2. Volumetric Sunlit 16-bit Pixel Clouds (cream crown, warm body, soft rose/slate underside!)
    for (const cloud of DAWN_CLOUDS) {
      const cx =
        ((((cloud.baseX * W + t * cloud.speed) % (W + cloud.w + 40)) + (W + cloud.w + 40)) % (W + cloud.w + 40)) -
        cloud.w -
        10;
      const cy = Math.max(14, Math.round(cloud.yFrac * horizonY * 1.9));
      const cw = cloud.w;
      const ch = cloud.h;
      const rx = Math.round(cx);
      ctx.fillStyle = mode === 'depart' ? 'rgba(181, 137, 134, 0.48)' : 'rgba(148, 179, 208, 0.42)';
      ctx.fillRect(rx + 4, cy + ch - 4, cw - 8, 4);
      ctx.fillRect(rx, cy + ch - 6, cw, 3);
      ctx.fillStyle = mode === 'depart' ? '#f7e5cf' : '#f5f0e4';
      ctx.fillRect(rx + 2, cy + ch - 8, cw - 4, 5);
      ctx.fillRect(rx + Math.round(cw * 0.16), cy + 2, Math.round(cw * 0.38), ch - 6);
      ctx.fillRect(rx + Math.round(cw * 0.46), cy, Math.round(cw * 0.34), ch - 4);
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(rx + Math.round(cw * 0.18), cy + 2, Math.round(cw * 0.3), 3);
      ctx.fillRect(rx + Math.round(cw * 0.48), cy, Math.round(cw * 0.28), 3);
    }

    // 3. Wheeling Coastal Seabirds
    for (const bird of SEABIRDS) {
      const bx = Math.round((((bird.baseX + t * bird.speed) % 1.18) - 0.09) * W);
      const by = Math.max(14, Math.round(bird.yFrac * horizonY * 1.85 + Math.sin(t * 3.4 + bird.phase) * 3));
      const wingUp = Math.sin(t * 7.8 + bird.phase) > 0;
      ctx.fillStyle = '#334155';
      ctx.fillRect(bx, by, 2, 1);
      ctx.fillStyle = '#fffbeb';
      ctx.fillRect(bx - 3, wingUp ? by - 2 : by + 1, 3, 1);
      ctx.fillRect(bx + 2, wingUp ? by - 2 : by + 1, 3, 1);
    }

    // 4. Distant Horizon Landmarks (Starfall Isle receding OR Grand Valenhold Haven Capital rising!)
    if (mode === 'depart') {
      const recedeX = -Math.min(28, Math.round(sceneT * 4.5));
      this.drawStarfallHorizon(ctx, W, horizonY, recedeX, t);
      // Faint silhouette of Valenhold's distant harbor & lighthouse beacon far east on horizon
      const farX = Math.round(W * 0.78);
      if (farX < W - 18) {
        ctx.fillStyle = 'rgba(42, 74, 108, 0.40)';
        ctx.fillRect(farX, horizonY - 8, 52, 8);
        ctx.fillRect(farX + 12, horizonY - 15, 11, 8);
        ctx.fillRect(farX + 30, horizonY - 19, 6, 12);
        const beaconOn = Math.sin(t * 4.2) > -0.2;
        if (beaconOn) {
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(farX + 32, horizonY - 20, 2, 2);
        }
      }
    } else if (mode === 'strait') {
      const approachScale = Math.min(1.04, 0.90 + sceneT * 0.03);
      this.drawValenholdCapitalSkyline(ctx, W, horizonY, approachScale, t, false);
    } else {
      this.drawValenholdCapitalSkyline(ctx, W, horizonY, 1.1, t, true);
    }

    // 5. Shimmering Sapphire Strait Ocean Swells + Golden Sun Reflection Path
    const railYBase = Math.round(H * (isTallPortrait ? 0.74 : 0.71));
    const seaGrad = ctx.createLinearGradient(0, horizonY, 0, railYBase + 16);
    seaGrad.addColorStop(0, '#186396');
    seaGrad.addColorStop(0.55, '#134f7a');
    seaGrad.addColorStop(1, '#0d395a');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // Sparkling golden sun-path across the water
    for (let i = 0; i < 12; i++) {
      const sy = horizonY + 3 + i * 5;
      if (sy > railYBase + 6) break;
      const sway = Math.round(Math.sin(t * 3.1 + i * 1.1) * 4);
      const sw = Math.max(8, Math.round(W * 0.11) - i * 1.3);
      ctx.fillStyle = i < 4 ? 'rgba(254, 243, 199, 0.52)' : 'rgba(253, 224, 71, 0.24)';
      ctx.fillRect(Math.round(sunX - sw / 2 + sway), sy, Math.round(sw), 2);
    }

    // Animated rolling wave crests (slows smoothly to gentle harbor ripples in Act III!)
    const waveSpeed = mode === 'arrive' ? Math.max(4, 16 - sceneT * 5) : mode === 'strait' ? 28 : 20;
    for (let row = 0; row < 10; row++) {
      const wy = horizonY + 5 + row * 7;
      if (wy > railYBase + 6) break;
      const waveLen = 14 + row * 3;
      const gap = 38 + row * 8;
      const offset = Math.round((t * waveSpeed * (0.75 + row * 0.14) + row * 23) % gap);
      ctx.fillStyle = row < 2 ? 'rgba(186, 230, 253, 0.42)' : 'rgba(224, 242, 254, 0.54)';
      for (let wx = -gap; wx < W + gap; wx += gap) {
        ctx.fillRect(wx - offset, wy, waveLen, row > 4 ? 2 : 1);
      }
    }

    // In Act III, Valenhold's Wooden Harbor Pier & Seawall sweep cleanly into view right behind the ship's rail!
    if (mode === 'arrive') {
      const dockSlide = Math.min(1, sceneT / 1.45);
      const easeDock = 1 - Math.pow(1 - dockSlide, 3);
      this.drawValenholdHarborPierBackdrop(ctx, W, horizonY, railYBase, easeDock, t);
    }

    // 6. FOREGROUND SHIP DECK — ABOARD THE VALENHOLD CARAVEL (Bookends Dawnrunner Intro!)
    const bobAmp = mode === 'arrive' ? 0.8 : mode === 'strait' ? 2.0 : 1.5;
    const shipBobY = Math.round(Math.sin(t * 2.4) * bobAmp);
    const railY = railYBase + shipBobY;
    const deckY = railY + 13;
    const mastX = Math.round(W * 0.11);

    // 6a. Ratline Shroud Ladders descending cleanly to the oak gunwale
    ctx.fillStyle = '#5c3e24';
    for (let step = 0; step < 18; step++) {
      const frac = step / 17;
      const sx1 = Math.round(mastX + 1 - frac * 22);
      const sx2 = Math.round(mastX + 4 - frac * 10);
      const sy = Math.round(4 + frac * (railY - 2));
      ctx.fillRect(sx1, sy, 1, 4);
      ctx.fillRect(sx2, sy, 1, 4);
      if (step % 2 === 1) {
        ctx.fillStyle = '#8a643e';
        ctx.fillRect(sx1, sy + 1, Math.max(2, sx2 - sx1 + 1), 1);
        ctx.fillStyle = '#5c3e24';
      }
    }

    // 6b. Sturdy Weathered Pine Mast & Iron Mast Bands
    for (let my = 0; my < deckY + 14; my += 4) {
      ctx.fillStyle = '#1c140f';
      ctx.fillRect(mastX - 4, my, 9, 5);
      ctx.fillStyle = '#6b4226';
      ctx.fillRect(mastX - 3, my, 7, 5);
      ctx.fillStyle = '#99653c';
      ctx.fillRect(mastX - 2, my, 2, 5);
      ctx.fillStyle = '#472a15';
      ctx.fillRect(mastX + 2, my, 2, 5);
    }
    ctx.fillStyle = '#475569';
    ctx.fillRect(mastX - 4, railY - 22, 9, 2);
    ctx.fillRect(mastX - 4, railY + 2, 9, 2);

    // 6c. Cross Yardarm & Billowing Cream-and-Royal-Blue Valenhold Mainsail (clear below top badge!)
    const yardY = Math.max(22, Math.round(H * 0.15)) + shipBobY;
    const reefFrac = mode === 'arrive' ? Math.min(0.45, sceneT * 0.25) : 0;
    const sailW = Math.min(92, Math.max(44, Math.round(W * 0.17)));
    const maxSailH = Math.round(sailW * 1.38);
    const sailH = Math.max(22, Math.min(maxSailH, Math.round((railY - yardY - 30) * (1 - reefFrac))));
    const puff = Math.round(Math.sin(t * 2.8) * (mode === 'arrive' ? 0.8 : 2.0));

    // Yardarm timber spar
    ctx.fillStyle = '#1c140f';
    ctx.fillRect(mastX - 14, yardY - 2, sailW + 22, 5);
    ctx.fillStyle = '#784c2c';
    ctx.fillRect(mastX - 13, yardY - 1, sailW + 20, 3);
    ctx.fillStyle = '#b37a4c';
    ctx.fillRect(mastX - 12, yardY - 1, sailW + 18, 1);

    const stripCount = 12;
    for (let s = 0; s < stripCount; s++) {
      const frac = s / (stripCount - 1);
      const sy = yardY + 3 + Math.round(frac * sailH);
      const sh = Math.ceil(sailH / stripCount) + 1;
      const belly = Math.round(Math.sin(frac * Math.PI) * (7 + puff) * (1 - reefFrac * 0.7));
      const sx = mastX - 8 + belly;
      const sw = Math.max(18, sailW + Math.round(belly * 0.5));
      const isBlueStripe = s === 2 || s === 9;

      ctx.fillStyle = '#1c140f';
      ctx.fillRect(sx - 1, sy, sw + 2, sh);
      ctx.fillStyle = isBlueStripe ? '#1f4f8a' : '#efe3c8';
      ctx.fillRect(sx, sy, sw, sh);
      ctx.fillStyle = isBlueStripe ? '#3570b8' : '#fffaf0';
      ctx.fillRect(sx + 2, sy, Math.max(4, Math.round(sw * 0.34)), sh);
      ctx.fillStyle = isBlueStripe ? '#14335c' : '#c7b48e';
      ctx.fillRect(sx + sw - 6, sy, 5, sh);
    }
    // Lower wooden sail boom + golden Valenhold emblem at sail center
    const boomY = yardY + 3 + sailH;
    ctx.fillStyle = '#1c140f';
    ctx.fillRect(mastX - 10, boomY, sailW + 18, 4);
    ctx.fillStyle = '#784c2c';
    ctx.fillRect(mastX - 9, boomY + 1, sailW + 16, 2);
    if (sailH >= 34) {
      const ex = mastX + Math.round(sailW * 0.52) + 4;
      const ey = yardY + Math.round(sailH * 0.52);
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath();
      ctx.arc(ex, ey, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(ex - 1, ey - 5, 2, 10);
      ctx.fillRect(ex - 5, ey - 1, 10, 2);
      ctx.fillRect(ex - 3, ey - 3, 6, 6);
    }

    // 6d. Swaying Brass Deck Lantern with Warm Amber Halo
    const lanternSway = Math.round(Math.sin(t * 2.3) * 1.3);
    const lanternX = mastX + 16 + lanternSway;
    const lanternY = railY - 14;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(mastX + 4, railY - 21, 13, 2);
    ctx.fillRect(mastX + 15, railY - 21, 2, 7);
    const flicker = 0.86 + 0.14 * Math.sin(t * 13);
    const lGlow = ctx.createRadialGradient(lanternX + 2, lanternY + 3, 2, lanternX + 2, lanternY + 3, 30);
    lGlow.addColorStop(0, `rgba(253, 224, 71, ${(0.34 * flicker).toFixed(2)})`);
    lGlow.addColorStop(0.55, `rgba(245, 158, 11, ${(0.12 * flicker).toFixed(2)})`);
    lGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = lGlow;
    ctx.fillRect(lanternX - 28, lanternY - 26, 60, 60);
    ctx.fillStyle = '#1c140f';
    ctx.fillRect(lanternX - 1, lanternY - 1, 8, 10);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(lanternX, lanternY, 6, 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(lanternX, lanternY + 2, 6, 5);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(lanternX + 1, lanternY + 3, 4, 3);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(lanternX, lanternY + 7, 6, 1);

    // 6e. Oak Timber Gunwale Rail & Stanchion Posts
    ctx.fillStyle = '#1c140f';
    ctx.fillRect(0, railY - 2, W, 16);
    ctx.fillStyle = '#8f582c';
    ctx.fillRect(0, railY - 1, W, 4);
    ctx.fillStyle = '#c4864b';
    ctx.fillRect(0, railY - 1, W, 1);
    ctx.fillStyle = '#5c3417';
    ctx.fillRect(0, railY + 3, W, 10);
    for (let rx = 8; rx < W; rx += 18) {
      ctx.fillStyle = '#144b73';
      ctx.fillRect(rx + 4, railY + 4, 10, 7);
      ctx.fillStyle = '#7a4722';
      ctx.fillRect(rx, railY + 3, 4, 10);
      ctx.fillStyle = '#a86a38';
      ctx.fillRect(rx, railY + 3, 1, 9);
    }

    // 6f. Warm Planked Caravel Deck Floor (deckY .. H — 100% visible above the docked dialogue bar!)
    ctx.fillStyle = '#7a4923';
    ctx.fillRect(0, deckY, W, H - deckY);
    for (let dy = deckY; dy < H; dy += 6) {
      ctx.fillStyle = ((dy - deckY) / 6) % 2 === 0 ? '#9c6232' : '#8d5529';
      ctx.fillRect(0, dy, W, 5);
      ctx.fillStyle = '#4f2c13';
      ctx.fillRect(0, dy + 5, W, 1);
    }
    const chestX = Math.round(W * 0.21);
    ctx.fillStyle = '#1c140f';
    ctx.fillRect(chestX, deckY + 4, 18, 12);
    ctx.fillStyle = '#6e401d';
    ctx.fillRect(chestX + 1, deckY + 5, 16, 10);
    ctx.fillStyle = '#c98d4a';
    ctx.fillRect(chestX + 1, deckY + 5, 16, 3);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(chestX + 7, deckY + 8, 4, 4);

    // 6g. Harbormaster Voss at the Aft Helm & YOUR Equipped Hero Standing Proudly at the Bow Rail!
    const charSize = Math.max(38, Math.min(54, Math.round(Math.min(H * 0.21, W * 0.22))));
    const heroSize = charSize + 2;
    const vossSprite = Math.floor(t * 2) % 2 === 0 ? this.vossIdle0 : this.vossIdle1 ?? this.vossIdle0;
    const vossX = Math.round(W * 0.36);
    const footDeckY = Math.min(H - 6, deckY + Math.max(10, Math.round((H - deckY) * 0.38)));
    const vossY = footDeckY - charSize;
    // Wooden Ship's Helm Wheel right beside Voss
    ctx.fillStyle = '#1c140f';
    ctx.fillRect(vossX - 9, railY - 6, 10, 16);
    ctx.fillStyle = '#784421';
    ctx.fillRect(vossX - 8, railY - 5, 8, 14);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(vossX - 5, railY + 1, 2, 2);

    if (vossSprite) {
      ctx.drawImage(vossSprite, vossX, vossY, charSize, charSize);
    }

    if (this.heroDeckSprite) {
      const heroX = Math.round(W * 0.56);
      const heroY = footDeckY - heroSize;
      ctx.drawImage(this.heroDeckSprite, heroX, heroY, heroSize, heroSize);
    }

    // 6h. Gentle Golden Sea-Mist Vignette fade-in when switching acts
    if (sceneT < 0.32) {
      const fade = (1 - sceneT / 0.32) * 0.55;
      ctx.fillStyle = `rgba(254, 243, 199, ${fade.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  private drawStarfallHorizon(
    ctx: CanvasRenderingContext2D,
    W: number,
    horizonY: number,
    offsetX: number,
    t: number
  ): void {
    // Positioned cleanly right of the ship sail so Starfall Isle's cliffs, pines, boathouse & pier are clearly visible!
    const baseX = Math.round(W * 0.32) + offsetX;
    const maxW = Math.max(84, W - baseX - 10);
    const scale = Math.min(1, maxW / 122);
    const s = (v: number) => Math.round(v * scale);

    // Layered coastal island headland & cliffs
    ctx.fillStyle = '#33594a';
    ctx.fillRect(baseX, horizonY - s(14), s(96), s(15));
    ctx.fillRect(baseX + s(10), horizonY - s(24), s(68), s(12));
    ctx.fillRect(baseX + s(24), horizonY - s(30), s(36), s(8));
    // Warm sunlit cliff face & sandy cove
    ctx.fillStyle = '#6b4f39';
    ctx.fillRect(baseX + s(6), horizonY - s(8), s(86), s(8));
    ctx.fillStyle = '#c9a673';
    ctx.fillRect(baseX + s(66), horizonY - s(3), s(28), s(3));
    // Pine ridge & Harbor Boathouse silhouette
    ctx.fillStyle = '#1f452d';
    for (let px = 14; px < 68; px += 9) {
      ctx.fillRect(baseX + s(px), horizonY - s(28), Math.max(4, s(6)), s(8));
      ctx.fillRect(baseX + s(px + 1), horizonY - s(32), Math.max(3, s(4)), s(5));
    }
    // Blue-roofed Boathouse & wooden East Pier with glowing amber dock lamp
    ctx.fillStyle = '#255282';
    ctx.fillRect(baseX + s(74), horizonY - s(16), s(14), s(5));
    ctx.fillStyle = '#d6c6a9';
    ctx.fillRect(baseX + s(75), horizonY - s(11), s(12), s(7));
    ctx.fillStyle = '#784c2c';
    ctx.fillRect(baseX + s(86), horizonY - s(5), s(34), s(3));
    for (let pl = 90; pl < 118; pl += 7) {
      ctx.fillStyle = '#472a15';
      ctx.fillRect(baseX + s(pl), horizonY - s(2), 2, Math.max(3, s(4)));
    }
    // Blinking warm Starfall Harbor pier beacon
    const flick = 0.78 + 0.22 * Math.sin(t * 9);
    ctx.fillStyle = `rgba(253, 224, 71, ${(0.5 * flick).toFixed(2)})`;
    ctx.fillRect(baseX + s(114), horizonY - s(11), 6, 6);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(baseX + s(116), horizonY - s(9), 2, 2);
  }

  private drawValenholdCapitalSkyline(
    ctx: CanvasRenderingContext2D,
    W: number,
    horizonY: number,
    scale: number,
    t: number,
    closeView: boolean
  ): void {
    const baseX = Math.round(W * (closeView ? 0.38 : 0.44));
    // Clamp skyline scale against BOTH vertical sky clearance (below top controls) and right-edge fit
    const maxScaleH = Math.max(0.56, (horizonY - 16) / 82);
    const maxScaleW = Math.max(0.56, (W - baseX - 8) / 132);
    const fitScale = Math.min(scale, maxScaleH, maxScaleW);
    const s = (v: number) => Math.round(v * fitScale);

    // Distant emerald Heartland Valley rolling hills
    ctx.fillStyle = '#3b6d4c';
    ctx.fillRect(baseX - s(16), horizonY - s(14), W - baseX + s(24), s(15));
    ctx.fillStyle = '#2d593d';
    ctx.fillRect(baseX + s(12), horizonY - s(22), s(96), s(10));

    // Valenhold Stone Capital Walls & Crenellated Battlements
    const wallY = horizonY - s(24);
    ctx.fillStyle = '#5f6b7e';
    ctx.fillRect(baseX + s(14), wallY, W - baseX, s(25));
    ctx.fillStyle = '#7f8da3';
    ctx.fillRect(baseX + s(14), wallY, W - baseX, s(3));
    for (let bx = baseX + s(16); bx < W; bx += Math.max(5, s(9))) {
      ctx.fillStyle = '#8b99b0';
      ctx.fillRect(bx, wallY - s(4), Math.max(3, s(5)), s(4));
    }

    // 1. Valenhold Stone Harbor Lighthouse (left headland breakwater)
    const lhX = baseX + s(2);
    ctx.fillStyle = '#1c140f';
    ctx.fillRect(lhX - 1, horizonY - s(44) - 1, s(12) + 2, s(45));
    ctx.fillStyle = '#d6cfc2';
    ctx.fillRect(lhX, horizonY - s(44), s(12), s(44));
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(lhX, horizonY - s(36), s(12), s(6));
    ctx.fillRect(lhX, horizonY - s(22), s(12), s(6));
    // Glowing brass lighthouse lantern crown & rotating sunbeam
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(lhX - s(1), horizonY - s(49), s(14), s(5));
    const beamPulse = 0.65 + 0.35 * Math.sin(t * 4.5);
    ctx.fillStyle = `rgba(254, 240, 138, ${(0.45 * beamPulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(lhX + s(6), horizonY - s(46), s(12), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(lhX + s(3), horizonY - s(48), s(6), s(4));

    // 2. Royal Bank Gilded Dome Tower
    const bankX = baseX + s(30);
    ctx.fillStyle = '#6c798f';
    ctx.fillRect(bankX, horizonY - s(48), s(24), s(28));
    ctx.fillStyle = '#9aa8bd';
    ctx.fillRect(bankX + s(2), horizonY - s(46), s(6), s(24));
    ctx.fillStyle = '#c88d2c';
    ctx.fillRect(bankX - s(2), horizonY - s(54), s(28), s(6));
    ctx.fillRect(bankX + s(2), horizonY - s(59), s(20), s(5));
    ctx.fillStyle = '#fde047';
    ctx.fillRect(bankX + s(6), horizonY - s(63), s(12), s(4));
    ctx.fillRect(bankX + s(11), horizonY - s(68), Math.max(2, s(2)), s(6));
    // Warm sunlit arched bank windows
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(bankX + s(5), horizonY - s(40), s(4), s(6));
    ctx.fillRect(bankX + s(15), horizonY - s(40), s(4), s(6));

    // 3. Red-Tiled Town Roofs & Knight's Fortress Keep
    const townX = baseX + s(60);
    ctx.fillStyle = '#8f2920';
    ctx.fillRect(townX, horizonY - s(36), s(22), s(9));
    ctx.fillStyle = '#b9382c';
    ctx.fillRect(townX + s(2), horizonY - s(40), s(18), s(5));
    ctx.fillStyle = '#d6c6a9';
    ctx.fillRect(townX + s(2), horizonY - s(27), s(18), s(10));
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(townX + s(6), horizonY - s(24), s(3), s(3));
    ctx.fillRect(townX + s(13), horizonY - s(24), s(3), s(3));

    // Knight's Keep with fluttering crimson banner
    const keepX = baseX + s(86);
    if (keepX < W - 8) {
      ctx.fillStyle = '#5c6678';
      ctx.fillRect(keepX, horizonY - s(46), s(20), s(26));
      ctx.fillStyle = '#808da3';
      ctx.fillRect(keepX, horizonY - s(50), s(5), s(4));
      ctx.fillRect(keepX + s(8), horizonY - s(50), s(5), s(4));
      ctx.fillRect(keepX + s(15), horizonY - s(50), s(5), s(4));
      const flap = Math.round(Math.sin(t * 7.5) * 1.5);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(keepX + s(10), horizonY - s(61), 1, s(12));
      ctx.fillRect(keepX + s(11), horizonY - s(61), s(8), s(4));
      ctx.fillRect(keepX + s(19), horizonY - s(61) + flap, s(4), s(2));
    }

    // 4. Archmage Selene's Tall Sapphire Arcane Spire (far right skyline!)
    const spireX = baseX + s(114);
    if (spireX < W - 6) {
      ctx.fillStyle = '#4e5b78';
      ctx.fillRect(spireX, horizonY - s(58), s(14), s(38));
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(spireX - s(2), horizonY - s(63), s(18), s(6));
      ctx.fillRect(spireX + s(1), horizonY - s(69), s(12), s(6));
      ctx.fillRect(spireX + s(4), horizonY - s(75), s(6), s(6));
      // Pulsing arcane crystal orb atop spire
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(spireX + s(5), horizonY - s(80), s(4), s(5));
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(spireX + s(6), horizonY - s(79), Math.max(2, s(2)), Math.max(2, s(2)));
    }
  }

  private drawValenholdHarborPierBackdrop(
    ctx: CanvasRenderingContext2D,
    W: number,
    horizonY: number,
    railYBase: number,
    easeDock: number,
    t: number
  ): void {
    // Stone seawall quay & timber pier sweep smoothly in from the right during Act III!
    const pierSpan = Math.min(W * 0.62, Math.max(106, W * 0.44));
    const pierLeftX = Math.round(W - easeDock * pierSpan);
    const pierY = Math.round(horizonY + (railYBase - horizonY) * 0.44);
    const pierW = W - pierLeftX + 12;

    // Stone seawall behind pier
    ctx.fillStyle = '#5c6675';
    ctx.fillRect(pierLeftX + 34, horizonY - 2, pierW, pierY - horizonY + 8);
    ctx.fillStyle = '#7c8799';
    ctx.fillRect(pierLeftX + 34, horizonY - 2, pierW, 4);

    // Timber harbor pilings plunging into blue water with lapping white foam rings
    const pilingDepth = Math.max(14, Math.min(26, railYBase - pierY - 2));
    for (let px = pierLeftX + 8; px < W; px += 16) {
      ctx.fillStyle = '#3a2211';
      ctx.fillRect(px, pierY + 5, 4, pilingDepth);
      ctx.fillStyle = '#5c381c';
      ctx.fillRect(px + 1, pierY + 5, 2, Math.max(8, pilingDepth - 2));
      ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
      ctx.fillRect(px - 2, pierY + pilingDepth - 1, 8, 2);
    }

    // Broad oak plank pier deck
    ctx.fillStyle = '#1c140f';
    ctx.fillRect(pierLeftX - 1, pierY - 1, pierW + 2, 9);
    ctx.fillStyle = '#8b5a2e';
    ctx.fillRect(pierLeftX, pierY, pierW, 7);
    ctx.fillStyle = '#b87d45';
    ctx.fillRect(pierLeftX, pierY, pierW, 2);

    // Heavy wooden mooring bollards wrapped in rope at the pier edge
    for (const bx of [pierLeftX + 6, pierLeftX + 42]) {
      ctx.fillStyle = '#1c140f';
      ctx.fillRect(bx, pierY - 7, 6, 8);
      ctx.fillStyle = '#6e401d';
      ctx.fillRect(bx + 1, pierY - 6, 4, 6);
      ctx.fillStyle = '#d9b578';
      ctx.fillRect(bx, pierY - 3, 6, 2);
    }

    // Warm Glowing Wrought-Iron Harbor Street Lamp + Crimson Valenhold Welcome Banner + Trade Crates
    const lampX = pierLeftX + 24;
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(lampX, pierY - 22, 3, 22);
    ctx.fillRect(lampX - 3, pierY - 23, 9, 2);
    const lFlick = 0.8 + 0.2 * Math.sin(t * 12);
    ctx.fillStyle = `rgba(253, 224, 71, ${(0.35 * lFlick).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(lampX + 1, pierY - 25, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(lampX, pierY - 27, 3, 4);

    // Stacked cargo crates & oak barrels waiting on Valenhold Harbor Quay
    const crateX = pierLeftX + 56;
    ctx.fillStyle = '#1c140f';
    ctx.fillRect(crateX, pierY - 10, 12, 10);
    ctx.fillStyle = '#9c6232';
    ctx.fillRect(crateX + 1, pierY - 9, 10, 8);
    ctx.fillStyle = '#5c3518';
    ctx.fillRect(crateX + 5, pierY - 9, 2, 8);

    ctx.fillStyle = '#1c140f';
    ctx.fillRect(crateX + 14, pierY - 9, 9, 9);
    ctx.fillStyle = '#7a4722';
    ctx.fillRect(crateX + 15, pierY - 8, 7, 7);
    ctx.fillStyle = '#475569';
    ctx.fillRect(crateX + 15, pierY - 6, 7, 1);
    ctx.fillRect(crateX + 15, pierY - 3, 7, 1);

    // Fluttering red-and-gold Valenhold harbor welcome banner
    const banX = pierLeftX + 82;
    if (banX < W - 8) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(banX, pierY - 24, 2, 24);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(banX + 2, pierY - 23, 9, 14);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(banX + 5, pierY - 19, 3, 6);
      ctx.fillRect(banX + 4, pierY - 17, 5, 2);
    }
  }
}
