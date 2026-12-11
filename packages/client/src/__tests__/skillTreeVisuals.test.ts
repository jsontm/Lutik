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
import { getBasicAttackVisual, getSkillNodeVisual } from '../ui/abilityVisuals';

describe('Ability Tree visual emblems, Main Attacks & exact Lv.30 SP math', () => {
  it('provides a dedicated SVG logo and short label for every Ability Tree node across all tiers and classes', () => {
    expect(SKILL_TREE_NODES.length).toBe(144);
    for (const node of SKILL_TREE_NODES) {
      const vis = getSkillNodeVisual(node.id);
      expect(vis.short.length).toBeGreaterThan(0);
      expect(vis.short).not.toBe('Node');
      expect(vis.iconSvg).toContain('<svg');
      expect(vis.bg).toMatch(/^#/);
      expect(vis.bg2).toMatch(/^#/);
      expect(vis.rim).toMatch(/^#/);
    }
  });

  it('gives every branch a complete 4-node diamond graph titled directly by its ability name', () => {
    expect(SKILL_BRANCHES.length).toBe(36);
    for (const br of SKILL_BRANCHES) {
      expect(SPELLS[br.spellId]).toBeDefined();
      expect(br.name).toBe(SPELLS[br.spellId].name);
      const nodes = SKILL_TREE_NODES.filter((n) => n.branchId === br.id);
      expect(nodes.filter((n) => n.kind === 'mastery')).toHaveLength(1);
      expect(nodes.filter((n) => n.kind === 'mutator')).toHaveLength(2);
      expect(nodes.filter((n) => n.kind === 'passive')).toHaveLength(1);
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
        expect(getTierMaxPoints(classId, 2, sc.id)).toBe(14);
      }
    }
  });

  it('provides a dedicated visual emblem and icon for all 12 replaceable job Main Attacks', () => {
    const allBasics = Object.values(BASIC_ATTACKS);
    expect(allBasics.length).toBe(12);
    for (const atk of allBasics) {
      const vis = getBasicAttackVisual(atk.id);
      expect(vis.id).toBe(atk.id);
      expect(vis.short.length).toBeGreaterThan(0);
      expect(vis.iconSvg).toContain('<svg');
    }
  });
});
