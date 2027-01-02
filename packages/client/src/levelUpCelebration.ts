import type { CombatEffectEvent } from '@lutik/shared';

export type LevelUpCelebrationTier = 'grand' | 'skill';
export type LevelUpSfxKind =
  | 'level_up'
  | 'skill_level_up'
  | 'job_advance'
  | 'quest_complete'
  | 'mythic_drop'
  | 'pq_clear';

export interface FireworkRocketSpec {
  /** Normalized celebration progress (0..1) when rocket lifts off. */
  launchStartT: number;
  /** Normalized celebration progress (0..1) when rocket detonates overhead. */
  burstT: number;
  /** Normalized duration (0..1) the starburst sparks stay visible after detonation. */
  burstSpanT: number;
  /** Horizontal launch offset from character center, in tiles. */
  launchDx: number;
  /** Horizontal burst apex offset from character center, in tiles. */
  apexDx: number;
  /** Vertical burst apex offset from character feet (negative = upward), in tiles. */
  apexDy: number;
  /** Maximum radial spread of primary sparks, in tiles. */
  burstRadiusTiles: number;
  /** Number of primary radial sparks. */
  sparkCount: number;
  /** Optional inner double-ring spark count for grand finale peonies. */
  innerRingCount: number;
  /** Primary firework spark hue. */
  primaryColor: string;
  /** Secondary alternating spark / tip hue. */
  secondaryColor: string;
  /** Hot ignition / twinkle core hue. */
  coreColor: string;
  /** Deterministic angular twist for this burst. */
  angleOffset: number;
}

export interface LevelUpCelebrationSpec {
  tier: LevelUpCelebrationTier;
  sfxKind: LevelUpSfxKind;
  label: string;
  primaryColor: string;
  secondaryColor: string;
  durationMs: number;
  rockets: FireworkRocketSpec[];
}

export interface ActiveLevelUpCelebration extends LevelUpCelebrationSpec {
  id: string;
  trackedPlayerId: string | null;
  worldX: number;
  worldY: number;
  createdAt: number;
  seed: number;
  /** Vertical pixel lift applied when multiple level-ups fire simultaneously on one hero. */
  bannerYOffsetPx: number;
  /** True when a higher-priority/existing beam is already shining on this hero at the same instant. */
  suppressBeam: boolean;
}

const COMBAT_LEVEL_UP_RE = /^LEVEL\s+\d+!?$/i;
const JOB_ADVANCE_RE = /^(1ST JOB:|2ND JOB:|STARFALL GRADUATE!)/i;
const PQ_CLEAR_RE = /^(PQ CLEAR!|RIFT TIER \d+ CLEAR!|DIARY COMPLETE!|TOWN TOUR COMPLETE!)/i;
const QUEST_COMPLETE_RE = /^QUEST COMPLETE!/i;
const RARE_MILESTONE_DROP_RE = /^(★\s*PET DROP:|★\s*MOUNT:)/i;
const MAJOR_MILESTONE_RE =
  /^(1ST JOB:|2ND JOB:|QUEST COMPLETE!|DIARY COMPLETE!|★\s*PET DROP:|★\s*MOUNT:|PQ CLEAR!|RIFT TIER \d+ CLEAR!|STARFALL GRADUATE!|TOWN TOUR COMPLETE!)/i;
const SKILL_LEVEL_UP_RE = /^[A-Z][A-Z\s]*\s+Lv\.?\s*\d+!?$/i;

function isHexColor(value: string | undefined): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

export function hashCelebrationSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

/**
 * Classifies an incoming effect event into either a grand level-up celebration,
 * a skill level-up celebration, or null (ordinary floating status text).
 */
