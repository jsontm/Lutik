import {
  canStationCraftSmithingRecipe,
  COOKING_RECIPES,
  CORE_STAT_KEYS,
  CORE_STAT_META,
  CRAFTING_RECIPES,
  FLETCHING_RECIPES,
  getConsumableQuantity,
  getNextTutorialQuest,
  getQuestProgress,
  HERBLORE_RECIPES,
  ITEM_TEMPLATES,
  RARITY_TABLE,
  RUNECRAFTING_RECIPES,
  SMITHING_RECIPES,
  type CookingRecipeDef,
  type CraftingRecipeDef,
  type FletchingRecipeDef,
  type HerbloreRecipeDef,
  type PlayerState,
  type Rarity,
  type RunecraftingRecipeDef,
  type SmithingRecipeDef,
  type SmithingStationMeta
} from '@lutik/shared';
import { getItemSpriteDataUrl } from '../itemSprites';
import { esc, renderItemIconTile } from './modalShared';
import { pixelIconHtml, type PixelIconKey } from './pixelIcons';

export type SmithingTierTab =
  | 'smelt'
  | 'bronze'
  | 'iron'
  | 'mithril'
  | 'starlight'
  | 'magma'
  | 'obsidian'
  | 'upgrades';

export type SmithingSlotFilter = 'all' | 'weapon' | 'armor' | 'tool';

export interface SmithingTierTabDef {
  id: SmithingTierTab;
  label: string;
  shortLabel: string;
  iconTemplateId: string;
  accent: string;
  unlockHintLevel: number;
}

export const SMITHING_TIER_TABS: readonly SmithingTierTabDef[] = [
  { id: 'smelt', label: 'Smelt', shortLabel: 'Smelt', iconTemplateId: 'copper_ore', accent: '#fb923c', unlockHintLevel: 1 },
  { id: 'bronze', label: 'Bronze', shortLabel: 'Bronze', iconTemplateId: 'bronze_bar', accent: '#d98a4a', unlockHintLevel: 1 },
  { id: 'iron', label: 'Iron', shortLabel: 'Iron', iconTemplateId: 'iron_bar', accent: '#cbd5e1', unlockHintLevel: 12 },
  { id: 'mithril', label: 'Mithril', shortLabel: 'Mithril', iconTemplateId: 'mithril_bar', accent: '#60a5fa', unlockHintLevel: 30 },
  { id: 'starlight', label: 'Starlight', shortLabel: 'Starlight', iconTemplateId: 'starlight_bar', accent: '#c084fc', unlockHintLevel: 65 },
  { id: 'magma', label: 'Magma', shortLabel: 'Magma', iconTemplateId: 'magma_bar', accent: '#f97316', unlockHintLevel: 110 },
  { id: 'obsidian', label: 'Obsidian', shortLabel: 'Obsidian', iconTemplateId: 'obsidian_bar', accent: '#fb7185', unlockHintLevel: 125 },
  { id: 'upgrades', label: 'Upgrades', shortLabel: 'Upgrades', iconTemplateId: 'starlight_stone', accent: '#facc15', unlockHintLevel: 1 }
] as const;

const METAL_FORGE_TIERS_DESC: readonly SmithingTierTab[] = [
  'obsidian',
  'magma',
  'starlight',
  'mithril',
  'iron',
  'bronze'
];

/**
 * Classifies every Smithing recipe into one of the 8 Forge tabs so players never
 * have to scroll through 101 unsorted items to find Bronze, Iron, or Mithril gear.
 */
export function classifySmithingTier(rec: SmithingRecipeDef): SmithingTierTab {
  if (rec.category === 'smelt') return 'smelt';
  const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
  if (outTpl && (outTpl.kind === 'consumable' || outTpl.kind === 'material')) {
    return 'upgrades';
  }
  const ingIds = new Set(rec.ingredients.map((i) => i.templateId));
  if (ingIds.has('obsidian_bar')) return 'obsidian';
  if (ingIds.has('magma_bar')) return 'magma';
  if (ingIds.has('starlight_bar') && rec.reqLevel >= 60) return 'starlight';
  if (ingIds.has('mithril_bar')) return 'mithril';
  if (ingIds.has('iron_bar')) return 'iron';
  if (ingIds.has('bronze_bar')) return 'bronze';

  // Pure woodcraft / hide / silk / essence gear falls cleanly into its Era band by reqLevel.
  if (rec.reqLevel <= 11) return 'bronze';
  if (rec.reqLevel <= 25) return 'iron';
  if (rec.reqLevel <= 60) return 'mithril';
  if (rec.reqLevel <= 109) return 'starlight';
  if (rec.reqLevel <= 124) return 'magma';
  return 'obsidian';
}

