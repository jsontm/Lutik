import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createItemInstance,
  createNewPlayer,
  getSmithingStationMeta,
  QUEST_DEFINITIONS,
  SMITHING_RECIPES,
  type PlayerState
} from '@lutik/shared';
import {
  chooseSmartCookingRecipeId,
  chooseSmartCraftingRecipeId,
  chooseSmartFletchingRecipeId,
  chooseSmartHerbloreRecipeId,
  chooseSmartRunecraftingRecipeId,
  chooseSmartSmithingFocus,
  classifySmithingSlot,
  classifySmithingTier,
  evaluateSmithingRecipes,
  SMITHING_TIER_TABS,
  sortEvaluatedSmithingRecipes
} from '../ui/craftingWorkbench';
import { modalUiState, type ModalContext } from '../ui/modalShared';
import {
  renderCooking,
  renderHerblore,
  renderRunecrafting,
  renderSmithing
} from '../ui/modalPanels/skillingPanel';

const prevDocument = (globalThis as unknown as { document?: unknown }).document;

beforeAll(() => {
  const noopCtx = new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
          return () => ({ addColorStop() {} });
        }
        if (prop === 'getImageData') {
          return () => ({ data: new Uint8ClampedArray(32 * 32 * 4) });
        }
        return () => {};
      }
    }
  );
  (globalThis as unknown as { document: unknown }).document = {
    createElement: () => ({
      width: 32,
      height: 32,
      getContext: () => noopCtx,
      toDataURL: () => 'data:image/png;base64,stub'
    })
  };
});

afterAll(() => {
  if (prevDocument === undefined) {
    delete (globalThis as unknown as { document?: unknown }).document;
  } else {
    (globalThis as unknown as { document: unknown }).document = prevDocument;
  }
});

function makeStubContainer(): HTMLElement {
  const stub = {
    innerHTML: '',
    querySelector: () => null,
    querySelectorAll: () => []
  };
  return stub as unknown as HTMLElement;
}

function makePlayer(overrides: Partial<PlayerState> = {}): PlayerState {
  const base = createNewPlayer('SmithTester', overrides.classId ?? 'knight');
  return { ...base, ...overrides };
}

function makeModalCtx(player: PlayerState, sent: unknown[] = []): ModalContext {
  const partial: Partial<ModalContext> = {
    player,
    compactPhone: false,
    cookingCampfireName: 'Starfall Hearthside Kitchen',
    cookingStationTier: 2,
    smithingAnvilName: 'Starfall Quarry Forge & Anvil',
    smithingStationRole: 'anvil',
    smithingStationTier: 2,
    smithingStationNodeId: 'tut_forge_1',
    herbloreCauldronName: 'Valenhold Alchemy Cauldron',
    runecraftingAltarName: 'Valenhold Runic Altar',
    send: (msg) => {
      sent.push(msg);
    },
    onClose: () => {}
  };
  return partial as ModalContext;
}

