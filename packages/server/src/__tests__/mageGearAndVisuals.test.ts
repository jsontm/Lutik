import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_ARTISAN_RECIPES,
  checkItemEquipRequirements,
  computePlayerStats,
  createItemInstance,
  createNewPlayer,
  ITEM_TEMPLATES,
  MONSTER_TEMPLATES,
  SET_BONUS_DEFS
} from '@lutik/shared';

const NEW_MAGE_ITEMS = [
  'starthread_novice_hat',
  'starthread_novice_robe',
  'starthread_novice_slippers',
  'oak_rune_vestment',
  'leysilk_scholar_hat',
  'leysilk_scholar_robe',
  'leysilk_scholar_gloves',
  'leysilk_scholar_slippers',
  'astral_weaver_hat',
  'astral_weaver_robe',
  'astral_weaver_wraps',
  'astral_weaver_boots',
  'starlight_arcana_hat',
  'starlight_arcana_robe',
  'archmage_spire_hat',
  'archmage_spire_robe',
  'archmage_spire_gloves',
  'archmage_spire_boots'
] as const;

describe('INT-Gated Mage Gear, Progression Drops, Class-Distinct Visuals & Mage Spell VFX', () => {
  it('defines all 18 new INT-gated Mage pieces with crafting/runecrafting recipes and monster drops', () => {
    const craftedIds = new Set(ALL_ARTISAN_RECIPES.map((r) => r.outputTemplateId));
    const droppedIds = new Set(
      Object.values(MONSTER_TEMPLATES).flatMap((m) => m.drops.map((d) => d.templateId))
    );

    for (const id of NEW_MAGE_ITEMS) {
      const tpl = ITEM_TEMPLATES[id];
      expect(tpl, `missing ITEM_TEMPLATES.${id}`).toBeDefined();
      expect(tpl.kind).toBe('equipment');
      expect(tpl.reqStats?.int, `${id} must require INT`).toBeGreaterThanOrEqual(8);
      expect(craftedIds.has(id), `${id} must have a Crafting or Runecrafting recipe`).toBe(true);
      expect(droppedIds.has(id), `${id} must drop from at least one progression monster`).toBe(true);
    }

    // Verify all 4 new Mage sets and the completed Oak Acolyte + Starlight Arcana sets
    for (const setId of [
      'starthread_novice',
      'oak_acolyte',
      'leysilk_scholar',
      'astral_weaver',
      'starlight_arcana',
      'archmage_spire'
    ] as const) {
      const def = SET_BONUS_DEFS[setId];
      expect(def).toBeDefined();
      for (const pid of def.pieceIds) {
        expect(ITEM_TEMPLATES[pid]?.setId).toBe(setId);
      }
    }

    // Verify previously empty Era 1 caster/boss drop tables now drop Mage gear
    expect(MONSTER_TEMPLATES.briar_wraith_boss.drops.some((d) => d.templateId === 'leysilk_scholar_robe')).toBe(true);
    expect(MONSTER_TEMPLATES.belfry_specter.drops.some((d) => d.templateId === 'astral_weaver_boots')).toBe(true);
    expect(MONSTER_TEMPLATES.rift_shade.drops.some((d) => d.templateId === 'astral_weaver_hat')).toBe(true);
    expect(MONSTER_TEMPLATES.belfry_chronomancer.drops.some((d) => d.templateId === 'astral_weaver_robe')).toBe(true);
    expect(MONSTER_TEMPLATES.wb_blightwood_elder.drops.some((d) => d.templateId === 'starlight_arcana_robe')).toBe(true);
    expect(MONSTER_TEMPLATES.abyssal_archlich_boss.drops.some((d) => d.templateId === 'archmage_spire_robe')).toBe(true);
  });

  it('enforces INT stat requirements when equipping Mage robes and activates set bonuses once INT is met', () => {
    const mage = createNewPlayer('ApprenticeVex', 'wizard', { skipTutorial: true });
    mage.level = 15;
    mage.jobTier = 1;
    mage.baseStats = { str: 4, dex: 4, int: 10, vit: 4 };

    // Lv.3 Starthread Novice Robe (Req 8 INT) -> allowed at 10 INT
    const noviceRobe = createItemInstance('starthread_novice_robe', { id: 'i_novice' });
    expect(checkItemEquipRequirements(mage, noviceRobe).ok).toBe(true);

    // Lv.13 Astral Weaver Robe (Req 28 INT) -> blocked at 10 INT
    const astralRobe = createItemInstance('astral_weaver_robe', { id: 'i_astral' });
    const blocked = checkItemEquipRequirements(mage, astralRobe);
    expect(blocked.ok).toBe(false);
    expect(blocked.reasons.join(' ')).toContain('INT');

    // Raise INT to 30 -> Astral Weaver set equips cleanly & activates 3pc bonus!
    mage.baseStats.int = 30;
    expect(checkItemEquipRequirements(mage, astralRobe).ok).toBe(true);

    const before = computePlayerStats(mage);
    mage.equipment.helm = createItemInstance('astral_weaver_hat', { id: 'i_a_hat' });
    mage.equipment.armor = astralRobe;
    mage.equipment.gloves = createItemInstance('astral_weaver_wraps', { id: 'i_a_gloves' });
    const after = computePlayerStats(mage);

    expect(after.activeSets.some((s) => s.id === 'astral_weaver' && s.equippedCount === 3)).toBe(true);
    expect(after.magicPower).toBeGreaterThan(before.magicPower + 65);
    expect(after.maxMp).toBeGreaterThan(before.maxMp + 250);

    // Non-wizard class is blocked from Wizard-exclusive robes even with high INT
    const knight = createNewPlayer('SirBronze', 'knight', { skipTutorial: true });
    knight.level = 15;
    knight.jobTier = 1;
    knight.baseStats = { str: 4, dex: 4, int: 40, vit: 4 };
    expect(checkItemEquipRequirements(knight, astralRobe).ok).toBe(false);
  });

  it('wires class-distinct gear silhouettes, Mage sprites/icons, and bespoke VFX for all Wizard/Pyro/Cryo spells', () => {
    const charSrc = readFileSync(resolve(__dirname, '../../../client/src/characterSprites.ts'), 'utf8');
    const itemSrc = readFileSync(resolve(__dirname, '../../../client/src/itemSprites.ts'), 'utf8');
    const rendererSrc = readFileSync(resolve(__dirname, '../../../client/src/renderer.ts'), 'utf8');
    const abilitySrc = readFileSync(resolve(__dirname, '../../../client/src/ui/abilityVisuals.ts'), 'utf8');

    // Class-distinct shared helm & armor helpers
    expect(charSrc).toContain('drawPointedWizardHat');
    expect(charSrc).toContain('drawClassScoutHood');
    expect(charSrc).toContain('effectiveSilhouette');

    // Every new Mage item has bespoke sprite & icon support
    for (const id of NEW_MAGE_ITEMS) {
      expect(charSrc, `characterSprites.ts must support ${id}`).toMatch(new RegExp(`\\b${id}\\b`));
      expect(itemSrc, `itemSprites.ts must support ${id}`).toContain(`'${id}'`);
    }

    // Every Wizard, Pyromancer & Cryomancer spell has bespoke VFX in renderer.ts
    for (const spellId of [
      'wizard_starfall',
      'wizard_frost_nova',
      'wizard_arcane_bolt',
      'wizard_mana_barrier',
      'wizard_arcane_brilliance',
      'wizard_mana_well',
      'pyro_inferno_meteor',
      'pyro_flame_aura',
      'pyro_cinder_nova',
      'cryo_glacial_blizzard',
      'cryo_frost_armor',
      'cryo_shatter_lance'
    ]) {
      expect(rendererSrc, `renderer.ts must have bespoke VFX for ${spellId}`).toContain(`'${spellId}'`);
    }

    // Dedicated Mage hotbar SVG icons
    for (const iconKey of ['starfall_stars', 'mana_well', 'cinder_sunburst', 'blizzard_storm', 'ice_lance']) {
      expect(abilitySrc).toContain(iconKey);
    }

    // Clean waist-locked floating mage robes + universal boot tips + dedicated unarmored hover legs (zero L/R shift!)
    const spritesSrc = readFileSync(resolve(__dirname, '../../../client/src/sprites.ts'), 'utf8');
    expect(charSrc).toContain('function resolveBootPalette(');
    expect(charSrc).toContain('function drawWizardHoverLegs(');
    expect(charSrc).toContain('const isWizardHoverPose =');
    expect(charSrc).toContain('const waistX = isSideProfile ? cx - 4 : cx - 5;');
    expect(charSrc).not.toContain('px(ctx, cx - 7 - Math.floor(flare / 2), cy + 10, outline');
    expect(charSrc).not.toContain('trailFlutter');
    expect(spritesSrc).not.toContain('hemShift');
  });
});
