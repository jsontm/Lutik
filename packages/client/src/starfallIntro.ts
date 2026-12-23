import { CLASS_DEFS, ITEM_TEMPLATES, type PlayerState } from '@lutik/shared';
import { equipmentMapToAppearance, getCharacterSprite } from './characterSprites';

interface StarfallMote {
  xFrac: number;
  yFrac: number;
  speed: number;
  phase: number;
  size: number;
}

const MOTES: StarfallMote[] = Array.from({ length: 30 }, (_, i) => ({
  xFrac: (((i * 73) % 94) + 3) / 100,
  yFrac: (((i * 47) % 88) + 6) / 100,
  speed: 0.025 + (i % 5) * 0.011,
  phase: i * 0.72,
  size: i % 3 === 0 ? 3 : 2
}));

const CLASS_SLEEP_PALETTE: Record<string, { tunic: string; trim: string; accent: string }> = {
  knight: { tunic: '#2f65c4', trim: '#cbd5e1', accent: '#60a5fa' },
  ranger: { tunic: '#2d8a4e', trim: '#b45309', accent: '#4ade80' },
  wizard: { tunic: '#7c3aed', trim: '#eab308', accent: '#c084fc' }
};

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

export class StarfallIntroOverlay {
  private readonly els: StarfallIntroElements;
  private readonly onDismiss?: () => void;

  private active = false;
  private dismissing = false;
  private cardRevealed = false;
  private startMs = 0;
  private rafId: number | null = null;
  private dismissTimer: ReturnType<typeof setTimeout> | null = null;
  private heroSprite: HTMLCanvasElement | null = null;
  private heroClassId: string = 'knight';
  private resizeHandler: (() => void) | null = null;
  private keyHandler: ((ev: KeyboardEvent) => void) | null = null;