/**
 * Classifies forged gear & tools into compact slot filters inside any metal tier tab.
 */
export function classifySmithingSlot(rec: SmithingRecipeDef): Exclude<SmithingSlotFilter, 'all'> {
  const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
  if (!outTpl) return 'armor';
  if (outTpl.kind === 'tool') return 'tool';
  if (outTpl.slot === 'weapon') return 'weapon';
  return 'armor';
}

export function getRecipeMaxCraftable(
  player: PlayerState,
  ingredients: ReadonlyArray<{ templateId: string; quantity: number }>
): number {
  if (ingredients.length === 0) return 0;
  let maxCraft = 999;
  for (const ing of ingredients) {
    const owned = getConsumableQuantity(player, ing.templateId);
    maxCraft = Math.min(maxCraft, Math.floor(owned / Math.max(1, ing.quantity)));
  }
  return Math.max(0, maxCraft);
}

export function isRecipeUsableByPlayerClass(outputTemplateId: string, player: PlayerState): boolean {
  const tpl = ITEM_TEMPLATES[outputTemplateId];
  if (!tpl?.classRestriction) return true;
  return tpl.classRestriction === player.classId;
}

export function getStarfallBronzeWeaponRecipeId(player: PlayerState): string {
  if (player.classId === 'ranger') return 'smith_starfall_oak_shortbow';
  if (player.classId === 'wizard') return 'smith_starfall_bronze_staff';
  return 'smith_starfall_bronze_sword';
}

function getActiveTutorialStageId(player: PlayerState): string | null {
  const nextQuest = getNextTutorialQuest(player);
  if (!nextQuest) return null;
  const prog = getQuestProgress(player, nextQuest.id);
  if (prog.status !== 'in_progress') return null;
  return nextQuest.stages[prog.stage]?.id ?? null;
}

export interface EvaluatedSmithingRecipe {
  rec: SmithingRecipeDef;
  tier: SmithingTierTab;
  slot: Exclude<SmithingSlotFilter, 'all'>;
  lvlUnlocked: boolean;
  stationOk: boolean;
  stationReason?: string;
  unlocked: boolean;
  maxCraft: number;
  canSmith: boolean;
  classMatch: boolean;
}

export function evaluateSmithingRecipes(
  player: PlayerState,
  stationMeta: SmithingStationMeta
): EvaluatedSmithingRecipe[] {
  const smithLvl = player.skills.smithing.level;
  return SMITHING_RECIPES.map((rec) => {
    const lvlUnlocked = smithLvl >= rec.reqLevel;
    const stationCheck = canStationCraftSmithingRecipe(stationMeta, rec);
    const unlocked = lvlUnlocked && stationCheck.ok;
    const maxCraft = getRecipeMaxCraftable(player, rec.ingredients);
    const canSmith = unlocked && maxCraft >= 1;
    return {
      rec,
      tier: classifySmithingTier(rec),
      slot: classifySmithingSlot(rec),
      lvlUnlocked,
      stationOk: stationCheck.ok,
      stationReason: stationCheck.reason,
      unlocked,
      maxCraft,
      canSmith,
      classMatch: isRecipeUsableByPlayerClass(rec.outputTemplateId, player)
    };
  });
}

export function sortEvaluatedSmithingRecipes(list: EvaluatedSmithingRecipe[]): EvaluatedSmithingRecipe[] {
  return [...list].sort((a, b) => {
    if (a.canSmith !== b.canSmith) return a.canSmith ? -1 : 1;
    if (a.classMatch !== b.classMatch) return a.classMatch ? -1 : 1;
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
    if (a.rec.reqLevel !== b.rec.reqLevel) return a.rec.reqLevel - b.rec.reqLevel;
    return a.rec.id.localeCompare(b.rec.id);
  });
}

/**
 * Picks the smartest initial Forge tab and recipe when walking up from the bank
 * (or during Starfall Island tutorial quests) so players never scroll through
 * irrelevant tiers.
 */
