import { describe, expect, it } from 'vitest';
import { SKILL_BRANCHES, SKILL_TREE_NODES, SPELLS } from '@lutik/shared';
import { getSkillNodeVisual } from '../ui/abilityVisuals';

describe('Ability Tree visual emblems & graph structure', () => {
  it('provides a dedicated SVG logo and short label for every Ability Tree node across all classes', () => {
    expect(SKILL_TREE_NODES.length).toBe(36);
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
    expect(SKILL_BRANCHES.length).toBe(9);
    for (const br of SKILL_BRANCHES) {
      expect(SPELLS[br.spellId]).toBeDefined();
      expect(br.name).toBe(SPELLS[br.spellId].name);
      const nodes = SKILL_TREE_NODES.filter((n) => n.branchId === br.id);
      expect(nodes.filter((n) => n.kind === 'mastery')).toHaveLength(1);
      expect(nodes.filter((n) => n.kind === 'mutator')).toHaveLength(2);
      expect(nodes.filter((n) => n.kind === 'passive')).toHaveLength(1);
    }
  });
});
