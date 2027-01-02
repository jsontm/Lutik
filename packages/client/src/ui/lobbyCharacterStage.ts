import {
  CLASS_DEFS,
  xpForNextLevel,
  type CharacterSlotStats,
  type CharacterSlotSummary,
  type ClassId,
  type PetId
} from '@lutik/shared';
import { getCharacterSprite, type CharacterPose } from '../characterSprites';
import { getPetSpriteCanvas, type PetPose } from '../petSprites';

export const STAGE_SLOTS_PER_PAGE = 5;
export const STAGE_LOGICAL_WIDTH = 620;
export const STAGE_LOGICAL_HEIGHT = 336;
export const STAGE_MIN_LOGICAL_HEIGHT = 312;
export const STAGE_MAX_LOGICAL_HEIGHT = 448;

/**
 * Computes an aspect-matched logical canvas height (keeping logical width fixed at 620)
 * so all 5 hilltop pedestals remain fully visible horizontally without pixel stretching
 * while extra height naturally opens up more scenic sky above the characters.
 */
export function computeAdaptiveStageHeight(boxWidth: number, boxHeight: number): number {
  if (!Number.isFinite(boxWidth) || !Number.isFinite(boxHeight) || boxWidth <= 0 || boxHeight <= 0) {
    return STAGE_LOGICAL_HEIGHT;
  }
  const ideal = Math.round((STAGE_LOGICAL_WIDTH * boxHeight) / boxWidth);
  return Math.max(STAGE_MIN_LOGICAL_HEIGHT, Math.min(STAGE_MAX_LOGICAL_HEIGHT, ideal));
}

export type StageBiomeMood = 'dawn' | 'forest' | 'frost' | 'ashen' | 'twilight' | 'desert';

interface MoodPalette {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  sunGlow: string;
  farRidge: string;
  midRidge: string;
  hillTop: string;
  hillGrass: string;
  hillShadow: string;
  firefly: string;
}

const MOOD_PALETTES: Record<StageBiomeMood, MoodPalette> = {
  dawn: {
    skyTop: '#1b2238',
    skyMid: '#3d3958',
    skyHorizon: '#c98854',
    sunGlow: 'rgba(255, 211, 128, 0.34)',
    farRidge: '#2b2d47',
    midRidge: '#23353e',
    hillTop: '#3b643b',
    hillGrass: '#2b4d2f',
    hillShadow: '#1b3120',
    firefly: '#ffe28a'
  },
  forest: {
    skyTop: '#14232d',
    skyMid: '#24414b',
    skyHorizon: '#7da879',
    sunGlow: 'rgba(182, 238, 168, 0.28)',
    farRidge: '#1d363b',
    midRidge: '#1b3c32',
    hillTop: '#35663e',
    hillGrass: '#254a2d',
    hillShadow: '#162d1c',
    firefly: '#b8ff9c'
  },
  frost: {
    skyTop: '#131d33',
    skyMid: '#263e63',
    skyHorizon: '#87b2d6',
    sunGlow: 'rgba(184, 229, 255, 0.3)',
    farRidge: '#243554',
    midRidge: '#2b4564',
    hillTop: '#6e8ea8',
    hillGrass: '#4e6c87',
    hillShadow: '#2b4056',
    firefly: '#c2f0ff'
  },
  ashen: {
    skyTop: '#1b141a',
    skyMid: '#432528',
    skyHorizon: '#b95c34',
    sunGlow: 'rgba(255, 134, 72, 0.3)',
    farRidge: '#301d22',
    midRidge: '#3a2523',
    hillTop: '#56433b',
    hillGrass: '#3e302b',
    hillShadow: '#241b19',
    firefly: '#ffae66'
  },
  twilight: {
    skyTop: '#131428',
    skyMid: '#28264a',
    skyHorizon: '#635c8d',
    sunGlow: 'rgba(167, 185, 255, 0.28)',
    farRidge: '#201f3c',
    midRidge: '#222b44',
    hillTop: '#354959',
    hillGrass: '#263544',
    hillShadow: '#16202b',
    firefly: '#b6d5ff'
  },
  desert: {
    skyTop: '#1f2338',
    skyMid: '#594246',
    skyHorizon: '#df9c55',
    sunGlow: 'rgba(255, 215, 130, 0.35)',
    farRidge: '#4b373a',
    midRidge: '#684a39',
    hillTop: '#9c7847',
    hillGrass: '#7c5c34',
    hillShadow: '#4d371e',
    firefly: '#ffe694'
  }
};

export function getStageBiomeMood(zoneId?: string | null): StageBiomeMood {
  const z = (zoneId ?? '').toLowerCase();
  if (!z || z.includes('valenhold') || z.includes('meadow') || z.includes('sunbrook') || z.includes('tutorial') || z.includes('guild')) {
    return 'dawn';
  }
  if (z.includes('whisper') || z.includes('briar') || z.includes('blight') || z.includes('highland') || z.includes('frontier')) {
    return 'forest';
  }
  if (z.includes('frost') || z.includes('glacier') || z.includes('snow') || z.includes('ironpeak')) {
    return 'frost';
  }
  if (z.includes('ash') || z.includes('vanguard') || z.includes('cinder') || z.includes('slag') || z.includes('foundry') || z.includes('caldera') || z.includes('ruins') || z.includes('warfront')) {
    return 'ashen';
  }
  if (z.includes('desert') || z.includes('dune') || z.includes('mirage')) {
    return 'desert';
  }
  return 'twilight';
}

/**
 * Fallback stat estimator if a CharacterSlotSummary was returned by an older payload without `stats`.
 */
