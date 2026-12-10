import type { PlayerState } from '@lutik/shared';
import { equipmentMapToAppearance, getCharacterSprite } from './characterSprites';

export interface StarfallSailCutsceneElements {
  overlay: HTMLElement;
  canvas: HTMLCanvasElement;
  kickerEl: HTMLElement;
  titleEl: HTMLElement;
  subEl: HTMLElement;
  skipBtn: HTMLButtonElement;
}

const DEPART_DURATION_S = 2.05;
const TOTAL_DURATION_S = 4.15;

interface Seabird {
  baseX: number;
  yFrac: number;
  speed: number;
  phase: number;
}

const SEABIRDS: Seabird[] = [
  { baseX: 0.28, yFrac: 0.21, speed: 0.045, phase: 0.4 },
  { baseX: 0.44, yFrac: 0.16, speed: 0.038, phase: 1.9 },
  { baseX: 0.66, yFrac: 0.24, speed: 0.052, phase: 3.1 },
  { baseX: 0.82, yFrac: 0.18, speed: 0.041, phase: 4.8 }
];

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

export class StarfallSailCutsceneOverlay {
  private readonly els: StarfallSailCutsceneElements;
  private readonly onComplete?: () => void;

  private active = false;
  private dismissing = false;
  private phase: 'depart' | 'arrive' = 'depart';
  private startMs = 0;
  private rafId: number | null = null;
  private dismissTimer: ReturnType<typeof setTimeout> | null = null;
  private heroSprite: HTMLCanvasElement | null = null;
  private heroName = 'Adventurer';
  private resizeHandler: (() => void) | null = null;
  private keyHandler: ((ev: KeyboardEvent) => void) | null = null;

