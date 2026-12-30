import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ALL_ARTISAN_RECIPES } from '@lutik/shared';
import { describe, expect, it } from 'vitest';
import { FORGED_ITEM_VISUAL_SPECS, RESOURCE_PALETTES, type ResourceKey } from '../forgedItemSprites';

const INGREDIENT_TO_RESOURCE: Record<string, ResourceKey> = {
  copper_ore: 'bronze',
  bronze_bar: 'bronze',
  iron_ore: 'iron',
  iron_bar: 'iron',
  mithril_ore: 'mithril',
  mithril_bar: 'mithril',
  starlight_ore: 'starlight',
  starlight_bar: 'starlight',
  magma_ore: 'magma',
  magma_bar: 'magma',
  obsidian_ore: 'obsidian',
  obsidian_bar: 'obsidian',
  oak_log: 'oak',
  birch_log: 'birch',
  willow_log: 'willow',
  elderwood_log: 'elderwood',
  ashen_log: 'ashen',
  carved_oak_staff_blank: 'oak',
  carved_birch_staff_blank: 'birch',
  carved_ashwood_staff_blank: 'elderwood',
  carved_starlight_staff_blank: 'starlight',
  coarse_boar_hide: 'boar_hide',
  timberwolf_pelt: 'wolf_pelt',
  spider_silk_spool: 'spider_silk',
  rune_essence: 'rune_essence',
  pure_rune_essence: 'pure_rune',
  caldera_rune_essence: 'caldera_rune',
  blightwood_heartcore: 'heartcore',
  slime_gel_vial: 'heartcore',
  archlich_phylactery_core: 'phylactery',
  ashen_titan_core: 'ashen_titan',
  emberroot: 'ashen_titan',
  golem_core_shard: 'golem_shard'
};

describe('Resource-Matched & Distinct Forgeable Item Sprites', () => {
  it('gives every single unique artisan recipe output and ingredient an explicit bespoke sprite (zero generic fallback)', () => {
    const itemSrc = readFileSync(resolve(__dirname, '../itemSprites.ts'), 'utf8');
    const explicitCases = new Set([...itemSrc.matchAll(/case '([^']+)':/g)].map((m) => m[1]));
    const forgedKeys = new Set(Object.keys(FORGED_ITEM_VISUAL_SPECS));

    const missingOutputs: string[] = [];
    for (const rec of ALL_ARTISAN_RECIPES) {
      if (!forgedKeys.has(rec.outputTemplateId) && !explicitCases.has(rec.outputTemplateId)) {
        missingOutputs.push(rec.outputTemplateId);
      }
    }

    const missingIngredients: string[] = [];
    for (const rec of ALL_ARTISAN_RECIPES) {
      for (const ing of rec.ingredients) {
        if (!forgedKeys.has(ing.templateId) && !explicitCases.has(ing.templateId)) {
          missingIngredients.push(ing.templateId);
        }
      }
    }

    expect(missingOutputs).toEqual([]);
    expect(missingIngredients).toEqual([]);
  });

  it('matches every forged gear visual spec directly to actual resource ingredients across ALL_ARTISAN_RECIPES', () => {
    const recipesByOutput = new Map<string, Set<ResourceKey>>();
    for (const rec of ALL_ARTISAN_RECIPES) {
      const set = recipesByOutput.get(rec.outputTemplateId) ?? new Set<ResourceKey>();
      for (const ing of rec.ingredients) {
        const mapped = INGREDIENT_TO_RESOURCE[ing.templateId];
        if (mapped) set.add(mapped);
      }
      recipesByOutput.set(rec.outputTemplateId, set);
    }

    const mismatches: string[] = [];
    for (const [templateId, spec] of Object.entries(FORGED_ITEM_VISUAL_SPECS)) {
      if (spec.kind === 'reagent') continue;
      const actualResources = recipesByOutput.get(templateId);
      if (!actualResources) {
        mismatches.push(`${templateId}: not found in ALL_ARTISAN_RECIPES`);
        continue;
      }
      if (!actualResources.has(spec.primaryResource)) {
        mismatches.push(
          `${templateId}: primaryResource=${spec.primaryResource} not in [${[...actualResources].join(', ')}]`
        );
      }
      if (spec.secondaryResource && !actualResources.has(spec.secondaryResource)) {
        mismatches.push(
          `${templateId}: secondaryResource=${spec.secondaryResource} not in [${[...actualResources].join(', ')}]`
        );
      }
      if (spec.alteration && !actualResources.has(spec.alteration)) {
        mismatches.push(
          `${templateId}: alteration=${spec.alteration} not in [${[...actualResources].join(', ')}]`
        );
      }
    }

    expect(mismatches).toEqual([]);
  });

  it('gives every forged item in FORGED_ITEM_VISUAL_SPECS a unique shape/material signature and distinct resource palettes', () => {
    const signatures = new Map<string, string>();
    const duplicates: string[] = [];
    for (const [templateId, spec] of Object.entries(FORGED_ITEM_VISUAL_SPECS)) {
      const sig = `${spec.kind}|${spec.shape}|${spec.primaryResource}|${spec.secondaryResource ?? ''}|${spec.alteration ?? ''}`;
      const prev = signatures.get(sig);
      if (prev) {
        duplicates.push(`${templateId} duplicates ${prev} (${sig})`);
      } else {
        signatures.set(sig, templateId);
      }
    }
    expect(duplicates).toEqual([]);

    // Confirm canonical metal bars have distinct mid-tone hues
    const metalMids = new Set([
      RESOURCE_PALETTES.bronze.mid,
      RESOURCE_PALETTES.iron.mid,
      RESOURCE_PALETTES.mithril.mid,
      RESOURCE_PALETTES.starlight.mid,
      RESOURCE_PALETTES.magma.mid,
      RESOURCE_PALETTES.obsidian.mid
    ]);
    expect(metalMids.size).toBe(6);
  });

  it('keeps worn characterSprites.ts synced for Bronze Heartland set and Bronze Bulwark Tower Shield', () => {
    const charSrc = readFileSync(resolve(__dirname, '../characterSprites.ts'), 'utf8');
    // Heartland Forged Mail must be warm Bronze + Boar Hide + Spider Silk, not grey steel + green
    const heartlandBlock = charSrc.slice(
      charSrc.indexOf('heartland_ward_mail:'),
      charSrc.indexOf('briarstalker_jerkin:')
    );
    expect(heartlandBlock).toContain("yokeM: '#c96f1d'");
    expect(heartlandBlock).toContain("bodyM: '#7c4422'");
    expect(heartlandBlock).not.toContain('#1f633a');

    // Bronze Bulwark Shield must have its own Bronze + Iron branch instead of falling into caldera/obsidian
    expect(charSrc).toContain("offhand === 'bronze_bulwark_shield'");
    expect(charSrc).toContain("offhand === 'glacial_aegis'");
  });
});
