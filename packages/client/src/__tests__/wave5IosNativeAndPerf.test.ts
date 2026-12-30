import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../accountClient';
import { configureAmbientAudioSession } from '../audioContext';
import {
  lruSetCanvas,
  registerSharpCanvasReleaser,
  releaseCanvasBackingStore,
  trimCanvasMap
} from '../canvasMemory';
import { computeKeyboardInsetPx } from '../mobileViewport';

function makeMockCanvas(w = 64, h = 64): HTMLCanvasElement {
  return { width: w, height: h } as unknown as HTMLCanvasElement;
}

describe('Wave 5 — iOS Native Polish, Jetsam Memory Protection & Touch Ergonomics', () => {
  describe('canvasMemory Jetsam backing-store eviction', () => {
    it('zeroes evicted canvas width/height and triggers paired 2x sharp canvas releasers', () => {
      const cache = new Map<string, HTMLCanvasElement>();
      const sharpPairs = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
      const unsub = registerSharpCanvasReleaser((src) => {
        const up = sharpPairs.get(src);
        if (up) {
          sharpPairs.delete(src);
          up.width = 0;
          up.height = 0;
        }
      });

      try {
        const c1 = makeMockCanvas(96, 96);
        const up1 = makeMockCanvas(192, 192);
        sharpPairs.set(c1, up1);

        const c2 = makeMockCanvas(96, 96);
        const c3 = makeMockCanvas(96, 96);

        lruSetCanvas(cache, 'k1', c1, 2);
        lruSetCanvas(cache, 'k2', c2, 2);
        expect(cache.size).toBe(2);
        expect(c1.width).toBe(96);
        expect(up1.width).toBe(192);

        // Inserting k3 evicts oldest (k1) and zeroes both c1 and its paired 2x sharp canvas
        lruSetCanvas(cache, 'k3', c3, 2);
        expect(cache.size).toBe(2);
        expect(cache.has('k1')).toBe(false);
        expect(c1.width).toBe(0);
        expect(c1.height).toBe(0);
        expect(up1.width).toBe(0);
        expect(up1.height).toBe(0);
        expect(c2.width).toBe(96);
        expect(c3.width).toBe(96);

        // Direct trim releases oldest entries down to target size
        const evicted = trimCanvasMap(cache, 1);
        expect(evicted).toBe(1);
        expect(cache.size).toBe(1);
        expect(c2.width).toBe(0);
        expect(c2.height).toBe(0);
        expect(c3.width).toBe(96);

        releaseCanvasBackingStore(c3);
        expect(c3.width).toBe(0);
        expect(c3.height).toBe(0);
      } finally {
        unsub();
      }
    });
  });

  describe('mobileViewport virtual keyboard inset math', () => {
    it('ignores browser address-bar jitter under 80px and computes exact software keyboard inset', () => {
      // Safari toolbar collapse/expand (~52px) should not lift HUD chat
      expect(computeKeyboardInsetPx(844, 792, 0)).toBe(0);
      expect(computeKeyboardInsetPx(844, 844, 0)).toBe(0);

      // Standard iPhone portrait keyboard (~302px)
      expect(computeKeyboardInsetPx(844, 542, 0)).toBe(302);

      // Accounts for non-zero visualViewport.offsetTop
      expect(computeKeyboardInsetPx(844, 520, 20)).toBe(304);

      // Caps extreme insets at 72% of layout height so chat never disappears off-top
      expect(computeKeyboardInsetPx(400, 40, 0)).toBe(288);

      // Safe fallback for invalid values
      expect(computeKeyboardInsetPx(0, 300, 0)).toBe(0);
      expect(computeKeyboardInsetPx(Number.NaN, 300, 0)).toBe(0);
    });
  });

  describe('iOS Ambient AudioSession & ApiError status codes', () => {
    it('configures navigator.audioSession.type to ambient when supported', () => {
      const fakeSession = { type: 'playback' };
      const origAudioSession = Object.getOwnPropertyDescriptor(globalThis.navigator, 'audioSession');
      Object.defineProperty(globalThis.navigator, 'audioSession', {
        value: fakeSession,
        configurable: true
      });
      try {
        expect(configureAmbientAudioSession()).toBe(true);
        expect(fakeSession.type).toBe('ambient');
      } finally {
        if (origAudioSession) {
          Object.defineProperty(globalThis.navigator, 'audioSession', origAudioSession);
        } else {
          delete (globalThis.navigator as unknown as { audioSession?: unknown }).audioSession;
        }
      }
    });

    it('preserves HTTP status on ApiError so non-401 timeouts never wipe saved auth tokens', () => {
      const unauth = new ApiError(401, 'Session expired');
      const timeout = new ApiError(0, 'Server did not respond in time.');
      expect(unauth.status).toBe(401);
      expect(unauth.name).toBe('ApiError');
      expect(timeout.status).toBe(0);
      expect(unauth).toBeInstanceOf(Error);
    });
  });

  describe('Native iOS Xcode Packaging & App Store Artifacts', () => {
    const clientRoot = resolve(__dirname, '../..');
    const iosAppDir = resolve(clientRoot, 'ios/App/App');

    it('ships PrivacyInfo.xcprivacy with NSPrivacyTracking=false and UserDefaults CA92.1 wired into Xcode project', () => {
      const privacyManifest = readFileSync(resolve(iosAppDir, 'PrivacyInfo.xcprivacy'), 'utf8');
      expect(privacyManifest).toContain('<key>NSPrivacyTracking</key>');
      expect(privacyManifest).toContain('<false/>');
      expect(privacyManifest).toContain('NSPrivacyAccessedAPICategoryUserDefaults');
      expect(privacyManifest).toContain('<string>CA92.1</string>');

      const pbxproj = readFileSync(resolve(clientRoot, 'ios/App/App.xcodeproj/project.pbxproj'), 'utf8');
      expect(pbxproj).toContain('PrivacyInfo.xcprivacy in Resources');
      expect(pbxproj).toContain('path = PrivacyInfo.xcprivacy;');
    });

    it('configures opaque 1024x1024 RGB AppIcon PNG with zero alpha channel and complete Web/PWA favicons', () => {
      const checkPng = (filePath: string, expectedSize: number) => {
        const buf = readFileSync(filePath);
        // Verify PNG magic signature
        expect(buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(true);
        const width = buf.readUInt32BE(16);
        const height = buf.readUInt32BE(20);
        const colorType = buf.readUInt8(25);
        expect(width).toBe(expectedSize);
        expect(height).toBe(expectedSize);
        // PNG color type 2 = Truecolor RGB (no alpha channel — required by Apple App Store Connect)
        expect(colorType).toBe(2);
      };

      checkPng(resolve(iosAppDir, 'Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'), 1024);
      checkPng(resolve(clientRoot, 'public/icon-512.png'), 512);
      checkPng(resolve(clientRoot, 'public/icon-192.png'), 192);
      checkPng(resolve(clientRoot, 'public/apple-touch-icon.png'), 180);
      checkPng(resolve(clientRoot, 'public/favicon-32x32.png'), 32);
      checkPng(resolve(clientRoot, 'public/favicon-16x16.png'), 16);

      const ico = readFileSync(resolve(clientRoot, 'public/favicon.ico'));
      // ICO header: reserved 0x0000, type 0x0001 (icon), count >= 2 sizes
      expect(ico.readUInt16LE(0)).toBe(0);
      expect(ico.readUInt16LE(2)).toBe(1);
      expect(ico.readUInt16LE(4)).toBeGreaterThanOrEqual(2);
    });

    it('configures Info.plist, dark LaunchScreen, ambient AVAudioSession, Keyboard config, and non-blocking fonts', () => {
      const plist = readFileSync(resolve(iosAppDir, 'Info.plist'), 'utf8');
      expect(plist).toContain('<key>ITSAppUsesNonExemptEncryption</key>');
      expect(plist).toContain('<key>UIRequiresFullScreen</key>');
      expect(plist).toContain('UIStatusBarStyleLightContent');

      const appDelegate = readFileSync(resolve(iosAppDir, 'AppDelegate.swift'), 'utf8');
      expect(appDelegate).toContain('import AVFoundation');
      expect(appDelegate).toContain('.ambient');
      expect(appDelegate).toContain('.mixWithOthers');

      const storyboard = readFileSync(resolve(iosAppDir, 'Base.lproj/LaunchScreen.storyboard'), 'utf8');
      expect(storyboard).toContain('contentMode="scaleAspectFit"');
      expect(storyboard).not.toContain('systemBackgroundColor');

      const capConfig = readFileSync(resolve(clientRoot, 'capacitor.config.ts'), 'utf8');
      expect(capConfig).toContain('Keyboard:');
      expect(capConfig).toContain("resize: 'none'");

      const html = readFileSync(resolve(clientRoot, 'index.html'), 'utf8');
      expect(html).toContain('media="print"');
      expect(html).toContain('onload="this.media=\'all\'"');
      expect(html).toContain('<noscript>');

      const entitlements = readFileSync(resolve(iosAppDir, 'App.entitlements'), 'utf8');
      expect(entitlements.startsWith('<?xml')).toBe(true);
      expect(entitlements).toContain('com.apple.developer.applesignin');

      const iosWorkflow = readFileSync(resolve(clientRoot, '../../.github/workflows/deploy-ios.yml'), 'utf8');
      expect(iosWorkflow).toContain('runs-on: macos-latest');
      expect(iosWorkflow).toContain('CODE_SIGNING_ALLOWED=NO');
      expect(iosWorkflow).toContain('packages/client/ios/App/App/App.entitlements');
      expect(iosWorkflow).toContain('<string>app-store-connect</string>');
      expect(iosWorkflow).toContain('<string>upload</string>');
      expect(iosWorkflow).toContain('plutil -lint');
      expect(iosWorkflow).toContain('-allowProvisioningUpdates');
      expect(iosWorkflow).toContain('if: always()');
    });
  });

  describe('Client Mobile Lifecycle, Touch Hitboxes & Dynamic Island Invariants', () => {
    const srcRoot = resolve(__dirname, '..');

    it('gates Service Worker off native Capacitor, preserves tokens on non-401 timeouts, and trims caches on background', () => {
      const mainTs = readFileSync(resolve(srcRoot, 'main.ts'), 'utf8');
      expect(mainTs).toContain('initMobileViewportController()');
      expect(mainTs).toContain('hasBakedProductionServerUrl()');
      expect(mainTs).toContain('err instanceof ApiError && (err.status === 401 || err.status === 403)');
      expect(mainTs).toContain('bindNativeAppLifecycle({');
      expect(mainTs).toContain('renderer.trimMemoryCaches()');
      expect(mainTs).toContain('suspendSharedAudioContext()');
      expect(mainTs).toContain('!Capacitor.isNativePlatform()');
      expect(mainTs).toContain('!isNativeIosWebView()');
      expect(mainTs).toContain('window.innerWidth <= 520 && window.innerHeight > window.innerWidth');
    });

    it('defines virtual keyboard lift, 16px coarse inputs, 44pt transparent hitboxes, and centered landscape safe-area clearance', () => {
      const css = readFileSync(resolve(srcRoot, 'style.css'), 'utf8');
      expect(css).toContain('--keyboard-inset: 0px;');
      expect(css).toContain('body.keyboard-open #game-screen .hud-chat-box');
      expect(css).toContain('top: auto !important;');
      expect(css).toContain('left: var(--hud-center-x, 50%);');
      expect(css).toContain('max-width: var(--hud-center-max-w, calc(100vw - 260px - var(--safe-left) - var(--safe-right)));');
      expect(css).toContain('@media (pointer: coarse)');
      expect(css).toContain('font-size: 16px;');
      expect(css).toContain('min-width: 44px;');
      expect(css).toContain('min-height: 44px;');
      expect(css).toContain('.window-x-btn::after');
      expect(css).toContain('.hud-unmount-btn::after');
    });
  });
});

// Keep vi referenced cleanly for future timer-based tests if needed
void vi;
