export type HudLayoutPref = 'auto' | 'compact' | 'desktop';

export interface DeviceEnvSnapshot {
  innerWidth: number;
  innerHeight: number;
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  coarsePrimary: boolean;
}

export interface ResolvedLayoutMode {
  isPhoneViewport: boolean;
  isTouchTablet: boolean;
  compactPhone: boolean;
  tabletTouch: boolean;
}

export function isTouchTabletOrIpadEnv(env: DeviceEnvSnapshot): boolean {
  const isIpad =
    /\biPad\b/i.test(env.userAgent) ||
    ((/Macintosh/i.test(env.userAgent) || env.platform === 'MacIntel') && env.maxTouchPoints > 1);
  if (isIpad) return true;
  return env.coarsePrimary && Math.max(env.innerWidth, env.innerHeight) <= 1400;
}

export function resolveLayoutMode(
  env: DeviceEnvSnapshot,
  pref: HudLayoutPref = 'auto'
): ResolvedLayoutMode {
  const isPhoneViewport = env.innerWidth <= 680 || env.innerHeight <= 460;
  const isTouchTablet = isTouchTabletOrIpadEnv(env);

  if (pref === 'compact') {
    return {
      isPhoneViewport,
      isTouchTablet,
      compactPhone: true,
      tabletTouch: !isPhoneViewport
    };
  }
  if (pref === 'desktop') {
    return {
      isPhoneViewport,
      isTouchTablet,
      compactPhone: isPhoneViewport,
      tabletTouch: false
    };
  }
  return {
    isPhoneViewport,
    isTouchTablet,
    compactPhone: isPhoneViewport || isTouchTablet,
    tabletTouch: isTouchTablet && !isPhoneViewport
  };
}

export function readDeviceEnvSnapshot(): DeviceEnvSnapshot {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const platform = typeof navigator !== 'undefined' ? navigator.platform || '' : '';
  const maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints ?? 0 : 0;
  const coarsePrimary =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  return {
    innerWidth: typeof window !== 'undefined' ? window.innerWidth : 1280,
    innerHeight: typeof window !== 'undefined' ? window.innerHeight : 720,
    userAgent: ua,
    platform,
    maxTouchPoints,
    coarsePrimary
  };
}

export function computeMinimapScale(
  viewW: number,
  viewH: number,
  mapW: number,
  mapH: number,
  userScale = 1
): number {
  const isCompactLandscape = viewH <= 500;
  const isPortrait = viewH > viewW;
  const isTablet = viewW >= 768 && !isCompactLandscape;
  const baseScale = isCompactLandscape
    ? 2.6
    : isPortrait
      ? isTablet
        ? 3.45
        : 2.6
      : isTablet
        ? 4.5
        : 3.5;
  const userMult = Math.max(0.6, Math.min(1.8, userScale));
  const maxScaleW = (viewW * (isPortrait ? 0.34 : 0.44)) / Math.max(1, mapW);
  const maxScaleH = (viewH * (isPortrait ? 0.30 : 0.42)) / Math.max(1, mapH);
  return Math.max(1.2, Math.min(baseScale * userMult, maxScaleW, maxScaleH));
}