export function computeFallbackSlotStats(ch: CharacterSlotSummary): CharacterSlotStats {
  const cls = CLASS_DEFS[ch.classId] ?? CLASS_DEFS.knight;
  const lv = Math.max(1, ch.level);
  const upg = Math.max(0, ch.weaponUpgrade ?? 0);
  const maxHp = Math.round(cls.baseHp + (lv - 1) * cls.hpPerLevel);
  const maxMp = Math.round(cls.baseMp + (lv - 1) * cls.mpPerLevel);
  const attackPower = Math.round(cls.baseAttack + (lv - 1) * 2.2 + upg * 3);
  const magicPower = Math.round(cls.baseMagic + (lv - 1) * 2.4 + upg * 3);
  const defense = Math.round(cls.baseDefense + (lv - 1) * 1.4);
  const primaryOffense = ch.classId === 'wizard' ? magicPower : attackPower;
  const powerLevel = Math.max(10, Math.round(lv * 12 + primaryOffense * 2.2 + defense * 1.4 + maxHp * 0.12));
  const baseStat = 5 + Math.floor((lv - 1) * 1.5);
  return {
    maxHp,
    maxMp,
    attackPower,
    magicPower,
    defense,
    critChance: Math.min(45, Math.round(cls.baseCrit + lv * 0.35)),
    powerLevel,
    totalSkillLevel: 12,
    xp: 0,
    xpToNext: xpForNextLevel(lv),
    coreStats: {
      str: ch.classId === 'knight' ? baseStat + lv : baseStat,
      dex: ch.classId === 'ranger' ? baseStat + lv : baseStat,
      int: ch.classId === 'wizard' ? baseStat + lv : baseStat,
      vit: baseStat
    },
    questsCompleted: 0,
    bestTrialWave: 0
  };
}

/**
 * Resolves the best default slot index when the character roster loads or changes:
 * preserves `prevSelectedSlot` if valid & occupied, otherwise focuses the most recently
 * played character (or highest level on ties), falling back to slot 0 if roster is empty.
 */
export function resolveStageSelectionAfterRosterChange(
  characters: CharacterSlotSummary[],
  maxSlots: number,
  prevSelectedSlot: number | null
): number {
  const safeMax = Math.max(1, maxSlots);
  if (prevSelectedSlot !== null && prevSelectedSlot >= 0 && prevSelectedSlot < safeMax) {
    if (characters.some((c) => c.slotIndex === prevSelectedSlot)) {
      return prevSelectedSlot;
    }
  }
  if (characters.length === 0) return 0;
  const sorted = [...characters].sort(
    (a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0) || b.level - a.level || a.slotIndex - b.slotIndex
  );
  return Math.max(0, Math.min(safeMax - 1, sorted[0].slotIndex));
}

/**
 * Steps selection left (-1) or right (+1). When `occupiedOnly` is true and at least 2 characters exist,
 * toggles smoothly between occupied characters; otherwise cycles across all slots.
 */
export function stepSlotSelection(
  currentSlot: number,
  delta: -1 | 1,
  maxSlots: number,
  characters: CharacterSlotSummary[],
  occupiedOnly = false
): number {
  const safeMax = Math.max(1, maxSlots);
  if (occupiedOnly && characters.length > 0) {
    const occupied = [...characters]
      .map((c) => c.slotIndex)
      .filter((idx) => idx >= 0 && idx < safeMax)
      .sort((a, b) => a - b);
    if (occupied.length > 0) {
      const pos = occupied.indexOf(currentSlot);
      if (pos >= 0) {
        return occupied[(pos + delta + occupied.length) % occupied.length];
      }
      if (delta > 0) {
        return occupied.find((idx) => idx > currentSlot) ?? occupied[0];
      }
      for (let i = occupied.length - 1; i >= 0; i--) {
        if (occupied[i] < currentSlot) return occupied[i];
      }
      return occupied[occupied.length - 1];
    }
  }
  return (currentSlot + delta + safeMax) % safeMax;
}

export function getHeroFlourishPose(ch: Pick<CharacterSlotSummary, 'classId' | 'jobTier' | 'subClass'>, progress: number): CharacterPose {
  if ((ch.jobTier ?? 0) === 0) {
    return progress < 0.55 ? 'bonk_leap' : 'idle';
  }
  if (ch.classId === 'wizard') {
    if (progress < 0.35) return 'mage_gather';
    if (progress < 0.85) return 'mage_burst_cast';
    return 'float0';
  }
  if (ch.classId === 'ranger') {
    if (progress < 0.45) return 'bow_draw';
    if (progress < 0.85) return 'bow_release';
    return 'focus_stance';
  }
  // Knight / Paladin / Berserker
  if (ch.subClass === 'paladin') {
    return progress < 0.42 ? 'circle_salute' : progress < 0.88 ? 'sanctuary_wings' : 'idle';
  }
  if (ch.subClass === 'berserker') {
    return progress < 0.42 ? 'frenzy_roar' : progress < 0.88 ? 'slash_fore' : 'idle';
  }
  return progress < 0.45 ? 'circle_salute' : progress < 0.88 ? 'slash_fore' : 'idle';
}

export function getHeroIdlePose(ch: Pick<CharacterSlotSummary, 'classId'>, timeSec: number, seed: number): CharacterPose {
  if (ch.classId === 'wizard') {
    return Math.floor(timeSec * 2.4 + seed) % 2 === 0 ? 'float0' : 'float1';
  }
  return 'idle';
}

interface PedestalCoord {
  slotInPage: number;
  x: number;
  y: number;
}