export function chooseSmartSmithingFocus(
  player: PlayerState,
  stationMeta: SmithingStationMeta,
  evaluated: EvaluatedSmithingRecipe[]
): { tier: SmithingTierTab; recipeId: string | null } {
  const tutStage = getActiveTutorialStageId(player);
  if (tutStage === 'smelt_bronze_bars') {
    return { tier: 'smelt', recipeId: 'smelt_bronze_bar' };
  }
  if (tutStage === 'forge_bronze_weapon') {
    const tutWeaponId = getStarfallBronzeWeaponRecipeId(player);
    if (evaluated.some((e) => e.rec.id === tutWeaponId)) {
      return { tier: 'bronze', recipeId: tutWeaponId };
    }
  }

  // Smelter-only stations always focus Smelt.
  if (stationMeta.role === 'smelter') {
    const smeltSorted = sortEvaluatedSmithingRecipes(evaluated.filter((e) => e.tier === 'smelt'));
    const bestSmelt = smeltSorted.find((e) => e.canSmith) ?? smeltSorted[0];
    return { tier: 'smelt', recipeId: bestSmelt?.rec.id ?? null };
  }

  const craftableByTier = new Map<SmithingTierTab, EvaluatedSmithingRecipe[]>();
  for (const e of evaluated) {
    if (!e.canSmith) continue;
    const arr = craftableByTier.get(e.tier) ?? [];
    arr.push(e);
    craftableByTier.set(e.tier, arr);
  }

  const craftableSmelts = craftableByTier.get('smelt') ?? [];
  const highestCraftableSmeltLvl = craftableSmelts.reduce((m, e) => Math.max(m, e.rec.reqLevel), -1);

  let highestCraftableMetalTier: SmithingTierTab | null = null;
  let highestCraftableMetalLvl = -1;
  for (const tier of METAL_FORGE_TIERS_DESC) {
    const list = craftableByTier.get(tier);
    if (list && list.length > 0) {
      highestCraftableMetalTier = tier;
      highestCraftableMetalLvl = list.reduce((m, e) => Math.max(m, e.rec.reqLevel), 0);
      break;
    }
  }

  let chosenTier: SmithingTierTab | null = null;
  if (highestCraftableMetalTier) {
    // If player brought higher-tier raw ore to smelt than any bar gear they hold, open Smelt first!
    if (craftableSmelts.length > 0 && highestCraftableSmeltLvl > highestCraftableMetalLvl) {
      chosenTier = 'smelt';
    } else {
      chosenTier = highestCraftableMetalTier;
    }
  } else if (craftableSmelts.length > 0) {
    chosenTier = 'smelt';
  } else if ((craftableByTier.get('upgrades')?.length ?? 0) > 0) {
    chosenTier = 'upgrades';
  } else {
    // Nothing craftable right now — open the highest metal tier unlocked for this player's Smithing level & station.
    for (const tier of METAL_FORGE_TIERS_DESC) {
      if (evaluated.some((e) => e.tier === tier && e.unlocked)) {
        chosenTier = tier;
        break;
      }
    }
    chosenTier = chosenTier ?? 'bronze';
  }

  const tierList = sortEvaluatedSmithingRecipes(evaluated.filter((e) => e.tier === chosenTier));
  const best =
    chosenTier === 'smelt'
      ? [...tierList].filter((e) => e.canSmith).sort((a, b) => b.rec.reqLevel - a.rec.reqLevel)[0] ?? tierList[0]
      : tierList[0];
  return { tier: chosenTier, recipeId: best?.rec.id ?? null };
}

export function chooseSmartCookingRecipeId(
  player: PlayerState,
  stationTier: number
): string | null {
  const tutStage = getActiveTutorialStageId(player);
  if (tutStage === 'cook_hearth_meal') return 'cook_grilled_perch';
  const cookLvl = player.skills.cooking.level;
  const sorted = sortGenericRecipes(
    COOKING_RECIPES,
    (rec) => cookLvl >= rec.reqLevel && stationTier >= rec.reqStationTier,
    (rec) => getRecipeMaxCraftable(player, rec.ingredients),
    (rec) => rec.reqLevel
  );
  return sorted[0]?.id ?? null;
}

export function chooseSmartHerbloreRecipeId(player: PlayerState): string | null {
  if (player.quests?.quest_herbalist_mortar?.status === 'in_progress') {
    return 'brew_elixir_might';
  }
  const tutStage = getActiveTutorialStageId(player);
  if (tutStage === 'brew_first_mana_potion') return 'brew_mana_potion';
  if (tutStage === 'brew_first_elixir') return 'brew_elixir_might';
  const herbLvl = player.skills.herblore?.level ?? 1;
  const sorted = sortGenericRecipes(
    HERBLORE_RECIPES,
    (rec) => herbLvl >= rec.reqLevel,
    (rec) => getRecipeMaxCraftable(player, rec.ingredients),
    (rec) => rec.reqLevel
  );
  return sorted[0]?.id ?? null;
}

