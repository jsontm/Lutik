import { describe, expect, it } from 'vitest';
import {
  computeMinimapScale,
  isTouchTabletOrIpadEnv,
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
});