  constructor(els: StarfallSailCutsceneElements, onComplete?: () => void) {
    this.els = els;
    this.onComplete = onComplete;

    this.els.overlay.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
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

    this.heroName = player.name || 'Adventurer';
    const appearance = equipmentMapToAppearance(player.equipment);
    this.heroSprite = getCharacterSprite(player.classId, 'idle', appearance, player.cosmetics);

    this.active = true;
    this.dismissing = false;
    this.phase = 'depart';
    this.startMs = 0;

    this.applyPhaseCopy('depart');
    this.els.overlay.classList.remove('is-fading-out');
    this.els.overlay.dataset.phase = 'depart';
    this.els.overlay.hidden = false;

    this.syncCanvasSize();
    this.drawScene(0);

    this.resizeHandler = () => this.syncCanvasSize();
    window.addEventListener('resize', this.resizeHandler);

    this.keyHandler = (ev: KeyboardEvent) => {
      if (!this.active) return;
      if (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        this.dismiss();
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    this.rafId = requestAnimationFrame((ts) => this.renderLoop(ts));
  }

  public dismiss(): void {
    if (!this.active || this.dismissing) return;
    this.dismissing = true;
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
    delete this.els.overlay.dataset.phase;
  }

  private applyPhaseCopy(phase: 'depart' | 'arrive'): void {
    this.phase = phase;
    this.els.overlay.dataset.phase = phase;
    if (phase === 'depart') {
      this.els.kickerEl.textContent = '✦ Setting Sail from Starfall Isle ✦';
      this.els.titleEl.textContent = 'Voyage to Valenhold Haven';
      this.els.subEl.textContent = `${this.heroName} casts off across the Sapphire Strait...`;
    } else {
      this.els.kickerEl.textContent = '✦ Valenhold Harbor Dock ✦';
      this.els.titleEl.textContent = 'Arriving in Valenhold Haven';
      this.els.subEl.textContent = 'Mooring smoothly at the capital harbor pier...';
    }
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
    const scale = vw >= 900 ? 2 : 1.75;
    const logicalW = Math.max(260, Math.min(640, Math.round(vw / scale)));
    const logicalH = Math.max(180, Math.min(420, Math.round(vh / scale)));
    if (this.els.canvas.width !== logicalW || this.els.canvas.height !== logicalH) {
      this.els.canvas.width = logicalW;
      this.els.canvas.height = logicalH;
    }
  }

  private renderLoop(ts: number): void {
    if (!this.active) return;
    if (!this.startMs) this.startMs = ts;
    const elapsed = Math.max(0, (ts - this.startMs) / 1000);

    if (elapsed >= DEPART_DURATION_S && this.phase === 'depart') {
      this.applyPhaseCopy('arrive');
    }

    this.drawScene(elapsed);

    if (elapsed >= TOTAL_DURATION_S && !this.dismissing) {
      this.dismiss();
      return;
    }

    this.rafId = requestAnimationFrame((nextTs) => this.renderLoop(nextTs));
  }

  private drawScene(elapsed: number): void {
    const ctx = this.els.canvas.getContext('2d');
    if (!ctx) return;

    const W = this.els.canvas.width;
    const H = this.els.canvas.height;
    ctx.imageSmoothingEnabled = false;

    const horizonY = Math.round(H * 0.48);
    const isArrive = elapsed >= DEPART_DURATION_S;

    // 1. Sunlit Maritime Sky
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 8);
    if (!isArrive) {
      sky.addColorStop(0, '#1d4d82');
      sky.addColorStop(0.58, '#4a8ec2');
      sky.addColorStop(1, '#f4d19b');
    } else {
      sky.addColorStop(0, '#23598f');
      sky.addColorStop(0.55, '#66a9d6');
      sky.addColorStop(1, '#fde3a7');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizonY + 8);

    // Sun & soft golden glow
    const sunX = Math.round(W * (isArrive ? 0.34 : 0.72));
    const sunY = Math.round(horizonY - Math.min(34, H * 0.16));
    const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, Math.round(Math.min(W, H) * 0.36));
    glow.addColorStop(0, 'rgba(254, 249, 195, 0.92)');
    glow.addColorStop(0.4, 'rgba(253, 224, 71, 0.28)');
    glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, horizonY + 18);

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.max(9, Math.round(H * 0.05)), 0, Math.PI * 2);
    ctx.fill();

    // Drifting pixel clouds
    ctx.fillStyle = 'rgba(255, 250, 235, 0.42)';
    const cloudShift = (elapsed * 7) % (W + 90);
    const drawCloud = (cx: number, cy: number, cw: number) => {
      const rx = ((cx + cloudShift) % (W + 90)) - 45;
      ctx.fillRect(Math.round(rx), Math.round(cy), cw, 5);
      ctx.fillRect(Math.round(rx + 6), Math.round(cy - 4), Math.max(10, cw - 12), 4);
    };
    drawCloud(W * 0.1, H * 0.14, 46);
    drawCloud(W * 0.52, H * 0.11, 56);
    drawCloud(W * 0.78, H * 0.21, 38);

    // Gliding pixel seabirds
    ctx.fillStyle = '#fef9c3';
    for (const bird of SEABIRDS) {
      const bx = Math.round((((bird.baseX + elapsed * bird.speed) % 1.15) - 0.08) * W);
      const by = Math.round(bird.yFrac * H + Math.sin(elapsed * 3.8 + bird.phase) * 3);
      const wingUp = Math.sin(elapsed * 8.5 + bird.phase) > 0;
      ctx.fillRect(bx, by, 2, 1);
      ctx.fillRect(bx - 3, wingUp ? by - 2 : by + 1, 3, 1);
      ctx.fillRect(bx + 2, wingUp ? by - 2 : by + 1, 3, 1);
    }

    // 2. Sapphire Ocean & Animated Shimmering Wave Bands
    const seaGrad = ctx.createLinearGradient(0, horizonY, 0, H);
    seaGrad.addColorStop(0, '#1e6694');
    seaGrad.addColorStop(0.55, '#154d75');
    seaGrad.addColorStop(1, '#0f3654');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // Sun reflection ribbon
    for (let i = 0; i < 12; i++) {
      const sy = horizonY + 4 + i * Math.max(3, Math.round((H - horizonY) / 14));
      const sway = Math.round(Math.sin(elapsed * 2.8 + i * 0.9) * 6);
      const sw = Math.max(10, Math.round(W * 0.12) - i * 1.6);
      ctx.fillStyle = i < 5 ? 'rgba(254, 243, 199, 0.36)' : 'rgba(125, 211, 252, 0.18)';
      ctx.fillRect(Math.round(sunX - sw / 2 + sway), sy, Math.round(sw), 2);
    }

    // Rolling foam wavelets across sea
    ctx.fillStyle = 'rgba(186, 230, 253, 0.24)';
    for (let row = 0; row < 5; row++) {
      const wy = horizonY + 12 + row * Math.round((H - horizonY) * 0.16);
      const dir = isArrive ? -1 : 1;
      for (let col = 0; col < 6; col++) {
        const wx =
          (((col * (W / 5) - dir * elapsed * (18 + row * 4) + row * 29) % (W + 40)) + (W + 40)) %
            (W + 40) -
          20;
        ctx.fillRect(Math.round(wx), wy, 14 + (row % 2) * 6, 2);
      }
    }

    const waterlineY = Math.round(H * 0.69);

    if (!isArrive) {
      // === BEAT 1: DEPARTING STARFALL ISLE EAST PIER ===
      const t = Math.min(1, elapsed / DEPART_DURATION_S);
      const parallax = Math.round(easeInOutCubic(t) * W * 0.14);

      // Distant Valenhold silhouette on right horizon
      const valX = Math.round(W * 0.78 - parallax * 0.2);
      ctx.fillStyle = 'rgba(34, 62, 92, 0.5)';
      ctx.fillRect(valX, horizonY - 10, 44, 10);
      ctx.fillRect(valX + 8, horizonY - 19, 10, 9);
      ctx.fillRect(valX + 26, horizonY - 23, 8, 13);

      // Starfall Isle cliff & pier on the left receding slightly as boat accelerates
      this.drawStarfallPier(ctx, W, H, waterlineY, -parallax);

      // Sailboat glides smoothly from Starfall pier (W*0.24) out past right edge (W*0.92)
      const moveT = easeInOutCubic(t);
      const boatX = Math.round(W * (0.24 + moveT * 0.68));
      const bobY = Math.round(Math.sin(elapsed * 5.2) * 2.5);
      const speedFactor = 0.4 + Math.sin(moveT * Math.PI) * 0.85;

      this.drawBoatWake(ctx, boatX - 24, waterlineY + 3 + bobY, speedFactor, elapsed);
      this.drawSailboatWithHero(ctx, boatX, waterlineY + bobY, elapsed, 1, speedFactor);
    } else {
      // === BEAT 2: ARRIVING AT VALENHOLD HARBOR DOCK ===
      const arriveElapsed = elapsed - DEPART_DURATION_S;
      const arriveDur = Math.max(0.1, TOTAL_DURATION_S - DEPART_DURATION_S);
      const dockT = easeOutCubic(Math.min(1, arriveElapsed / (arriveDur * 0.78)));

      // Valenhold capital skyline + stone walls + harbor dock on the right
      const dockTipX = Math.round(W * 0.56);
      this.drawValenholdHarbor(ctx, W, H, horizonY, waterlineY, dockTipX, elapsed);

      // Sailboat glides cleanly from left (W*0.04) right up to Valenhold Harbor Dock tip!
      const stopBoatX = dockTipX - 30;
      const startBoatX = Math.round(W * 0.04);
      const boatX = Math.round(startBoatX + (stopBoatX - startBoatX) * dockT);
      const speedFactor = Math.max(0.12, 1 - dockT);
      const bobY = Math.round(Math.sin(elapsed * 4.4) * (1.4 + speedFactor * 1.2));

      this.drawBoatWake(ctx, boatX - 24, waterlineY + 3 + bobY, speedFactor, elapsed);
      this.drawSailboatWithHero(ctx, boatX, waterlineY + bobY, elapsed, 1, speedFactor);

      // Soft mooring ripple once the boat settles beside the pier
      if (dockT > 0.88) {
        const rippleP = ((arriveElapsed * 1.4) % 1);
        ctx.strokeStyle = `rgba(224, 242, 254, ${(0.55 * (1 - rippleP)).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(
          boatX + 4,
          waterlineY + 7,
          24 + rippleP * 14,
          3 + rippleP * 2.5,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
    }

    // 3. Smooth Golden Sea-Mist Cross-Cut between Beat 1 & Beat 2
    const cutStart = DEPART_DURATION_S - 0.24;
    const cutEnd = DEPART_DURATION_S + 0.24;
    if (elapsed >= cutStart && elapsed <= cutEnd) {
      const cutFrac = (elapsed - cutStart) / (cutEnd - cutStart);
      const mistAlpha = Math.sin(cutFrac * Math.PI);
      ctx.fillStyle = `rgba(250, 240, 214, ${(mistAlpha * 0.94).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  private drawStarfallPier(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    waterlineY: number,
    offsetX: number
  ): void {
    const cliffW = Math.round(W * 0.16);
    const pierStartX = offsetX + cliffW - 6;
    const pierLen = Math.round(W * 0.14);
    const pierY = waterlineY - 8;

    // Rocky brown cliff base
    ctx.fillStyle = '#5c4330';
    ctx.fillRect(offsetX - 8, waterlineY - 34, cliffW + 10, H - (waterlineY - 34));
    ctx.fillStyle = '#473223';
    ctx.fillRect(offsetX - 8, waterlineY + 2, cliffW + 10, 8);

    // Emerald grass cap
    ctx.fillStyle = '#3f7d28';
    ctx.fillRect(offsetX - 8, waterlineY - 40, cliffW + 12, 10);
    ctx.fillStyle = '#56a135';
    ctx.fillRect(offsetX - 8, waterlineY - 42, cliffW + 8, 5);

    // Small pixel pine & Academy beacon on Starfall shore
    const treeX = offsetX + Math.round(cliffW * 0.42);
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(treeX, waterlineY - 52, 4, 12);
    ctx.fillStyle = '#255c22';
    ctx.fillRect(treeX - 7, waterlineY - 62, 18, 12);
    ctx.fillStyle = '#3a7d32';
    ctx.fillRect(treeX - 5, waterlineY - 69, 14, 9);
    ctx.fillRect(treeX - 2, waterlineY - 74, 8, 6);

    // Wooden East Pier pilings & plank deck
    ctx.fillStyle = '#4a2f1b';
    for (let px = pierStartX + 6; px < pierStartX + pierLen; px += 12) {
      ctx.fillRect(px, pierY + 4, 3, 18);
    }
    ctx.fillStyle = '#8b5e34';
    ctx.fillRect(pierStartX, pierY, pierLen, 5);
    ctx.fillStyle = '#a97745';
    ctx.fillRect(pierStartX, pierY, pierLen, 2);
    // Mooring bollard at pier tip
    ctx.fillStyle = '#6b4222';
    ctx.fillRect(pierStartX + pierLen - 6, pierY - 5, 4, 5);
  }

  private drawValenholdHarbor(
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    horizonY: number,
    waterlineY: number,
    dockTipX: number,
    elapsed: number
  ): void {
    const shoreX = Math.round(W * 0.72);
    const pierY = waterlineY - 8;

    // Capital stone walls & castle towers rising behind Valenhold shore
    ctx.fillStyle = '#5c6678';
    ctx.fillRect(shoreX + 8, horizonY - 22, W - shoreX, 30);
    // Battlements
    ctx.fillStyle = '#7b879c';
    for (let bx = shoreX + 10; bx < W; bx += 10) {
      ctx.fillRect(bx, horizonY - 26, 5, 4);
    }
    // Grand Bank gilded tower & Wizard Spire
    ctx.fillStyle = '#6d798f';
    ctx.fillRect(shoreX + 18, horizonY - 46, 18, 28);
    ctx.fillStyle = '#c9933b';
    ctx.fillRect(shoreX + 16, horizonY - 50, 22, 5);
    ctx.fillRect(shoreX + 20, horizonY - 54, 14, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(shoreX + 26, horizonY - 59, 2, 5);

    // Secondary tower with fluttering azure banner
    const t2X = shoreX + 46;
    if (t2X < W - 8) {
      ctx.fillStyle = '#626d82';
      ctx.fillRect(t2X, horizonY - 38, 14, 22);
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(t2X - 2, horizonY - 42, 18, 5);
      ctx.fillRect(t2X + 1, horizonY - 46, 12, 4);
      // Fluttering pennant
      const flap = Math.round(Math.sin(elapsed * 7) * 1.5);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(t2X + 7, horizonY - 53, 1, 8);
      ctx.fillRect(t2X + 8, horizonY - 53, 6, 3);
      ctx.fillRect(t2X + 14, horizonY - 53 + flap, 3, 2);
    }

    // Lush green Valenhold parkland embankment & sandy harbor cove
    ctx.fillStyle = '#4e8a34';
    ctx.fillRect(shoreX, waterlineY - 28, W - shoreX + 4, 26);
    ctx.fillStyle = '#3b6d26';
    ctx.fillRect(shoreX, waterlineY - 12, W - shoreX + 4, 10);
    ctx.fillStyle = '#d4b47c';
    ctx.fillRect(shoreX - 4, waterlineY - 4, W - shoreX + 8, H - (waterlineY - 4));
    ctx.fillStyle = '#b6925c';
    ctx.fillRect(shoreX - 4, waterlineY + 4, W - shoreX + 8, H - (waterlineY + 4));

    // Valenhold wooden Harbor Dock extending left from shore to dockTipX
    const dockLen = shoreX - dockTipX + 10;
    ctx.fillStyle = '#4a2f1b';
    for (let px = dockTipX + 4; px < dockTipX + dockLen; px += 12) {
      ctx.fillRect(px, pierY + 4, 3, 20);
    }
    ctx.fillStyle = '#8b5e34';
    ctx.fillRect(dockTipX, pierY, dockLen, 6);
    ctx.fillStyle = '#b4804b';
    ctx.fillRect(dockTipX, pierY, dockLen, 2);

    // Mooring post + warm glowing harbor lantern brazier + supply crates on the dock!
    ctx.fillStyle = '#5e391d';
    ctx.fillRect(dockTipX + 2, pierY - 6, 4, 6);

    const lanternX = shoreX - 10;
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(lanternX, pierY - 14, 3, 14);
    ctx.fillRect(lanternX - 3, pierY - 15, 9, 2);
    const flicker = 0.78 + 0.22 * Math.sin(elapsed * 14);
    ctx.fillStyle = `rgba(251, 191, 36, ${(0.35 * flicker).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(lanternX + 1, pierY - 17, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lanternX, pierY - 19, 3, 4);

    // Harbor supply crates
    ctx.fillStyle = '#7c4d25';
    ctx.fillRect(shoreX + 2, pierY - 8, 9, 8);
    ctx.fillStyle = '#a16834';
    ctx.fillRect(shoreX + 3, pierY - 7, 7, 6);
    ctx.fillStyle = '#5c3618';
    ctx.fillRect(shoreX + 6, pierY - 7, 1, 6);
  }

  private drawBoatWake(
    ctx: CanvasRenderingContext2D,
    tailX: number,
    y: number,
    speedFactor: number,
    elapsed: number
  ): void {
    const wakeLen = Math.round(18 + speedFactor * 34);
    for (let i = 0; i < 6; i++) {
      const frac = i / 6;
      const wx = Math.round(tailX - frac * wakeLen - ((elapsed * 22) % 6));
      const wy = Math.round(y + Math.sin(elapsed * 6 + i) * 1.5);
      const alpha = (1 - frac) * 0.55 * Math.min(1, speedFactor + 0.25);
      ctx.fillStyle = `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
      ctx.fillRect(wx, wy, Math.max(3, Math.round(8 * (1 - frac))), 2);
      if (i % 2 === 0) {
        ctx.fillRect(wx - 2, wy + 3, Math.max(2, Math.round(5 * (1 - frac))), 1);
      }
    }
  }

  private drawSailboatWithHero(
    ctx: CanvasRenderingContext2D,
    cx: number,
    waterlineY: number,
    elapsed: number,
    facing: 1 | -1,
    speedFactor: number
  ): void {
    ctx.save();
    ctx.translate(cx, waterlineY);
    ctx.scale(facing, 1);

    // Water shadow under hull
    ctx.fillStyle = 'rgba(7, 24, 40, 0.45)';
    ctx.fillRect(-24, 5, 50, 3);

    // Wooden Mast
    ctx.fillStyle = '#5c381c';
    ctx.fillRect(-3, -38, 3, 36);
    ctx.fillStyle = '#7c4c26';
    ctx.fillRect(-2, -38, 1, 36);

    // Billowing Cream Mainsail (puffs out with wind/speed)
    const puff = Math.round(3 + speedFactor * 4 + Math.sin(elapsed * 5.4) * 1);
    ctx.fillStyle = '#f5ebd6';
    ctx.beginPath();
    ctx.moveTo(0, -35);
    ctx.quadraticCurveTo(15 + puff, -22, 16 + Math.round(puff * 0.6), -9);
    ctx.lineTo(0, -10);
    ctx.closePath();
    ctx.fill();

    // Soft sail shading fold + golden Lutik star emblem
    ctx.fillStyle = '#e5d4b3';
    ctx.fillRect(1, -13, 14, 3);
    ctx.fillStyle = '#d99b26';
    ctx.fillRect(6, -24, 3, 5);
    ctx.fillRect(5, -23, 5, 3);

    // Forward jib sail
    ctx.fillStyle = '#faf3e3';
    ctx.beginPath();
    ctx.moveTo(1, -33);
    ctx.lineTo(24, -10);
    ctx.lineTo(14, -10);
    ctx.closePath();
    ctx.fill();

    // Fluttering crimson pennant atop mast
    const flap = Math.round(Math.sin(elapsed * 9) * 1.5);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-1, -40, 8, 3);
    ctx.fillRect(7, -40 + flap, 4, 2);

    // Player's actual hero sprite standing proudly on the deck!
    if (this.heroSprite) {
      const spriteSize = 24;
      ctx.drawImage(this.heroSprite, -17, -23, spriteSize, spriteSize);
    }

    // Wooden Boat Hull & Gold Trim Gunwale (drawn over hero's boots so hero stands inside deck)
    ctx.fillStyle = '#6b3e1f';
    ctx.beginPath();
    ctx.moveTo(-25, -4);
    ctx.lineTo(27, -4);
    ctx.lineTo(20, 6);
    ctx.lineTo(-19, 6);
    ctx.closePath();
    ctx.fill();

    // Darker lower keel plank
    ctx.fillStyle = '#4c2a13';
    ctx.fillRect(-19, 2, 39, 4);

    // Warm golden gunwale trim & bowsprit
    ctx.fillStyle = '#eab308';
    ctx.fillRect(-25, -5, 52, 2);
    ctx.fillStyle = '#8b5e34';
    ctx.fillRect(24, -7, 10, 2);

    // Foam splash lapping at bow
    ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.fillRect(21, 4, 6, 2);
    ctx.fillRect(25, 2, 3, 2);

    ctx.restore();
  }
}