export function chooseSmartRunecraftingRecipeId(player: PlayerState): string | null {
  const rcLvl = player.skills.runecrafting?.level ?? 1;
  const sorted = sortGenericRecipes(
    RUNECRAFTING_RECIPES,
    (rec) => rcLvl >= rec.reqLevel,
    (rec) => getRecipeMaxCraftable(player, rec.ingredients),
    (rec) => rec.reqLevel
  );
  return sorted[0]?.id ?? null;
}

export function chooseSmartFletchingRecipeId(player: PlayerState): string | null {
  const tutStage = getActiveTutorialStageId(player);
  if (tutStage === 'forge_bronze_weapon') {
    if (player.classId === 'ranger') return 'smith_starfall_oak_shortbow';
    if (player.classId === 'wizard') return 'smith_starfall_bronze_staff';
  }
  const flLvl = player.skills.fletching?.level ?? 1;
  const sorted = sortGenericRecipes(
    FLETCHING_RECIPES,
    (rec) => flLvl >= rec.reqLevel,
    (rec) => getRecipeMaxCraftable(player, rec.ingredients),
    (rec) => rec.reqLevel
  );
  return sorted[0]?.id ?? null;
}

export function chooseSmartCraftingRecipeId(player: PlayerState): string | null {
  if (player.quests?.quest_unlock_crafting?.status === 'in_progress') {
    return 'craft_cut_sapphire';
  }
  const crLvl = player.skills.crafting?.level ?? 1;
  const sorted = sortGenericRecipes(
    CRAFTING_RECIPES,
    (rec) => crLvl >= rec.reqLevel,
    (rec) => getRecipeMaxCraftable(player, rec.ingredients),
    (rec) => rec.reqLevel
  );
  return sorted[0]?.id ?? null;
}

export function sortGenericRecipes<T extends { id: string }>(
  list: readonly T[],
  isUnlocked: (rec: T) => boolean,
  getMaxCraft: (rec: T) => number,
  getReqLevel: (rec: T) => number
): T[] {
  return [...list].sort((a, b) => {
    const aReady = isUnlocked(a) && getMaxCraft(a) >= 1;
    const bReady = isUnlocked(b) && getMaxCraft(b) >= 1;
    if (aReady !== bReady) return aReady ? -1 : 1;
    const aUnl = isUnlocked(a);
    const bUnl = isUnlocked(b);
    if (aUnl !== bUnl) return aUnl ? -1 : 1;
    const lvlDiff = getReqLevel(a) - getReqLevel(b);
    if (lvlDiff !== 0) return lvlDiff;
    return a.id.localeCompare(b.id);
  });
}

export type HerbloreCategoryFilter = 'all' | 'combat' | 'skilling' | 'recovery';
export type FletchingCategoryFilter = 'all' | 'arrows' | 'bows' | 'quivers' | 'staves' | 'gear';
export type CraftingCategoryFilter = 'all' | 'gems' | 'jewelry' | 'leather' | 'robes';
export type RunecraftingCategoryFilter = 'all' | 'spell_runes' | 'staves' | 'wards';

export function classifyFletchingRecipe(rec: FletchingRecipeDef): Exclude<FletchingCategoryFilter, 'all'> {
  const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
  if (rec.category === 'arrows' || outTpl?.slot === 'ammo' || rec.outputTemplateId === 'arrow_shaft') {
    return 'arrows';
  }
  if (rec.category === 'staves' || rec.outputTemplateId.includes('staff_blank')) {
    return 'staves';
  }
  if (outTpl?.slot === 'offhand' && outTpl.classRestriction === 'ranger') {
    return 'quivers';
  }
  if (rec.category === 'bows' || (outTpl?.slot === 'weapon' && outTpl.classRestriction === 'ranger')) {
    return 'bows';
  }
  return 'gear';
}

export function classifyCraftingRecipe(rec: CraftingRecipeDef): Exclude<CraftingCategoryFilter, 'all'> {
  const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
  if (rec.category === 'gems' || rec.outputTemplateId.startsWith('cut_')) return 'gems';
  if (rec.category === 'rings' || rec.category === 'necklaces' || outTpl?.slot === 'ring' || outTpl?.slot === 'amulet') {
    return 'jewelry';
  }
  if (rec.category === 'robes' || outTpl?.classRestriction === 'wizard') return 'robes';
  return 'leather';
}

