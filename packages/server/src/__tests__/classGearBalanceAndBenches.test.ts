import { describe, expect, it } from 'vitest';
import {
  ALL_ARTISAN_RECIPES,
  checkItemEquipRequirements,
  computeClassGearStatReq,
  CRAFTING_RECIPES,
  createItemInstance,
  createNewPlayer,
  FLETCHING_RECIPES,
  getClassPrimaryStat,
  HERB_PATCH_TIERS,
  ITEM_TEMPLATES,
  MINING_ORE_TIERS,
  MONSTER_TEMPLATES,
  RUNE_ESSENCE_TIERS,
  RUNECRAFTING_RECIPES,
  SET_BONUS_DEFS,
  SMITHING_RECIPES,
  WOODCUTTING_TREE_TIERS
} from '@lutik/shared';

function sumSetBudget(setId: keyof typeof SET_BONUS_DEFS) {
  const def = SET_BONUS_DEFS[setId];
  const tot = { atk: 0, mag: 0, def: 0, hp: 0, mp: 0, crit: 0, spd: 0 };
  for (const id of def.pieceIds) {
    const st = ITEM_TEMPLATES[id]?.baseStats ?? {};
    tot.atk += st.attack ?? 0;
    tot.mag += st.magic ?? 0;
    tot.def += st.defense ?? 0;
    tot.hp += st.maxHp ?? 0;
    tot.mp += st.maxMp ?? 0;
    tot.crit += st.critChance ?? 0;
    tot.spd += st.speed ?? 0;
  }
  for (const t of def.tiers) {
    const st = t.stats ?? {};
    tot.atk += st.attack ?? 0;
    tot.mag += st.magic ?? 0;
    tot.def += st.defense ?? 0;
    tot.hp += st.maxHp ?? 0;
    tot.mp += st.maxMp ?? 0;
    tot.crit += st.critChance ?? 0;
    tot.spd += st.speed ?? 0;
  }
  return tot;
}