describe('Unified Split Crafting Workbench & Smart Bank-to-Forge Auto-Focus', () => {
  it('classifies every single one of the 101 SMITHING_RECIPES cleanly into the 8 Forge tabs', () => {
    const validTiers = new Set(SMITHING_TIER_TABS.map((t) => t.id));
    const counts = new Map<string, number>();

    for (const rec of SMITHING_RECIPES) {
      const tier = classifySmithingTier(rec);
      expect(validTiers.has(tier)).toBe(true);
      counts.set(tier, (counts.get(tier) ?? 0) + 1);
      if (tier !== 'smelt' && tier !== 'upgrades') {
        expect(['weapon', 'armor', 'tool']).toContain(classifySmithingSlot(rec));
      }
    }

    // All 8 tabs should be populated and sum strictly to SMITHING_RECIPES.length
    expect(Array.from(counts.values()).reduce((a, b) => a + b, 0)).toBe(SMITHING_RECIPES.length);
    for (const tab of SMITHING_TIER_TABS) {
      expect(counts.get(tab.id) ?? 0).toBeGreaterThan(0);
    }

    // Key landmark classifications
    const byId = new Map(SMITHING_RECIPES.map((r) => [r.id, r]));
    expect(classifySmithingTier(byId.get('smelt_bronze_bar')!)).toBe('smelt');
    expect(classifySmithingTier(byId.get('smith_starfall_bronze_sword')!)).toBe('bronze');
    expect(classifySmithingTier(byId.get('smith_bronze_traveler_cuirass')!)).toBe('bronze');
    expect(classifySmithingTier(byId.get('smith_whetstone')!)).toBe('upgrades');
    expect(classifySmithingTier(byId.get('smith_starlight_stone')!)).toBe('upgrades');
    expect(classifySmithingTier(byId.get('smith_tempered_iron_blade')!)).toBe('iron');
    expect(classifySmithingTier(byId.get('smith_bronze_bulwark_plate')!)).toBe('iron');
    expect(classifySmithingTier(byId.get('smith_ashen_sovereign_blade')!)).toBe('mithril');
    expect(classifySmithingTier(byId.get('smith_mithril_arrowheads')!)).toBe('upgrades');
    expect(classifySmithingTier(byId.get('smith_bronze_archer_bracers')!)).toBe('bronze');
    expect(classifySmithingTier(byId.get('smith_iron_runecirclet')!)).toBe('iron');
    expect(classifySmithingTier(byId.get('smith_glacier_greatsword')!)).toBe('starlight');
    expect(classifySmithingTier(byId.get('smith_sunsteel_longsword')!)).toBe('magma');
    expect(classifySmithingTier(byId.get('smith_caldera_obsidian_plate')!)).toBe('obsidian');
  });

  it('auto-focuses Smelt when holding Copper Ore, Bronze when holding Bronze Bars, and Iron when holding Iron Bars', () => {
    const t2Anvil = getSmithingStationMeta('tut_forge_1', 'anvil_t2');
    const t2Smelter = getSmithingStationMeta('smelter_1', 'smelter_t2');

    // 1. Holding only Copper Ore -> auto-opens Smelt tab on Bronze Bar
    const orePlayer = makePlayer({
      inventory: [createItemInstance('copper_ore', { id: 'ore1', quantity: 6 })]
    });
    const oreFocus = chooseSmartSmithingFocus(orePlayer, t2Anvil, evaluateSmithingRecipes(orePlayer, t2Anvil));
    expect(oreFocus.tier).toBe('smelt');
    expect(oreFocus.recipeId).toBe('smelt_bronze_bar');

    // 2. Holding Bronze Bars + Oak Logs (as a Knight!) -> auto-opens Bronze tab & picks Bronze Shortsword!
    // Meanwhile Bowman focuses Cured Oak Shortbow on Fletching Bench, and Wizard focuses Runed Oak Staff on Crafting Bench!
    const bronzeKnight = makePlayer({
      classId: 'knight',
      inventory: [
        createItemInstance('bronze_bar', { id: 'b1', quantity: 4 }),
        createItemInstance('oak_log', { id: 'o1', quantity: 4 })
      ]
    });
    const bronzeFocus = chooseSmartSmithingFocus(
      bronzeKnight,
      t2Anvil,
      evaluateSmithingRecipes(bronzeKnight, t2Anvil)
    );
    expect(bronzeFocus.tier).toBe('bronze');
    expect(bronzeFocus.recipeId).toBe('smith_starfall_bronze_sword');

    // 3. Lv.14 Knight carrying Iron Bars + Boar Hide (even with leftover Bronze Bars) -> jumps straight to Iron!
    const ironKnight = makePlayer({
      classId: 'knight',
      inventory: [
        createItemInstance('bronze_bar', { id: 'b1', quantity: 2 }),
        createItemInstance('iron_bar', { id: 'i1', quantity: 4 }),
        createItemInstance('coarse_boar_hide', { id: 'h1', quantity: 4 })
      ]
    });
    ironKnight.skills.smithing.level = 14;
    const ironFocus = chooseSmartSmithingFocus(
      ironKnight,
      t2Anvil,
      evaluateSmithingRecipes(ironKnight, t2Anvil)
    );
    expect(ironFocus.tier).toBe('iron');
    expect(ironFocus.recipeId).toBe('smith_tempered_iron_blade');

    // 4. Empty-handed Lv.4 player -> defaults to Bronze (NOT Lv.136 Obsidian!)
    const emptyLv4 = makePlayer({ inventory: [] });
    emptyLv4.skills.smithing.level = 4;
    const emptyFocus = chooseSmartSmithingFocus(emptyLv4, t2Anvil, evaluateSmithingRecipes(emptyLv4, t2Anvil));
    expect(emptyFocus.tier).toBe('bronze');

    // 5. Smelter-only furnace -> always focuses Smelt even if holding Bronze Bars
    const smelterFocus = chooseSmartSmithingFocus(
      bronzeKnight,
      t2Smelter,
      evaluateSmithingRecipes(bronzeKnight, t2Smelter)
    );
    expect(smelterFocus.tier).toBe('smelt');
  });

  it('prioritizes Starfall tutorial quest stages when auto-focusing Smithing, Fletching, Crafting & Cooking', () => {
    const t2Anvil = getSmithingStationMeta('tut_forge_1', 'anvil_t2');
    const ch4 = QUEST_DEFINITIONS.quest_tut_04_copper_and_anvil;
    const smeltIdx = ch4.stages.findIndex((s) => s.id === 'smelt_bronze_bars');
    const forgeIdx = ch4.stages.findIndex((s) => s.id === 'forge_bronze_weapon');
    expect(smeltIdx).toBeGreaterThanOrEqual(0);
    expect(forgeIdx).toBeGreaterThanOrEqual(0);

    const hero = makePlayer({
      classId: 'wizard',
      quests: {
        quest_tut_01_shore_awakening: { status: 'completed', stage: 99 },
        quest_tut_02_training_yard: { status: 'completed', stage: 99 },
        quest_tut_03_grove_survival: { status: 'completed', stage: 99 },
        quest_tut_04_copper_and_anvil: { status: 'in_progress', stage: smeltIdx }
      }
    });
    const smeltFocus = chooseSmartSmithingFocus(hero, t2Anvil, evaluateSmithingRecipes(hero, t2Anvil));
    expect(smeltFocus.tier).toBe('smelt');
    expect(smeltFocus.recipeId).toBe('smelt_bronze_bar');

    // On forge_bronze_weapon, Wizard focuses Crafting Bench (Runed Oak Staff), Bowman focuses Fletching Bench (Cured Oak Shortbow), Knight focuses Anvil (Bronze Shortsword)
    hero.quests!.quest_tut_04_copper_and_anvil = { status: 'in_progress', stage: forgeIdx };
    expect(chooseSmartCraftingRecipeId(hero)).toBe('smith_starfall_bronze_staff');

    const rangerHero = makePlayer({
      classId: 'ranger',
      quests: { ...hero.quests! }
    });
    expect(chooseSmartFletchingRecipeId(rangerHero)).toBe('smith_starfall_oak_shortbow');

    const knightHero = makePlayer({
      classId: 'knight',
      quests: { ...hero.quests! }
    });
    const forgeFocus = chooseSmartSmithingFocus(knightHero, t2Anvil, evaluateSmithingRecipes(knightHero, t2Anvil));
    expect(forgeFocus.tier).toBe('bronze');
    expect(forgeFocus.recipeId).toBe('smith_starfall_bronze_sword');
  });

  it('sorts craftable and player-class recipes cleanly ahead of off-class and locked recipes', () => {
    const t2Anvil = getSmithingStationMeta('tut_forge_1', 'anvil_t2');
    const knight = makePlayer({
      classId: 'knight',
      inventory: [
        createItemInstance('bronze_bar', { id: 'b1', quantity: 4 }),
        createItemInstance('oak_log', { id: 'o1', quantity: 4 })
      ]
    });
    const bronzeRows = sortEvaluatedSmithingRecipes(
      evaluateSmithingRecipes(knight, t2Anvil).filter((e) => e.tier === 'bronze')
    );
    expect(bronzeRows[0].rec.id).toBe('smith_starfall_bronze_sword');
    expect(bronzeRows[0].canSmith).toBe(true);
    expect(bronzeRows[0].classMatch).toBe(true);
  });

  it('renders the compact 1-line header + Split Forge Bench with Metal/Tier tabs, slot & My Class filters', () => {
    const player = makePlayer({
      classId: 'knight',
      inventory: [
        createItemInstance('bronze_bar', { id: 'b1', quantity: 5 }),
        createItemInstance('oak_log', { id: 'o1', quantity: 5 })
      ]
    });
    player.skills.smithing.level = 4;
    const ctx = makeModalCtx(player);
    const container = makeStubContainer();

    modalUiState.smithingAutoFocusPending = true;
    modalUiState.craftingOnlyCraftable = false;
    modalUiState.smithingMyClassOnly = false;
    modalUiState.smithingSlotFilter = 'all';

    renderSmithing(container, ctx);

    // Compact 1-line header replaces old oversized cook-header-card
    expect(container.innerHTML).toContain('craft-station-bar');
    expect(container.innerHTML).not.toContain('cook-header-card');
    // Auto-focused Bronze tab with active class & craftable badge count
    expect(modalUiState.smithingTierTab).toBe('bronze');
    expect(container.innerHTML).toContain('data-smith-tier="bronze"');
    expect(container.innerHTML).toContain('craft-tier-count');
    // Right inspector immediately exposes Knight's Bronze Sword Forge button (NOT Lv.136 Obsidian!)
    expect(container.innerHTML).toContain('data-smith="smith_starfall_bronze_sword:1"');
    expect(container.innerHTML).not.toContain('smith_caldera_obsidian_plate');

    // Toggle My Class -> hides off-class Bowman & Wizard weapons cleanly
    modalUiState.smithingMyClassOnly = true;
    renderSmithing(container, ctx);
    expect(container.innerHTML).not.toContain('data-select-recipe="smith_starfall_oak_shortbow"');
    expect(container.innerHTML).toContain('data-select-recipe="smith_starfall_bronze_sword"');

    // Switch to Armor slot filter -> shows Bronze Traveler armor, hides sword
    modalUiState.smithingSlotFilter = 'armor';
    renderSmithing(container, ctx);
    expect(container.innerHTML).not.toContain('data-select-recipe="smith_starfall_bronze_sword"');
    expect(container.innerHTML).toContain('data-select-recipe="smith_bronze_traveler_helm"');

    // Switch to Smelt tab -> shows Ore -> Bar recipes
    modalUiState.smithingTierTab = 'smelt';
    modalUiState.smithingSlotFilter = 'all';
    renderSmithing(container, ctx);
    expect(container.innerHTML).toContain('data-select-recipe="smelt_bronze_bar"');
    expect(container.innerHTML).toContain('data-select-recipe="smelt_obsidian_bar"');
  });

  it('renders unified Split Crafting Workbench for Cooking, Herblore, and Runecrafting', () => {
    const player = makePlayer({
      inventory: [
        createItemInstance('raw_perch', { id: 'f1', quantity: 3 }),
        createItemInstance('oak_log', { id: 'l1', quantity: 3 }),
        createItemInstance('sunleaf_herb', { id: 'h1', quantity: 4 }),
        createItemInstance('rune_essence', { id: 'r1', quantity: 4 })
      ]
    });
    const ctx = makeModalCtx(player);
    const container = makeStubContainer();

    // Cooking
    expect(chooseSmartCookingRecipeId(player, 2)).toBe('cook_grilled_perch');
    modalUiState.cookingAutoFocusPending = true;
    modalUiState.craftingOnlyCraftable = false;
    renderCooking(container, ctx);
    expect(container.innerHTML).toContain('craft-station-bar');
    expect(container.innerHTML).toContain('craft-bench-split');
    expect(container.innerHTML).toContain('data-cook="cook_grilled_perch:1"');

    // Herblore — Lv.1 Sapphire Potion (Bind MP E) vs Elixir of Might (Drink from Bag — no quickslot!)
    expect(chooseSmartHerbloreRecipeId(player)).toBeTruthy();
    player.inventory.push(
      createItemInstance('mana_potion', { id: 'mp_crafted', quantity: 2 }),
      createItemInstance('elixir_might', { id: 'elx_crafted', quantity: 1 })
    );
    modalUiState.herbloreSelectedRecipeId = 'brew_mana_potion';
    modalUiState.herbloreAutoFocusPending = false;
    renderHerblore(container, ctx);
    expect(container.innerHTML).toContain('craft-station-bar');
    expect(container.innerHTML).toContain('data-herb-cat="combat"');
    expect(container.innerHTML).toContain('data-brew="brew_mana_potion:1"');
    expect(container.innerHTML).toContain('data-craft-bind="1:mana_potion"');
    expect(container.innerHTML).not.toContain('data-craft-bind="0:mana_potion"');

    modalUiState.herbloreSelectedRecipeId = 'brew_elixir_might';
    renderHerblore(container, ctx);
    expect(container.innerHTML).toContain('Drink from Bag');
    expect(container.innerHTML).not.toContain('data-craft-bind=');

    // Runecrafting
    expect(chooseSmartRunecraftingRecipeId(player)).toBeTruthy();
    modalUiState.runecraftingAutoFocusPending = true;
    renderRunecrafting(container, ctx);
    expect(container.innerHTML).toContain('craft-station-bar');
    expect(container.innerHTML).toContain('data-craft-rune=');
    expect(container.innerHTML).not.toContain('data-craft-bind=');
  });
});