export function classifyRunecraftingRecipe(rec: RunecraftingRecipeDef): Exclude<RunecraftingCategoryFilter, 'all'> {
  const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
  if (outTpl?.isSpellRune) return 'spell_runes';
  if (outTpl?.slot === 'weapon' || (outTpl?.slot === 'offhand' && outTpl.classRestriction === 'wizard')) {
    return 'staves';
  }
  return 'wards';
}

export function classifyHerbloreRecipe(rec: HerbloreRecipeDef): Exclude<HerbloreCategoryFilter, 'all'> {
  const id = rec.id.toLowerCase();
  const sum = rec.summary.toLowerCase();
  if (
    id.includes('harvest') ||
    id.includes('scholar') ||
    id.includes('prospector') ||
    id.includes('angler') ||
    id.includes('woodsman') ||
    id.includes('xp') ||
    sum.includes('gather') ||
    sum.includes('mining') ||
    sum.includes('fishing') ||
    sum.includes('woodcutting')
  ) {
    return 'skilling';
  }
  if (
    id.includes('cleanse') ||
    id.includes('regen') ||
    id.includes('vital') ||
    id.includes('mana') ||
    id.includes('azure') ||
    id.includes('crimson') ||
    id.includes('restore') ||
    id.includes('health')
  ) {
    return 'recovery';
  }
  return 'combat';
}

export interface CompactStationBarOptions {
  iconKey?: PixelIconKey;
  glyphFallback?: string;
  stationName: string;
  stationColor: string;
  tierBadge?: string;
  tierTooltip?: string;
  bonusBadge?: string;
  skillLabel: string;
  skillLevel: number;
  skillXp: number;
  skillXpToNext: number;
  xpBarColor: string;
}

/**
 * Renders the sleek 1-line station header bar (replaces the old oversized multi-line hero box)
 * so recipes are immediately visible even on compact mobile landscape viewports.
 */
export function renderCompactStationBar(opts: CompactStationBarOptions): string {
  const pct = Math.min(100, Math.round((opts.skillXp / Math.max(1, opts.skillXpToNext)) * 100));
  const iconHtml = opts.iconKey
    ? pixelIconHtml(opts.iconKey, 'px-icon-sm')
    : `<span style="color:${opts.stationColor};">${opts.glyphFallback ?? '✦'}</span>`;
  return `
    <div class="craft-station-bar" style="border-color:${opts.stationColor}55;">
      <div class="craft-station-bar-left" title="${esc(opts.tierTooltip ?? opts.stationName)}">
        <span class="craft-station-title" style="color:${opts.stationColor};">${iconHtml} ${esc(opts.stationName)}</span>
        ${
          opts.tierBadge
            ? `<span class="craft-station-tier-pill" style="color:${opts.stationColor}; border-color:${opts.stationColor}55;">${esc(opts.tierBadge)}</span>`
            : ''
        }
        ${
          opts.bonusBadge
            ? `<span class="craft-station-bonus-pill">${esc(opts.bonusBadge)}</span>`
            : ''
        }
      </div>
      <div class="craft-station-bar-right" title="${esc(`${opts.skillLabel} Lv.${opts.skillLevel} • ${opts.skillXp}/${opts.skillXpToNext} XP`)}">
        <span class="craft-station-lvl">${esc(opts.skillLabel)} <strong>Lv.${opts.skillLevel}</strong></span>
        <div class="craft-station-xp-track">
          <div class="craft-station-xp-fill" style="width:${pct}%; background:${opts.xpBarColor};"></div>
        </div>
        <span class="craft-station-xp-num">${opts.skillXp}/${opts.skillXpToNext}</span>
      </div>
    </div>
  `;
}

export interface CompactRecipeRowOptions {
  recipeId: string;
  outputTemplateId: string;
  name: string;
  rarity: Rarity;
  subLabel: string;
  reqLevel: number;
  levelUnlocked: boolean;
  stationOk: boolean;
  stationShortBadge?: string;
  maxCraft: number;
  selected: boolean;
  viewerClassId?: PlayerState['classId'];
  qtySuffix?: string;
  extraRightTag?: string;
}