const PEDESTAL_LAYOUT: PedestalCoord[] = [
  { slotInPage: 0, x: 94, y: 234 },
  { slotInPage: 1, x: 202, y: 250 },
  { slotInPage: 2, x: 310, y: 262 },
  { slotInPage: 3, x: 418, y: 250 },
  { slotInPage: 4, x: 526, y: 234 }
];

interface FireflyMote {
  x: number;
  y: number;
  speedX: number;
  phase: number;
  amp: number;
  size: number;
}

function createFireflies(count: number, width: number, height: number): FireflyMote[] {
  const out: FireflyMote[] = [];
  for (let i = 0; i < count; i++) {
    const s = Math.sin(i * 78.233 + 12.9898) * 43758.5453;
    const f1 = s - Math.floor(s);
    const s2 = Math.sin(i * 39.119 + 91.771) * 28411.123;
    const f2 = s2 - Math.floor(s2);
    out.push({
      x: f1 * width,
      y: height * (0.28 + f2 * 0.58),
      speedX: 5 + (i % 4) * 2.6,
      phase: i * 1.37,
      amp: 4 + (i % 3) * 3,
      size: i % 3 === 0 ? 3 : 2
    });
  }
  return out;
}

function drawRoundedPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawScenicBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  palette: MoodPalette,
  fireflies: FireflyMote[],
  compact = false
): void {
  // 1. Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(0.55, palette.skyMid);
  skyGrad.addColorStop(1, palette.skyHorizon);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Twinkling upper stars
  for (let i = 0; i < (compact ? 14 : 26); i++) {
    const sx = ((i * 97 + 23) % (w - 20)) + 10;
    const sy = ((i * 53 + 11) % Math.max(18, Math.floor(h * 0.34))) + 6;
    const twinkle = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.9));
    ctx.fillStyle = `rgba(255, 245, 215, ${twinkle.toFixed(2)})`;
    ctx.fillRect(sx, sy, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
  }

  // 3. Warm horizon sun / dawn halo
  const sunX = w * 0.5;
  const sunY = h * (compact ? 0.62 : 0.54);
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, w * 0.36);
  sunGrad.addColorStop(0, palette.sunGlow);
  sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, w, h);

  // 4. Gently drifting layered pixel clouds
  const cloudCount = compact ? 3 : 5;
  for (let i = 0; i < cloudCount; i++) {
    const cw = 48 + (i % 3) * 26;
    const cx = (((i * 145 + t * (4 + (i % 3) * 1.8)) % (w + cw + 40)) - cw - 10);
    const cy = (compact ? 14 : 24) + (i % 3) * (compact ? 11 : 18);
    ctx.fillStyle = 'rgba(255, 232, 200, 0.14)';
    ctx.fillRect(Math.round(cx), cy, cw, compact ? 6 : 8);
    ctx.fillRect(Math.round(cx + 8), cy - 4, cw - 16, compact ? 5 : 6);
    ctx.fillStyle = 'rgba(255, 246, 224, 0.1)';
    ctx.fillRect(Math.round(cx + 14), cy - 6, Math.max(12, cw - 28), 3);
  }

  // 5. Far mountain ridge + distant Valenhold Keep silhouette
  const ridgeBaseY = Math.round(h * (compact ? 0.68 : 0.61));
  ctx.fillStyle = palette.farRidge;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, ridgeBaseY + 6);
  ctx.lineTo(w * 0.15, ridgeBaseY - (compact ? 10 : 22));
  ctx.lineTo(w * 0.32, ridgeBaseY + 2);
  ctx.lineTo(w * 0.48, ridgeBaseY - (compact ? 14 : 28));
  ctx.lineTo(w * 0.68, ridgeBaseY - (compact ? 4 : 10));
  ctx.lineTo(w * 0.85, ridgeBaseY - (compact ? 12 : 24));
  ctx.lineTo(w, ridgeBaseY);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Distant Valenhold spires centered on the ridge
  const keepX = Math.round(w * 0.5);
  const keepY = ridgeBaseY - (compact ? 14 : 26);
  ctx.fillStyle = palette.farRidge;
  ctx.fillRect(keepX - 18, keepY + 4, 36, compact ? 16 : 24);
  ctx.fillRect(keepX - 24, keepY - 2, 10, compact ? 20 : 28);
  ctx.fillRect(keepX + 14, keepY - 2, 10, compact ? 20 : 28);
  ctx.fillRect(keepX - 6, keepY - 10, 12, compact ? 28 : 36);
  // Warm lit castle windows
  const winAlpha = 0.55 + 0.25 * Math.sin(t * 2.1);
  ctx.fillStyle = `rgba(255, 220, 130, ${winAlpha.toFixed(2)})`;
  ctx.fillRect(keepX - 2, keepY - 4, 4, 5);
  ctx.fillRect(keepX - 20, keepY + 4, 3, 4);
  ctx.fillRect(keepX + 17, keepY + 4, 3, 4);

  // 6. Midground pine hills
  const midY = Math.round(h * (compact ? 0.76 : 0.68));
  ctx.fillStyle = palette.midRidge;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.quadraticCurveTo(w * 0.24, midY - 18, w * 0.5, midY + 4);
  ctx.quadraticCurveTo(w * 0.78, midY - 16, w, midY + 2);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Silhouette pine trees on left/right edges
  const pineXs = compact ? [24, 52, w - 54, w - 24] : [26, 56, 94, w - 96, w - 58, w - 24];
  for (let i = 0; i < pineXs.length; i++) {
    const px = pineXs[i];
    const py = midY + (i % 2 === 0 ? -4 : 2);
    const sway = Math.sin(t * 1.4 + i) * 1.1;
    ctx.fillStyle = palette.midRidge;
    for (let tier = 0; tier < 3; tier++) {
      const tw = (compact ? 11 : 15) - tier * 3;
      const ty = py - tier * (compact ? 6 : 9);
      ctx.beginPath();
      ctx.moveTo(px + sway, ty - (compact ? 8 : 11));
      ctx.lineTo(px - tw, ty + 2);
      ctx.lineTo(px + tw, ty + 2);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 7. Foreground Valenhold grassy overlook hill
  const hillY = Math.round(h * (compact ? 0.78 : 0.65));
  const hillGrad = ctx.createLinearGradient(0, hillY - 12, 0, h);
  hillGrad.addColorStop(0, palette.hillTop);
  hillGrad.addColorStop(0.42, palette.hillGrass);
  hillGrad.addColorStop(1, palette.hillShadow);
  ctx.fillStyle = hillGrad;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, hillY + 8);
  ctx.quadraticCurveTo(w * 0.5, hillY - (compact ? 14 : 26), w, hillY + 8);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Warm sunlit rim along crest of hill
  ctx.strokeStyle = 'rgba(255, 232, 165, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, hillY + 8);
  ctx.quadraticCurveTo(w * 0.5, hillY - (compact ? 14 : 26), w, hillY + 8);
  ctx.stroke();

  // Subtle wildflower & grass tufts
  const tuftCount = compact ? 10 : 18;
  for (let i = 0; i < tuftCount; i++) {
    const gx = Math.round(((i * 67 + 19) % (w - 30)) + 15);
    const gy = Math.round(hillY + 14 + ((i * 37) % Math.max(16, h - hillY - 24)));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(gx, gy, 2, 4);
    ctx.fillRect(gx + 3, gy + 1, 2, 3);
    if (i % 3 === 0) {
      ctx.fillStyle = i % 6 === 0 ? '#f7dc7a' : '#e8a2b8';
      ctx.fillRect(gx + 1, gy - 1, 2, 2);
    }
  }

  // 8. Cozy wooden roadside lantern post on the left ridge
  const postX = compact ? 42 : 40;
  const postBaseY = Math.round(hillY + (compact ? 14 : 18));
  const postH = compact ? 32 : 44;
  ctx.fillStyle = '#3b2818';
  ctx.fillRect(postX, postBaseY - postH, 4, postH);
  ctx.fillRect(postX, postBaseY - postH + 4, 14, 3);
  const swing = Math.sin(t * 2.3) * 1.4;
  const lanX = postX + 12 + swing;
  const lanY = postBaseY - postH + 10;
  const glowR = (compact ? 18 : 26) + Math.sin(t * 5.2) * 2.5;
  const lanGlow = ctx.createRadialGradient(lanX, lanY, 2, lanX, lanY, glowR);
  lanGlow.addColorStop(0, 'rgba(255, 224, 130, 0.55)');
  lanGlow.addColorStop(0.5, 'rgba(255, 178, 72, 0.18)');
  lanGlow.addColorStop(1, 'rgba(255, 178, 72, 0)');
  ctx.fillStyle = lanGlow;
  ctx.beginPath();
  ctx.arc(lanX, lanY, glowR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22170f';
  ctx.fillRect(Math.round(lanX - 3), Math.round(lanY - 4), 6, 8);
  ctx.fillStyle = '#ffe28a';
  ctx.fillRect(Math.round(lanX - 2), Math.round(lanY - 2), 4, 4);

  // 9. Drifting golden fireflies / dusk motes
  for (const m of fireflies) {
    const mx = (m.x + t * m.speedX) % (w + 16) - 8;
    const my = m.y + Math.sin(t * 1.8 + m.phase) * m.amp;
    const alpha = 0.25 + 0.6 * (0.5 + 0.5 * Math.sin(t * 3.1 + m.phase));
    ctx.fillStyle = palette.firefly;
    ctx.globalAlpha = alpha;
    ctx.fillRect(Math.round(mx), Math.round(my), m.size, m.size);
  }
  ctx.globalAlpha = 1;
}

export interface MapleCharacterStageCallbacks {
  onSelectSlot: (slotIndex: number, isOccupied: boolean, clickedAlreadySelected: boolean) => void;
  onEnterCharacter: (ch: CharacterSlotSummary) => void;
  onCreateInSlot: (slotIndex: number) => void;
}

/**
 * Interactive MapleStory-style living hilltop character stage.
 * Renders up to 5 character pedestals per page with live pixel-art equipment,
 * cosmetics, companion pets, golden spotlight, hover & selection flourish animations,
 * and click/double-click/touch hit detection.
 */
export class MapleCharacterStage {
  private ctx: CanvasRenderingContext2D | null;
  private rafId: number | null = null;
  private running = false;
  private charactersBySlot = new Map<number, CharacterSlotSummary>();
  private maxSlots = 5;
  private pageIndex = 0;
  private selectedSlot = 0;
  private hoveredSlot: number | null = null;
  private flourishSlot: number | null = null;
  private flourishStartedAt = 0;
  private lastClickSlot: number | null = null;
  private lastClickAt = 0;
  private logicalHeight = STAGE_LOGICAL_HEIGHT;
  private fireflies = createFireflies(18, STAGE_LOGICAL_WIDTH, STAGE_LOGICAL_HEIGHT);

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly callbacks: MapleCharacterStageCallbacks
  ) {
    this.canvas.width = STAGE_LOGICAL_WIDTH;
    this.canvas.height = this.logicalHeight;
    this.ctx = this.canvas.getContext('2d');
    if (this.ctx) {
      this.ctx.imageSmoothingEnabled = false;
    }

    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerleave', this.handlePointerLeave);
    this.canvas.addEventListener('click', this.handleClick);
  }

  private syncLogicalHeight(): void {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return;
    const nextHeight = computeAdaptiveStageHeight(rect.width, rect.height);
    if (Math.abs(nextHeight - this.logicalHeight) >= 2) {
      this.logicalHeight = nextHeight;
      this.canvas.height = nextHeight;
      this.fireflies = createFireflies(18, STAGE_LOGICAL_WIDTH, nextHeight);
      if (this.ctx) {
        this.ctx.imageSmoothingEnabled = false;
      }
    }
  }

  private getPedestalYOffset(): number {
    return Math.round((this.logicalHeight - STAGE_LOGICAL_HEIGHT) * 0.85);
  }

  public setData(characters: CharacterSlotSummary[], maxSlots: number, selectedSlot: number): void {
    this.charactersBySlot.clear();
    for (const ch of characters) {
      this.charactersBySlot.set(ch.slotIndex, ch);
    }
    this.maxSlots = Math.max(1, maxSlots);
    const clampedSlot = Math.max(0, Math.min(this.maxSlots - 1, selectedSlot));
    const slotChanged = clampedSlot !== this.selectedSlot;
    this.selectedSlot = clampedSlot;
    this.pageIndex = Math.floor(clampedSlot / STAGE_SLOTS_PER_PAGE);
    if (slotChanged) {
      this.triggerFlourish(clampedSlot);
    }
    this.renderFrame(performance.now());
  }

  public setPage(page: number): void {
    const totalPages = this.getTotalPages();
    this.pageIndex = Math.max(0, Math.min(totalPages - 1, page));
    this.renderFrame(performance.now());
  }

  public getPage(): number {
    return this.pageIndex;
  }

  public getTotalPages(): number {
    return Math.max(1, Math.ceil(this.maxSlots / STAGE_SLOTS_PER_PAGE));
  }

  public triggerFlourish(slotIndex: number): void {
    this.flourishSlot = slotIndex;
    this.flourishStartedAt = performance.now();
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    const loop = (now: number) => {
      if (!this.running) return;
      this.renderFrame(now);
      this.rafId = window.requestAnimationFrame(loop);
    };
    this.rafId = window.requestAnimationFrame(loop);
  }

  public stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private getSlotAtCanvasPos(logicalX: number, logicalY: number): number | null {
    const pageStart = this.pageIndex * STAGE_SLOTS_PER_PAGE;
    const slotsOnPage = Math.min(STAGE_SLOTS_PER_PAGE, this.maxSlots - pageStart);
    const yShift = this.getPedestalYOffset();
    let bestSlot: number | null = null;
    let bestDist = Infinity;

    for (let i = 0; i < slotsOnPage; i++) {
      const slotIdx = pageStart + i;
      const p = PEDESTAL_LAYOUT[i];
      const basePy = p.y + yShift;
      const isSelected = slotIdx === this.selectedSlot;
      const centerX = p.x;
      const centerY = basePy - (isSelected ? 36 : 30);
      const dx = logicalX - centerX;
      const dy = logicalY - centerY;
      // Generous vertical bounding box around hero + nameplate + pedestal
      if (Math.abs(dx) <= 50 && logicalY >= basePy - 108 && logicalY <= basePy + 42) {
        const dist = Math.hypot(dx, dy * 0.7);
        if (dist < bestDist) {
          bestDist = dist;
          bestSlot = slotIdx;
        }
      }
    }
    return bestSlot;
  }

  private mapPointerToLogical(ev: PointerEvent | MouseEvent): { x: number; y: number } {
    this.syncLogicalHeight();
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = STAGE_LOGICAL_WIDTH / Math.max(1, rect.width);
    const scaleY = this.logicalHeight / Math.max(1, rect.height);
    return {
      x: (ev.clientX - rect.left) * scaleX,
      y: (ev.clientY - rect.top) * scaleY
    };
  }

  private handlePointerMove = (ev: PointerEvent): void => {
    const { x, y } = this.mapPointerToLogical(ev);
    const hit = this.getSlotAtCanvasPos(x, y);
    if (hit !== this.hoveredSlot) {
      this.hoveredSlot = hit;
      this.canvas.style.cursor = hit !== null ? 'pointer' : 'default';
    }
  };

  private handlePointerLeave = (): void => {
    this.hoveredSlot = null;
    this.canvas.style.cursor = 'default';
  };

  private handleClick = (ev: MouseEvent): void => {
    const { x, y } = this.mapPointerToLogical(ev);
    const slotIdx = this.getSlotAtCanvasPos(x, y);
    if (slotIdx === null) return;

    const now = performance.now();
    const isDoubleClick = this.lastClickSlot === slotIdx && now - this.lastClickAt <= 420;
    this.lastClickSlot = slotIdx;
    this.lastClickAt = now;

    const ch = this.charactersBySlot.get(slotIdx);
    const wasSelected = slotIdx === this.selectedSlot;

    if (ch) {
      if (isDoubleClick && wasSelected) {
        this.callbacks.onEnterCharacter(ch);
        return;
      }
      this.selectedSlot = slotIdx;
      this.triggerFlourish(slotIdx);
      this.callbacks.onSelectSlot(slotIdx, true, wasSelected);
    } else {
      if (wasSelected || isDoubleClick) {
        this.callbacks.onCreateInSlot(slotIdx);
        return;
      }
      this.selectedSlot = slotIdx;
      this.callbacks.onSelectSlot(slotIdx, false, false);
    }
  };

  private renderFrame(nowMs: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.syncLogicalHeight();
    ctx.imageSmoothingEnabled = false;
    const t = nowMs / 1000;
    const stageH = this.logicalHeight;
    const yShift = this.getPedestalYOffset();

    const selectedChar = this.charactersBySlot.get(this.selectedSlot);
    const mood = getStageBiomeMood(selectedChar?.zoneId);
    const palette = MOOD_PALETTES[mood];

    drawScenicBackdrop(ctx, STAGE_LOGICAL_WIDTH, stageH, t, palette, this.fireflies, false);

    const pageStart = this.pageIndex * STAGE_SLOTS_PER_PAGE;
    const slotsOnPage = Math.min(STAGE_SLOTS_PER_PAGE, this.maxSlots - pageStart);

    // Draw pedestals back-to-front so foreground center pedestal naturally layers cleanly
    const drawOrder = Array.from({ length: slotsOnPage }, (_, i) => i).sort(
      (a, b) => PEDESTAL_LAYOUT[a].y - PEDESTAL_LAYOUT[b].y
    );

    for (const i of drawOrder) {
      const slotIdx = pageStart + i;
      const p = PEDESTAL_LAYOUT[i];
      const ch = this.charactersBySlot.get(slotIdx);
      const isSelected = slotIdx === this.selectedSlot;
      const isHovered = slotIdx === this.hoveredSlot;
      const stepForwardY = isSelected ? 6 : isHovered ? 2 : 0;
      const px = p.x;
      const py = p.y + yShift + stepForwardY;

      // Spotlight shaft behind selected hero
      if (isSelected) {
        const beamTop = Math.max(24, 24 + Math.round(yShift * 0.45));
        const beamGrad = ctx.createLinearGradient(px, beamTop + 4, px, py + 12);
        beamGrad.addColorStop(0, 'rgba(255, 224, 138, 0.0)');
        beamGrad.addColorStop(0.45, 'rgba(255, 220, 128, 0.14)');
        beamGrad.addColorStop(1, 'rgba(255, 206, 98, 0.24)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(px - 22, beamTop);
        ctx.lineTo(px + 22, beamTop);
        ctx.lineTo(px + 48, py + 10);
        ctx.lineTo(px - 48, py + 10);
        ctx.closePath();
        ctx.fill();
      }

      // Mossy stone stepping pedestal
      ctx.fillStyle = 'rgba(10, 12, 10, 0.42)';
      ctx.beginPath();
      ctx.ellipse(px, py + 9, 36, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isSelected ? '#6d6253' : '#4a4339';
      ctx.beginPath();
      ctx.ellipse(px, py + 4, 33, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isSelected ? '#8e7f68' : '#62584b';
      ctx.beginPath();
      ctx.ellipse(px, py + 1.5, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Golden selection rune ring / hover highlight
      if (isSelected || isHovered) {
        const pulse = 0.65 + 0.35 * Math.sin(t * 4.2);
        ctx.strokeStyle = isSelected
          ? `rgba(255, 214, 104, ${(0.72 * pulse + 0.2).toFixed(2)})`
          : 'rgba(245, 222, 165, 0.48)';
        ctx.lineWidth = isSelected ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.ellipse(px, py + 2.5, 36 + (isSelected ? Math.sin(t * 3.5) * 1.6 : 0), 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (ch) {
        const flourishElapsed = this.flourishSlot === slotIdx ? (nowMs - this.flourishStartedAt) / 1000 : 99;
        const inFlourish = flourishElapsed >= 0 && flourishElapsed < 0.95;
        const pose = inFlourish
          ? getHeroFlourishPose(ch, flourishElapsed / 0.95)
          : getHeroIdlePose(ch, t, slotIdx * 1.13);

        const sprite = getCharacterSprite(ch.classId, pose, ch.equipped, ch.cosmetics);
        const scale = 2; // Crisp 2x integer pixel scale (96x96)
        const dw = sprite.width * scale;
        const dh = sprite.height * scale;

        const isWizard = ch.classId === 'wizard';
        const floatBob = isWizard
          ? Math.sin(t * 3.1 + slotIdx) * 3.2 - 3
          : Math.sin(t * 2.4 + slotIdx * 1.7) * (isSelected ? 1.4 : 0.7);
        const flourishHop = inFlourish ? -Math.sin((flourishElapsed / 0.95) * Math.PI) * 5 : 0;

        // Ground shadow under feet
        ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
        ctx.beginPath();
        ctx.ellipse(px, py + 1, isSelected ? 17 : 15, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Companion pet hopping beside hero if active!
        if (ch.activePetId) {
          const petPose: PetPose = inFlourish
            ? Math.floor(t * 8) % 2 === 0
              ? 'walk0'
              : 'walk2'
            : Math.floor(t * 2.2 + slotIdx) % 2 === 0
              ? 'idle0'
              : 'idle1';
          const petCanvas = getPetSpriteCanvas(ch.activePetId as PetId, petPose, 'down_diag');
          const petHop = inFlourish ? -Math.abs(Math.sin(t * 10)) * 5 : Math.sin(t * 2.6 + slotIdx) * 0.8;
          const petX = Math.round(px + 24);
          const petY = Math.round(py - 26 + petHop);
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
          ctx.beginPath();
          ctx.ellipse(petX + 14, py + 3, 10, 3.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(petCanvas, petX, petY, 30, 25);
        }

        // Draw hero sprite cleanly grounded on pedestal
        const drawX = Math.round(px - dw / 2);
        const drawY = Math.round(py - dh + 14 + floatBob + flourishHop);
        ctx.drawImage(sprite, drawX, drawY, dw, dh);

        // Rising golden motes around selected hero
        if (isSelected) {
          for (let sp = 0; sp < 4; sp++) {
            const phase = (t * 0.75 + sp * 0.25) % 1;
            const sx = px + Math.sin(t * 2.4 + sp * 2.1) * 24;
            const sy = py - 6 - phase * 68;
            ctx.fillStyle = `rgba(255, 228, 138, ${((1 - phase) * 0.75).toFixed(2)})`;
            ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
          }
        }

        // Selected hero floating Title or Guild Tag ribbon above head
        if (isSelected && (ch.titleText || ch.guildTag)) {
          const ribbon = ch.titleText ? `«${ch.titleText}»` : `[${ch.guildTag}]`;
          ctx.font = '600 9px Inter, system-ui, sans-serif';
          const tw = Math.min(104, ctx.measureText(ribbon).width + 10);
          const rx = Math.round(px - tw / 2);
          const ry = Math.round(drawY + 2);
          drawRoundedPill(ctx, rx, ry, tw, 15, 5);
          ctx.fillStyle = 'rgba(20, 15, 11, 0.82)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(245, 200, 92, 0.65)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#ffe599';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(ribbon, px, ry + 8, tw - 6);
        }

        // MapleStory-style Nameplate Pill beneath pedestal
        const displayName = ch.name.length > 15 ? `${ch.name.slice(0, 14)}…` : ch.name;
        const lvLabel = `Lv.${ch.level}`;
        ctx.font = '700 9.5px Inter, system-ui, sans-serif';
        const nameW = ctx.measureText(displayName).width;
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        const lvW = ctx.measureText(lvLabel).width;
        const pillW = Math.max(78, Math.min(118, Math.ceil(nameW + lvW + 18)));
        const pillH = 20;
        const pillX = Math.round(px - pillW / 2);
        const pillY = Math.round(py + 14);

        drawRoundedPill(ctx, pillX, pillY, pillW, pillH, 6);
        ctx.fillStyle = isSelected ? 'rgba(34, 24, 14, 0.94)' : 'rgba(17, 14, 12, 0.84)';
        ctx.fill();
        ctx.strokeStyle = isSelected ? '#f2c14e' : isHovered ? '#b0915c' : '#534637';
        ctx.lineWidth = isSelected ? 1.6 : 1;
        ctx.stroke();

        // Level pill accent on left + Hero Name
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillStyle = isSelected ? '#ffd870' : '#c6a468';
        const textStartX = pillX + 7;
        ctx.fillText(lvLabel, textStartX, pillY + 10.5);
        ctx.font = '700 10px Inter, system-ui, sans-serif';
        ctx.fillStyle = isSelected ? '#fff8e7' : '#dfd2be';
        ctx.fillText(displayName, textStartX + lvW + 5, pillY + 10.5, pillW - lvW - 16);
      } else {
        // Empty Character Pedestal: warm glowing "+ New Hero" lantern stone!
        const pulse = 0.65 + 0.35 * Math.sin(t * 2.6 + slotIdx);
        const orbY = Math.round(py - 28 + Math.sin(t * 2.1 + slotIdx) * 3);
        const orbGlow = ctx.createRadialGradient(px, orbY, 2, px, orbY, 22);
        orbGlow.addColorStop(0, `rgba(255, 214, 118, ${(isSelected ? 0.52 : 0.28 * pulse).toFixed(2)})`);
        orbGlow.addColorStop(1, 'rgba(255, 214, 118, 0)');
        ctx.fillStyle = orbGlow;
        ctx.beginPath();
        ctx.arc(px, orbY, 22, 0, Math.PI * 2);
        ctx.fill();

        // Floating golden '+' rune emblem
        ctx.fillStyle = isSelected || isHovered ? '#ffe594' : 'rgba(235, 200, 126, 0.72)';
        ctx.fillRect(px - 2, orbY - 9, 4, 18);
        ctx.fillRect(px - 9, orbY - 2, 18, 4);

        // "+ New Hero" label pill
        const pillW = 78;
        const pillH = 19;
        const pillX = Math.round(px - pillW / 2);
        const pillY = Math.round(py + 14);
        drawRoundedPill(ctx, pillX, pillY, pillW, pillH, 6);
        ctx.fillStyle = isSelected ? 'rgba(42, 32, 18, 0.92)' : 'rgba(18, 15, 12, 0.74)';
        ctx.fill();
        ctx.strokeStyle = isSelected ? '#e8ba55' : isHovered ? '#9c8256' : '#4a3f32';
        ctx.lineWidth = isSelected ? 1.4 : 1;
        ctx.stroke();

        ctx.font = '600 9.5px Inter, system-ui, sans-serif';
        ctx.fillStyle = isSelected || isHovered ? '#ffe49e' : '#b7a994';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`+ Slot #${slotIdx + 1}`, px, pillY + 10);
      }
    }

    // Subtle atmospheric vignette framing the diorama
    const vig = ctx.createRadialGradient(
      STAGE_LOGICAL_WIDTH / 2,
      stageH / 2,
      STAGE_LOGICAL_WIDTH * 0.28,
      STAGE_LOGICAL_WIDTH / 2,
      stageH / 2,
      STAGE_LOGICAL_WIDTH * 0.62
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(8, 6, 5, 0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, STAGE_LOGICAL_WIDTH, stageH);
  }
}

/**
 * Compact living hilltop diorama for the Sign-In / Title screen featuring a Knight,
 * Wizard, and Bowman standing by the dawn lantern overlooking Valenhold.
 */
export class LobbyLoginDiorama {
  private ctx: CanvasRenderingContext2D | null;
  private rafId: number | null = null;
  private running = false;
  private flourishIdx: number | null = null;
  private flourishStartedAt = 0;
  private fireflies = createFireflies(12, 520, 118);

  private readonly heroes: Array<{ classId: ClassId; x: number; y: number }> = [
    { classId: 'knight', x: 186, y: 100 },
    { classId: 'wizard', x: 264, y: 98 },
    { classId: 'ranger', x: 342, y: 100 }
  ];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly onHeroTap?: (idx: number) => void
  ) {
    this.canvas.width = 520;
    this.canvas.height = 118;
    this.ctx = this.canvas.getContext('2d');
    if (this.ctx) {
      this.ctx.imageSmoothingEnabled = false;
    }
    this.canvas.addEventListener('click', this.handleClick);
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    const loop = (now: number) => {
      if (!this.running) return;
      this.renderFrame(now);
      this.rafId = window.requestAnimationFrame(loop);
    };
    this.rafId = window.requestAnimationFrame(loop);
  }

  public stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private handleClick = (ev: MouseEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) * 520) / Math.max(1, rect.width);
    let closest = 1;
    let best = Infinity;
    for (let i = 0; i < this.heroes.length; i++) {
      const d = Math.abs(x - this.heroes[i].x);
      if (d < best) {
        best = d;
        closest = i;
      }
    }
    this.flourishIdx = closest;
    this.flourishStartedAt = performance.now();
    this.onHeroTap?.(closest);
  };

  private renderFrame(nowMs: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const t = nowMs / 1000;
    drawScenicBackdrop(ctx, 520, 118, t, MOOD_PALETTES.dawn, this.fireflies, true);

    for (let i = 0; i < this.heroes.length; i++) {
      const h = this.heroes[i];
      const elapsed = this.flourishIdx === i ? (nowMs - this.flourishStartedAt) / 1000 : 99;
      const inFlourish = elapsed >= 0 && elapsed < 0.85;
      const pose: CharacterPose = inFlourish
        ? getHeroFlourishPose({ classId: h.classId, jobTier: 1, subClass: null }, elapsed / 0.85)
        : getHeroIdlePose({ classId: h.classId }, t, i * 1.4);

      const sprite = getCharacterSprite(h.classId, pose);
      const bob =
        h.classId === 'wizard'
          ? Math.sin(t * 3.1 + i) * 2.5 - 2
          : Math.sin(t * 2.2 + i * 1.5) * 0.8;
      const hop = inFlourish ? -Math.sin((elapsed / 0.85) * Math.PI) * 5 : 0;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
      ctx.beginPath();
      ctx.ellipse(h.x, h.y + 4, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(sprite, Math.round(h.x - 36), Math.round(h.y - 62 + bob + hop), 72, 72);
    }
  }
}

/**
 * Animated hero pedestal preview shown on the Character Creation screen — plays each class's
 * signature flourish animation whenever the player switches classes!
 */
export class CreateHeroPreviewStage {
  private ctx: CanvasRenderingContext2D | null;
  private rafId: number | null = null;
  private running = false;
  private classId: ClassId = 'knight';
  private flourishStartedAt = 0;
  private fireflies = createFireflies(8, 180, 152);

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.canvas.width = 180;
    this.canvas.height = 152;
    this.ctx = this.canvas.getContext('2d');
    if (this.ctx) {
      this.ctx.imageSmoothingEnabled = false;
    }
    this.canvas.addEventListener('click', () => {
      this.flourishStartedAt = performance.now();
    });
  }

  public setClass(classId: ClassId): void {
    this.classId = classId;
    this.flourishStartedAt = performance.now();
    this.renderFrame(performance.now());
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    const loop = (now: number) => {
      if (!this.running) return;
      this.renderFrame(now);
      this.rafId = window.requestAnimationFrame(loop);
    };
    this.rafId = window.requestAnimationFrame(loop);
  }

  public stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private renderFrame(nowMs: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const t = nowMs / 1000;
    const mood: StageBiomeMood =
      this.classId === 'wizard' ? 'twilight' : this.classId === 'ranger' ? 'forest' : 'dawn';
    drawScenicBackdrop(ctx, 180, 152, t, MOOD_PALETTES[mood], this.fireflies, true);

    const px = 90;
    const py = 126;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(px, py + 6, 32, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#756857';
    ctx.beginPath();
    ctx.ellipse(px, py + 2, 28, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const elapsed = (nowMs - this.flourishStartedAt) / 1000;
    const inFlourish = elapsed >= 0 && elapsed < 0.9;
    const pose = inFlourish
      ? getHeroFlourishPose({ classId: this.classId, jobTier: 1, subClass: null }, elapsed / 0.9)
      : getHeroIdlePose({ classId: this.classId }, t, 0);

    const sprite = getCharacterSprite(this.classId, pose);
    const bob =
      this.classId === 'wizard' ? Math.sin(t * 3.1) * 3 - 3 : Math.sin(t * 2.4) * 1.1;
    const hop = inFlourish ? -Math.sin((elapsed / 0.9) * Math.PI) * 5 : 0;
    ctx.drawImage(sprite, Math.round(px - 48), Math.round(py - 84 + bob + hop), 96, 96);
  }
}
