import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveZoneTrackId } from '../music';

describe('Tier 2 Mobile UX, PWA & Audio Routing', () => {
  it('routes tutorial, trial, sunken catacombs, ashen citadel, and caldera to distinct music tracks', () => {
    expect(resolveZoneTrackId('tutorial_starfall')).toBe('starfall_dawn');
    expect(resolveZoneTrackId('trial_knight_arena')).toBe('trial_arena');
    expect(resolveZoneTrackId('sunken_catacombs')).toBe('sunken_sanctum');
    expect(resolveZoneTrackId('ashen_citadel')).toBe('ruins');
    expect(resolveZoneTrackId('obsidian_caldera')).toBe('caldera');
    expect(resolveZoneTrackId('caldera_core')).toBe('caldera');
  });

  it('configures Capacitor iOS safe-area handling without production cleartext HTTP', () => {
    const capConfig = readFileSync(resolve(__dirname, '../../capacitor.config.ts'), 'utf8');
    const codeOnly = capConfig.replace(/\/\/.*$/gm, '');
    expect(codeOnly.includes("contentInset: 'never'")).toBe(true);
    expect(/\bcleartext:\s*true\b/.test(codeOnly)).toBe(false);
  });

  it('includes mobile-web-app-capable meta tag and v2 service worker hashed-asset cache-first strategy', () => {
    const html = readFileSync(resolve(__dirname, '../../index.html'), 'utf8');
    expect(html.includes('name="mobile-web-app-capable"')).toBe(true);

    const sw = readFileSync(resolve(__dirname, '../../public/sw.js'), 'utf8');
    expect(/lutik-shell-v([2-9]|\d{2,})/.test(sw)).toBe(true);
    expect(sw.includes('isHashedAsset')).toBe(true);
    expect(sw.includes('caches.match(req)')).toBe(true);
  });

  it('preserves left-handed radial button mirror transform during active, holding, and aiming states', () => {
    const css = readFileSync(resolve(__dirname, '../style.css'), 'utf8');
    expect(css.includes('#game-screen.is-left-handed .radial-ability-btn:active:not(.is-aiming)')).toBe(true);
    expect(css.includes('scaleX(-1) scale(0.91)')).toBe(true);
    expect(css.includes('#game-screen.is-left-handed .radial-ability-btn.is-holding:not(.is-aiming)')).toBe(true);
    expect(css.includes('scaleX(-1) scale(0.94)')).toBe(true);
    expect(css.includes('#game-screen.is-left-handed .radial-ability-btn.is-aiming')).toBe(true);
  });
});