export function renderCompactRecipeRow(opts: CompactRecipeRowOptions): string {
  const r = RARITY_TABLE[opts.rarity];
  const canCraft = opts.levelUnlocked && opts.stationOk && opts.maxCraft >= 1;
  const locked = !opts.levelUnlocked || !opts.stationOk;
  const tpl = ITEM_TEMPLATES[opts.outputTemplateId];
  const classTag =
    tpl?.classRestriction === 'knight'
      ? 'KN'
      : tpl?.classRestriction === 'ranger'
        ? 'BW'
        : tpl?.classRestriction === 'wizard'
          ? 'WZ'
          : '';
  const classMismatch = Boolean(tpl?.classRestriction && opts.viewerClassId && tpl.classRestriction !== opts.viewerClassId);

  let statusPill = '';
  if (canCraft) {
    statusPill = `<span class="craft-row-badge is-ready">×${opts.maxCraft}</span>`;
  } else if (!opts.levelUnlocked) {
    statusPill = `<span class="craft-row-badge is-locked">Lv.${opts.reqLevel}</span>`;
  } else if (!opts.stationOk) {
    statusPill = `<span class="craft-row-badge is-station">${esc(opts.stationShortBadge ?? 'Tier')}</span>`;
  } else {
    statusPill = `<span class="craft-row-badge is-empty">0</span>`;
  }

  return `
    <button
      type="button"
      class="craft-recipe-row${opts.selected ? ' is-selected' : ''}${canCraft ? ' is-craftable' : ''}${locked ? ' is-locked' : ''}${classMismatch ? ' is-offclass' : ''}"
      data-select-recipe="${esc(opts.recipeId)}"
    >
      <span class="craft-row-icon" style="border-color:${r.color}77;">
        <img src="${getItemSpriteDataUrl(opts.outputTemplateId)}" alt="" draggable="false" />
        ${classTag ? `<span class="craft-row-class-tag is-${tpl?.classRestriction}">${classTag}</span>` : ''}
      </span>
      <span class="craft-row-main">
        <span class="craft-row-name" style="color:${locked ? 'var(--ink-muted)' : r.color};">${esc(opts.name)}${opts.qtySuffix ?? ''}</span>
        <span class="craft-row-sub">${esc(opts.subLabel)}${opts.extraRightTag ? ` • ${esc(opts.extraRightTag)}` : ''}</span>
      </span>
      ${statusPill}
    </button>
  `;
}

export interface CraftInspectorOptions {
  outputTemplateId: string;
  name: string;
  qtySuffix?: string;
  rarity: Rarity;
  ownedOut: number;
  viewerClassId?: PlayerState['classId'];
  metaPillsHtml: string;
  summary: string;
  warningText?: string;
  ingredientsHtml: string;
  actionsHtml: string;
}

export function renderCraftInspector(opts: CraftInspectorOptions): string {
  const r = RARITY_TABLE[opts.rarity];
  const outTpl = ITEM_TEMPLATES[opts.outputTemplateId];
  const reqStats = outTpl?.kind === 'equipment' ? outTpl.reqStats : undefined;
  const statReqList = reqStats
    ? CORE_STAT_KEYS.filter((k) => (reqStats[k] ?? 0) > 0).map((k) => `${reqStats[k]} ${CORE_STAT_META[k].label}`)
    : [];
  const statReqPillHtml =
    statReqList.length > 0
      ? `<span class="craft-meta-pill" style="color:#fde68a; border-color:rgba(250,204,21,0.45);">Req ${esc(statReqList.join(' • '))}</span>`
      : '';
  return `
    <div class="craft-inspector-card" style="border-color:${r.color}44;">
      <div class="craft-inspector-scroll">
        <div class="craft-inspector-head">
          ${renderItemIconTile(opts.outputTemplateId, opts.rarity, {
            quantity: opts.ownedOut > 0 ? opts.ownedOut : undefined,
            viewerClassId: opts.viewerClassId
          })}
          <div class="craft-inspector-title-col">
            <div class="craft-inspector-name" style="color:${r.color};">${esc(opts.name)}${opts.qtySuffix ?? ''}</div>
            <div class="craft-inspector-pills">${opts.metaPillsHtml}${statReqPillHtml}</div>
          </div>
        </div>
        <div class="craft-inspector-summary">${esc(opts.summary)}</div>
        ${
          opts.warningText
            ? `<div class="craft-inspector-warn">✦ ${esc(opts.warningText)}</div>`
            : ''
        }
        <div class="craft-inspector-section-label">Materials</div>
        <div class="craft-inspector-ings">${opts.ingredientsHtml}</div>
      </div>
      <div class="craft-inspector-actions">${opts.actionsHtml}</div>
    </div>
  `;
}

export type AnyCraftRecipe = SmithingRecipeDef | CookingRecipeDef | HerbloreRecipeDef | RunecraftingRecipeDef;