  constructor(els: StarfallIntroElements, onDismiss?: () => void) {
    this.els = els;
    this.onDismiss = onDismiss;

    this.els.overlay.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
    });

    this.els.beginBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this.dismiss();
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

    const cls = CLASS_DEFS[player.classId] ?? CLASS_DEFS.knight;
    const weaponName =
      player.equipment.weapon?.name ?? ITEM_TEMPLATES[cls.beginnerWeaponId]?.name ?? 'Training Weapon';

    this.heroClassId = player.classId;
    const appearance = equipmentMapToAppearance(player.equipment);
    this.heroSprite = getCharacterSprite(player.classId, 'idle', appearance, player.cosmetics);

    const flavorText =
      player.classId === 'ranger'
        ? `${player.name} awakens on the golden shore of Starfall Landing, a carved ${weaponName} beside your pack. Elder Lyra waves from the sunlit village path just east.`
        : player.classId === 'wizard'
          ? `${player.name} awakens beneath drifting starlight on Starfall Landing, a humming ${weaponName} at your side. Elder Lyra awaits up the sunlit path east.`
          : `${player.name} awakens to morning surf on the sands of Starfall Landing, a sturdy ${weaponName} at your side. Elder Lyra awaits in Starfall Village just east.`;

    this.els.flavorEl.textContent = flavorText;
    this.active = true;
    this.dismissing = false;
    this.cardRevealed = false;
    this.startMs = 0;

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
          this.dismiss();
        } else {
          // Fast-forward cleanly to the Welcome banner if pressed early
          this.startMs = performance.now() - 2400;
        }
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    requestAnimationFrame(() => {
      if (!this.active) return;
      this.els.eyelidTop.style.transition = 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
      this.els.eyelidBottom.style.transition = 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
      this.rafId = requestAnimationFrame((ts) => this.renderLoop(ts));
    });
  }

  public dismiss(): void {
    if (!this.active || this.dismissing) return;
    this.dismissing = true;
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
    // Crisp 2x pixel scale so artwork stays sharp and authentically retro across phone & desktop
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

    this.drawScene(elapsed);

    if (elapsed < 0.45) {
      this.els.eyelidTop.style.transform = 'translateY(-18%)';
      this.els.eyelidBottom.style.transform = 'translateY(18%)';
    } else if (elapsed < 0.85) {
      // Gentle sleepy half-blink before opening wide
      this.els.eyelidTop.style.transform = 'translateY(-5%)';
      this.els.eyelidBottom.style.transform = 'translateY(5%)';
    } else {
      this.els.eyelidTop.style.transform = 'translateY(-115%)';
      this.els.eyelidBottom.style.transform = 'translateY(115%)';
    }

    if (elapsed >= 2.15 && !this.cardRevealed) {
      this.cardRevealed = true;
      this.els.card.classList.add('is-visible');
    }

    this.rafId = requestAnimationFrame((nextTs) => this.renderLoop(nextTs));
  }

  private drawScene(elapsed: number): void {
    const ctx = this.els.canvas.getContext('2d');
    if (!ctx) return;

    const W = this.els.canvas.width;
    const H = this.els.canvas.height;
    ctx.imageSmoothingEnabled = false;

    const horizonY = Math.round(H * 0.46);
    const dawnT = Math.min(1, elapsed / 2.2);

    // 1. Dawn Sky Gradient
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 10);
    sky.addColorStop(
      0,
      `rgb(${Math.round(14 + 28 * dawnT)}, ${Math.round(22 + 46 * dawnT)}, ${Math.round(50 + 68 * dawnT)})`
    );
    sky.addColorStop(
      0.56,
      `rgb(${Math.round(44 + 114 * dawnT)}, ${Math.round(56 + 76 * dawnT)}, ${Math.round(98 + 40 * dawnT)})`
    );
    sky.addColorStop(
      1,
      `rgb(${Math.round(118 + 132 * dawnT)}, ${Math.round(84 + 112 * dawnT)}, ${Math.round(74 + 54 * dawnT)})`
    );
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizonY + 10);

    // Subtle twinkling fading morning stars near the upper sky
    const starAlpha = Math.max(0.08, 0.55 - dawnT * 0.4);
    for (let i = 0; i < 16; i++) {
      const sx = Math.round(((i * 67 + 19) % 96) * 0.01 * W);
      const sy = Math.round(((i * 29 + 7) % 30) * 0.01 * H);
      const tw = 0.5 + 0.5 * Math.sin(elapsed * 3.4 + i);
      ctx.fillStyle = `rgba(254, 249, 195, ${(starAlpha * tw).toFixed(2)})`;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // 2. Rising Golden Sun & Dawn Radiance
    const sunX = Math.round(W * 0.5);
    const sunY = Math.round(horizonY - dawnT * Math.min(30, H * 0.12));
    const glowR = Math.round(Math.min(W, H) * 0.42);
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, glowR);
    sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
    sunGlow.addColorStop(0.35, 'rgba(251, 191, 36, 0.34)');
    sunGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, W, horizonY + 24);

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(sunX, sunY, Math.max(11, Math.round(H * 0.06)), 0, Math.PI * 2);
    ctx.fill();

    // Soft pixel clouds drifting lazily
    ctx.fillStyle = `rgba(255, 244, 214, ${(0.18 + 0.16 * dawnT).toFixed(2)})`;
    const cloudShift = (elapsed * 4) % (W + 80);
    const drawCloud = (cx: number, cy: number, cw: number) => {
      const rx = ((cx + cloudShift) % (W + 80)) - 40;
      ctx.fillRect(Math.round(rx), Math.round(cy), cw, 5);
      ctx.fillRect(Math.round(rx + 6), Math.round(cy - 4), Math.max(10, cw - 12), 4);
    };
    drawCloud(W * 0.12, H * 0.18, 42);
    drawCloud(W * 0.68, H * 0.14, 50);
    drawCloud(W * 0.42, H * 0.24, 34);

    // Distant floating island silhouettes on horizon
    ctx.fillStyle = 'rgba(38, 56, 86, 0.55)';
    const leftIslX = Math.round(W * 0.14);
    const rightIslX = Math.round(W * 0.74);
    ctx.fillRect(leftIslX, horizonY - 26, 46, 7);
    ctx.fillRect(leftIslX + 9, horizonY - 19, 26, 6);
    ctx.fillRect(leftIslX + 16, horizonY - 13, 12, 4);
    ctx.fillRect(rightIslX, horizonY - 32, 52, 8);
    ctx.fillRect(rightIslX + 12, horizonY - 24, 28, 6);
    ctx.fillRect(rightIslX + 20, horizonY - 18, 12, 4);

    // 3. Shimmering Sapphire Ocean
    ctx.fillStyle = '#1b527a';
    ctx.fillRect(0, horizonY, W, H - horizonY);
    ctx.fillStyle = '#236491';
    ctx.fillRect(0, horizonY, W, Math.round((H - horizonY) * 0.35));

    for (let i = 0; i < 16; i++) {
      const sy = horizonY + 4 + i * Math.max(3, Math.round((H - horizonY) / 18));
      const sway = Math.round(Math.sin(elapsed * 2.1 + i * 0.9) * 8);
      const sw = Math.max(14, Math.round(W * 0.16) - i * 2);
      ctx.fillStyle = i < 6 ? 'rgba(254, 240, 138, 0.42)' : 'rgba(125, 211, 252, 0.2)';
      ctx.fillRect(sunX - Math.round(sw / 2) + sway, sy, sw, 2);
    }

    // 4. Starfall Isle Grassy Cliff Foreground
    const hillCenterY = Math.round(H * 0.86);
    const hillRx = Math.round(W * 0.46);
    const hillRy = Math.round(H * 0.34);

    // Cliff rim shadow
    ctx.fillStyle = '#5c4634';
    ctx.beginPath();
    ctx.ellipse(sunX, hillCenterY + 5, hillRx + 4, hillRy + 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Darker grass edge
    ctx.fillStyle = '#3b6a24';
    ctx.beginPath();
    ctx.ellipse(sunX, hillCenterY, hillRx, hillRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sunlit inner meadow
    ctx.fillStyle = '#528a31';
    ctx.beginPath();
    ctx.ellipse(sunX, hillCenterY - 2, Math.round(hillRx * 0.9), Math.round(hillRy * 0.84), 0, 0, Math.PI * 2);
    ctx.fill();

    // Grass tufts & wildflowers
    const meadowY = Math.round(H * 0.58);
    const flowers: Array<[number, number, string]> = [
      [sunX - 72, meadowY + 12, '#fde047'],
      [sunX - 58, meadowY + 20, '#f472b6'],
      [sunX + 68, meadowY + 10, '#93c5fd'],
      [sunX + 82, meadowY + 22, '#fde047'],
      [sunX - 38, meadowY + 26, '#f9a8d4'],
      [sunX + 34, meadowY + 28, '#fef08a']
    ];
    for (const [fx, fy, col] of flowers) {
      ctx.fillStyle = '#2d571b';
      ctx.fillRect(fx - 1, fy + 2, 4, 2);
      ctx.fillStyle = col;
      ctx.fillRect(fx, fy, 2, 2);
    }

    // Cozy Starfall campfire beside the hero
    const fireX = sunX + 36;
    const fireY = meadowY + 8;
    ctx.fillStyle = 'rgba(251, 146, 60, 0.22)';
    ctx.beginPath();
    ctx.arc(fireX + 6, fireY + 2, 16 + Math.sin(elapsed * 8) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#57534e';
    ctx.fillRect(fireX, fireY + 4, 12, 5);
    const flameH = 5 + Math.round(Math.sin(elapsed * 11) * 1.5);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(fireX + 3, fireY + 4 - flameH, 6, flameH);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(fireX + 4, fireY + 5 - flameH, 4, Math.max(2, flameH - 2));

    // 5. Hero Waking-Up Animation (Sleep -> Hop Wake -> Real Equipped Hero Sprite)
    const heroCx = sunX - 2;
    const heroGroundY = meadowY + 12;
    const pal = CLASS_SLEEP_PALETTE[this.heroClassId] ?? CLASS_SLEEP_PALETTE.knight;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(heroCx, heroGroundY + 2, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (elapsed < 1.35) {
      // Lying asleep on the sunlit grass
      ctx.fillStyle = pal.tunic;
      ctx.fillRect(heroCx - 13, heroGroundY - 6, 16, 7);
      ctx.fillStyle = pal.trim;
      ctx.fillRect(heroCx - 4, heroGroundY - 6, 2, 7);
      // Head resting on grass
      ctx.fillStyle = '#f3cba5';
      ctx.fillRect(heroCx + 3, heroGroundY - 7, 7, 7);
      ctx.fillStyle = '#3b2416';
      ctx.fillRect(heroCx + 5, heroGroundY - 8, 6, 4);
      // Closed sleeping eye
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(heroCx + 5, heroGroundY - 3, 2, 1);

      // Floating pixel "z Z"
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 8px monospace';
      const zDrift = (elapsed * 10) % 12;
      ctx.fillText('z', heroCx + 12, Math.round(heroGroundY - 8 - zDrift));
      ctx.fillText('Z', heroCx + 18, Math.round(heroGroundY - 14 - zDrift * 0.75));
    } else if (elapsed < 2.05) {
      // Joyful wake-up hop + bright golden "!" spark
      const hopT = (elapsed - 1.35) / 0.7;
      const hopY = Math.round(Math.sin(hopT * Math.PI) * 10);
      this.drawHeroSprite(ctx, heroCx, heroGroundY - hopY);

      if (hopT > 0.1 && hopT < 0.88) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(heroCx - 1, heroGroundY - hopY - 40, 3, 7);
        ctx.fillRect(heroCx - 1, heroGroundY - hopY - 31, 3, 2);
      }
    } else {
      // Standing ready with subtle idle breathing bob + starlight glint
      const bob = Math.round(Math.sin(elapsed * 3.2) * 1);
      this.drawHeroSprite(ctx, heroCx, heroGroundY + bob);

      const glint = (Math.sin(elapsed * 5.2) + 1) * 0.5;
      ctx.fillStyle = `rgba(254, 240, 138, ${(0.35 + glint * 0.6).toFixed(2)})`;
      ctx.fillRect(heroCx + 11, heroGroundY + bob - 22, 5, 1);
      ctx.fillRect(heroCx + 13, heroGroundY + bob - 24, 1, 5);
    }

    // 6. Drifting golden Starfall motes
    for (const m of MOTES) {
      const my = (((m.yFrac - elapsed * m.speed) % 1) + 1) % 1;
      const mx = m.xFrac * W + Math.sin(elapsed * 1.5 + m.phase) * 7;
      const alpha = 0.22 + 0.55 * ((Math.sin(elapsed * 3.1 + m.phase) + 1) * 0.5);
      ctx.fillStyle = `rgba(254, 243, 199, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(mx), Math.round(my * H), m.size, m.size);
    }
  }

  private drawHeroSprite(ctx: CanvasRenderingContext2D, centerX: number, groundY: number): void {
    if (this.heroSprite) {
      const drawW = 32;
      const drawH = 32;
      ctx.drawImage(
        this.heroSprite,
        Math.round(centerX - drawW / 2),
        Math.round(groundY - drawH + 3),
        drawW,
        drawH
      );
      return;
    }

    // Fallback miniature pixel hero if sprite is unavailable
    const pal = CLASS_SLEEP_PALETTE[this.heroClassId] ?? CLASS_SLEEP_PALETTE.knight;
    ctx.fillStyle = '#3b2416';
    ctx.fillRect(centerX - 6, groundY - 22, 12, 5);
    ctx.fillStyle = '#f3cba5';
    ctx.fillRect(centerX - 5, groundY - 17, 10, 6);
    ctx.fillStyle = pal.tunic;
    ctx.fillRect(centerX - 7, groundY - 11, 14, 8);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(centerX - 5, groundY - 3, 4, 4);
    ctx.fillRect(centerX + 1, groundY - 3, 4, 4);
  }
}
