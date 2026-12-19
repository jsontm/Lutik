import { describe, expect, it } from 'vitest';
import {
  getFishingHandAnchor,
  isFishingPose,
  type CharacterPose
} from '../characterSprites';
import {
  computeDynamicReelFeel,
  FISHING_CATCH_OUTRO_MS,
  FISHING_INTRO_TOTAL_MS,
  FISHING_TIMING,
  getFishingIntroStatusText,
  normalizeFishingBiteDelayMs,
  resolveFishingIntroPhase,
  resolveFishingOutroPhase
} from '../fishingAnimation';
import { getLocalPlaytestSession } from '../localPlaytest';

describe('7-Stage Fishing Choreography (Draw Rod -> Bait -> Cast -> Variable Wait -> Varying-Speed Reel -> Catch & Bag)', () => {
  it('progresses deterministically through draw_rod, bait, cast_back, cast_fwd, and variable wait with tease nibble', () => {
    const biteDelayMs = 4500;
    const p1 = resolveFishingIntroPhase(120, biteDelayMs);
    expect(p1.phase).toBe('draw_rod');
    expect(getFishingIntroStatusText(p1.phase)).toContain('fishing rod');

    const p2 = resolveFishingIntroPhase(FISHING_TIMING.drawRodMs + 250, biteDelayMs);
    expect(p2.phase).toBe('bait');
    expect(getFishingIntroStatusText(p2.phase)).toContain('bait');

    const p3 = resolveFishingIntroPhase(FISHING_TIMING.drawRodMs + FISHING_TIMING.baitMs + 100, biteDelayMs);
    expect(p3.phase).toBe('cast_back');

    const p4 = resolveFishingIntroPhase(
      FISHING_TIMING.drawRodMs + FISHING_TIMING.baitMs + FISHING_TIMING.castBackMs + 150,
      biteDelayMs
    );
    expect(p4.phase).toBe('cast_fwd');
    expect(getFishingIntroStatusText(p4.phase)).toContain('Casting');

    const waitSpan = biteDelayMs - FISHING_INTRO_TOTAL_MS;
    const p5Mid = resolveFishingIntroPhase(FISHING_INTRO_TOTAL_MS + waitSpan * 0.56, biteDelayMs);
    expect(p5Mid.phase).toBe('wait');
    expect(p5Mid.teaseNibble).toBeGreaterThan(0.5);
    expect(getFishingIntroStatusText(p5Mid.phase)).toContain('Waiting');

    // Guarantees even tiny bite delays still allow full intro + real bobber wait
    expect(normalizeFishingBiteDelayMs({ biteDelayMs: 900 })).toBeGreaterThanOrEqual(
      FISHING_INTRO_TOTAL_MS + 650
    );
    expect(normalizeFishingBiteDelayMs({ biteDelayMs: 5200 })).toBe(5200);
  });

  it('produces distinctly varying reel speeds and rod tensions between fast haul, steady feathering, and surging fish pulls', () => {
    const fastHaul = computeDynamicReelFeel({
      holding: true,
      inZone: true,
      fishSpeedNorm: 0.4,
      progress: 0.75,
      difficulty: 0.45,
      wavePhase: Math.PI / 2
    });
    const steadyFeather = computeDynamicReelFeel({
      holding: false,
      inZone: true,
      fishSpeedNorm: 0.35,
      progress: 0.4,
      difficulty: 0.45,
      wavePhase: 0
    });
    const surgingPull = computeDynamicReelFeel({
      holding: true,
      inZone: false,
      fishSpeedNorm: 0.85,
      progress: 0.5,
      difficulty: 0.7,
      wavePhase: Math.PI / 2
    });

    expect(fastHaul.reelSpeed).toBeGreaterThan(steadyFeather.reelSpeed + 0.4);
    expect(fastHaul.paceLabel).toBe('Reeling Fast!');
    expect(steadyFeather.paceLabel).toBe('Reeling Steady');
    expect(surgingPull.fishSurging).toBe(true);
    expect(surgingPull.tension).toBeGreaterThan(steadyFeather.tension + 0.3);
    expect(surgingPull.paceLabel).toBe('Fish Pulling!');
  });

  it('runs catch_leap into bag_stow after catching a fish, and handles escaped cleanly', () => {
    const leap = resolveFishingOutroPhase(200, 'caught');
    expect(leap.phase).toBe('catch_leap');
    expect(leap.done).toBe(false);

    const stow = resolveFishingOutroPhase(FISHING_TIMING.catchLeapMs + 250, 'caught');
    expect(stow.phase).toBe('bag_stow');
    expect(stow.done).toBe(false);

    const done = resolveFishingOutroPhase(FISHING_CATCH_OUTRO_MS + 10, 'caught');
    expect(done.phase).toBe('bag_stow');
    expect(done.done).toBe(true);

    const escMid = resolveFishingOutroPhase(150, 'escaped');
    expect(escMid.phase).toBe('escaped');
    expect(escMid.done).toBe(false);
    expect(resolveFishingOutroPhase(FISHING_TIMING.escapedMs + 5, 'escaped').done).toBe(true);
  });

  it('defines pixel-aligned hand & satchel anchors for every fishing character pose and hydrates LakeAngler on Mirrorlake pier', () => {
    const fishingPoses: CharacterPose[] = [
      'fish_draw_rod',
      'fish_bait',
      'fish_cast_back',
      'fish_cast_fwd',
      'fish_wait',
      'fish_reel_a',
      'fish_reel_b',
      'fish_reel_brace',
      'fish_catch_hold',
      'fish_bag_stow'
    ];
    for (const p of fishingPoses) {
      expect(isFishingPose(p)).toBe(true);
      const a = getFishingHandAnchor(p);
      expect(Number.isFinite(a.rodHx) && Number.isFinite(a.rodHy)).toBe(true);
      expect(Number.isFinite(a.offHx) && Number.isFinite(a.offHy)).toBe(true);
      expect(Number.isFinite(a.bagX) && Number.isFinite(a.bagY)).toBe(true);
    }
    expect(isFishingPose('idle')).toBe(false);
    expect(getFishingHandAnchor('fish_reel_a').offHy).toBeLessThan(getFishingHandAnchor('fish_reel_b').offHy);

    // Hydrate the entire playtest showcase roster at runtime so invalid item templates fail fast!
    const session = getLocalPlaytestSession();
    expect(session.characters.length).toBe(12);
    const angler = session.characters.find((c) => c.name === 'LakeAngler');
    expect(angler).toBeDefined();
    expect(angler?.slotIndex).toBe(11);
    expect(angler?.zoneId).toBe('mirrorlake');
    expect(angler?.equipped?.weapon).toBe('riverwood_rod');
  });
});
