import { describe, expect, it } from 'vitest';
import {
  computeCenteredTopHudLane,
  computeClampedFloatingBox,
  computeFixedMinimapBox,
  computeMinimapScale,
  computeOffscreenCompassPointer,
  computeXpGainDelta,
  encodeFloatingBoxAnchor,
  isTouchTabletOrIpadEnv,
  projectFloatingBoxFromAnchor,
  repositionFloatingBoxOnSizeChange,
  resolveLayoutMode,
  type DeviceEnvSnapshot
} from '../layoutMode';

describe('Responsive iPad & Touch Tablet Layout Detection', () => {
  it('activates horizontal-iPhone compact + tablet-touch UX on modern iPadOS Safari (MacIntel + touch)', () => {
    const ipadLandscape: DeviceEnvSnapshot = {
      innerWidth: 1180,
      innerHeight: 820,
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 5,
      coarsePrimary: true
    };
    expect(isTouchTabletOrIpadEnv(ipadLandscape)).toBe(true);
    expect(resolveLayoutMode(ipadLandscape, 'auto')).toMatchObject({
      isPhoneViewport: false,
      isTouchTablet: true,
      compactPhone: true,
      tabletTouch: true
    });

    // Even with a Magic Keyboard + trackpad attached (pointer: fine), iPad still uses iPad UX by default
    const ipadWithTrackpad: DeviceEnvSnapshot = { ...ipadLandscape, coarsePrimary: false };
    expect(resolveLayoutMode(ipadWithTrackpad, 'auto')).toMatchObject({
      compactPhone: true,
      tabletTouch: true
    });

    // Portrait iPad Air
    const ipadPortrait: DeviceEnvSnapshot = { ...ipadLandscape, innerWidth: 820, innerHeight: 1180 };
    expect(resolveLayoutMode(ipadPortrait, 'auto')).toMatchObject({
      compactPhone: true,
      tabletTouch: true
    });

    // iPad Split View narrow pane falls back to narrow phone proportions
    const ipadSplitNarrow: DeviceEnvSnapshot = { ...ipadLandscape, innerWidth: 500, innerHeight: 1024 };
    expect(resolveLayoutMode(ipadSplitNarrow, 'auto')).toMatchObject({
      isPhoneViewport: true,
      compactPhone: true,
      tabletTouch: false
    });
  });

  it('activates tablet-touch UX on classic iPad UA and Android touch tablets', () => {
    const classicIpad: DeviceEnvSnapshot = {
      innerWidth: 1024,
      innerHeight: 768,
      userAgent: 'Mozilla/5.0 (iPad; CPU OS 16_6 like Mac OS X) AppleWebKit/605.1.15',
      platform: 'iPad',
      maxTouchPoints: 5,
      coarsePrimary: true
    };
    expect(resolveLayoutMode(classicIpad, 'auto')).toMatchObject({
      compactPhone: true,
      tabletTouch: true
    });

    const androidTablet: DeviceEnvSnapshot = {
      innerWidth: 1280,
      innerHeight: 800,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel Tablet) AppleWebKit/537.36',
      platform: 'Linux armv8l',
      maxTouchPoints: 10,
      coarsePrimary: true
    };
    expect(resolveLayoutMode(androidTablet, 'auto')).toMatchObject({
      compactPhone: true,
      tabletTouch: true
    });
  });

  it('keeps Mac and Windows desktops on desktop layout by default', () => {
    const macDesktop: DeviceEnvSnapshot = {
      innerWidth: 1440,
      innerHeight: 900,
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36',
      platform: 'MacIntel',
      maxTouchPoints: 0,
      coarsePrimary: false
    };
    expect(resolveLayoutMode(macDesktop, 'auto')).toMatchObject({
      isTouchTablet: false,
      compactPhone: false,
      tabletTouch: false
    });

    // Windows touchscreen laptop has fine primary pointer (mouse/trackpad)
    const winTouchLaptop: DeviceEnvSnapshot = {
      innerWidth: 1366,
      innerHeight: 768,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0',
      platform: 'Win32',
      maxTouchPoints: 10,
      coarsePrimary: false
    };
    expect(resolveLayoutMode(winTouchLaptop, 'auto')).toMatchObject({
      isTouchTablet: false,
      compactPhone: false,
      tabletTouch: false
    });
  });

  it('respects explicit compact and desktop user layout preferences', () => {
    const desktopEnv: DeviceEnvSnapshot = {
      innerWidth: 1180,
      innerHeight: 820,
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0.0.0',
      platform: 'Linux x86_64',
      maxTouchPoints: 0,
      coarsePrimary: false
    };
    expect(resolveLayoutMode(desktopEnv, 'compact')).toMatchObject({
      compactPhone: true,
      tabletTouch: true
    });

    const ipadEnv: DeviceEnvSnapshot = {
      innerWidth: 1180,
      innerHeight: 820,
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 5,
      coarsePrimary: true
    };
    expect(resolveLayoutMode(ipadEnv, 'desktop')).toMatchObject({
      compactPhone: false,
      tabletTouch: false
    });
  });

  it('sizes the minimap slightly smaller in portrait orientation than landscape', () => {
    // Phone portrait (390x844) renders smaller than desktop (1280x800) and fits well within 34% width
    const phonePortraitValenhold = computeMinimapScale(390, 844, 44, 36, 1.0);
    const desktopValenhold = computeMinimapScale(1280, 800, 44, 36, 1.0);
    expect(phonePortraitValenhold).toBeLessThan(3.0);
    expect(phonePortraitValenhold * 44).toBeLessThanOrEqual(390 * 0.34 + 1);
    expect(phonePortraitValenhold).toBeLessThan(desktopValenhold);

    // Tablet portrait (768x1024) is also smaller than tablet landscape (1024x768)
    const ipadPortrait = computeMinimapScale(768, 1024, 44, 36, 1.0);
    const ipadLandscape = computeMinimapScale(1024, 768, 44, 36, 1.0);
    expect(ipadPortrait).toBeLessThan(ipadLandscape);

    // Small zones (Starfall Isle 28x20) also stay compact in portrait vs desktop
    const phonePortraitStarfall = computeMinimapScale(390, 844, 28, 20, 1.0);
    const desktopStarfall = computeMinimapScale(1280, 800, 28, 20, 1.0);
    expect(phonePortraitStarfall).toBeLessThan(3.0);
    expect(phonePortraitStarfall).toBeLessThan(desktopStarfall);
  });

  it('keeps the fixed-size player-centered radar minimap identical across every zone size and clear of mobile flasks', () => {
    const phoneLandscape = computeFixedMinimapBox(844, 390, 1.0);
    // Identical size regardless of zone dimensions (interior, Mirrorlake, Valenhold, or huge Lv.200 region)
    expect(phoneLandscape.width).toBe(124);
    expect(phoneLandscape.height).toBe(84);
    expect(phoneLandscape.tilePx).toBeGreaterThanOrEqual(3.5);
    // Stays comfortably above mobile landscape MP flask (header 13 + frame 6 + y0 8 = 27 + 84 = 111 < 148)
    expect(phoneLandscape.height + 27).toBeLessThan(140);

    // Scales cleanly with user preset S (0.75) vs L (1.35), while staying clamped safely
    const small = computeFixedMinimapBox(844, 390, 0.75);
    const large = computeFixedMinimapBox(844, 390, 1.35);
    expect(small.width).toBeLessThan(phoneLandscape.width);
    expect(large.width).toBeGreaterThan(phoneLandscape.width);
    expect(large.height).toBeLessThanOrEqual(Math.round(390 * 0.28));

    // Desktop/tablet gets a crisper larger fixed radar box than phone landscape
    const desktop = computeFixedMinimapBox(1280, 800, 1.0);
    expect(desktop.width).toBeGreaterThan(phoneLandscape.width);
    expect(desktop.height).toBeGreaterThan(phoneLandscape.height);
  });

  it('hides the Valenhold tutorial compass when the target is on screen and points directly toward off-screen destinations', () => {
    const ts = 48;
    // Landscape phone viewport (matches user report screenshots: 852x393)
    const viewW = 852;
    const viewH = 393;

    // 1. Standing right beside Keeper Willow (1 tile away) -> beacon is clearly on screen, compass MUST be hidden!
    const nearWillow = computeOffscreenCompassPointer({
      worldX: (8 + 0.5) * ts,
      worldY: (4 + 0.5) * ts,
      camX: (7 + 0.5) * ts,
      camY: (4.5 + 0.5) * ts,
      viewW,
      viewH,
      pillW: 132,
      pillH: 24
    });
    expect(nearWillow).toBeNull();

    // 2. Standing 2-3 tiles SW of Valenhold Royal Bank doorway -> doorway is clearly visible on screen, compass MUST be hidden!
    const nearBank = computeOffscreenCompassPointer({
      worldX: (9 + 0.5) * ts,
      worldY: (12 + 0.5) * ts,
      camX: (7 + 0.5) * ts,
      camY: (13 + 0.5) * ts,
      viewW,
      viewH,
      pillW: 120,
      pillH: 24
    });
    expect(nearBank).toBeNull();

    // 3. Standing at Harbor Dock (7, 29), Pet Sanctuary is NORTH at (6, 21) -> pill near top edge, arrow pointing UP!
    const toPetNorth = computeOffscreenCompassPointer({
      worldX: (6 + 0.5) * ts,
      worldY: (21 + 0.5) * ts,
      camX: (7 + 0.5) * ts,
      camY: (29 + 0.5) * ts,
      viewW,
      viewH,
      pillW: 136,
      pillH: 24
    });
    expect(toPetNorth).not.toBeNull();
    expect(toPetNorth!.pillCy).toBeLessThan(viewH * 0.35);
    expect(toPetNorth!.tipY).toBeLessThan(toPetNorth!.pillCy);
    expect(Math.sin(toPetNorth!.angle)).toBeLessThan(-0.9); // pointing almost straight NORTH (-Y)

    // 4. Standing outside Orin's Forge (14, 6), Grand Library is SOUTHEAST at (29, 28) -> pill bottom-right, arrow pointing DOWN-RIGHT!
    const toLibrarySE = computeOffscreenCompassPointer({
      worldX: (29 + 0.5) * ts,
      worldY: (28 + 0.5) * ts,
      camX: (14 + 0.5) * ts,
      camY: (6 + 0.5) * ts,
      viewW: 1280,
      viewH: 800,
      pillW: 140,
      pillH: 24
    });
    expect(toLibrarySE).not.toBeNull();
    expect(toLibrarySE!.pillCx).toBeGreaterThan(1280 * 0.5);
    expect(toLibrarySE!.pillCy).toBeGreaterThan(800 * 0.5);
    expect(toLibrarySE!.tipX).toBeGreaterThan(toLibrarySE!.pillCx);
    expect(toLibrarySE!.tipY).toBeGreaterThan(toLibrarySE!.pillCy);
    expect(Math.cos(toLibrarySE!.angle)).toBeGreaterThan(0.4); // EAST (+X)
    expect(Math.sin(toLibrarySE!.angle)).toBeGreaterThan(0.6); // SOUTH (+Y)

    // 5. Target directly EAST -> pill on right edge, arrow pointing RIGHT (+X, angle ≈ 0)
    const toEast = computeOffscreenCompassPointer({
      worldX: (30 + 0.5) * ts,
      worldY: (15 + 0.5) * ts,
      camX: (10 + 0.5) * ts,
      camY: (15 + 0.5) * ts,
      viewW: 1280,
      viewH: 800,
      pillW: 120,
      pillH: 24
    });
    expect(toEast).not.toBeNull();
    expect(toEast!.pillCx).toBeGreaterThan(1280 * 0.8);
    expect(toEast!.tipX).toBeGreaterThan(toEast!.pillCx + 60);
    expect(Math.abs(toEast!.angle)).toBeLessThan(0.05);

    // 6. Target directly WEST -> pill on left edge, arrow pointing LEFT (-X, |angle| ≈ π)
    const toWest = computeOffscreenCompassPointer({
      worldX: (2 + 0.5) * ts,
      worldY: (15 + 0.5) * ts,
      camX: (22 + 0.5) * ts,
      camY: (15 + 0.5) * ts,
      viewW: 1280,
      viewH: 800,
      pillW: 120,
      pillH: 24
    });
    expect(toWest).not.toBeNull();
    expect(toWest!.pillCx).toBeLessThan(1280 * 0.2);
    expect(toWest!.tipX).toBeLessThan(toWest!.pillCx - 60);
    expect(Math.abs(Math.abs(toWest!.angle) - Math.PI)).toBeLessThan(0.05);

    // 7. Phone landscape (852x393) pointing ENE toward Starfall Harbor with top-right Minimap, right-edge MP/Food flasks,
    //    AND the bottom-right radial combat skill cluster: pill + arrowhead MUST clear ALL three cleanly!
    const minimapRect = { x: 716, y: 6, w: 130, h: 104 };
    const flaskRailRect = { x: 804, y: 151, w: 44, h: 94 };
    const combatClusterRect = { x: 595, y: 238, w: 253, h: 150 };
    const pillW = 164;
    const pillH = 24;
    const toHarborAvoid = computeOffscreenCompassPointer({
      worldX: (36 + 0.5) * ts,
      worldY: (12 + 0.5) * ts,
      camX: (18 + 0.5) * ts,
      camY: (17 + 0.5) * ts,
      viewW,
      viewH,
      pillW,
      pillH,
      avoidRects: [minimapRect, flaskRailRect, combatClusterRect]
    });
    expect(toHarborAvoid).not.toBeNull();
    const pillLeft = toHarborAvoid!.pillCx - pillW * 0.5;
    const pillRight = toHarborAvoid!.pillCx + pillW * 0.5;
    const pillTop = toHarborAvoid!.pillCy - pillH * 0.5;
    const pillBottom = toHarborAvoid!.pillCy + pillH * 0.5;
    for (const rect of [minimapRect, flaskRailRect, combatClusterRect]) {
      const overlaps =
        pillRight > rect.x &&
        pillLeft < rect.x + rect.w &&
        pillBottom > rect.y &&
        pillTop < rect.y + rect.h;
      expect(overlaps).toBe(false);
    }
    // Arrow still aims EAST toward Starfall Harbor!
    expect(Math.cos(toHarborAvoid!.angle)).toBeGreaterThan(0.8);

    // 8. Phone landscape (852x393) pointing straight SOUTH with bottom-right combat cluster + chat box:
    //    HUD avoidance MUST NEVER push the compass pill up into the center of the screen over the player!
    const heroSafeX0 = viewW * 0.5 - 100;
    const heroSafeX1 = viewW * 0.5 + 100;
    const heroSafeY0 = viewH * 0.5 - 74;
    const heroSafeY1 = viewH * 0.5 + 74;
    const southCompact = computeOffscreenCompassPointer({
      worldX: (7 + 0.5) * ts,
      worldY: (20 + 0.5) * ts,
      camX: (7 + 0.5) * ts,
      camY: (5 + 0.5) * ts,
      viewW,
      viewH,
      pillW: 168,
      pillH: 22,
      avoidRects: [
        { x: 545, y: 216, w: 295, h: 170 }, // combat cluster
        { x: 460, y: 256, w: 132, h: 42 } // contextual NPC interact pill
      ]
    });
    if (southCompact) {
      const overlapsHero =
        southCompact.pillCx + 84 > heroSafeX0 &&
        southCompact.pillCx - 84 < heroSafeX1 &&
        southCompact.pillCy + 11 > heroSafeY0 &&
        southCompact.pillCy - 11 < heroSafeY1;
      expect(overlapsHero).toBe(false);
    }

    // Even if a huge pill collides with bottom-left chat AND bottom-right combat buttons simultaneously,
    // it must either slide to an unobstructed rim or return null — NEVER sit on top of the character!
    const southCramped = computeOffscreenCompassPointer({
      worldX: (7 + 0.5) * ts,
      worldY: (20 + 0.5) * ts,
      camX: (7 + 0.5) * ts,
      camY: (5 + 0.5) * ts,
      viewW,
      viewH,
      pillW: 340,
      pillH: 22,
      avoidRects: [
        { x: 545, y: 216, w: 295, h: 170 }, // combat cluster
        { x: 250, y: 315, w: 165, h: 42 } // bottom chat pill
      ]
    });
    if (southCramped) {
      const overlapsHero =
        southCramped.pillCx + 170 > heroSafeX0 &&
        southCramped.pillCx - 170 < heroSafeX1 &&
        southCramped.pillCy + 11 > heroSafeY0 &&
        southCramped.pillCy - 11 < heroSafeY1;
      expect(overlapsHero).toBe(false);
    }

    // 9. Target already visible near the bottom of a compact phone screen (30px inside the bottom edge) -> hidden!
    const visibleNearBottom = computeOffscreenCompassPointer({
      worldX: (7 + 0.5) * ts,
      worldY: (8 + 0.5) * ts,
      camX: (7 + 0.5) * ts,
      camY: (4.6 + 0.5) * ts,
      viewW,
      viewH,
      pillW: 150,
      pillH: 22
    });
    expect(visibleNearBottom).toBeNull();
  });

  it('computes exact XP gain deltas across normal gains, single level-ups, and multi-level-ups', () => {
    const xpCurve = (lv: number) => lv * 100;

    // Same level gain (+24 XP from monster kill)
    expect(
      computeXpGainDelta({
        prevLevel: 3,
        prevXp: 120,
        prevXpToNext: 300,
        nextLevel: 3,
        nextXp: 144,
        xpForLevel: xpCurve
      })
    ).toBe(24);

    // No XP change -> 0
    expect(
      computeXpGainDelta({
        prevLevel: 3,
        prevXp: 144,
        prevXpToNext: 300,
        nextLevel: 3,
        nextXp: 144,
        xpForLevel: xpCurve
      })
    ).toBe(0);

    // Single level-up (285/300 + 24 XP -> Lv.4 with 9 XP)
    expect(
      computeXpGainDelta({
        prevLevel: 3,
        prevXp: 285,
        prevXpToNext: 300,
        nextLevel: 4,
        nextXp: 9,
        xpForLevel: xpCurve
      })
    ).toBe(24);

    // Multi-level-up (Lv.1 80/100 -> Lv.3 35/300 => (100 - 80) + 200 + 35 = 255 XP)
    expect(
      computeXpGainDelta({
        prevLevel: 1,
        prevXp: 80,
        prevXpToNext: 100,
        nextLevel: 3,
        nextXp: 35,
        xpForLevel: xpCurve
      })
    ).toBe(255);

    // Safety on level decrease (e.g. character switch) -> 0
    expect(
      computeXpGainDelta({
        prevLevel: 5,
        prevXp: 100,
        prevXpToNext: 500,
        nextLevel: 1,
        nextXp: 0,
        xpForLevel: xpCurve
      })
    ).toBe(0);
  });

  it('centers the top helper lane at exact 50% when clear and stays strictly clear of HP/MP and minimap on every phone landscape width', () => {
    // 1. iPhone Pro Max landscape (932px wide, 59px Dynamic Island safe-left & safe-right): exact 50% center!
    const proMax = computeCenteredTopHudLane({
      viewW: 932,
      leftObstructionRight: 300,
      rightObstructionLeft: 735,
      preferredWidth: 276
    });
    expect(proMax.centerX).toBe(466); // exact 50% of 932!
    expect(proMax.centerX - 276 / 2).toBeGreaterThanOrEqual(308);
    expect(proMax.centerX + 276 / 2).toBeLessThanOrEqual(727);
    expect(proMax.centerX + proMax.maxWidth / 2).toBeLessThanOrEqual(727);

    // 2. iPhone 15 Pro landscape (852px wide, 59px Dynamic Island): minimal nudge clear of left HP/MP and wide clearance before minimap
    const iphone15 = computeCenteredTopHudLane({
      viewW: 852,
      leftObstructionRight: 295,
      rightObstructionLeft: 655,
      preferredWidth: 276
    });
    expect(iphone15.centerX - 276 / 2).toBeGreaterThanOrEqual(303);
    expect(iphone15.centerX + 276 / 2).toBeLessThanOrEqual(647);
    // Visually centered (within 20px of true screen center 426, instead of +110px into minimap!)
    expect(Math.abs(iphone15.centerX - 426)).toBeLessThanOrEqual(20);
    // Even a max-width child inside .hud-center-stack cannot touch left strip OR minimap
    expect(iphone15.centerX - iphone15.maxWidth / 2).toBeGreaterThanOrEqual(303);
    expect(iphone15.centerX + iphone15.maxWidth / 2).toBeLessThanOrEqual(647);

    // 3. Standard landscape phone without notch (844x390): exact 50% dead center
    const android844 = computeCenteredTopHudLane({
      viewW: 844,
      leftObstructionRight: 244,
      rightObstructionLeft: 706,
      preferredWidth: 276
    });
    expect(android844.centerX).toBe(422);
    expect(android844.maxWidth).toBeGreaterThanOrEqual(276);

    // 4. Compact iPhone SE landscape (667x375): shrinks cleanly to lane without overlapping either side
    const iphoneSE = computeCenteredTopHudLane({
      viewW: 667,
      leftObstructionRight: 244,
      rightObstructionLeft: 529,
      preferredWidth: 276
    });
    expect(iphoneSE.centerX - iphoneSE.maxWidth / 2).toBeGreaterThanOrEqual(252);
    expect(iphoneSE.centerX + iphoneSE.maxWidth / 2).toBeLessThanOrEqual(521);

    // 5. Desktop (1280x720): exact 50% dead center
    const desktop = computeCenteredTopHudLane({
      viewW: 1280,
      leftObstructionRight: 306,
      rightObstructionLeft: 1079,
      preferredWidth: 304
    });
    expect(desktop.centerX).toBe(640);
    expect(desktop.maxWidth).toBeGreaterThanOrEqual(304);
  });

  it('clamps moveable chat box inside safe viewport insets, preserves ratios across resize, and anchors expand/collapse cleanly', () => {
    const insets = { top: 8, right: 59, bottom: 21, left: 59 };

    // Clamping prevents dragging offscreen or behind Dynamic Island / home indicator
    const clampedTopLeft = computeClampedFloatingBox({
      left: -40,
      top: -20,
      width: 272,
      height: 132,
      viewW: 852,
      viewH: 393,
      insets,
      padPx: 6
    });
    expect(clampedTopLeft).toEqual({ left: 65, top: 14 });

    const clampedBottomRight = computeClampedFloatingBox({
      left: 999,
      top: 999,
      width: 272,
      height: 132,
      viewW: 852,
      viewH: 393,
      insets,
      padPx: 6
    });
    expect(clampedBottomRight).toEqual({ left: 852 - 272 - 6 - 59, top: 393 - 132 - 6 - 21 });

    // Ratio encoding + resize projection keeps bottom-right placement intact across screen sizes
    const anchor = encodeFloatingBoxAnchor({
      left: clampedBottomRight.left,
      top: clampedBottomRight.top,
      width: 272,
      height: 132,
      viewW: 852,
      viewH: 393,
      insets,
      padPx: 6
    });
    expect(anchor.xRatio).toBe(1);
    expect(anchor.yRatio).toBe(1);
    expect(anchor.anchorX).toBe('right');
    expect(anchor.anchorY).toBe('bottom');

    const projectedDesktop = projectFloatingBoxFromAnchor({
      anchor,
      width: 320,
      height: 160,
      viewW: 1280,
      viewH: 720,
      padPx: 6
    });
    expect(projectedDesktop).toEqual({ left: 1280 - 320 - 6, top: 720 - 160 - 6 });

    // Expanding a collapsed pill docked near the bottom-right grows UPWARD and LEFTWARD cleanly
    const expanded = repositionFloatingBoxOnSizeChange({
      prevLeft: 660,
      prevTop: 336,
      prevWidth: 120,
      prevHeight: 28,
      nextWidth: 272,
      nextHeight: 132,
      anchorX: 'right',
      anchorY: 'bottom',
      viewW: 852,
      viewH: 393,
      insets,
      padPx: 6
    });
    expect(expanded.left + 272).toBe(660 + 120); // right edge stays pinned
    expect(expanded.top + 132).toBe(336 + 28); // bottom edge stays pinned (grew upward!)

    // Expanding a collapsed pill docked near the top-left grows DOWNWARD and RIGHTWARD cleanly
    const expandedTop = repositionFloatingBoxOnSizeChange({
      prevLeft: 70,
      prevTop: 20,
      prevWidth: 120,
      prevHeight: 28,
      nextWidth: 272,
      nextHeight: 132,
      anchorX: 'left',
      anchorY: 'top',
      viewW: 852,
      viewH: 393,
      insets,
      padPx: 6
    });
    expect(expandedTop).toEqual({ left: 70, top: 20 });
  });
});