describe('Universal Class Stat-Gating, Proper Bench Routing, Resource Scaling & Cross-Class Gear Parity', () => {
  it('gates 100% of class-restricted equipment on its primary class stat (Knight=STR, Wizard=INT, Ranger=DEX) along one monotonic curve', () => {
    const classEquip = Object.values(ITEM_TEMPLATES).filter((t) => t.kind === 'equipment' && t.classRestriction);
    expect(classEquip.length).toBeGreaterThanOrEqual(130);

    for (const tpl of classEquip) {
      const primary = getClassPrimaryStat(tpl.classRestriction!);
      const req = tpl.reqStats?.[primary];
      const expectedFloor = computeClassGearStatReq(tpl.minLevel);
      expect(req, `${tpl.id} (${tpl.classRestriction} Lv.${tpl.minLevel}) must require ${primary.toUpperCase()}`).toBeGreaterThanOrEqual(
        expectedFloor
      );
      // Verify Auto-AP (+3 primary/lv for Knight/Ranger, +4/lv for Wizard) always covers gear at its minLevel!
      const autoApAtLevel = 4 + Math.max(0, tpl.minLevel - 1) * (tpl.classRestriction === 'wizard' ? 4 : 3);
      expect(req!, `${tpl.id} req ${req} exceeds Auto-AP ${autoApAtLevel} at Lv.${tpl.minLevel}`).toBeLessThanOrEqual(
        autoApAtLevel
      );
    }

    // Verify all 3 classes enforce stat gates identically via checkItemEquipRequirements
    for (const [classId, itemId, statKey] of [
      ['knight', 'valiant_bastion_plate', 'str'],
      ['wizard', 'archmage_spire_robe', 'int'],
      ['ranger', 'windrider_marksman_brigandine', 'dex']
    ] as const) {
      const hero = createNewPlayer(`Hero_${classId}`, classId, { skipTutorial: true });
      hero.level = 30;
      hero.jobTier = 2;
      hero.baseStats = { str: 10, dex: 10, int: 10, vit: 10 };
      const item = createItemInstance(itemId, { id: `i_${classId}` });
      const blocked = checkItemEquipRequirements(hero, item);
      expect(blocked.ok).toBe(false);
      expect(blocked.reasons.join(' ')).toContain(statKey.toUpperCase());

      hero.baseStats[statKey] = 66;
      expect(checkItemEquipRequirements(hero, item).ok).toBe(true);
    }
  });

  it('routes every class gear recipe to its proper bench with zero out-of-tier gatherable ingredients', () => {
    // 1. No Ranger bows or Wizard staves left on Smithing Anvil!
    for (const r of SMITHING_RECIPES) {
      const out = ITEM_TEMPLATES[r.outputTemplateId];
      if (!out) continue;
      if (out.slot === 'weapon') {
        expect(out.classRestriction, `Smithing Anvil should not forge ${out.id}`).not.toBe('ranger');
        expect(out.classRestriction, `Smithing Anvil should not forge ${out.id}`).not.toBe('wizard');
      }
    }

    // 2. Tailored Wizard robes live on Crafting Bench ('robes'), Ranger leather on Crafting Bench ('leather'),
    //    Ranger bows & quivers on Fletching Bench, Wizard staves & grimoires on Arcane Altar, Knight plate on Anvil
    expect(CRAFTING_RECIPES.some((r) => r.outputTemplateId === 'astral_weaver_robe' && r.category === 'robes')).toBe(true);
    expect(CRAFTING_RECIPES.some((r) => r.outputTemplateId === 'archmage_spire_robe' && r.category === 'robes')).toBe(true);
    expect(CRAFTING_RECIPES.some((r) => r.outputTemplateId === 'meadowscout_jerkin' && r.category === 'leather')).toBe(true);
    expect(CRAFTING_RECIPES.some((r) => r.outputTemplateId === 'thornwood_ranger_brigandine' && r.category === 'leather')).toBe(true);
    expect(CRAFTING_RECIPES.some((r) => r.outputTemplateId === 'windrider_marksman_brigandine' && r.category === 'leather')).toBe(true);
    expect(CRAFTING_RECIPES.some((r) => r.outputTemplateId === 'cinderstalker_vest' && r.category === 'leather')).toBe(true);
    expect(FLETCHING_RECIPES.some((r) => r.outputTemplateId === 'ironfang_siegebow')).toBe(true);
    expect(FLETCHING_RECIPES.some((r) => r.outputTemplateId === 'briarstalker_quiver')).toBe(true);
    expect(FLETCHING_RECIPES.some((r) => r.outputTemplateId === 'gale_quiver')).toBe(true);
    expect(RUNECRAFTING_RECIPES.some((r) => r.outputTemplateId === 'ironfang_hexstaff')).toBe(true);
    expect(RUNECRAFTING_RECIPES.some((r) => r.outputTemplateId === 'runic_grimoire')).toBe(true);
    expect(SMITHING_RECIPES.some((r) => r.outputTemplateId === 'valiant_bastion_plate')).toBe(true);
    expect(SMITHING_RECIPES.some((r) => r.outputTemplateId === 'ironfang_vanguard_plate')).toBe(true);

    // 3. Build actual material unlock-level table and assert ZERO equipment recipes demand materials >5 levels above recipe reqLevel
    const matLevel: Record<string, number> = {};
    for (const v of Object.values(MINING_ORE_TIERS)) matLevel[v.oreTemplateId] = v.reqLevel;
    for (const v of Object.values(WOODCUTTING_TREE_TIERS)) matLevel[v.logTemplateId] = v.reqLevel;
    for (const v of Object.values(RUNE_ESSENCE_TIERS)) matLevel[v.essenceTemplateId] = v.reqLevel;
    for (const v of Object.values(HERB_PATCH_TIERS)) matLevel[v.herbTemplateId] = v.reqLevel;
    for (const r of ALL_ARTISAN_RECIPES) {
      const o = ITEM_TEMPLATES[r.outputTemplateId];
      if (o && o.kind === 'material') {
        matLevel[o.id] = Math.min(matLevel[o.id] ?? 999, r.reqLevel);
      }
    }

    for (const r of ALL_ARTISAN_RECIPES) {
      const out = ITEM_TEMPLATES[r.outputTemplateId];
      if (!out || out.kind !== 'equipment') continue;
      for (const ing of r.ingredients) {
        const ml = matLevel[ing.templateId];
        if (typeof ml === 'number') {
          expect(
            ml,
            `Recipe ${r.id} (Lv.${r.reqLevel}) uses ${ing.templateId} (Lv.${ml}) which is too high for its tier`
          ).toBeLessThanOrEqual(r.reqLevel + 5);
        }
      }
    }
  });

  it('scales Knight, Wizard, and Ranger progression sets together monotonically with balanced class trade-offs and drops', () => {
    const newParityItems = [
      'meadowscout_hood',
      'meadowscout_jerkin',
      'meadowscout_treads',
      'thornwood_ranger_hood',
      'thornwood_ranger_brigandine',
      'thornwood_ranger_bracers',
      'thornwood_ranger_boots',
      'windrider_marksman_hood',
      'windrider_marksman_brigandine',
      'windrider_marksman_bracers',
      'windrider_marksman_boots',
      'cinderstalker_hood',
      'cinderstalker_vest',
      'cinderstalker_treads',
      'valiant_bastion_helm',
      'valiant_bastion_plate',
      'valiant_bastion_gauntlets',
      'valiant_bastion_greaves'
    ] as const;

    const craftedIds = new Set(ALL_ARTISAN_RECIPES.map((r) => r.outputTemplateId));
    const droppedIds = new Set(Object.values(MONSTER_TEMPLATES).flatMap((m) => m.drops.map((d) => d.templateId)));
    for (const id of newParityItems) {
      expect(ITEM_TEMPLATES[id], `missing ${id}`).toBeDefined();
      expect(craftedIds.has(id), `${id} must be craftable`).toBe(true);
      expect(droppedIds.has(id), `${id} must drop from monsters`).toBe(true);
    }

    // Compare Lv.30 2nd-Job Pinnacle sets across all 3 classes: offense within ~10%, clear role identity!
    const k30 = sumSetBudget('valiant_bastion');
    const r30 = sumSetBudget('windrider_marksman');
    const w30 = sumSetBudget('archmage_spire');
    expect(k30.atk).toBeGreaterThanOrEqual(150);
    expect(r30.atk).toBeGreaterThanOrEqual(165);
    expect(w30.mag).toBeGreaterThanOrEqual(165);
    expect(Math.abs(w30.mag - r30.atk)).toBeLessThanOrEqual(15);
    expect(k30.def).toBeGreaterThan(r30.def * 1.6); // Knight leads defense/HP
    expect(r30.spd).toBeGreaterThan(w30.spd); // Ranger leads mobility/crit
    expect(w30.mp).toBeGreaterThan(400); // Wizard leads MP pool

    // Monotonic Era scaling: Lv.30 pinnacle < Lv.44-52 Era 3 class sets!
    expect(w30.mag).toBeLessThan(sumSetBudget('emberglass_pyre').mag);
    expect(r30.atk).toBeLessThan(sumSetBudget('cinderstalker').atk);
    expect(k30.atk).toBeLessThan(sumSetBudget('ashen_raider').atk);
  });
});
