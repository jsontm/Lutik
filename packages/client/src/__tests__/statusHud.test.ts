import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { ActiveBuff } from '@lutik/shared';
import { getStatusEffectVisual, sortActiveBuffsStably } from '../ui/abilityVisuals';

const clientRoot = resolve(__dirname, '../..');

describe('Status Effects & Pinned Quest HUD stability', () => {
  it('gives each active ability and combat proc a distinct icon instead of falling back to identical placeholders', () => {
    const patch = getStatusEffectVisual({
      id: 'beginner_quick_patch',
      name: 'Quick Patch',
      kind: 'buff',
      expiresAt: 10_000
    });
    const fleet = getStatusEffectVisual({
      id: 'fleet_footwork',
      name: 'Fleet',
      kind: 'buff',
      expiresAt: 10_000
    });
    const block = getStatusEffectVisual({
      id: 'knight_shield_block_active',
      name: 'Shield Block',
      iconKey: 'shield',
      expiresAt: 10_000
    });
    const circle = getStatusEffectVisual({
      id: 'aura_protection',
      name: 'Circle',
      iconKey: 'shield_circle',
      expiresAt: 10_000
    });
    const warCry = getStatusEffectVisual({
      id: 'party_war_cry',
      name: 'War Cry',
      iconKey: 'war_banner',
      expiresAt: 10_000
    });
    const ironResolve = getStatusEffectVisual({
      id: 'tank_taunt_resolve',
      name: 'Iron Resolve',
      iconKey: 'shield_circle',
      expiresAt: 10_000
    });
    const poison = getStatusEffectVisual({
      id: 'debuff_poison',
      name: 'Poisoned',
      kind: 'debuff',
      iconKey: 'poison',
      expiresAt: 10_000
    });

    // Patch and Step/Fleet must be visually distinct (previously both fell back to identical yellow '+')
    expect(patch.svgHtml).not.toBe(fleet.svgHtml);
    expect(patch.color).not.toBe(fleet.color);
    expect(patch.isDebuff).toBe(false);
    expect(fleet.isDebuff).toBe(false);

    // Block, Circle, War Cry, and Iron Resolve must each have unique visual identity
    expect(block.svgHtml).not.toBe(circle.svgHtml);
    expect(circle.svgHtml).not.toBe(warCry.svgHtml);
    expect(ironResolve.color).not.toBe(circle.color);
    expect(poison.isDebuff).toBe(true);
  });

  it('sorts active buffs deterministically so refreshing or raising Shield Block never shuffles icons', () => {
    const buffsOrderA: ActiveBuff[] = [
      { id: 'debuff_poison', name: 'Poisoned', kind: 'debuff', iconKey: 'poison', expiresAt: 15_000 },
      { id: 'knight_shield_block_active', name: 'Shield Block', iconKey: 'shield', expiresAt: 11_500 },
      { id: 'fleet_footwork', name: 'Fleet', kind: 'buff', expiresAt: 13_000 },
      { id: 'beginner_quick_patch', name: 'Quick Patch', kind: 'buff', expiresAt: 14_000 },
      { id: 'party_war_cry', name: 'War Cry', kind: 'buff', iconKey: 'war_banner', expiresAt: 40_000 },
      { id: 'aura_protection', name: 'Circle', kind: 'buff', iconKey: 'shield_circle', expiresAt: 18_000 }
    ];

    // Simulate server refresh pushing buffs in a totally reversed order + ticking down under 20s
    const buffsOrderB: ActiveBuff[] = [...buffsOrderA]
      .reverse()
      .map((b) => ({ ...b, expiresAt: b.expiresAt - 25_000 }));

    const sortedA = sortActiveBuffsStably(buffsOrderA, 10_000).map((b) => b.id);
    const sortedB = sortActiveBuffsStably(buffsOrderB, 10_000).map((b) => b.id);

    expect(sortedA).toEqual([
      'aura_protection',
      'party_war_cry',
      'beginner_quick_patch',
      'fleet_footwork',
      'knight_shield_block_active',
      'debuff_poison'
    ]);
    // Must stay 100% identical regardless of insertion order or remaining duration!
    expect(sortedB).toEqual(sortedA);
  });

  it('anchors #pinned-quest-hud above #hud-buffs and keeps mobile buff icons compact with zero HUD jump rules', () => {
    const html = readFileSync(resolve(clientRoot, 'index.html'), 'utf8');
    const css = readFileSync(resolve(clientRoot, 'src/style.css'), 'utf8');

    const pinnedIdx = html.indexOf('id="pinned-quest-hud"');
    const buffsIdx = html.indexOf('id="hud-buffs"');
    expect(pinnedIdx).toBeGreaterThan(-1);
    expect(buffsIdx).toBeGreaterThan(-1);
    expect(pinnedIdx).toBeLessThan(buffsIdx);

    // Ensure no legacy :has(#hud-buffs:not([hidden])) vertical jump rules remain in CSS
    expect(css).not.toMatch(/:has\(#hud-buffs:not\(\[hidden\]\)\)/);

    // Ensure compact status icons are not overridden by the 42px touch target block
    const touchBlockMatch = css.match(/@media \(max-width: 900px\), \(pointer: coarse\) \{[\s\S]*?\n\}/);
    expect(touchBlockMatch).not.toBeNull();
    expect(touchBlockMatch![0]).not.toContain('.status-icon-btn');
  });
});