export function classifyLevelUpCelebration(
  ev: Pick<CombatEffectEvent, 'id' | 'kind' | 'text' | 'color'>
): LevelUpCelebrationSpec | null {
  const rawText = ev.text?.trim() ?? '';
  if (!rawText) return null;

  const seed = hashCelebrationSeed(`${ev.id ?? ''}:${rawText}`);
  const twist = ((seed % 100) / 100) * 0.45;

  if (ev.kind === 'levelup') {
    const isCombatLevel = COMBAT_LEVEL_UP_RE.test(rawText);
    const isMilestone = !isCombatLevel && MAJOR_MILESTONE_RE.test(rawText);
    if (!isCombatLevel && !isMilestone) return null;

    const sfxKind: LevelUpSfxKind = JOB_ADVANCE_RE.test(rawText)
      ? 'job_advance'
      : PQ_CLEAR_RE.test(rawText)
        ? 'pq_clear'
        : QUEST_COMPLETE_RE.test(rawText)
          ? 'quest_complete'
          : RARE_MILESTONE_DROP_RE.test(rawText)
            ? 'mythic_drop'
            : 'level_up';

    const eventCol = isHexColor(ev.color) ? ev.color.trim() : '#facc15';
    const beamPrimary = isCombatLevel ? '#facc15' : eventCol;
    const beamSecondary = '#f59e0b';
    const secondBurstColor = isCombatLevel ? '#38bdf8' : eventCol === '#fde047' ? '#38bdf8' : eventCol;
    const finaleBurstColor = isCombatLevel ? '#ff4d6d' : '#facc15';

    return {
      tier: 'grand',
      sfxKind,
      label: rawText,
      primaryColor: beamPrimary,
      secondaryColor: beamSecondary,
      durationMs: 2450,
      rockets: [
        {
          launchStartT: 0.03,
          burstT: 0.16,
          burstSpanT: 0.5,
          launchDx: -0.22,
          apexDx: -1.12,
          apexDy: -2.72,
          burstRadiusTiles: 0.88,
          sparkCount: 14,
          innerRingCount: 6,
          primaryColor: '#ffd43b',
          secondaryColor: '#ff7b00',
          coreColor: '#fffbeb',
          angleOffset: twist
        },
        {
          launchStartT: 0.13,
          burstT: 0.27,
          burstSpanT: 0.5,
          launchDx: 0.22,
          apexDx: 1.14,
          apexDy: -2.96,
          burstRadiusTiles: 0.92,
          sparkCount: 14,
          innerRingCount: 6,
          primaryColor: secondBurstColor,
          secondaryColor: '#fde047',
          coreColor: '#f0f9ff',
          angleOffset: twist + 0.22
        },
        {
          launchStartT: 0.27,
          burstT: 0.41,
          burstSpanT: 0.56,
          launchDx: 0.02,
          apexDx: 0.04,
          apexDy: -3.38,
          burstRadiusTiles: 1.08,
          sparkCount: 16,
          innerRingCount: 10,
          primaryColor: finaleBurstColor,
          secondaryColor: '#ffd43b',
          coreColor: '#fffbeb',
          angleOffset: twist + 0.41
        }
      ]
    };
  }

  if (ev.kind === 'skillup') {
    if (!SKILL_LEVEL_UP_RE.test(rawText)) return null;
    const skillColor = isHexColor(ev.color) ? ev.color.trim() : '#facc15';

    return {
      tier: 'skill',
      sfxKind: 'skill_level_up',
      label: rawText,
      primaryColor: skillColor,
      secondaryColor: '#facc15',
      durationMs: 2050,
      rockets: [
        {
          launchStartT: 0.04,
          burstT: 0.18,
          burstSpanT: 0.5,
          launchDx: -0.18,
          apexDx: -0.96,
          apexDy: -2.68,
          burstRadiusTiles: 0.8,
          sparkCount: 12,
          innerRingCount: 6,
          primaryColor: skillColor,
          secondaryColor: '#ffd43b',
          coreColor: '#fffbeb',
          angleOffset: twist
        },
        {
          launchStartT: 0.18,
          burstT: 0.34,
          burstSpanT: 0.54,
          launchDx: 0.18,
          apexDx: 0.92,
          apexDy: -3.02,
          burstRadiusTiles: 0.88,
          sparkCount: 14,
          innerRingCount: 8,
          primaryColor: '#ffd43b',
          secondaryColor: skillColor,
          coreColor: '#fffbeb',
          angleOffset: twist + 0.29
        }
      ]
    };
  }

  return null;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) {
    return `rgba(250, 204, 21, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

function drawPixelStar4(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  armPx: number,
  p: number,
  outerColor: string,
  coreColor = '#fffbeb',
  darkBacking = false
): void {
  const sx = Math.round(x / p) * p;
  const sy = Math.round(y / p) * p;
  const arm = Math.max(p, Math.round(armPx / p) * p);
  if (darkBacking) {
    ctx.fillStyle = 'rgba(18, 12, 6, 0.42)';
    ctx.fillRect(sx - arm - 1, sy - 1, arm * 2 + p + 2, p + 2);
    ctx.fillRect(sx - 1, sy - arm - 1, p + 2, arm * 2 + p + 2);
  }
  ctx.fillStyle = outerColor;
  ctx.fillRect(sx - arm, sy, arm * 2 + p, p);
  ctx.fillRect(sx, sy - arm, p, arm * 2 + p);
  ctx.fillStyle = coreColor;
  ctx.fillRect(sx, sy, p, p);
}

function drawPixelEllipseRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  squashY: number,
  color: string,
  p: number,
  thicknessLayers = 1
): void {
  const snap = (v: number) => Math.round(v / p) * p;
  const steps = Math.max(20, Math.min(72, Math.ceil((Math.PI * 2 * radius) / (p * 1.05))));
  ctx.fillStyle = color;
  for (let layer = 0; layer < thicknessLayers; layer++) {
    const r = Math.max(p, radius - layer * p);
    for (let i = 0; i < steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      ctx.fillRect(snap(cx + Math.cos(ang) * r), snap(cy + Math.sin(ang) * r * squashY), p, p);
    }
  }
}

function drawPixelFilledEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  p: number,
  color: string
): void {
  const rows = Math.max(1, Math.round(ry / p));
  const snapY = Math.round(cy / p) * p;
  ctx.fillStyle = color;
  for (let row = -rows; row <= rows; row++) {
    const ny = row / Math.max(1, rows + 0.35);
    const span = Math.sqrt(Math.max(0, 1 - ny * ny)) * rx;
    const halfW = Math.round(span / p) * p;
    if (halfW <= 0) continue;
    const x0 = Math.round((cx - halfW) / p) * p;
    ctx.fillRect(x0, snapY + row * p, halfW * 2, p);
  }
}

/**
 * Ground & Backlight pass: drawn underneath characters/props before Y-sorted
 * entities so the hero stands crisp and vivid INSIDE the golden ray of light
 * without being washed out by white glare.
 */
export function drawLevelUpGroundPass(
  ctx: CanvasRenderingContext2D,
  cel: ActiveLevelUpCelebration,
  cx: number,
  footY: number,
  ts: number,
  now: number
): void {
  const elapsed = now - cel.createdAt;
  if (elapsed < 0 || elapsed >= cel.durationMs) return;
  const t = elapsed / cel.durationMs;
  const p = Math.max(2, Math.round(ts / 24));
  const snap = (v: number) => Math.round(v / p) * p;
  const isGrand = cel.tier === 'grand';

  ctx.save();

  // 1. Warm golden sunlit floor pool directly beneath the hero's boots
  if (!cel.suppressBeam) {
    const poolIn = clamp01((t - 0.05) / 0.1);
    const poolOut = 1 - clamp01((t - 0.64) / 0.28);
    const poolEnv = poolIn * poolOut;
    if (poolEnv > 0.01) {
      const pulse = 1 + Math.sin(elapsed / 120) * 0.05;
      const baseRx = ts * (isGrand ? 0.96 : 0.82) * pulse * (0.76 + poolIn * 0.24);

      // Rich warm golden base using normal blending so daylight tiles glow gold instead of bleaching white
      ctx.globalAlpha = poolEnv * (isGrand ? 0.34 : 0.28);
      drawPixelFilledEllipse(ctx, cx, footY, baseRx, baseRx * 0.44, p, cel.primaryColor);

      ctx.globalAlpha = poolEnv * (isGrand ? 0.3 : 0.24);
      drawPixelFilledEllipse(ctx, cx, footY, baseRx * 0.68, baseRx * 0.3, p, '#fde047');

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = poolEnv * (isGrand ? 0.22 : 0.16);
      drawPixelFilledEllipse(ctx, cx, footY, baseRx * 0.42, baseRx * 0.19, p, '#fffbeb');
      ctx.restore();
    }

    // 2. Main Heavenly Cathedral Ray / Pillar of Light BEHIND the hero!
    const beamTopY = footY - ts * (isGrand ? 5.2 : 4.5);
    const descentFrac = clamp01(t / 0.1);
    const easedDrop = 1 - Math.pow(1 - descentFrac, 2.4);
    const beamBottomY = beamTopY + (footY + ts * 0.04 - beamTopY) * easedDrop;
    const beamFadeOut = 1 - clamp01((t - 0.62) / 0.3);
    const beamRiseOut = clamp01((t - 0.68) / 0.24);
    const effectiveBottomY = beamBottomY - beamRiseOut * ts * 0.65;

    if (beamFadeOut > 0.01 && effectiveBottomY > beamTopY + p) {
      const shimmer = 0.93 + Math.sin(elapsed / 95) * 0.07;
      const arrivalBurst = t >= 0.07 && t <= 0.28 ? Math.sin(((t - 0.07) / 0.21) * Math.PI) : 0;

      const makeShaftGrad = (hex: string, peakAlpha: number) => {
        const g = ctx.createLinearGradient(cx, beamTopY, cx, effectiveBottomY);
        g.addColorStop(0, hexToRgba(hex, 0));
        g.addColorStop(0.24, hexToRgba(hex, peakAlpha * 0.48));
        g.addColorStop(0.75, hexToRgba(hex, peakAlpha));
        g.addColorStop(0.96, hexToRgba(hex, peakAlpha * 0.88));
        g.addColorStop(1, hexToRgba(hex, 0));
        return g;
      };

      // A) Saturated golden/skill cathedral light envelope (normal alpha keeps color rich on daylight tiles!)
      const outerHalfBot = ts * (isGrand ? 0.66 : 0.56) * (0.88 + arrivalBurst * 0.14);
      const outerHalfTop = outerHalfBot * 1.46;
      ctx.fillStyle = makeShaftGrad(cel.primaryColor, (isGrand ? 0.24 : 0.21) * beamFadeOut * shimmer);
      ctx.beginPath();
      ctx.moveTo(cx - outerHalfTop, beamTopY);
      ctx.lineTo(cx + outerHalfTop, beamTopY);
      ctx.lineTo(cx + outerHalfBot, effectiveBottomY);
      ctx.lineTo(cx - outerHalfBot, effectiveBottomY);
      ctx.closePath();
      ctx.fill();

      // B) Additive sunlit rays & warm inner column (carefully balanced so colors never clip to flat white!)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Two gentle angled sunbeam shafts drifting subtly inside the cathedral ray
      const rayDrift = Math.sin(elapsed / 260 + cel.seed) * ts * 0.05;
      for (const side of [-1, 1]) {
        const topOffset = side * ts * 0.4 + rayDrift;
        const botOffset = side * ts * 0.16 + rayDrift * 0.4;
        const rayHalf = ts * (isGrand ? 0.14 : 0.11);
        ctx.fillStyle = makeShaftGrad('#fde047', (isGrand ? 0.14 : 0.11) * beamFadeOut * shimmer);
        ctx.beginPath();
        ctx.moveTo(cx + topOffset - rayHalf * 1.3, beamTopY);
        ctx.lineTo(cx + topOffset + rayHalf * 1.3, beamTopY);
        ctx.lineTo(cx + botOffset + rayHalf, effectiveBottomY);
        ctx.lineTo(cx + botOffset - rayHalf, effectiveBottomY);
        ctx.closePath();
        ctx.fill();
      }

      // Mid pixel-stepped warm column
      const midHalf = snap(ts * (isGrand ? 0.34 : 0.28) * (0.92 + arrivalBurst * 0.12));
      ctx.fillStyle = makeShaftGrad('#fde047', (isGrand ? 0.18 : 0.14) * beamFadeOut * shimmer);
      ctx.fillRect(
        snap(cx - midHalf),
        Math.round(beamTopY),
        Math.max(p * 2, midHalf * 2),
        Math.round(effectiveBottomY - beamTopY)
      );

      // Crisp luminous cream core streak
      const coreHalf = Math.max(p, snap(ts * (isGrand ? 0.11 : 0.09) * (0.9 + arrivalBurst * 0.32)));
      const corePeak = (isGrand ? 0.17 + arrivalBurst * 0.18 : 0.13 + arrivalBurst * 0.14) * beamFadeOut;
      ctx.fillStyle = makeShaftGrad('#fffbeb', corePeak);
      ctx.fillRect(
        snap(cx - coreHalf),
        Math.round(beamTopY),
        Math.max(p * 2, coreHalf * 2),
        Math.round(effectiveBottomY - beamTopY)
      );

      ctx.restore();
    }
  }

  // 3. Expanding pixel-stepped isometric shockwave rings radiating from boots
  const ringSpecs = isGrand
    ? [
        { startT: 0.07, spanT: 0.38, maxR: 1.3, color: '#facc15', accent: '#fffbeb', layers: 2 },
        { startT: 0.19, spanT: 0.4, maxR: 1.44, color: cel.primaryColor, accent: '#fde047', layers: 1 }
      ]
    : [{ startT: 0.07, spanT: 0.4, maxR: 1.16, color: cel.primaryColor, accent: '#fffbeb', layers: 2 }];

  for (const ring of ringSpecs) {
    if (t < ring.startT || t >= ring.startT + ring.spanT) continue;
    const u = (t - ring.startT) / ring.spanT;
    const eased = 1 - Math.pow(1 - u, 2.2);
    const radius = ts * (0.24 + eased * (ring.maxR - 0.24));
    const alpha = (1 - u * 0.9) * 0.92;

    // Subtle warm shadow pass beneath the ring for daylight legibility
    ctx.globalAlpha = alpha * 0.35;
    drawPixelEllipseRing(ctx, cx, footY + 1, radius, 0.44, '#3b2407', p, 1);

    ctx.globalAlpha = alpha;
    drawPixelEllipseRing(ctx, cx, footY, radius, 0.44, ring.color, p, ring.layers);

    // 4 crisp cardinal diamond glints riding the expanding shockwave ring
    if (u < 0.8) {
      ctx.globalAlpha = (1 - u / 0.8) * 0.96;
      for (let d = 0; d < 4; d++) {
        const ang = (d * Math.PI) / 2 + u * 0.35;
        const gx = cx + Math.cos(ang) * radius;
        const gy = footY + Math.sin(ang) * radius * 0.44;
        drawPixelStar4(ctx, gx, gy, p * 1.6, p, ring.color, ring.accent, true);
      }
    }
  }

  // 4. Contact boot sparkles hopping outward as the skybeam strikes down
  if (t >= 0.07 && t <= 0.46) {
    const u = (t - 0.07) / 0.39;
    const glintCount = isGrand ? 8 : 6;
    for (let i = 0; i < glintCount; i++) {
      const ang = (i / glintCount) * Math.PI * 2 + (cel.seed % 17) * 0.19;
      const dist = ts * (0.24 + (1 - Math.pow(1 - u, 2)) * (0.7 + (i % 2) * 0.18));
      const hopY = -Math.sin(u * Math.PI) * ts * (0.16 + (i % 3) * 0.04);
      const gx = snap(cx + Math.cos(ang) * dist);
      const gy = snap(footY + Math.sin(ang) * dist * 0.44 + hopY);
      ctx.globalAlpha = Math.max(0, (1 - u) * 0.94);
      ctx.fillStyle = 'rgba(24, 15, 6, 0.35)';
      ctx.fillRect(gx - 1, gy - 1, p + 2, p + 2);
      ctx.fillStyle = i % 2 === 0 ? '#fffbeb' : cel.primaryColor;
      ctx.fillRect(gx, gy, p, p);
    }
  }

  ctx.restore();
}

/**
 * Foreground & Overhead pass: drawn after Y-sorted entities and nameplates.
 * Adds a delicate front light veil & rising starlight motes over the hero,
 * bold 16-bit overhead pixel fireworks with willow trails, and the celebratory
 * level-up banner framed crisply beneath the bursts.
 */
export function drawLevelUpOverheadPass(
  ctx: CanvasRenderingContext2D,
  cel: ActiveLevelUpCelebration,
  cx: number,
  footY: number,
  ts: number,
  now: number
): void {
  const elapsed = now - cel.createdAt;
  if (elapsed < 0 || elapsed >= cel.durationMs) return;
  const t = elapsed / cel.durationMs;
  const p = Math.max(2, Math.round(ts / 24));
  const snap = (v: number) => Math.round(v / p) * p;
  const isGrand = cel.tier === 'grand';

  ctx.save();

  // ── 1. DELICATE FRONT LIGHT VEIL + RISING STARLIGHT MOTES ───────────────
  if (!cel.suppressBeam) {
    const beamTopY = footY - ts * (isGrand ? 4.8 : 4.2);
    const descentFrac = clamp01(t / 0.1);
    const easedDrop = 1 - Math.pow(1 - descentFrac, 2.4);
    const beamBottomY = beamTopY + (footY - beamTopY) * easedDrop;
    const beamFadeOut = 1 - clamp01((t - 0.6) / 0.28);
    const arrivalBurst = t >= 0.07 && t <= 0.26 ? Math.sin(((t - 0.07) / 0.19) * Math.PI) : 0;

    // Subtle translucent front veil so the hero feels bathed inside the beam without bleaching!
    if (beamFadeOut > 0.01 && beamBottomY > beamTopY + p) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const veilHalf = snap(ts * (isGrand ? 0.42 : 0.34));
      const veilPeak = (isGrand ? 0.09 + arrivalBurst * 0.08 : 0.07 + arrivalBurst * 0.06) * beamFadeOut;
      const g = ctx.createLinearGradient(cx, beamTopY, cx, beamBottomY);
      g.addColorStop(0, hexToRgba(cel.primaryColor, 0));
      g.addColorStop(0.55, hexToRgba(cel.primaryColor, veilPeak * 0.65));
      g.addColorStop(0.88, hexToRgba('#fde047', veilPeak));
      g.addColorStop(1, hexToRgba('#fde047', 0));
      ctx.fillStyle = g;
      ctx.fillRect(snap(cx - veilHalf), Math.round(beamTopY), veilHalf * 2, Math.round(beamBottomY - beamTopY));
      ctx.restore();
    }

    // Rising pixel starlight motes & twinkling 4-point pixel stars climbing past the hero
    if (t >= 0.06 && t <= 0.88) {
      const moteEnv = clamp01((t - 0.06) / 0.1) * (1 - clamp01((t - 0.68) / 0.2));
      const moteCount = isGrand ? 14 : 9;
      for (let i = 0; i < moteCount; i++) {
        const phase = (elapsed / (760 + (i % 4) * 145) + i * 0.19 + (cel.seed % 13) * 0.07) % 1;
        const swirlAng = phase * Math.PI * 2.4 + i * 1.37;
        const swirlR = ts * (0.2 + (i % 3) * 0.15) * (1 - phase * 0.2);
        const mx = cx + Math.cos(swirlAng) * swirlR;
        const my = footY - ts * 0.12 - phase * ts * (isGrand ? 2.55 : 2.15);
        const fade = Math.sin(phase * Math.PI) * moteEnv;
        if (fade <= 0.04) continue;
        const twinkle = 0.72 + 0.28 * Math.sin(elapsed / 65 + i * 2.1);
        ctx.globalAlpha = fade * twinkle;
        const col = i % 3 === 0 ? '#fde047' : i % 3 === 1 ? cel.primaryColor : '#fffbeb';
        if (i % 3 === 0) {
          drawPixelStar4(ctx, mx, my, p * (phase < 0.6 ? 1.5 : 1), p, col, '#fffbeb', true);
        } else {
          const rx = snap(mx);
          const ry = snap(my);
          ctx.fillStyle = 'rgba(20, 12, 6, 0.35)';
          ctx.fillRect(rx - 1, ry - 1, p + 2, p + 2);
          ctx.fillStyle = col;
          ctx.fillRect(rx, ry, p, p);
        }
      }
    }
  }

  // ── 2. STAGGERED OVERHEAD PIXEL FIREWORKS (CRISP & VIBRANT!) ───────────
  for (let rIdx = 0; rIdx < cel.rockets.length; rIdx++) {
    const rocket = cel.rockets[rIdx];
    const startX = cx + rocket.launchDx * ts;
    const startY = footY - ts * 0.92;
    const apexX = cx + rocket.apexDx * ts;
    const apexY = footY + rocket.apexDy * ts;

    // Phase A: Rising comet rocket with glowing sparkling tail
    if (t >= rocket.launchStartT && t < rocket.burstT) {
      const u = clamp01((t - rocket.launchStartT) / Math.max(0.001, rocket.burstT - rocket.launchStartT));
      const posAt = (frac: number) => {
        const easedY = 1 - Math.pow(1 - frac, 1.65);
        const curveX = Math.sin(frac * Math.PI) * (rocket.apexDx >= 0 ? 1 : -1) * ts * 0.14;
        return {
          x: startX + (apexX - startX) * frac + curveX,
          y: startY + (apexY - startY) * easedY
        };
      };

      const tailSteps = 7;
      for (let s = tailSteps; s >= 1; s--) {
        const tf = Math.max(0, u - s * 0.085);
        const tp = posAt(tf);
        const jitterX = Math.sin(elapsed / 38 + s * 2.4 + rIdx * 5) * p * 0.55;
        const tx = snap(tp.x + jitterX);
        const ty = snap(tp.y);
        const sz = s <= 2 ? p + 1 : p;
        ctx.globalAlpha = (1 - s / (tailSteps + 1)) * 0.92;
        ctx.fillStyle = 'rgba(20, 12, 6, 0.42)';
        ctx.fillRect(tx - 1, ty - 1, sz + 2, sz + 2);
        ctx.fillStyle = s <= 2 ? rocket.coreColor : s <= 4 ? rocket.primaryColor : rocket.secondaryColor;
        ctx.fillRect(tx, ty, sz, sz);
      }

      const head = posAt(u);
      ctx.globalAlpha = 1;
      drawPixelStar4(ctx, head.x, head.y, p * 2, p, rocket.primaryColor, rocket.coreColor, true);
    }

    // Phase B: Detonation burst + bold willow-drooping 16-bit firework bloom
    if (t >= rocket.burstT && t < rocket.burstT + rocket.burstSpanT) {
      const b = clamp01((t - rocket.burstT) / Math.max(0.001, rocket.burstSpanT));
      const maxR = rocket.burstRadiusTiles * ts;
      const gravityDrop = ts * 0.58;

      // Vibrant colored glow bloom right behind the burst center so fireworks feel truly luminous
      if (b < 0.72) {
        const bloomEnv = Math.sin(Math.min(1, b / 0.72) * Math.PI) * (1 - b * 0.42);
        const bloomR = maxR * (0.48 + b * 0.76);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const bloomGrad = ctx.createRadialGradient(apexX, apexY, p, apexX, apexY, bloomR);
        bloomGrad.addColorStop(0, hexToRgba(rocket.coreColor, bloomEnv * 0.44));
        bloomGrad.addColorStop(0.4, hexToRgba(rocket.primaryColor, bloomEnv * 0.3));
        bloomGrad.addColorStop(1, hexToRgba(rocket.primaryColor, 0));
        ctx.fillStyle = bloomGrad;
        ctx.beginPath();
        ctx.arc(apexX, apexY, bloomR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Snappy 8-ray starburst flash right on detonation pop
      if (b < 0.22) {
        const popU = b / 0.22;
        const arm = ts * (0.3 + popU * 0.24) * (1 - popU * 0.3);
        ctx.globalAlpha = (1 - popU) * 0.98;
        drawPixelStar4(ctx, apexX, apexY, arm, p, rocket.primaryColor, '#ffffff', false);
        const diagR = arm * 0.72;
        ctx.fillStyle = rocket.coreColor;
        for (const [dx, dy] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1]
        ]) {
          for (let step = 1; step <= 3; step++) {
            const fx = snap(apexX + dx * (diagR * (step / 3)));
            const fy = snap(apexY + dy * (diagR * (step / 3)));
            ctx.fillRect(fx, fy, p, p);
          }
        }
      }

      const sparkPos = (ang: number, speedScale: number, age: number) => {
        const drag = (1 - Math.exp(-3.1 * age)) / (1 - Math.exp(-3.1));
        const r = maxR * speedScale * drag;
        return {
          x: apexX + Math.cos(ang) * r,
          y: apexY + Math.sin(ang) * r + gravityDrop * age * age
        };
      };

      // Primary radial firework streamers: glowing willow rays + colored halo + crisp white-hot tip!
      for (let k = 0; k < rocket.sparkCount; k++) {
        const baseAng = (k / rocket.sparkCount) * Math.PI * 2 + rocket.angleOffset;
        const speedJitter = 0.86 + (((k * 37 + rIdx * 19 + cel.seed) % 100) / 100) * 0.28;
        const baseAlpha = 1 - Math.pow(b, 1.75);
        if (baseAlpha <= 0.04) continue;

        const sparkle =
          b > 0.5 ? (Math.sin(b * 34 + k * 2.9 + rIdx * 4.1) > -0.25 ? 1 : 0.22) : 1;
        const sparkPrimary = k % 2 === 0 ? rocket.primaryColor : rocket.secondaryColor;
        const headColor =
          b < 0.2
            ? rocket.coreColor
            : b > 0.54 && Math.sin(b * 34 + k * 2.9) > 0.45
              ? '#fffbeb'
              : sparkPrimary;

        const hp = sparkPos(baseAng, speedJitter, b);
        const tailEndAge = Math.max(0, b - 0.2);
        const tailPt = sparkPos(baseAng, speedJitter, tailEndAge);

        // Connected luminous firework streamer ray (reads unmistakably as pyrotechnic streaks!)
        if (b > 0.04) {
          // Subtle warm shadow under-stroke keeps light rays legible on bright daylight grass
          ctx.globalAlpha = baseAlpha * 0.28 * sparkle;
          ctx.strokeStyle = 'rgba(34, 18, 6, 0.9)';
          ctx.lineWidth = p + 1.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tailPt.x, tailPt.y);
          ctx.lineTo(hp.x, hp.y);
          ctx.stroke();

          // Vivid glowing firework streak core
          ctx.globalAlpha = baseAlpha * 0.88 * sparkle;
          ctx.strokeStyle = sparkPrimary;
          ctx.lineWidth = Math.max(2, p);
          ctx.beginPath();
          ctx.moveTo(tailPt.x, tailPt.y);
          ctx.lineTo(hp.x, hp.y);
          ctx.stroke();
        }

        // Crisp stepped ember dots trailing along the willow arc
        for (let tr = 3; tr >= 1; tr--) {
          const tailAge = b - tr * 0.052;
          if (tailAge <= 0) continue;
          const tp = sparkPos(baseAng, speedJitter, tailAge);
          const tAlpha = baseAlpha * (1 - tr * 0.24) * sparkle;
          if (tAlpha <= 0.05) continue;
          ctx.globalAlpha = tAlpha;
          ctx.fillStyle = tr === 1 ? '#fffbeb' : sparkPrimary;
          ctx.fillRect(snap(tp.x), snap(tp.y), p, p);
        }

        // Luminous colored glow halo + hot crisp pixel tip
        const hx = snap(hp.x);
        const hy = snap(hp.y);
        const tipSz = b < 0.45 ? p + 1 : p;
        ctx.globalAlpha = baseAlpha * 0.45 * sparkle;
        ctx.fillStyle = sparkPrimary;
        ctx.fillRect(hx - 1, hy - 1, tipSz + 2, tipSz + 2);

        ctx.globalAlpha = Math.min(1, baseAlpha * 1.1) * sparkle;
        ctx.fillStyle = headColor;
        ctx.fillRect(hx, hy, tipSz, tipSz);

        // Hot cream-white spark center glint
        if (b < 0.68 && sparkle > 0.7) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(hx, hy, Math.max(1, p - 1), Math.max(1, p - 1));
        }

        // Twinkling 4-point crackle star flare on select outer sparks
        if (b >= 0.22 && b <= 0.78 && k % 3 === 0 && sparkle > 0.82) {
          ctx.globalAlpha = baseAlpha * 0.94;
          drawPixelStar4(ctx, hp.x, hp.y, p * 1.5, p, sparkPrimary, '#ffffff', false);
        }
      }

      // Inner contrasting peony ring (luminous secondary burst!)
      if (rocket.innerRingCount > 0) {
        const innerAlpha = 1 - Math.pow(b, 1.45);
        if (innerAlpha > 0.05) {
          for (let j = 0; j < rocket.innerRingCount; j++) {
            const ang =
              (j / rocket.innerRingCount) * Math.PI * 2 +
              rocket.angleOffset +
              Math.PI / rocket.innerRingCount;
            const ip = sparkPos(ang, 0.54, b);
            const ix = snap(ip.x);
            const iy = snap(ip.y);
            const blink = b > 0.42 ? (Math.sin(b * 38 + j * 3.1) > -0.15 ? 1 : 0.22) : 1;
            const col = j % 2 === 0 ? '#fffbeb' : rocket.secondaryColor;

            // Inner glowing mini streak
            if (b > 0.05) {
              const itp = sparkPos(ang, 0.54, Math.max(0, b - 0.14));
              ctx.globalAlpha = innerAlpha * 0.72 * blink;
              ctx.strokeStyle = rocket.secondaryColor;
              ctx.lineWidth = Math.max(1.5, p * 0.8);
              ctx.beginPath();
              ctx.moveTo(itp.x, itp.y);
              ctx.lineTo(ip.x, ip.y);
              ctx.stroke();
            }

            ctx.globalAlpha = innerAlpha * 0.98 * blink;
            ctx.fillStyle = col;
            ctx.fillRect(ix, iy, p, p);
          }
        }
      }
    }
  }

  // ── 3. CELEBRATORY OVERHEAD LEVEL-UP BANNER ─────────────────────────────
  if (t >= 0.03) {
    const enterU = clamp01((t - 0.03) / 0.13);
    const fadeOut = 1 - clamp01((t - 0.74) / 0.26);
    if (fadeOut > 0.01) {
      // Snappy elastic overshoot bounce: 0.54 -> 1.18 -> 1.0
      const bounceScale =
        enterU < 0.65
          ? 0.54 + (enterU / 0.65) * 0.64
          : 1.18 - ((enterU - 0.65) / 0.35) * 0.18;
      const driftY = ts * 0.34 * clamp01((t - 0.03) / 0.85);
      // Positioned cleanly above player nameplate (footY - 1.44*ts) and below firework apexes (-2.68..-3.38*ts)
      const bannerY = Math.round(footY - ts * 1.96 - driftY - cel.bannerYOffsetPx);
      const fontSize = isGrand ? 17 : 15;
      const textColor = isGrand ? '#fde047' : cel.primaryColor;

      ctx.save();
      ctx.translate(Math.round(cx), bannerY);
      ctx.scale(bounceScale, bounceScale);
      ctx.globalAlpha = fadeOut;
      ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const textWidth = ctx.measureText(cel.label).width;

      // Subtle warm radiance halo behind text
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = fadeOut * (isGrand ? 0.24 : 0.18);
      const glowW = textWidth * 0.66 + 14;
      const glowGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, glowW);
      glowGrad.addColorStop(0, cel.primaryColor);
      glowGrad.addColorStop(1, hexToRgba(cel.primaryColor, 0));
      ctx.fillStyle = glowGrad;
      ctx.fillRect(-glowW, -15, glowW * 2, 30);
      ctx.restore();

      // Heavy dark espresso-ink outline + subtle drop shadow for razor legibility on any terrain
      ctx.lineJoin = 'round';
      ctx.lineWidth = isGrand ? 5.2 : 4.4;
      ctx.strokeStyle = 'rgba(18, 11, 5, 0.96)';
      ctx.strokeText(cel.label, 0, 1.5);
      ctx.strokeText(cel.label, 0, 0);

      // Warm gold-amber bottom bevel + bright top highlight fill
      ctx.fillStyle = isGrand ? '#d97706' : '#fde047';
      ctx.fillText(cel.label, 0, 1);
      ctx.fillStyle = textColor;
      ctx.fillText(cel.label, 0, 0);

      // Crisp twinkling 4-point pixel stars flanking both ends of the banner
      const starPulse = 0.8 + 0.2 * Math.sin(elapsed / 70);
      const starOffsetX = Math.round(textWidth / 2 + 11);
      ctx.globalAlpha = fadeOut * starPulse;
      drawPixelStar4(ctx, -starOffsetX, -1, p * (isGrand ? 1.8 : 1.4), p, '#fde047', '#fffbeb', true);
      drawPixelStar4(ctx, starOffsetX, -1, p * (isGrand ? 1.8 : 1.4), p, '#fde047', '#fffbeb', true);

      ctx.restore();
    }
  }

  ctx.restore();
}
