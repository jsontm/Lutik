import { describe, expect, it } from 'vitest';
import {
  BASIC_ATTACKS,
  getSubClassesForClass,
  getTierMaxPoints,
  getTotalEarnedSp,
  SKILL_BRANCHES,
  SKILL_TREE_NODES,
  SPELLS,
  type ClassId
} from '@lutik/shared';
import { getAbilityVisual, getBasicAttackVisual, getSkillNodeVisual } from '../ui/abilityVisuals';

describe('Ability Tree visual emblems, Main Attacks, short-name parity & exact Lv.30 SP math', () => {
  it('provides a dedicated SVG logo and exact unified short name for every Ability Tree node', () => {
    expect(SKILL_TREE_NODES.length).toBe(190);
    for (const node of SKILL_TREE_NODES) {
      const vis = getSkillNodeVisual(node.id);
      expect(vis.short.length).toBeGreaterThan(0);
      expect(vis.short).not.toBe('Node');
      expect(node.name).toBe(vis.short);
      expect(vis.iconSvg).toContain('<svg');
      expect(vis.bg).toMatch(/^#/);
      expect(vis.bg2).toMatch(/^#/);
      expect(vis.rim).toMatch(/^#/);
    }
  });

  it('gives every spell and branch the exact unified short name across HUD, tooltips, and trees', () => {
    const allSpells = Object.values(SPELLS);
    expect(allSpells.length).toBe(57);
    for (const sp of allSpells) {
      const vis = getAbilityVisual(sp.id);
      expect(vis).not.toBeNull();
      expect(sp.name).toBe(vis!.short);
      expect(vis!.name).toBe(vis!.short);
    }

    expect(SKILL_BRANCHES.length).toBe(61);
    for (const br of SKILL_BRANCHES) {
      expect(SPELLS[br.spellId]).toBeDefined();
      const nodes = SKILL_TREE_NODES.filter((n) => n.branchId === br.id);
      if (br.requiredThirdJob) {
        // Tier-3 awakened branches hold either 1 mastery node or 1 keystone passive node (maxRank 3)
        expect(nodes).toHaveLength(1);
        expect(nodes[0].name).toBe(br.name);
        if (nodes[0].kind === 'mastery') {
          expect(br.name).toBe(SPELLS[br.spellId].name);
        }
      } else {
        expect(br.name).toBe(SPELLS[br.spellId].name);
        const mastery = nodes.filter((n) => n.kind === 'mastery');
        expect(mastery).toHaveLength(1);
        expect(mastery[0].name).toBe(br.name);
        expect(nodes.filter((n) => n.kind === 'mutator')).toHaveLength(2);
        expect(nodes.filter((n) => n.kind === 'passive')).toHaveLength(1);
      }
    }
  });

  it('balances exact Ability Points so players max Starter (20) by Lv.10 and all 1st Job trees (42) by Lv.30', () => {
    const classes: ClassId[] = ['knight', 'wizard', 'ranger'];
    expect(getTotalEarnedSp(10, 0)).toBe(20);
    expect(getTotalEarnedSp(30, 1)).toBe(62);

    for (const classId of classes) {
      const starterMax = getTierMaxPoints(classId, 0);
      const firstJobMax = getTierMaxPoints(classId, 1);
      expect(starterMax).toBe(20);
      expect(firstJobMax).toBe(42);
      expect(starterMax + firstJobMax).toBe(getTotalEarnedSp(30, 1));

      for (const sc of getSubClassesForClass(classId)) {
        expect(getTierMaxPoints(classId, 2, sc.id)).toBe(21);
      }
    }
  });

  it('provides a dedicated visual emblem and exact unified short name for all 13 basic attacks (12 class + Unarmed Punch)', () => {
    const allBasics = Object.values(BASIC_ATTACKS);
    expect(allBasics.length).toBe(13);
    for (const atk of allBasics) {
      const vis = getBasicAttackVisual(atk.id);
      expect(vis.id).toBe(atk.id);
      expect(vis.short.length).toBeGreaterThan(0);
      expect(atk.name).toBe(atk.shortName);
      expect(vis.name).toBe(vis.short);
      expect(vis.iconSvg).toContain('<svg');
    }
  });

  it('links every Ability Tree branch first (mastery/keystone) node to a non-empty parent ability or keystone description', () => {
    for (const br of SKILL_BRANCHES) {
      const firstNode =
        SKILL_TREE_NODES.find((n) => n.branchId === br.id && n.kind === 'mastery') ??
        (br.requiredThirdJob ? SKILL_TREE_NODES.find((n) => n.branchId === br.id && n.kind === 'passive') : undefined);
      expect(firstNode).toBeDefined();
      expect(firstNode!.reqBranchPoints).toBe(0);
      if (firstNode!.kind === 'mastery') {
        const spell = SPELLS[firstNode!.spellId ?? br.spellId];
        expect(spell).toBeDefined();
        expect(spell.description.trim().length).toBeGreaterThan(12);
      } else {
        expect(firstNode!.description.trim().length).toBeGreaterThan(12);
      }
    }
  });
});
