import {
  ACTION_BAR_SLOTS,
  BASIC_ATTACKS,
  canAllocateSkillNode,
  checkItemEquipRequirements,
  checkQuestRequirements,
  checkSpellWeaponRequirement,
  CLASS_DEFS,
  CLOAK_DYE_OPTIONS,
  COLLECTION_LOG_CATEGORIES,
  computeEquipmentComparison,
  computeGuildBonuses,
  computePlayerStats,
  COOKING_RECIPES,
  CORE_STAT_KEYS,
  CORE_STAT_META,
  DAILY_BOUNTY_BONUS_REWARD,
  DAMAGE_SKIN_LIST,
  EMOTE_LIST,
  ensureDailyBountiesState,
  ensureTownBoardState,
  evaluateDiaryProgress,
  FIRST_JOB_UNLOCK_LEVEL,
  FISHING_SPOT_TIERS,
  GEAR_DIFFICULTY_META,
  GEAR_SOURCE_PILLAR_META,
  GEAR_TIER_BANDS,
  getAllGearSetsSorted,
  getBagSellAllSummary,
  getBasicAttacksForClass,
  getBeginnerSpells,
  getBestAvailableTool,
  getBestiaryEntries,
  getBestiarySummary,
  getBestToolInInventory,
  getBranchMaxPoints,
  getBranchPointsSpent,
  getCharacterProgressionSummary,
  getClaimableDailyBountyCount,
  getCollectionLogSummary,
  getConsumableQuantity,
  getCookingBurnChance,
  getDefaultScrollSlots,
  getGearSetsForBand,
  getGearTierBandForLevel,
  getOwnedQuestOrBagItemCount,
  getResourcePouchCapacity,
  getResourcePouchKindForTemplate,
  getResourcePouchTotalUsed,
  getCompletedLocalRequestCount,
  getQuestLength,
  getQuestRegionLabel,
  getResourcePouchUsed,
  getStarfallUnifiedProgress,
  getToolBeltItems,
  getToolBeltSlotForTemplate,
  getTownBoardContractEffectiveProgress,
  getTownBoardDailyOfferings,
  getTownBoardLocalRequests,
  getTrackedQuestIds,
  isTownBoardContractReady,
  isTrackedObjective,
  makeBoardTrackId,
  makeBountyTrackId,
  makeTownBoardContractKey,
  makeTownBoardLocalRequestKey,
  MAX_ACTIVE_LOCAL_BOARD_REQUESTS,
  MAX_ACTIVE_TOWN_BOARD_CONTRACTS,
  MAX_CHARACTER_LEVEL,
  MAX_TRACKED_QUESTS,
  RESOURCE_POUCH_KINDS,
  RESOURCE_POUCH_META,
  scaleTownBoardReward,
  TOOL_BELT_SLOT_META,
  TOOL_BELT_SLOTS,
  TOWN_BOARD_CONTRACT_BY_ID,
  TOWN_BOARD_DAILY_CHEST_REWARD,
  TOWN_BOARD_DAILY_CHEST_TARGET,
  TOWN_QUEST_BOARDS,
  FORGE_IMBUE_GOLD_COST,
  FORGE_REFORGE_GOLD_COST,
  getEffectiveBasicAttack,
  getEffectiveItemStats,
  getEffectiveMainSpell,
  getEquipmentSalvageYield,
  getEquippedBasicAttack,
  getEquippedMainSpell,
  getEquippedTitleDef,
  getEquippedTool,
  getFirstJobSpellsForClass,
  getSharedVaultTransferFee,
  MAX_SHARED_BANK_SIZE,
  RUNE_IMBUE_DEFS,
  SHARED_VAULT_TRANSFER_FEE_BY_RARITY,
  getItemRequiredJobTier,
  getJunkSellSummary,
  getNextMainStoryQuest,
  getNpcQuestMarker,
  getPartyXpBonusPct,
  getPartyXpPoolMultiplier,
  getPlayerCoreStats,
  getPlayerJobDisplayName,
  getPlayerJobTier,
  getPlayerMaxBankSlots,
  getPlayerQuestPoints,
  getPriorTierPointGate,
  getQuestProgress,
  getQuestStatus,
  getQuestUnlockLabel,
  getConsumableQuickSlotRole,
  getQuickConsumableSlots,
  orderBagItemsWithQuickSlotsFirst,
  toggleQuickConsumableSlot,
  getRequiredQuestUnlockForTemplate,
  getSecondJobSpellsForClass,
  getSkillBranchesForTier,
  getSkillGuide,
  getSkillNodesForClass,
  getSkillRank,
  getSpellsForClass,
  doesSpellConsumeArrow,
  getStageProgressCounts,
  getSubClassesForClass,
  getSubClassSpells,
  getTierMaxPoints,
  getTierPointsSpent,
  getParagonBranchMaxPoints,
  getParagonBranchPointsSpent,
  getParagonMaxPoints,
  getParagonPointGate,
  getParagonPointsSpent,
  PARAGON_BRANCHES,
  PARAGON_NODES,
  PARAGON_UNLOCK_LEVEL,
  getUnlockedTitleIds,
  getUpgradeTier,
  GUILD_COLORS,
  GUILD_CREATE_COST,
  GUILD_EMBLEMS,
  GUILD_MILESTONE_DEFS,
  GUILD_PERKS,
  GUILD_RALLY_COOLDOWN_MS,
  HAIR_COLOR_OPTIONS,
  HAIR_STYLE_OPTIONS,
  hasDiaryPerk,
  hasQuestUnlock,
  HERB_PATCH_TIERS,
  HERBLORE_RECIPES,
  HISCORE_CATEGORIES,
  isBasicAttackUnlockedForPlayer,
  isDamageSkinUnlocked,
  isMovementSlotSpell,
  isSpellBindableToMainAttack,
  isSpellUnlockedForPlayer,
  isTutorialZoneId,
  ITEM_TEMPLATES,
  getNextTutorialQuest,
  LEGENDARY_ASPECTS,
  MARKET_CATEGORY_META,
  MAX_ACTION_BARS,
  MAX_BANK_SIZE,
  MAX_GEAR_LOADOUTS,
  MAX_GUILD_MEMBERS,
  MAX_INVENTORY_SIZE,
  MAX_MARKET_LISTINGS_PER_PLAYER,
  MAX_PARTY_SIZE,
  MAX_RIFT_TIER,
  MAX_UPGRADE_LEVEL,
  MERCHANT_STOCK,
  MINING_ORE_TIERS,
  MONSTER_TEMPLATES,
  MOUNT_DEFS,
  MOUNT_LIST,
  PET_DEFS,
  PET_FEED_THRESHOLDS,
  PET_LIST,
  PLAYER_TITLES,
  PQ_LIST,
  PQ_SHOP_STOCK,
  QUEST_DEFINITIONS,
  QUEST_LIST,
  QUEST_UNLOCK_METADATA,
  RARITY_ORDER,
  RARITY_TABLE,
  RIFT_TIERS,
  RUNECRAFTING_RECIPES,
  SCROLL_TEMPLATE_IDS,
  SET_BONUS_DEFS,
  SKILLING_VENDOR_STOCK,
  SLAYER_BLOCK_COST,
  SLAYER_MAX_BLOCKS,
  SLAYER_SHOP_STOCK,
  SLAYER_SKIP_COST,
  SLAYER_TRACK_ID,
  SLAYER_UNLOCK_LIST,
  SMITHING_RECIPES,
  SPELLS,
  STARFALL_CHAPTER_META,
  SUBCLASS_DEFS,
  SUBCLASS_UNLOCK_LEVEL,
  THIRD_JOB_BONUS_SP,
  THIRD_JOB_DEFS,
  THIRD_JOB_UNLOCK_LEVEL,
  getThirdJobForSubClass,
  getThirdJobSpellsForClass,
  TOOL_SKILL_MAP,
  TRIAL_MODIFIER_LIST,
  TRIAL_MOUNT_UNLOCK_WAVE,
  TRIAL_SKIN_UNLOCK_WAVE,
  WAYSTONE_WILD_TRAVEL_COST_GOLD,
  WOODCUTTING_TREE_TIERS,
  WORLD_MAP_EDGES,
  WORLD_MAP_ZONE_MAP,
  WORLD_MAP_ZONES,
  ZONE_DIARIES,
  computeMarketSalePayout,
  type BasicAttackDef,
  type ChatMessage,
  type ClassId,
  type ClientMessage,
  type CoreStatKey,
  type DamageSkinId,
  type EmoteId,
  type EquipSlot,
  type FriendStatusEntry,
  type GuildEmblem,
  type GuildState,
  type GuildSummary,
  type HairStyleId,
  type HiscoreCategory,
  type HiscoresSnapshot,
  type ItemInstance,
  type ItemTemplate,
  type JobTier,
  type MarketCategory,
  type MarketSnapshot,
  type MiniWorldEventStatus,
  type MountId,
  type NpcDialoguePayload,
  type NpcState,
  type PartyState,
  type PendingGuildInvite,
  type PendingPartyInvite,
  type PendingTradeInvite,
  type PetId,
  type PlayerInspectSnapshot,
  type PlayerState,
  type PublicPlayer,
  type QuestCompleteEvent,
  type QuestStatus,
  type Rarity,
  type ResourcePouchKind,
  type ScrollResult,
  type SkillGuideKey,
  type SlayerUnlockId,
  type SpellDef,
  type StatBlock,
  type SubClassId,
  type ToolBeltSlot,
  type TradeSessionState,
  type UpgradeResult,
  type WorldBossStatus
} from '@lutik/shared';
import { equipmentMapToAppearance, getCharacterSprite } from '../characterSprites';
import { getItemSpriteDataUrl } from '../itemSprites';
import { getEmoteSpriteDataUrl, getMountSpriteDataUrl } from '../mountSprites';
import { getPetSpriteDataUrl } from '../petSprites';
import {
  getAbilityVisual,
  getAllBindableConsumables,
  getBasicAttackVisual,
  getPlayerActionBars,
  getPotionQuantity,
  getSkillNodeVisual,
  SVG_ICONS
} from './abilityVisuals';
import { getNpcRoleIconKey, pixelIconHtml, type PixelIconKey } from './pixelIcons';
import * as socialPanelMod from './modalPanels/socialPanel';
import * as skillingPanelMod from './modalPanels/skillingPanel';
import * as atlasPanelMod from './modalPanels/atlasPanel';


import {
  bindBagSellButtons,
  bindBagSortButton,
  bindEquipTooltipScrollDismiss,
  clearBankMultiSelection,
  DEFAULT_KEYBINDS,
  dismissEquipErrorPopup,
  dismissEquipTooltip,
  drawPaperDoll,
  esc,
  focusWorldMapCurrentZone,
  focusWorldMapZone,
  formatStats,
  getGuildEmblemPixelIcon,
  getGuildGlyphPixelIcon,
  getItemClassBadgeMeta,
  getItemScrollBadge,
  getMiniEventPixelIcon,
  getPaperDollPoseCycle,
  getPaperDollPoseLabel,
  isEquipTooltipOpen,
  KEYBIND_LABELS,
  LEFT_EQUIP_SLOTS,
  locateFriendOnWorldMap,
  modalUiState,
  mountAnchoredTooltip,
  mountEquipTooltip,
  paperDollState,
  renderBagSortToolbarHtml,
  renderCompactShopGrid,
  renderEquipCompareHtml,
  renderEquipSlotCard,
  renderItemClassBadge,
  renderItemClassCornerPip,
  renderItemIconTile,
  renderLegendaryAspectCallout,
  renderSellAllSafetyBannerHtml,
  renderSellJunkBtnHtml,
  renderShopSellTab,
  replaceEmojisWithPixelIcons,
  resetWorldMapViewOnClose,
  RIGHT_EQUIP_SLOTS,
  selectedBagDepositIds,
  selectedVaultWithdrawIds,
  SHORT_SLOT_TAGS,
  showEquipErrorPopup,
  SLOT_LABELS,
  SLOT_PLACEHOLDER_ICONS,
  type AbilitiesTabMode,
  type BankFilterMode,
  type BankVaultTabMode,
  type CombatLogEntry,
  type KeybindActionId,
  type MarketTabMode,
  type ModalContext,
  type ModalId,
  type PetsTabMode,
  type QuestFilterMode,
  type SkillsTabMode
} from './modalShared';

export {
  clearBankMultiSelection,
  DEFAULT_KEYBINDS,
  dismissEquipErrorPopup,
  dismissEquipTooltip,
  focusWorldMapCurrentZone,
  focusWorldMapZone,
  isEquipTooltipOpen,
  KEYBIND_LABELS,
  locateFriendOnWorldMap,
  modalUiState,
  replaceEmojisWithPixelIcons,
  resetWorldMapViewOnClose,
  showEquipErrorPopup,
  type AbilitiesTabMode,
  type BankFilterMode,
  type BankVaultTabMode,
  type CombatLogEntry,
  type KeybindActionId,
  type MarketTabMode,
  type ModalContext,
  type ModalId,
  type PetsTabMode,
  type QuestFilterMode,
  type SkillsTabMode
};

const bankSplitQtyByItemId = new Map<string, number>();

function getStackSplitOptions(maxQty: number): Array<{ label: string; qty: number }> {
  const opts: Array<{ label: string; qty: number }> = [{ label: '×1', qty: 1 }];
  if (maxQty > 5) opts.push({ label: '×5', qty: 5 });
  if (maxQty > 10) opts.push({ label: '×10', qty: 10 });
  const half = Math.floor(maxQty / 2);
  if (maxQty >= 3 && !opts.some((o) => o.qty === half)) {
    opts.push({ label: `Half (${half})`, qty: half });
  }
  opts.push({ label: `All (${maxQty})`, qty: maxQty });
  return opts;
}

function renderStackSplitRowHtml(maxQty: number, selectedQty: number): string {
  if (maxQty <= 1) return '';
  const opts = getStackSplitOptions(maxQty);
  return `
    <div class="bank-split-row" role="group" aria-label="Split Stack Quantity">
      <span class="bank-split-label">Qty:</span>
      ${opts
        .map(
          (o) =>
            `<button type="button" class="bank-split-chip${selectedQty === o.qty ? ' active' : ''}" data-split-qty="${o.qty}">${o.label}</button>`
        )
        .join('')}
    </div>`;
}

function formatKeybindDisplay(key: string): string {
  if (!key) return '—';
  if (key === ' ') return 'SPACE';
  if (key.length === 1) return key.toUpperCase();
  return key.toUpperCase();
}

const QUEST_DIFF_LABEL: Record<string, string> = {
  novice: 'Novice',
  intermediate: 'Intermediate',
  experienced: 'Experienced',
  master: 'Master'
};

let merchantTab: 'stock' | 'sell' | 'buyback' = 'stock';
let forgeSalvageConfirmItemId: string | null = null;
let treeTierTab: JobTier | 'paragon' | null = null;
let lastTreePlayerId: string | null = null;

type SocialPanelMod = typeof socialPanelMod;
type SkillingPanelMod = typeof skillingPanelMod;
type AtlasPanelMod = typeof atlasPanelMod;

const socialPanelCache: SocialPanelMod = socialPanelMod;
const skillingPanelCache: SkillingPanelMod = skillingPanelMod;
const atlasPanelCache: AtlasPanelMod = atlasPanelMod;

const latestContainerCtx = new WeakMap<HTMLElement, { modal: ModalId; ctx: ModalContext }>();

function loadSocialPanel(): Promise<SocialPanelMod> {
  return Promise.resolve(socialPanelCache);
}

function loadSkillingPanel(): Promise<SkillingPanelMod> {
  return Promise.resolve(skillingPanelCache);
}

function loadAtlasPanel(): Promise<AtlasPanelMod> {
  return Promise.resolve(atlasPanelCache);
}

/**
 * Detects browser dynamic-import / chunk-preload errors (most commonly caused by a fresh deploy
 * replacing content-hashed JS chunks while a player's tab is still open).
 */
export function isStaleChunkLoadError(err: unknown): boolean {
  if (!err) return false;
  const name = typeof err === 'object' && 'name' in err ? String((err as { name?: unknown }).name ?? '') : '';
  const msg =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : typeof err === 'object' && 'message' in err
          ? String((err as { message?: unknown }).message ?? '')
          : String(err);
  const hay = `${name} ${msg}`.toLowerCase();
  return (
    hay.includes('chunkloaderror') ||
    hay.includes('dynamically imported module') ||
    hay.includes('importing a module script failed') ||
    hay.includes('unable to preload css') ||
    hay.includes('failed to fetch') ||
    hay.includes('load failed')
  );
}

/**
 * Modal panel modules (World Map / Atlas, Grand Exchange, Social, Skilling) are bundled statically
 * into the `modals` chunk so opening them mid-session can never hit a stale-deploy 404.
 * Heavy WebP parchment map backdrops inside atlasPanel still load strictly on demand when the map opens.
 */
export function prefetchHeavyModalPanels(): void {
  // All core modal panel bundles are statically available with the app shell.
}

export function renderLazyPanelWithLoader<T>(
  container: HTMLElement,
  modal: ModalId,
  ctx: ModalContext,
  cached: T | null,
  loader: () => Promise<T>,
  invoke: (mod: T, el: HTMLElement, c: ModalContext) => void
): void {
  latestContainerCtx.set(container, { modal, ctx });
  const isFullscreen = modal === 'world_map';
  const title = getModalTitle(modal);

  const wireCloseButtons = () => {
    container.querySelectorAll<HTMLButtonElement>('[data-lazy-close]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const latest = latestContainerCtx.get(container);
        (latest?.ctx ?? ctx).onClose();
      });
    });
  };

  const renderFailureState = (err: unknown) => {
    delete container.dataset.lazyLoading;
    container.dataset.lazyFailed = modal;
    const latest = latestContainerCtx.get(container);
    if (!container.isConnected || !latest || latest.modal !== modal) return;

    const staleChunk = isStaleChunkLoadError(err);
    const headline = staleChunk ? 'Game Update Available' : `Could not load ${title}`;
    const bodyText = staleChunk
      ? `A newer version of Lutik was just published, so ${title} needs a quick refresh to load.`
      : `${title} could not be loaded right now. You can retry, refresh the game, or close this screen.`;

    container.innerHTML = `
      <div class="lazy-panel-shell is-error${isFullscreen ? ' is-fullscreen-modal' : ''}" data-lazy-backdrop="1">
        ${
          isFullscreen
            ? `<button
                 type="button"
                 class="wm-overlay-btn wm-close-btn lazy-panel-close-btn"
                 data-lazy-close="1"
                 aria-label="Close ${esc(title)}"
                 title="Close (Esc)"
               >✕</button>`
            : ''
        }
        <div class="panel-card lazy-panel-card" role="alert">
          <div class="lazy-panel-title">${esc(headline)}</div>
          <p class="lazy-panel-msg">${esc(bodyText)}</p>
          <div class="lazy-panel-actions">
            ${
              staleChunk
                ? `<button type="button" class="btn-primary btn-sm" data-lazy-reload="1">Refresh Game</button>
                   <button type="button" class="btn-secondary btn-sm" data-lazy-retry="1">Retry</button>`
                : `<button type="button" class="btn-primary btn-sm" data-lazy-retry="1">Retry</button>
                   <button type="button" class="btn-secondary btn-sm" data-lazy-reload="1">Refresh Game</button>`
            }
            <button type="button" class="btn-secondary btn-sm" data-lazy-close="1">Close</button>
          </div>
        </div>
      </div>
    `;

    wireCloseButtons();
    if (isFullscreen) {
      const backdropEl = container.querySelector<HTMLElement>('[data-lazy-backdrop]');
      backdropEl?.addEventListener('click', (ev) => {
        if (ev.target === backdropEl) {
          const cur = latestContainerCtx.get(container);
          (cur?.ctx ?? ctx).onClose();
        }
      });
    }
    container.querySelector<HTMLButtonElement>('[data-lazy-reload]')?.addEventListener('click', () => {
      if (typeof window === 'undefined') return;
      const doReload = () => {
        if (typeof window.location?.reload === 'function') {
          window.location.reload();
        }
      };
      const tasks: Promise<unknown>[] = [];
      if ('caches' in window && typeof window.caches?.keys === 'function') {
        tasks.push(
          window.caches
            .keys()
            .then((keys) => Promise.all(keys.filter((k) => k.startsWith('lutik-shell')).map((k) => window.caches.delete(k))))
            .catch(() => undefined)
        );
      }
      if ('serviceWorker' in navigator && typeof navigator.serviceWorker?.getRegistrations === 'function') {
        tasks.push(
          navigator.serviceWorker
            .getRegistrations()
            .then((regs) => Promise.all(regs.map((r) => r.update().catch(() => undefined))))
            .catch(() => undefined)
        );
      }
      if (tasks.length === 0) {
        doReload();
        return;
      }
      void Promise.race([
        Promise.allSettled(tasks),
        new Promise((resolve) => window.setTimeout(resolve, 400))
      ]).finally(doReload);
    });
    container.querySelector<HTMLButtonElement>('[data-lazy-retry]')?.addEventListener('click', () => {
      delete container.dataset.lazyFailed;
      delete container.dataset.lazyLoading;
      const cur = latestContainerCtx.get(container);
      renderLazyPanelWithLoader(container, modal, cur?.ctx ?? ctx, null, loader, invoke);
    });
  };

  if (cached) {
    delete container.dataset.lazyLoading;
    delete container.dataset.lazyFailed;
    try {
      invoke(cached, container, ctx);
    } catch (err) {
      console.error('[Lutik] Failed to render modal panel:', modal, err);
      renderFailureState(err);
    }
    return;
  }

  // Keep error recovery card stable across live snapshot ticks until user taps Retry or reopens
  if (container.dataset.lazyFailed === modal) {
    return;
  }

  // Avoid duplicate in-flight import chains and DOM flicker while loading
  if (container.dataset.lazyLoading === modal) {
    return;
  }

  container.dataset.lazyLoading = modal;
  container.innerHTML = `
    <div class="lazy-panel-shell is-loading${isFullscreen ? ' is-fullscreen-modal' : ''}">
      ${
        isFullscreen
          ? `<button
               type="button"
               class="wm-overlay-btn wm-close-btn lazy-panel-close-btn"
               data-lazy-close="1"
               aria-label="Close ${esc(title)}"
               title="Close (Esc)"
             >✕</button>`
          : ''
      }
      <div class="panel-card lazy-panel-card">
        <div class="lazy-panel-title">Loading ${esc(title)}…</div>
        ${
          isFullscreen
            ? `<div class="lazy-panel-actions">
                 <button type="button" class="btn-secondary btn-sm" data-lazy-close="1">Close</button>
               </div>`
            : ''
        }
      </div>
    </div>
  `;
  wireCloseButtons();

  void loader()
    .then((mod) => {
      delete container.dataset.lazyLoading;
      delete container.dataset.lazyFailed;
      const latest = latestContainerCtx.get(container);
      if (!container.isConnected || !latest || latest.modal !== modal) return;
      invoke(mod, container, latest.ctx);
    })
    .catch((err) => {
      console.error('[Lutik] Failed to load modal panel:', modal, err);
      renderFailureState(err);
    });
}

function renderLazyPanel<T>(
  container: HTMLElement,
  modal: ModalId,
  ctx: ModalContext,
  cached: T | null,
  loader: () => Promise<T>,
  invoke: (mod: T, el: HTMLElement, c: ModalContext) => void
): void {
  renderLazyPanelWithLoader(container, modal, ctx, cached, loader, invoke);
}

export function getModalTitle(modal: ModalId): string {
  switch (modal) {
    case 'character':
      return 'Character & Worn Equipment';
    case 'inventory':
      return 'Backpack';
    case 'bank':
      return 'Valenhold Royal Bank';
    case 'market':
      return 'Valenhold Grand Exchange';
    case 'talents':
      return 'Character Stats';
    case 'jobs':
      return 'Job Instructor — Job Paths';
    case 'quests':
      return 'Quest List & Journal';
    case 'quest_board':
      return 'Town Task Board';
    case 'dialogue':
      return 'Conversation';
    case 'quest_complete':
      return 'Quest Complete!';
    case 'forge':
      return "Orin's Starlight Forge (+10 & Scrolls)";
    case 'spells':
      return 'Abilities';
    case 'skills':
      return 'Skills, Collection, Diaries & Hiscores';
    case 'slayer':
      return 'Slayer Contracts & Rewards';
    case 'world_map':
      return 'Realm Atlas & Fast Travel';
    case 'pets':
      return 'Valenhold Pet Sanctuary';
    case 'cooking':
      return 'Campfire Cooking';
    case 'smithing':
      return 'Furnace & Anvil Smithing';
    case 'fletching':
      return 'Fletching Bench';
    case 'crafting':
      return 'Jeweler & Crafting Bench';
    case 'herblore':
      return 'Herblore Alchemy Cauldron';
    case 'runecrafting':
      return 'Arcane Altar — Enchanting';
    case 'farming':
      return 'Homestead Farm Plot';
    case 'ranching':
      return 'Homestead Ranch Pasture';
    case 'skilling_vendor':
      return 'Gathering Tools Outfitter';
    case 'party':
      return 'Parties, Rifts & Dungeon PQs';
    case 'guild':
      return 'Guild Hall & Perks';
    case 'friends':
      return 'Friends & Nearby Heroes';
    case 'inspect':
      return 'Inspect Hero';
    case 'trade':
      return 'Safe Player Trade';
    case 'codex':
      return 'Grand Library — Bestiary & Drops';
    case 'chat':
      return 'Realm Chat & Emotes';
    case 'merchant':
      return 'Quartermaster Shop';
    case 'settings':
      return 'Game Settings';
  }
}



export function renderModalContent(container: HTMLElement, modal: ModalId, ctx: ModalContext): void {
  latestContainerCtx.set(container, { modal, ctx });
  switch (modal) {
    case 'character':
      renderCharacter(container, ctx);
      break;
    case 'inventory':
      renderBag(container, ctx);
      break;
    case 'bank':
      renderBank(container, ctx);
      break;
    case 'market':
      renderLazyPanel(container, modal, ctx, atlasPanelCache, loadAtlasPanel, (m, el, c) => m.renderMarket(el, c));
      break;
    case 'talents':
      renderTalents(container, ctx);
      break;
    case 'jobs':
      renderJobInstructor(container, ctx);
      break;
    case 'quests':
      renderQuests(container, ctx);
      break;
    case 'quest_board':
      renderTownQuestBoard(container, ctx);
      break;
    case 'dialogue':
      renderDialogue(container, ctx);
      break;
    case 'quest_complete':
      renderQuestComplete(container, ctx);
      break;
    case 'forge':
      renderForge(container, ctx);
      break;
    case 'spells':
      renderSpells(container, ctx);
      break;
    case 'skills':
      renderLazyPanel(container, modal, ctx, skillingPanelCache, loadSkillingPanel, (m, el, c) => m.renderSkills(el, c));
      break;
    case 'slayer':
      renderLazyPanel(container, modal, ctx, atlasPanelCache, loadAtlasPanel, (m, el, c) => m.renderSlayer(el, c));
      break;
    case 'world_map':
      renderLazyPanel(container, modal, ctx, atlasPanelCache, loadAtlasPanel, (m, el, c) => m.renderWorldMap(el, c));
      break;
    case 'pets':
      renderLazyPanel(container, modal, ctx, atlasPanelCache, loadAtlasPanel, (m, el, c) => m.renderPets(el, c));
      break;
    case 'cooking':
      renderLazyPanel(container, modal, ctx, skillingPanelCache, loadSkillingPanel, (m, el, c) => m.renderCooking(el, c));
      break;
    case 'smithing':
      renderLazyPanel(container, modal, ctx, skillingPanelCache, loadSkillingPanel, (m, el, c) => m.renderSmithing(el, c));
      break;
    case 'fletching':
      renderLazyPanel(container, modal, ctx, skillingPanelCache, loadSkillingPanel, (m, el, c) => m.renderFletching(el, c));
      break;
    case 'crafting':
      renderLazyPanel(container, modal, ctx, skillingPanelCache, loadSkillingPanel, (m, el, c) => m.renderCrafting(el, c));
      break;
    case 'herblore':
      renderLazyPanel(container, modal, ctx, skillingPanelCache, loadSkillingPanel, (m, el, c) => m.renderHerblore(el, c));
      break;
    case 'runecrafting':
      renderLazyPanel(container, modal, ctx, skillingPanelCache, loadSkillingPanel, (m, el, c) => m.renderRunecrafting(el, c));
      break;
    case 'farming':
      renderLazyPanel(container, modal, ctx, skillingPanelCache, loadSkillingPanel, (m, el, c) => m.renderFarming(el, c));
      break;
    case 'ranching':
      renderLazyPanel(container, modal, ctx, skillingPanelCache, loadSkillingPanel, (m, el, c) => m.renderRanching(el, c));
      break;
    case 'skilling_vendor':
      renderLazyPanel(container, modal, ctx, skillingPanelCache, loadSkillingPanel, (m, el, c) => m.renderSkillingVendor(el, c));
      break;
    case 'party':
      renderLazyPanel(container, modal, ctx, socialPanelCache, loadSocialPanel, (m, el, c) => m.renderPartyAndPq(el, c));
      break;
    case 'guild':
      renderLazyPanel(container, modal, ctx, socialPanelCache, loadSocialPanel, (m, el, c) => m.renderGuild(el, c));
      break;
    case 'friends':
      renderLazyPanel(container, modal, ctx, socialPanelCache, loadSocialPanel, (m, el, c) => m.renderFriends(el, c));
      break;
    case 'inspect':
      renderLazyPanel(container, modal, ctx, socialPanelCache, loadSocialPanel, (m, el, c) => m.renderInspect(el, c));
      break;
    case 'trade':
      renderLazyPanel(container, modal, ctx, socialPanelCache, loadSocialPanel, (m, el, c) => m.renderTrade(el, c));
      break;
    case 'codex':
      renderLazyPanel(container, modal, ctx, atlasPanelCache, loadAtlasPanel, (m, el, c) => m.renderCodex(el, c));
      break;
    case 'chat':
      renderLazyPanel(container, modal, ctx, socialPanelCache, loadSocialPanel, (m, el, c) => m.renderChat(el, c));
      break;
    case 'merchant':
      renderMerchant(container, ctx);
      break;
    case 'settings':
      renderSettings(container, ctx);
      break;
  }
}

function renderCompactEquipSlotBtn(player: PlayerState, slot: EquipSlot, isSelected: boolean): string {
  const item = player.equipment[slot];
  if (!item) {
    const ghostSrc = getItemSpriteDataUrl(SLOT_PLACEHOLDER_ICONS[slot]);
    return `
      <button
        type="button"
        class="equip-icon-btn is-empty${isSelected ? ' is-selected' : ''}"
        data-inspect-slot="${slot}"
        title="${SLOT_LABELS[slot]} (Empty)"
        aria-label="${SLOT_LABELS[slot]} Empty"
      >
        <img src="${ghostSrc}" alt="" class="item-sprite-img equip-icon-ghost" draggable="false" />
        <span class="equip-icon-tag">${SHORT_SLOT_TAGS[slot]}</span>
      </button>`;
  }
  const r = RARITY_TABLE[item.rarity];
  const clsMeta = getItemClassBadgeMeta(item);
  return `
    <button
      type="button"
      class="equip-icon-btn${isSelected ? ' is-selected' : ''}"
      data-inspect-slot="${slot}"
      data-base-border-color="${r.color}"
      style="border-color: ${isSelected ? '#ffe07d' : r.color};"
      title="${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}${item.quantity > 1 ? ` ×${item.quantity}` : ''} • ${esc(clsMeta.label)}"
      aria-label="${esc(item.name)} (${esc(clsMeta.label)})"
    >
      <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
      ${renderItemClassCornerPip(item, player.classId)}
      ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
      ${item.quantity > 1 ? `<span class="item-icon-qty">×${item.quantity}</span>` : ''}
    </button>`;
}

function buildCharacterEquipTooltipHtml(player: PlayerState, slot: EquipSlot): { html: string; borderColor: string } {
  const item = player.equipment[slot];
  if (!item) {
    return {
      borderColor: '#7a6852',
      html: `
        <div class="equip-tip-head">
          <strong class="equip-tip-title" style="color:var(--ink-muted)">${SLOT_LABELS[slot]} — Empty</strong>
          <button type="button" class="compact-inspector-close" data-close-equip-inspect="1" aria-label="Close">✕</button>
        </div>
        <div class="equip-tip-stats" style="color:var(--ink-muted)">No ${SLOT_LABELS[slot].toLowerCase()} equipped.</div>
        <div class="equip-tip-actions">
          <button type="button" class="btn-secondary btn-xs" data-open-bag-from-char="1">Open Bag</button>
        </div>`
    };
  }
  const r = RARITY_TABLE[item.rarity];
  const eff = getEffectiveItemStats(item);
  const sid = item.setId ?? ITEM_TEMPLATES[item.templateId]?.setId;
  const setDef = sid ? SET_BONUS_DEFS[sid] : null;
  const setDiffMeta = setDef ? GEAR_DIFFICULTY_META[setDef.difficulty] : null;
  const setTag = setDef
    ? `<span class="set-tag-pill" style="color:${setDef.color}">${esc(setDef.name)}</span>${
        setDiffMeta && setDef.difficulty !== 'accessible'
          ? `<span class="gear-tier-pill" style="border-color:${setDiffMeta.color}77; color:${setDiffMeta.color}">${esc(setDiffMeta.shortLabel)}</span>`
          : ''
      }`
    : '';
  return {
    borderColor: r.color,
    html: `
      <div class="equip-tip-top">
        <div class="equip-tip-icon" style="border-color:${r.color}99;">
          <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
          ${renderItemClassCornerPip(item, player.classId)}
          ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
        </div>
        <div class="equip-tip-meta">
          <div class="equip-tip-head">
            <strong class="equip-tip-title" style="color:${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</strong>
            <button type="button" class="compact-inspector-close" data-close-equip-inspect="1" aria-label="Close">✕</button>
          </div>
          <div class="equip-tip-sub">
            <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
            ${renderItemClassBadge(item, player)}
            <span class="equip-slot-tag">${SLOT_LABELS[slot]}</span>
            ${
              item.kind === 'equipment'
                ? (() => {
                    const eqLv = Math.max(1, item.minLevel ?? 1);
                    const tierBand = getGearTierBandForLevel(eqLv);
                    return `<span class="gear-tier-pill" style="border-color:${tierBand.accentColor}77; color:${tierBand.accentColor}">Era ${tierBand.era} · Lv.${eqLv}</span>`;
                  })()
                : ''
            }
          </div>
        </div>
      </div>
      <div class="equip-tip-stats">${item.kind === 'tool' ? esc(item.description) : formatStats(eff)}</div>
      ${renderLegendaryAspectCallout(item, true)}
      <div class="item-meta-pills">${getItemScrollBadge(item)}${setTag}</div>
      <div class="equip-tip-actions">
        <button type="button" class="btn-secondary btn-xs" data-unequip="${slot}">Unequip</button>
      </div>`
  };
}

function showCharacterEquipTooltip(
  container: HTMLElement,
  ctx: ModalContext,
  slot: EquipSlot,
  anchorEl: HTMLElement
): void {
  const { html, borderColor } = buildCharacterEquipTooltipHtml(ctx.player, slot);
  const preferredSide: 'right' | 'left' = LEFT_EQUIP_SLOTS.includes(slot) ? 'right' : 'left';
  mountEquipTooltip('character', anchorEl, html, borderColor, preferredSide, (tipEl) => {
    tipEl.querySelector<HTMLButtonElement>('[data-close-equip-inspect]')?.addEventListener('click', () => {
      dismissEquipTooltip('character');
    });
    tipEl.querySelector<HTMLButtonElement>('[data-open-bag-from-char]')?.addEventListener('click', () => {
      dismissEquipTooltip('character');
      ctx.onOpenModal?.('inventory');
    });
    tipEl.querySelector<HTMLButtonElement>('[data-unequip]')?.addEventListener('click', () => {
      dismissEquipTooltip('character');
      ctx.send({ type: 'unequip_slot', slot });
    });
  });
  bindEquipTooltipScrollDismiss(container, 'character');
}

function renderCharacter(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone, characterSubTab } = ctx;
  const stats = computePlayerStats(player);
  const cls = CLASS_DEFS[player.classId];
  const subDef = player.subClass ? SUBCLASS_DEFS[player.subClass] : null;
  const baseStats = getPlayerCoreStats(player);
  const unlockedTitleCount = getUnlockedTitleIds(player).length;
  const activeTitle = getEquippedTitleDef(player);
  const beltedToolsCount = getToolBeltItems(player.toolBelt).length;

  const charTabsHtml = `
    <div class="talents-tabs char-tabs-3" role="tablist">
      <button type="button" role="tab" aria-selected="${characterSubTab === 'gear' ? 'true' : 'false'}" class="talents-tab-btn${characterSubTab === 'gear' ? ' active' : ''}" data-char-subtab="gear">${pixelIconHtml('sword_cross', 'px-icon-xs')} Gear</button>
      <button type="button" role="tab" aria-selected="${characterSubTab === 'belt' ? 'true' : 'false'}" class="talents-tab-btn${characterSubTab === 'belt' ? ' active' : ''}" data-char-subtab="belt">${pixelIconHtml('node_anvil', 'px-icon-xs')} Belt (${beltedToolsCount}/${TOOL_BELT_SLOTS.length})</button>
      <button type="button" role="tab" aria-selected="${characterSubTab === 'style' ? 'true' : 'false'}" class="talents-tab-btn${characterSubTab === 'style' ? ' active' : ''}" data-char-subtab="style">${pixelIconHtml('sparkle', 'px-icon-xs')} Style (${unlockedTitleCount}/${PLAYER_TITLES.length})</button>
    </div>
  `;

  if (characterSubTab === 'belt') {
    if (modalUiState.activeEquipTooltipOwner === 'character') dismissEquipTooltip('character');
    const findBestOwnedToolForSlot = (slot: ToolBeltSlot): { item: ItemInstance; inHand: boolean } | null => {
      const candidates: Array<{ item: ItemInstance; inHand: boolean; tier: number }> = [];
      for (const it of player.inventory) {
        if (getToolBeltSlotForTemplate(it.templateId) === slot) {
          candidates.push({ item: it, inHand: false, tier: ITEM_TEMPLATES[it.templateId]?.toolTier ?? 1 });
        }
      }
      if (player.equipment.weapon && getToolBeltSlotForTemplate(player.equipment.weapon.templateId) === slot) {
        candidates.push({
          item: player.equipment.weapon,
          inHand: true,
          tier: ITEM_TEMPLATES[player.equipment.weapon.templateId]?.toolTier ?? 1
        });
      }
      if (candidates.length === 0) return null;
      candidates.sort((a, b) => b.tier - a.tier);
      return { item: candidates[0].item, inHand: candidates[0].inHand };
    };

    const beltSlotsHtml = TOOL_BELT_SLOTS.map((slot) => {
      const meta = TOOL_BELT_SLOT_META[slot];
      const tool = player.toolBelt?.[slot];
      const r = tool ? RARITY_TABLE[tool.rarity] : null;
      const tier = tool ? (ITEM_TEMPLATES[tool.templateId]?.toolTier ?? 1) : 0;
      const ownedMatch = findBestOwnedToolForSlot(slot);
      const ownedMatchTier = ownedMatch ? (ITEM_TEMPLATES[ownedMatch.item.templateId]?.toolTier ?? 1) : 0;
      const canSwapIn = Boolean(ownedMatch && (!tool || ownedMatchTier > tier));
      const borderColor = tool
        ? `${r!.color}66`
        : canSwapIn
          ? 'rgba(52, 211, 153, 0.58)'
          : 'rgba(255,255,255,0.1)';
      const bgColor = tool
        ? 'rgba(28,22,16,0.9)'
        : canSwapIn
          ? 'rgba(16, 36, 28, 0.72)'
          : 'rgba(18,14,12,0.52)';
      return `
        <div class="belt-slot-card" data-belt-slot="${slot}" style="border-color:${borderColor}; background:${bgColor};">
          <div class="belt-slot-top">
            <div class="item-icon-tile item-icon-tile-sm" style="border-color:${tool ? r!.color : canSwapIn ? '#34d399' : '#475569'}; opacity:${tool ? 1 : canSwapIn ? 0.88 : 0.44}; flex-shrink:0;">
              <img src="${getItemSpriteDataUrl(tool ? tool.templateId : ownedMatch ? ownedMatch.item.templateId : meta.placeholderIcon)}" alt="" class="item-sprite-img" draggable="false" />
            </div>
            <div class="belt-slot-meta">
              <div class="belt-slot-name" style="color:${tool ? r!.color : canSwapIn ? '#a7f3d0' : 'var(--ink-ivory)'};" title="${tool ? esc(tool.name) : esc(meta.label)}">
                ${tool ? esc(tool.name) : esc(meta.label)}
              </div>
              <div class="belt-slot-sub">
                ${tool ? `${meta.skillName} · Tier ${tier}` : esc(meta.tease)}
              </div>
            </div>
          </div>
          ${
            tool
              ? `<div class="belt-slot-foot">
                   <span style="font-size:0.6rem; color:#86efac; font-weight:700;">Auto-drawn ✓</span>
                   <div style="display:flex; gap:4px; align-items:center;">
                     ${canSwapIn && ownedMatch ? `<button type="button" class="btn-primary btn-xs bank-btn-emerald" data-belt-stow-item="${ownedMatch.item.id}" title="Upgrade to ${esc(ownedMatch.item.name)}">Swap</button>` : ''}
                     <button type="button" class="btn-secondary btn-xs" data-belt-remove="${slot}" title="Move back to Backpack">To Bag</button>
                   </div>
                 </div>`
              : ownedMatch
                ? `<div class="belt-slot-foot">
                     <span style="font-size:0.6rem; color:#a7f3d0; font-weight:700;">${ownedMatch.inHand ? 'In Hand' : 'In Bag'}</span>
                     <button type="button" class="btn-primary btn-xs bank-btn-emerald" data-belt-stow-item="${ownedMatch.item.id}" title="Clip ${esc(ownedMatch.item.name)} onto your Tool Belt">Equip ${esc(meta.shortLabel)}</button>
                   </div>`
                : ''
          }
        </div>`;
    }).join('');

    container.innerHTML = `
      ${charTabsHtml}
      <div style="font-size:0.68rem; color:var(--ink-muted); margin-bottom:6px; line-height:1.35;">
        ${TOOL_BELT_SLOTS.length} dedicated gathering slots — belted tools auto-draw while skilling so your weapon stays ready. Equip tools right here or via <strong>Bag</strong> → <strong>To Tool Belt</strong>.
      </div>
      <div class="belt-slot-grid">${beltSlotsHtml}</div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-char-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.onSetCharacterSubTab(btn.dataset.charSubtab as 'gear' | 'belt' | 'style');
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-belt-stow-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const itemId = btn.dataset.beltStowItem;
        if (itemId) ctx.send({ type: 'tool_belt_stow', itemId });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-belt-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = btn.dataset.beltRemove as ToolBeltSlot | undefined;
        if (slot) ctx.send({ type: 'tool_belt_remove', slot });
      });
    });
    return;
  }

  if (characterSubTab === 'style') {
    if (modalUiState.activeEquipTooltipOwner === 'character') dismissEquipTooltip('character');
    const curHairStyle = player.cosmetics?.hairStyle ?? 'classic';
    const curHairColor = player.cosmetics?.hairColor ?? '';
    const curCloakTint = player.cosmetics?.cloakTint ?? null;
    const curTitleId = player.cosmetics?.titleId ?? null;

    const hairStylesHtml = HAIR_STYLE_OPTIONS.map(
      (opt) =>
        `<button type="button" class="style-chip-btn${curHairStyle === opt.id ? ' active' : ''}" data-cosmetic-hair-style="${opt.id}">${esc(opt.label)}</button>`
    ).join('');

    const hairColorsHtml = HAIR_COLOR_OPTIONS.map(
      (opt) =>
        `<button type="button" class="style-swatch-btn${curHairColor === opt.hex ? ' active' : ''}" data-cosmetic-hair-color="${opt.hex ?? ''}" style="background:${opt.hex ?? '#666'};" title="Hair: ${esc(opt.label)}" aria-label="${esc(opt.label)}"></button>`
    ).join('');

    const cloakDyesHtml = CLOAK_DYE_OPTIONS.map((opt) => {
      const isAct = (curCloakTint ?? '') === (opt.hex ?? '');
      return `<button type="button" class="style-swatch-btn${isAct ? ' active' : ''}${opt.hex ? '' : ' is-reset'}" data-cosmetic-cloak="${opt.hex ?? ''}" style="${opt.hex ? `background:${opt.hex};` : ''}" title="Cloak Dye: ${esc(opt.label)}" aria-label="${esc(opt.label)}">${opt.hex ? '' : '↺'}</button>`;
    }).join('');

    const titlesHtml = [
      `<button type="button" class="title-badge-btn${!curTitleId ? ' active' : ''}" data-cosmetic-title="">No Title</button>`,
      ...PLAYER_TITLES.map((t) => {
        const unlocked = t.isUnlocked(player);
        const active = curTitleId === t.id;
        return `
          <button
            type="button"
            class="title-badge-btn${active ? ' active' : ''}${unlocked ? '' : ' is-locked'}"
            data-cosmetic-title="${t.id}"
            ${unlocked ? '' : 'disabled'}
            style="${unlocked ? `border-color:${t.badgeColor}66;` : ''}"
            title="${esc(unlocked ? `${t.label} — Tap to display above your hero` : `Locked: ${t.unlockHint}`)}"
          >
            <span style="color:${unlocked ? t.badgeColor : 'var(--ink-muted)'}; font-weight:700;">${unlocked ? `«${esc(t.label)}»` : `${pixelIconHtml('lock', 'px-icon-xs')} ${esc(t.label)}`}</span>
            <small>${unlocked ? (active ? 'Equipped ✓' : 'Equip') : esc(t.unlockHint)}</small>
          </button>`;
      })
    ].join('');

    container.innerHTML = `
      ${charTabsHtml}
      <div class="wardrobe-hero-strip">
        <canvas id="paper-doll-canvas" class="paperdoll-canvas" width="112" height="112" aria-label="Wardrobe Preview"></canvas>
        <div class="wardrobe-hero-info">
          <strong>${esc(player.name)}</strong>
          <div class="item-stats-line">${activeTitle ? `<span style="color:${activeTitle.badgeColor}; font-weight:700;">«${esc(activeTitle.label)}»</span>` : 'No active Title equipped'}</div>
          <div class="item-stats-line">Duels: <strong>${player.duelWins ?? 0}W - ${player.duelLosses ?? 0}L</strong></div>
          <div class="wardrobe-control-group">
            <span class="wardrobe-label">Hair Style</span>
            <div class="style-chip-row">${hairStylesHtml}</div>
          </div>
          <div class="wardrobe-control-group">
            <span class="wardrobe-label">Hair Color</span>
            <div class="style-swatch-row">${hairColorsHtml}</div>
          </div>
          <div class="wardrobe-control-group">
            <span class="wardrobe-label">Cloak Dye</span>
            <div class="style-swatch-row">${cloakDyesHtml}</div>
          </div>
        </div>
      </div>
      <div>
        <h3 class="section-heading">Earned Titles (${unlockedTitleCount}/${PLAYER_TITLES.length})</h3>
        <div class="titles-grid">${titlesHtml}</div>
      </div>
    `;

    const dollCanvas = container.querySelector<HTMLCanvasElement>('#paper-doll-canvas');
    if (dollCanvas) drawPaperDoll(dollCanvas, player);

    container.querySelectorAll<HTMLButtonElement>('[data-char-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.onSetCharacterSubTab(btn.dataset.charSubtab as 'gear' | 'belt' | 'style');
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-cosmetic-hair-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.send({ type: 'set_cosmetics', hairStyle: btn.dataset.cosmeticHairStyle as HairStyleId });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-cosmetic-hair-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.send({ type: 'set_cosmetics', hairColor: btn.dataset.cosmeticHairColor });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-cosmetic-cloak]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.cosmeticCloak;
        ctx.send({ type: 'set_cosmetics', cloakTint: val ? val : null });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-cosmetic-title]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.cosmeticTitle;
        ctx.send({ type: 'set_cosmetics', titleId: val ? val : null });
      });
    });
    return;
  }

  if (!compactPhone && modalUiState.activeEquipTooltipOwner === 'character') {
    dismissEquipTooltip('character');
  }

  const leftSlots = compactPhone
    ? LEFT_EQUIP_SLOTS.map((slot) => renderCompactEquipSlotBtn(player, slot, modalUiState.inspectedEquipSlot === slot)).join('')
    : LEFT_EQUIP_SLOTS.map((slot) => renderEquipSlotCard(player, slot)).join('');
  const rightSlots = compactPhone
    ? RIGHT_EQUIP_SLOTS.map((slot) => renderCompactEquipSlotBtn(player, slot, modalUiState.inspectedEquipSlot === slot)).join('')
    : RIGHT_EQUIP_SLOTS.map((slot) => renderEquipSlotCard(player, slot)).join('');

  const activeSetsHtml =
    stats.activeSets.length > 0
      ? `
        <div class="active-sets-card">
          <div class="section-heading" style="margin:0 0 6px 0;">Equipment Set Bonuses</div>
          <div class="active-sets-list">
            ${stats.activeSets
              .map((s) => {
                const def = SET_BONUS_DEFS[s.id];
                const tiers = def.tiers
                  .map(
                    (t) =>
                      `<span class="set-tier-chip ${s.equippedCount >= t.pieces ? 'active' : 'inactive'}">(${t.pieces}pc) ${esc(t.label)}</span>`
                  )
                  .join('');
                return `
                  <div class="active-set-row">
                    <strong style="color:${s.color}">${esc(s.name)} (${s.equippedCount}/${s.totalPieces})</strong>
                    <div class="set-tier-chips">${tiers}</div>
                  </div>`;
              })
              .join('')}
          </div>
        </div>`
      : '';

  const coreStatsRow = CORE_STAT_KEYS.map(
    (k) => `<div class="stat-box"><span>${CORE_STAT_META[k].label}</span><strong>${baseStats[k]}</strong></div>`
  ).join('');

  const defaultLoadoutNames = ['Bossing', 'Farming', 'Skilling'];
  const openLoadoutTooltip = (slot: number, anchorEl: HTMLElement): void => {
    const preset = player.loadouts?.[slot] ?? null;
    const label = preset?.name ?? defaultLoadoutNames[slot] ?? `Set ${slot + 1}`;
    modalUiState.inspectedLoadoutSlot = slot;
    const eqEntries = preset?.equipmentNames
      ? (Object.entries(preset.equipmentNames) as Array<[EquipSlot, string | undefined]>).filter(([, name]) => Boolean(name))
      : [];
    const eqListHtml =
      eqEntries.length > 0
        ? eqEntries
            .map(
              ([eqSlot, name]) =>
                `<div class="loadout-tt-row"><span>${esc(SLOT_LABELS[eqSlot] ?? eqSlot)}</span><strong>${esc(name!)}</strong></div>`
            )
            .join('')
        : `<div style="font-size:0.7rem; color:var(--ink-muted);">No gear saved in this slot yet. Save to snapshot your worn gear &amp; action bars.</div>`;

    const barCount = preset?.actionBars?.length ?? 0;
    const html = `
      <div class="equip-tooltip-title-row">
        <strong style="color:var(--gold-bright);">Loadout #${slot + 1}: ${esc(label)}</strong>
        <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
      </div>
      <div class="loadout-tt-gear-list">${eqListHtml}</div>
      ${barCount > 0 ? `<div style="font-size:0.66rem; color:#93c5fd; margin-top:2px;">Includes ${barCount} action bar${barCount === 1 ? '' : 's'} &amp; Q/E slots</div>` : ''}
      <div class="loadout-tt-rename">
        <input id="loadout-tt-name-input" type="text" maxlength="18" value="${esc(label)}" placeholder="Loadout name..." />
      </div>
      <div class="equip-tooltip-actions">
        ${preset ? `<button type="button" class="btn-primary btn-xs" id="btn-loadout-tt-swap">Swap</button>` : ''}
        <button type="button" class="btn-secondary btn-xs" id="btn-loadout-tt-save">${preset ? 'Save &amp; Rename' : 'Save Current'}</button>
        ${preset ? `<button type="button" class="btn-danger btn-xs" id="btn-loadout-tt-delete">Delete</button>` : ''}
      </div>`;

    mountAnchoredTooltip({
      owner: 'character',
      key: `loadout:${slot}`,
      anchorEl,
      html,
      borderColor: '#e5b864',
      preferredSide: 'vertical',
      wide: true,
      ariaLabel: `Loadout ${slot + 1}`,
      bindEvents: (tooltipEl) => {
        tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
          dismissEquipTooltip('character');
        });
        tooltipEl.querySelector<HTMLButtonElement>('#btn-loadout-tt-swap')?.addEventListener('click', () => {
          dismissEquipTooltip('character');
          ctx.send({ type: 'apply_loadout', slot });
        });
        const saveBtn = tooltipEl.querySelector<HTMLButtonElement>('#btn-loadout-tt-save');
        saveBtn?.addEventListener('click', () => {
          const nextName = tooltipEl.querySelector<HTMLInputElement>('#loadout-tt-name-input')?.value.trim().slice(0, 18);
          if (preset && saveBtn.dataset.confirmed !== '1') {
            saveBtn.dataset.confirmed = '1';
            saveBtn.textContent = 'Confirm Overwrite?';
            saveBtn.classList.add('btn-danger');
            return;
          }
          dismissEquipTooltip('character');
          ctx.send({ type: 'save_loadout', slot, name: nextName || undefined });
        });
        const delBtn = tooltipEl.querySelector<HTMLButtonElement>('#btn-loadout-tt-delete');
        delBtn?.addEventListener('click', () => {
          if (delBtn.dataset.confirmed !== '1') {
            delBtn.dataset.confirmed = '1';
            delBtn.textContent = 'Confirm Delete?';
            return;
          }
          dismissEquipTooltip('character');
          ctx.send({ type: 'delete_loadout', slot });
        });
      }
    });
  };

  const loadoutsHtml = Array.from({ length: MAX_GEAR_LOADOUTS }, (_, idx) => {
    const preset = player.loadouts?.[idx] ?? null;
    const label = preset?.name ?? defaultLoadoutNames[idx] ?? `Set ${idx + 1}`;
    const pieceCount = preset ? Object.keys(preset.equipmentIds ?? {}).length : 0;
    const isSel = modalUiState.activeEquipTooltipOwner === 'character' && modalUiState.inspectedLoadoutSlot === idx;
    return `
      <div class="loadout-slot-card${preset ? ' is-saved' : ''}${isSel ? ' is-selected' : ''}">
        <button
          type="button"
          class="loadout-slot-preview-btn"
          data-inspect-loadout="${idx}"
          data-tt-anchor="1"
          data-tt-owner="character"
          title="Tap to preview gear, rename, or delete loadout #${idx + 1}"
        >
          <div class="loadout-slot-head">
            <span class="loadout-slot-num">${idx + 1}</span>
            <strong class="loadout-slot-name">${esc(label)}</strong>
          </div>
          <div class="loadout-slot-count">${preset ? `${pieceCount} gear pcs • Tap to edit` : 'Empty slot • Tap to name'}</div>
        </button>
        <div class="loadout-slot-actions">
          <button type="button" class="btn-primary btn-xs" data-apply-loadout="${idx}" ${preset ? '' : 'disabled'}>Swap</button>
          <button type="button" class="btn-secondary btn-xs" data-save-loadout="${idx}" data-has-preset="${preset ? '1' : '0'}" title="${preset ? 'Overwrite saved gear & action bars in slot ' + (idx + 1) : 'Save current worn gear & action bars into slot ' + (idx + 1)}">Save</button>
        </div>
      </div>`;
  }).join('');

  const prog = getCharacterProgressionSummary(player);
  container.innerHTML = `
    ${charTabsHtml}
    <div class="char-landscape-wrap">
      <div class="char-landscape-left">
        <div class="${compactPhone ? 'paperdoll-layout-compact' : 'paperdoll-layout'}">
          <div class="${compactPhone ? 'paperdoll-col-compact' : 'paperdoll-col'}">${leftSlots}</div>
          <div class="paperdoll-stage">
            <div class="paperdoll-stage-head">
              <strong class="paperdoll-hero-name">${player.isModerator ? `<span class="mod-name-badge" title="Lutik Moderator">${pixelIconHtml('mod_badge', 'px-icon-xs')}</span> ` : ''}${player.guildTag ? `<span style="color:var(--gold-bright)">[${esc(player.guildTag)}]</span> ` : ''}${esc(player.name)}${player.isModerator ? ' <span class="mod-pill" title="Lutik Moderator">MOD</span>' : ''}</strong>
              <span class="paperdoll-hero-sub">Lv.${player.level}<span style="opacity:0.65;">/${MAX_CHARACTER_LEVEL}</span> ${
                player.thirdJob && THIRD_JOB_DEFS[player.thirdJob]
                  ? `<span style="color:${THIRD_JOB_DEFS[player.thirdJob].color}; font-weight:700;">${esc(THIRD_JOB_DEFS[player.thirdJob].crestGlyph)} ${esc(THIRD_JOB_DEFS[player.thirdJob].name)}</span>`
                  : subDef
                    ? `<span style="color:${subDef.color}; font-weight:700;">${esc(subDef.name)}</span>`
                    : getPlayerJobTier(player) === 0
                      ? `<span style="color:#d6cbb5; font-weight:700;">Beginner</span> <span style="color:var(--ink-muted)">(${esc(cls.name)} path)</span>`
                      : esc(cls.name)
              } • <span style="color:var(--gold-bright)">${player.gold}g</span></span>
              <div class="char-era-strip">
                <span class="char-era-pill" style="border-color:${prog.era.color}66; color:${prog.era.color};">Era ${prog.era.era} · ${esc(prog.era.name)}</span>
                <span class="char-era-pill">Total Lv.${prog.totalLevel}/${prog.maxTotalLevel}</span>
              </div>
            </div>
            <canvas id="paper-doll-canvas" class="paperdoll-canvas" width="128" height="128" aria-label="Character Equipment Preview"></canvas>
            <div class="paperdoll-controls">
              <button type="button" class="btn-secondary btn-xs" id="btn-paperdoll-pose">Pose: ${getPaperDollPoseLabel(paperDollState.pose)}</button>
              <button type="button" class="btn-secondary btn-xs" id="btn-paperdoll-flip">Flip</button>
            </div>
          </div>
          <div class="${compactPhone ? 'paperdoll-col-compact' : 'paperdoll-col'}">${rightSlots}</div>
        </div>
      </div>
      <div class="char-landscape-right">
        ${activeSetsHtml}
        <div>
          <div class="stats-summary">
            <div class="stat-box"><span>${player.classId === 'wizard' ? 'MAGIC' : 'ATTACK'}</span><strong>${player.classId === 'wizard' ? stats.magicPower : stats.attackPower}</strong></div>
            <div class="stat-box"><span>DEFENSE</span><strong>${stats.defense}</strong></div>
            <div class="stat-box"><span>CRIT</span><strong>${stats.critChance}%</strong></div>
            <div class="stat-box"><span>COMBAT LV</span><strong>Lv.${stats.primarySkillLevel}</strong></div>
          </div>
          ${
            stats.arrowSaveChance > 0 ||
            stats.skillMilestones.enchantPowerBonusPct > 0 ||
            stats.skillMilestones.jewelryStatBonusPct > 0 ||
            stats.skillMilestones.moveSpeedBonusPct > 0 ||
            stats.skillMilestones.farmYieldBonusPct > 0 ||
            stats.skillMilestones.ranchRegenFlat > 0
              ? `<div class="char-era-strip" style="margin-top:6px;">
                   ${player.classId === 'ranger' && stats.arrowSaveChance > 0 ? `<span class="char-era-pill" style="border-color:rgba(45,212,191,0.45); color:#5eead4;">Arrow Save ${Math.round(stats.arrowSaveChance * 100)}%</span>` : ''}
                   ${stats.skillMilestones.enchantPowerBonusPct > 0 ? `<span class="char-era-pill" style="border-color:rgba(167,139,250,0.45); color:#c4b5fd;">Ward Power +${Math.round(stats.skillMilestones.enchantPowerBonusPct * 100)}%</span>` : ''}
                   ${stats.skillMilestones.jewelryStatBonusPct > 0 ? `<span class="char-era-pill" style="border-color:rgba(251,191,36,0.45); color:#fcd34d;">Jewelry +${Math.round(stats.skillMilestones.jewelryStatBonusPct * 100)}%</span>` : ''}
                   ${stats.skillMilestones.moveSpeedBonusPct > 0 ? `<span class="char-era-pill" style="border-color:rgba(52,211,153,0.45); color:#6ee7b7;">Stride +${Math.round(stats.skillMilestones.moveSpeedBonusPct * 100)}% / Dash -${Math.round(stats.skillMilestones.moveSkillCdrPct * 100)}%</span>` : ''}
                   ${stats.skillMilestones.farmYieldBonusPct > 0 ? `<span class="char-era-pill" style="border-color:rgba(132,204,22,0.45); color:#bef264;">Harvest +${Math.round(stats.skillMilestones.farmYieldBonusPct * 100)}%</span>` : ''}
                   ${stats.skillMilestones.ranchRegenFlat > 0 ? `<span class="char-era-pill" style="border-color:rgba(251,146,60,0.45); color:#fdba74;">Ranch +${stats.skillMilestones.ranchRegenFlat} HP/2s</span>` : ''}
                 </div>`
              : ''
          }
        </div>
        <div class="char-core-strip">
          <div class="stats-summary">${coreStatsRow}</div>
          ${
            (player.unspentAp ?? 0) > 0
              ? `<button type="button" class="btn-secondary btn-xs char-ap-cta" data-goto-talents="1">Spend ${player.unspentAp} Stat Pts →</button>`
              : ''
          }
        </div>
        <div class="loadout-presets-card">
          <div class="loadout-presets-head">
            <strong>Gear Loadout Presets</strong>
            <span>Tap preset to preview, rename, or delete</span>
          </div>
          <div class="loadout-presets-grid">${loadoutsHtml}</div>
        </div>
      </div>
    </div>
  `;

  const dollCanvas = container.querySelector<HTMLCanvasElement>('#paper-doll-canvas');
  if (dollCanvas) {
    drawPaperDoll(dollCanvas, player);
  }

  container.querySelectorAll<HTMLButtonElement>('[data-char-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.onSetCharacterSubTab(btn.dataset.charSubtab as 'gear' | 'belt' | 'style');
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-paperdoll-pose')?.addEventListener('click', (ev) => {
    const cycle = getPaperDollPoseCycle(player.classId);
    const curIdx = cycle.indexOf(paperDollState.pose);
    paperDollState.pose = cycle[(curIdx + 1) % cycle.length];
    (ev.currentTarget as HTMLButtonElement).textContent = `Pose: ${getPaperDollPoseLabel(paperDollState.pose)}`;
    if (dollCanvas) drawPaperDoll(dollCanvas, player);
  });

  container.querySelector<HTMLButtonElement>('#btn-paperdoll-flip')?.addEventListener('click', () => {
    paperDollState.flip = !paperDollState.flip;
    if (dollCanvas) drawPaperDoll(dollCanvas, player);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-inspect-slot]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const slot = btn.dataset.inspectSlot as EquipSlot;
      if (modalUiState.inspectedEquipSlot === slot && modalUiState.activeEquipTooltipOwner === 'character') {
        dismissEquipTooltip('character');
        return;
      }
      container.querySelectorAll<HTMLButtonElement>('[data-inspect-slot]').forEach((other) => {
        const isThis = other === btn;
        other.classList.toggle('is-selected', isThis);
        if (isThis) {
          other.style.borderColor = '#ffe07d';
        } else if (other.dataset.baseBorderColor) {
          other.style.borderColor = other.dataset.baseBorderColor;
        } else {
          other.style.removeProperty('border-color');
        }
      });
      modalUiState.inspectedEquipSlot = slot;
      showCharacterEquipTooltip(container, ctx, slot, btn);
    });
  });

  // Keep open floating tooltip synced across live state refreshes without scrolling or layout jump
  if (compactPhone && modalUiState.inspectedEquipSlot && modalUiState.activeEquipTooltipOwner === 'character') {
    const activeBtn = container.querySelector<HTMLButtonElement>(`[data-inspect-slot="${modalUiState.inspectedEquipSlot}"]`);
    if (activeBtn) {
      const rect = activeBtn.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        showCharacterEquipTooltip(container, ctx, modalUiState.inspectedEquipSlot, activeBtn);
      } else {
        requestAnimationFrame(() => {
          if (modalUiState.inspectedEquipSlot && activeBtn.isConnected) {
            showCharacterEquipTooltip(container, ctx, modalUiState.inspectedEquipSlot, activeBtn);
          }
        });
      }
    } else {
      dismissEquipTooltip('character');
    }
  }

  container.querySelectorAll<HTMLButtonElement>('[data-unequip]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'unequip_slot', slot: btn.dataset.unequip as EquipSlot }));
  });

  container.querySelector<HTMLButtonElement>('[data-goto-talents]')?.addEventListener('click', () => {
    dismissEquipTooltip('character');
    ctx.onOpenModal?.('talents');
  });

  container.querySelectorAll<HTMLButtonElement>('[data-inspect-loadout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = Number(btn.dataset.inspectLoadout);
      if (!Number.isFinite(slot)) return;
      if (modalUiState.activeEquipTooltipOwner === 'character' && modalUiState.activeEquipTooltipKey === `loadout:${slot}`) {
        dismissEquipTooltip('character');
      } else {
        openLoadoutTooltip(slot, btn);
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-save-loadout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = Number(btn.dataset.saveLoadout);
      if (!Number.isFinite(slot)) return;
      if (btn.dataset.hasPreset === '1' && btn.dataset.confirmed !== '1') {
        btn.dataset.confirmed = '1';
        btn.textContent = 'Overwrite?';
        btn.classList.add('btn-danger');
        return;
      }
      dismissEquipTooltip('character');
      ctx.send({ type: 'save_loadout', slot });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-apply-loadout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const slot = Number(btn.dataset.applyLoadout);
      if (Number.isFinite(slot)) {
        dismissEquipTooltip('character');
        ctx.send({ type: 'apply_loadout', slot });
      }
    });
  });
}

function renderBag(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone, isBankOpen } = ctx;
  const [slotQ, slotE] = getQuickConsumableSlots(player);
  const questPouch = player.questItems ?? [];
  const bagQuery = modalUiState.bagSearchQuery.trim().toLowerCase();
  const activeBagSubTab = modalUiState.bagSubTab;
  const isBagFull = player.inventory.length >= MAX_INVENTORY_SIZE;

  const totalPouchUsed = RESOURCE_POUCH_KINDS.reduce((sum, kind) => sum + getResourcePouchUsed(player.resourcePouches, kind), 0);
  const totalPouchCap = RESOURCE_POUCH_KINDS.reduce((sum, kind) => {
    const meta = RESOURCE_POUCH_META[kind];
    const skillLvl = player.skills?.[meta.skillKey]?.level ?? 1;
    return sum + getResourcePouchCapacity(skillLvl).capacity;
  }, 0);
  const anyPouchFull = RESOURCE_POUCH_KINDS.some((kind) => {
    const meta = RESOURCE_POUCH_META[kind];
    const skillLvl = player.skills?.[meta.skillKey]?.level ?? 1;
    const { capacity } = getResourcePouchCapacity(skillLvl);
    return capacity > 0 && getResourcePouchUsed(player.resourcePouches, kind) >= capacity;
  });

  const bagInventoryTabsHtml = `
    <div class="bag-inventory-tabs is-2col" role="tablist" aria-label="Inventory Sections">
      <button
        type="button"
        role="tab"
        aria-selected="${activeBagSubTab === 'backpack' ? 'true' : 'false'}"
        class="bag-inv-tab-btn${activeBagSubTab === 'backpack' ? ' active' : ''}"
        data-bag-subtab="backpack"
      >
        <span>Bag</span>
        <span class="bag-inv-tab-pill" style="${isBagFull ? 'color:#fca5a5; border-color:rgba(248,113,113,0.6);' : ''}">${player.inventory.length}/${MAX_INVENTORY_SIZE}</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected="${activeBagSubTab === 'pouches' ? 'true' : 'false'}"
        class="bag-inv-tab-btn${activeBagSubTab === 'pouches' ? ' active' : ''}"
        data-bag-subtab="pouches"
      >
        <span>Pouches</span>
        <span class="bag-inv-tab-pill" style="${anyPouchFull ? 'color:#fde68a; border-color:rgba(250,204,21,0.58);' : ''}">${totalPouchUsed}/${totalPouchCap}</span>
      </button>
    </div>
  `;

  const bagQuestBtnHtml = `
    <button
      type="button"
      id="btn-bag-quest-toggle"
      class="btn-secondary btn-xs bag-quest-btn${activeBagSubTab === 'quest' ? ' is-active' : ''}"
      data-bag-quest-toggle="1"
      aria-pressed="${activeBagSubTab === 'quest' ? 'true' : 'false'}"
      title="View Quest Items (separate from Bag — cannot be banked, sold, or traded)"
    >${questPouch.length > 0 ? `Quest (${questPouch.length})` : 'Quest'}</button>
  `;

  const bindBagSubTabButtons = (): void => {
    container.querySelectorAll<HTMLButtonElement>('[data-bag-subtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.bagSubtab as 'backpack' | 'pouches' | 'quest' | undefined;
        if (!next || next === modalUiState.bagSubTab) return;
        modalUiState.bagSubTab = next;
        dismissEquipTooltip('inventory');
        renderBag(container, ctx);
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-bag-quest-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalUiState.bagSubTab = modalUiState.bagSubTab === 'quest' ? 'backpack' : 'quest';
        dismissEquipTooltip('inventory');
        renderBag(container, ctx);
      });
    });
  };

  // --- Scalable Skill Pouches Tab (horizontal pouch selector + RPG tile drawer, scales cleanly to 15+ skills) ---
  const pouchEntriesFor = (kind: ResourcePouchKind): Array<{ tplId: string; qty: number; rarityIdx: number }> => {
    const raw = Object.entries(player.resourcePouches?.[kind] ?? {}).filter(([, qty]) => qty > 0);
    return raw
      .map(([tplId, qty]) => {
        const tpl = ITEM_TEMPLATES[tplId];
        const rarity = tpl?.defaultRarity ?? 'common';
        return { tplId, qty, rarityIdx: RARITY_ORDER.indexOf(rarity) };
      })
      .sort((a, b) => b.rarityIdx - a.rarityIdx || b.qty - a.qty || a.tplId.localeCompare(b.tplId));
  };

  const resolveActivePouchDrawer = (): ResourcePouchKind => {
    if (modalUiState.activePouchDrawer && modalUiState.activePouchDrawer !== 'auto') {
      return modalUiState.activePouchDrawer;
    }
    if (player.activeSkill === 'fishing') return 'fish';
    if (player.activeSkill === 'mining') return 'ore';
    if (player.activeSkill === 'woodcutting') return 'log';
    const firstNonEmpty = RESOURCE_POUCH_KINDS.find((k) => getResourcePouchUsed(player.resourcePouches, k) > 0);
    return firstNonEmpty ?? RESOURCE_POUCH_KINDS[0];
  };

  const activePouchKind = resolveActivePouchDrawer();

  const openPouchItemTooltip = (kind: ResourcePouchKind, tplId: string, anchorEl: HTMLElement): void => {
    const meta = RESOURCE_POUCH_META[kind];
    const tpl = ITEM_TEMPLATES[tplId];
    const qty = player.resourcePouches?.[kind]?.[tplId] ?? 0;
    if (!meta || !tpl || qty <= 0) {
      dismissEquipTooltip('inventory');
      return;
    }
    const rarity = tpl.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const diaryMult = hasDiaryPerk(player, 'valenhold_sell_bonus') ? 1.15 : 1;
    const unitSell = Math.max(1, Math.round(Math.max(1, tpl.sellValue) * diaryMult));
    const totalSell = unitSell * qty;
    const freeBagSlots = Math.max(0, MAX_INVENTORY_SIZE - player.inventory.length);
    const bagFullNow = freeBagSlots <= 0;

    const canDropPouch = !isBankOpen && tpl.kind !== 'quest';
    const actionsHtml = isBankOpen
      ? `
          <button type="button" class="btn-primary btn-xs bank-btn-emerald" data-pouch-tt-deposit="${kind}:${tplId}:${qty}">
            ${qty > 1 ? `Deposit All (×${qty})` : 'Deposit to Bank'}
          </button>
          ${qty > 1 ? `<button type="button" class="btn-secondary btn-xs" data-pouch-tt-deposit="${kind}:${tplId}:1">Deposit ×1</button>` : ''}
          <button type="button" class="btn-secondary btn-xs" data-pouch-tt-withdraw="${kind}:${tplId}:1" ${bagFullNow ? 'disabled title="Backpack is full"' : ''}>To Bag ×1</button>
        `
      : `
          <button type="button" class="btn-primary btn-xs" data-pouch-tt-withdraw="${kind}:${tplId}:1" ${bagFullNow ? 'disabled title="Backpack is full"' : ''}>To Bag ×1</button>
          ${qty > 1 ? `<button type="button" class="btn-secondary btn-xs" data-pouch-tt-withdraw="${kind}:${tplId}:${qty}" ${bagFullNow ? 'disabled title="Backpack is full"' : ''}>To Bag All</button>` : ''}
          ${canDropPouch ? `<button type="button" class="btn-secondary btn-xs btn-drop-item" data-pouch-tt-drop="${kind}:${tplId}:1" title="Drop onto the ground (disappears in 1 min)">${qty > 1 ? 'Drop ×1' : 'Drop'}</button>` : ''}
          ${canDropPouch && qty > 1 ? `<button type="button" class="btn-secondary btn-xs btn-drop-item" data-pouch-tt-drop="${kind}:${tplId}:${qty}" title="Drop entire stack onto the ground (disappears in 1 min)">Drop All</button>` : ''}
        `;

    const html = `
      <div class="equip-tooltip-head">
        ${renderItemIconTile(tplId, rarity, { quantity: qty, compact: true, viewerClassId: player.classId })}
        <div class="equip-tooltip-title-col">
          <div class="equip-tooltip-title-row">
            <strong style="color:${r.color}">${esc(tpl.name)} ×${qty}</strong>
            <button type="button" class="equip-tooltip-close" data-close-pouch-inspect="1" aria-label="Close">✕</button>
          </div>
          <div class="equip-tooltip-badges">
            <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
            <span class="item-rarity-pill" style="color:${meta.color}; border-color:${meta.color}55;">In ${esc(meta.shortName)}</span>
          </div>
        </div>
      </div>
      <div class="equip-tooltip-stats">${esc(tpl.description)}</div>
      <div class="pouch-tt-meta">Shop Value: <strong>${unitSell}g</strong> each${qty > 1 ? ` · Stack: <strong>${totalSell}g</strong>` : ''}</div>
      <div class="equip-tooltip-actions">${actionsHtml}</div>
    `;

    modalUiState.inspectedBagItemId = null;
    modalUiState.inspectedQuestPouchId = null;
    modalUiState.inspectedPouchItemKey = `${kind}:${tplId}`;
    mountAnchoredTooltip({
      owner: 'inventory',
      key: `pouch:${kind}:${tplId}`,
      anchorEl,
      html,
      borderColor: r.color,
      preferredSide: isBankOpen ? 'vertical' : 'left',
      ariaLabel: tpl.name,
      bindEvents: (tooltipEl) => {
        tooltipEl.querySelector<HTMLButtonElement>('[data-close-pouch-inspect]')?.addEventListener('click', () => {
          dismissEquipTooltip('inventory');
        });
        tooltipEl.querySelectorAll<HTMLButtonElement>('[data-pouch-tt-withdraw]').forEach((b) => {
          b.addEventListener('click', () => {
            const [p, t, qStr] = b.dataset.pouchTtWithdraw!.split(':');
            ctx.send({ type: 'pouch_withdraw_item', pouch: p as ResourcePouchKind, templateId: t, quantity: Number(qStr) || 1 });
          });
        });
        tooltipEl.querySelectorAll<HTMLButtonElement>('[data-pouch-tt-deposit]').forEach((b) => {
          b.addEventListener('click', () => {
            const [p, t, qStr] = b.dataset.pouchTtDeposit!.split(':');
            ctx.send({ type: 'pouch_deposit_item', pouch: p as ResourcePouchKind, templateId: t, quantity: Number(qStr) || 1 });
          });
        });
        tooltipEl.querySelectorAll<HTMLButtonElement>('[data-pouch-tt-drop]').forEach((b) => {
          b.addEventListener('click', () => {
            const [p, t, qStr] = b.dataset.pouchTtDrop!.split(':');
            const dropQty = Number(qStr) || 1;
            if (dropQty >= qty) {
              dismissEquipTooltip('inventory');
            }
            ctx.send({ type: 'pouch_drop_item', pouch: p as ResourcePouchKind, templateId: t, quantity: dropQty });
          });
        });
      }
    });
  };

  const buildPouchDockAndDrawerHtml = (): string => {
    const orderedKinds = [...RESOURCE_POUCH_KINDS].sort((a, b) => {
      const aUsed = getResourcePouchUsed(player.resourcePouches, a);
      const bUsed = getResourcePouchUsed(player.resourcePouches, b);
      if ((aUsed > 0) !== (bUsed > 0)) return bUsed > 0 ? 1 : -1;
      if (bUsed !== aUsed) return bUsed - aUsed;
      return RESOURCE_POUCH_KINDS.indexOf(a) - RESOURCE_POUCH_KINDS.indexOf(b);
    });

    const pillsHtml = orderedKinds
      .map((kind) => {
        const meta = RESOURCE_POUCH_META[kind];
        const skillLvl = player.skills?.[meta.skillKey]?.level ?? 1;
        const { capacity } = getResourcePouchCapacity(skillLvl);
        const used = getResourcePouchUsed(player.resourcePouches, kind);
        const pct = Math.min(100, Math.round((used / Math.max(1, capacity)) * 100));
        const isOpen = activePouchKind === kind;
        const isFull = used >= capacity && capacity > 0;
        const entries = pouchEntriesFor(kind);
        const previewSprites =
          entries.length > 0
            ? entries
                .slice(0, 2)
                .map((e) => `<img src="${getItemSpriteDataUrl(e.tplId)}" alt="" class="bag-pouch-mini-icon" draggable="false" />`)
                .join('')
            : `<img src="${getItemSpriteDataUrl(meta.iconTemplateId)}" alt="" class="bag-pouch-mini-icon is-empty" draggable="false" />`;
        const searchHit =
          bagQuery &&
          entries.some((e) => {
            const tpl = ITEM_TEMPLATES[e.tplId];
            return tpl ? tpl.name.toLowerCase().includes(bagQuery) || tpl.description.toLowerCase().includes(bagQuery) : false;
          });
        return `
          <button
            type="button"
            class="bag-pouch-pill${isOpen ? ' is-open' : ''}${used === 0 ? ' is-empty' : ''}${isFull ? ' is-full' : ''}${searchHit ? ' is-search-hit' : ''}"
            style="--pouch-accent:${meta.color};"
            data-pouch-toggle="${kind}"
            aria-pressed="${isOpen ? 'true' : 'false'}"
            title="${esc(meta.name)} (${used}/${capacity}) — Tap to view items"
          >
            <span class="bag-pouch-pill-icons">${previewSprites}</span>
            <span class="bag-pouch-pill-name">${esc(meta.shortName)}</span>
            <span class="bag-pouch-pill-count">${used}/${capacity}${isFull ? ' ✓' : ''}</span>
            <span class="bag-pouch-pill-bar"><span style="width:${pct}%;"></span></span>
          </button>`;
      })
      .join('');

    const meta = RESOURCE_POUCH_META[activePouchKind];
    const skillLvl = player.skills?.[meta.skillKey]?.level ?? 1;
    const { capacity, nextTierLevel, nextCapacity } = getResourcePouchCapacity(skillLvl);
    const used = getResourcePouchUsed(player.resourcePouches, activePouchKind);
    const allEntries = pouchEntriesFor(activePouchKind);
    const filteredEntries = bagQuery
      ? allEntries.filter((e) => {
          const tpl = ITEM_TEMPLATES[e.tplId];
          if (!tpl) return false;
          return (
            tpl.name.toLowerCase().includes(bagQuery) ||
            tpl.description.toLowerCase().includes(bagQuery) ||
            (tpl.defaultRarity ?? 'common').toLowerCase().includes(bagQuery)
          );
        })
      : allEntries;
    const packableFromBag = player.inventory.reduce(
      (sum, it) => (!it.locked && getResourcePouchKindForTemplate(it.templateId) === activePouchKind ? sum + it.quantity : sum),
      0
    );
    const canPack = packableFromBag > 0 && used < capacity;
    const packQtyPreview = Math.min(packableFromBag, Math.max(0, capacity - used));

    const gridHtml =
      allEntries.length === 0
        ? `<div class="bag-pouch-empty-note">Empty — auto-fills while ${meta.skillLabel.toLowerCase()}${packableFromBag > 0 ? ', or tap Pack to store from Bag' : ''}.</div>`
        : filteredEntries.length === 0
          ? `<div class="bag-pouch-empty-note">No items in ${esc(meta.shortName)} match "${esc(modalUiState.bagSearchQuery)}".</div>`
          : `<div class="compact-icon-grid pouch-tile-grid">${filteredEntries
              .map(({ tplId, qty }) => {
                const tpl = ITEM_TEMPLATES[tplId];
                const rarity = tpl?.defaultRarity ?? 'common';
                const r = RARITY_TABLE[rarity];
                const key = `${activePouchKind}:${tplId}`;
                const isSel =
                  modalUiState.inspectedPouchItemKey === key && modalUiState.activeEquipTooltipOwner === 'inventory';
                return `
                  <button
                    type="button"
                    class="compact-icon-tile pouch-item-tile${isSel ? ' is-selected' : ''}"
                    data-inspect-pouch="${key}"
                    data-tt-anchor="1"
                    data-tt-owner="inventory"
                    data-base-border-color="${r.color}"
                    style="border-color:${isSel ? '#ffe07d' : r.color};"
                    title="${esc(tpl?.name ?? tplId)} ×${qty} (${esc(meta.name)})"
                    aria-label="${esc(tpl?.name ?? tplId)} ×${qty}"
                  >
                    <img src="${getItemSpriteDataUrl(tplId)}" alt="" class="item-sprite-img" draggable="false" />
                    <span class="compact-tile-qty">×${qty}</span>
                  </button>`;
              })
              .join('')}</div>`;

    const drawerHtml = `
      <div class="bag-pouch-drawer" style="--pouch-accent:${meta.color};">
        <div class="bag-pouch-drawer-head">
          <div class="bag-pouch-drawer-title">
            <strong style="color:${meta.color};">${esc(meta.name)}</strong>
            <span class="bag-pouch-drawer-cap">${used}/${capacity}</span>
            ${nextTierLevel ? `<span class="bag-pouch-drawer-next">Lv.${nextTierLevel}→${nextCapacity}</span>` : '<span class="bag-pouch-drawer-next">MAX</span>'}
          </div>
          <div class="bag-pouch-drawer-actions">
            ${canPack ? `<button type="button" class="btn-primary btn-xs bank-btn-emerald" data-pouch-pack="${activePouchKind}" title="Pack matching items from Backpack into ${esc(meta.shortName)}">Pack +${packQtyPreview}</button>` : ''}
            ${isBankOpen && used > 0 ? `<button type="button" class="btn-primary btn-xs bank-btn-emerald" data-pouch-bank="${activePouchKind}">Bank (${used})</button>` : ''}
            ${used > 0 ? `<button type="button" class="btn-secondary btn-xs" data-pouch-empty="${activePouchKind}" ${isBagFull ? 'disabled title="Backpack is full"' : ''}>Empty</button>` : ''}
          </div>
        </div>
        ${gridHtml}
      </div>
    `;

    return `
      <div class="bag-pouch-section">
        <div class="bag-pouch-dock" role="group" aria-label="Skill Pouches">${pillsHtml}</div>
        ${drawerHtml}
      </div>
    `;
  };

  const bindPouchDockEvents = (): void => {
    container.querySelectorAll<HTMLButtonElement>('[data-pouch-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.pouchToggle as ResourcePouchKind | undefined;
        if (!kind || kind === activePouchKind) return;
        modalUiState.activePouchDrawer = kind;
        dismissEquipTooltip('inventory');
        renderBag(container, ctx);
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-pouch-pack]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.pouchPack as ResourcePouchKind | undefined;
        if (kind) ctx.send({ type: 'pouch_pack_from_bag', pouch: kind });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-pouch-empty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.pouchEmpty as ResourcePouchKind | undefined;
        if (kind) {
          dismissEquipTooltip('inventory');
          ctx.send({ type: 'pouch_empty_to_bag', pouch: kind });
        }
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-pouch-bank]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.pouchBank as ResourcePouchKind | undefined;
        if (kind) {
          dismissEquipTooltip('inventory');
          ctx.send({ type: 'pouch_deposit_bank', pouch: kind });
        }
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-inspect-pouch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.inspectPouch!;
        if (modalUiState.activeEquipTooltipOwner === 'inventory' && modalUiState.activeEquipTooltipKey === `pouch:${key}`) {
          dismissEquipTooltip('inventory');
          return;
        }
        const [kindStr, tplId] = key.split(':');
        openPouchItemTooltip(kindStr as ResourcePouchKind, tplId, btn);
      });
    });

    // Re-sync live pouch item tooltip after sell/withdraw/deposit updates
    if (modalUiState.activeEquipTooltipOwner === 'inventory' && modalUiState.inspectedPouchItemKey) {
      const [kindStr, tplId] = modalUiState.inspectedPouchItemKey.split(':');
      const kind = kindStr as ResourcePouchKind;
      const liveQty = player.resourcePouches?.[kind]?.[tplId] ?? 0;
      const anchor =
        liveQty > 0
          ? container.querySelector<HTMLButtonElement>(`[data-inspect-pouch="${modalUiState.inspectedPouchItemKey}"]`)
          : null;
      if (liveQty > 0 && anchor) {
        openPouchItemTooltip(kind, tplId, anchor);
      } else {
        dismissEquipTooltip('inventory');
      }
    }
  };

  const getPackablePouchForBagItem = (item: ItemInstance): ResourcePouchKind | null => {
    if (item.locked) return null;
    const pKind = getResourcePouchKindForTemplate(item.templateId);
    if (!pKind) return null;
    const meta = RESOURCE_POUCH_META[pKind];
    const skillLvl = player.skills?.[meta.skillKey]?.level ?? 1;
    const { capacity } = getResourcePouchCapacity(skillLvl);
    const used = getResourcePouchUsed(player.resourcePouches, pKind);
    return used < capacity ? pKind : null;
  };

  const searchIconSvg =
    '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg>';

  if (activeBagSubTab === 'pouches') {
    const pouchShowSearch = modalUiState.bagSearchOpen || Boolean(bagQuery);
    const isSharedMode = ctx.bankVaultTab === 'shared';

    container.innerHTML = `
      ${bagInventoryTabsHtml}
      ${
        isBankOpen
          ? `<div class="bank-mode-strip">
               <span class="bank-mode-pill">${isSharedMode ? 'Shared Vault' : 'Banking'}</span>
               <span class="bank-mode-meta">${totalPouchUsed}/${totalPouchCap} stored</span>
               <div class="bag-toolbar-right">
                 ${bagQuestBtnHtml}
                 <button type="button" id="btn-bag-search-toggle" class="bag-search-toggle-btn${pouchShowSearch ? ' is-active' : ''}" title="${pouchShowSearch ? 'Hide search' : 'Search pouches'}" aria-label="Search Pouches" aria-expanded="${pouchShowSearch ? 'true' : 'false'}">
                   ${searchIconSvg}${bagQuery ? '<span class="bag-search-toggle-dot" aria-hidden="true"></span>' : ''}
                 </button>
               </div>
             </div>`
          : `<div class="bag-toolbar-row">
               ${renderBagSortToolbarHtml(player, bagQuestBtnHtml)}
               <div class="bag-toolbar-right">
                 <span class="gold-pill">${player.gold}g</span>
                 <button
                   type="button"
                   id="btn-bag-search-toggle"
                   class="bag-search-toggle-btn${pouchShowSearch ? ' is-active' : ''}"
                   title="${pouchShowSearch ? 'Hide search' : 'Search pouches'}"
                   aria-label="Search Pouches"
                   aria-expanded="${pouchShowSearch ? 'true' : 'false'}"
                 >
                   ${searchIconSvg}${bagQuery ? '<span class="bag-search-toggle-dot" aria-hidden="true"></span>' : ''}
                 </button>
               </div>
             </div>`
      }
      ${
        pouchShowSearch
          ? `<div class="bag-search-bar">
               <input
                 id="bag-search-input"
                 class="bag-search-input"
                 type="text"
                 placeholder="Search pouches..."
                 value="${esc(modalUiState.bagSearchQuery)}"
                 aria-label="Search Pouches"
               />
               ${modalUiState.bagSearchQuery ? '<button type="button" class="btn-secondary btn-xs" id="btn-bag-search-clear" aria-label="Clear search">✕</button>' : ''}
             </div>`
          : ''
      }
      ${buildPouchDockAndDrawerHtml()}
    `;

    bindBagSubTabButtons();
    bindPouchDockEvents();
    bindEquipTooltipScrollDismiss(container, 'inventory');
    if (!isBankOpen) {
      bindBagSortButton(container, ctx);
    }

    container.querySelector<HTMLButtonElement>('#btn-bag-search-toggle')?.addEventListener('click', () => {
      if (pouchShowSearch) {
        modalUiState.bagSearchOpen = false;
        modalUiState.bagSearchQuery = '';
      } else {
        modalUiState.bagSearchOpen = true;
      }
      dismissEquipTooltip('inventory');
      renderBag(container, ctx);
      if (modalUiState.bagSearchOpen) {
        container.querySelector<HTMLInputElement>('#bag-search-input')?.focus();
      }
    });
    const pouchSearchEl = container.querySelector<HTMLInputElement>('#bag-search-input');
    pouchSearchEl?.addEventListener('input', () => {
      const start = pouchSearchEl.selectionStart ?? pouchSearchEl.value.length;
      modalUiState.bagSearchQuery = pouchSearchEl.value;
      dismissEquipTooltip('inventory');
      renderBag(container, ctx);
      const nextInput = container.querySelector<HTMLInputElement>('#bag-search-input');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(start, start);
      }
    });
    container.querySelector<HTMLButtonElement>('#btn-bag-search-clear')?.addEventListener('click', () => {
      modalUiState.bagSearchQuery = '';
      dismissEquipTooltip('inventory');
      renderBag(container, ctx);
    });
    return;
  }

  if (activeBagSubTab === 'quest') {
    const openQuestItemTooltip = (qi: (typeof questPouch)[number], anchorEl: HTMLElement): void => {
      const qtySuffix = qi.quantity > 1 ? ` ×${qi.quantity}` : '';
      const html = `
        <div class="equip-tooltip-head">
          <div class="item-icon-tile item-icon-tile-sm" style="border-color:#d6a84c;">
            <img src="${getItemSpriteDataUrl(qi.icon)}" alt="" class="item-sprite-img" draggable="false" />
          </div>
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:var(--gold-bright)">${esc(qi.name)}${qtySuffix}</strong>
              <button type="button" class="equip-tooltip-close" data-close-bag-inspect="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              <span class="item-rarity-pill" style="color:#fde68a;">Quest Item</span>
              <span class="item-rarity-pill" style="color:#fca5a5;">Cannot Be Dropped</span>
            </div>
          </div>
        </div>
        <div class="equip-tooltip-stats">${esc(qi.description)}</div>
      `;
      modalUiState.inspectedBagItemId = null;
      modalUiState.inspectedPouchItemKey = null;
      modalUiState.inspectedQuestPouchId = qi.id;
      mountAnchoredTooltip({
        owner: 'inventory',
        key: `qp:${qi.id}`,
        anchorEl,
        html,
        borderColor: '#d6a84c',
        preferredSide: 'left',
        ariaLabel: qi.name,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-bag-inspect]')?.addEventListener('click', () => {
            dismissEquipTooltip('inventory');
          });
        }
      });
    };

    const questItemsBodyHtml =
      questPouch.length === 0
        ? `<div class="quest-inv-empty">
             No quest items yet.<br />
             Items collected during quests and completed quest seals are kept safely here without taking up Backpack space.
           </div>`
        : compactPhone || isBankOpen
          ? `<div class="compact-icon-grid">${questPouch
              .map((qi) => {
                const isSel =
                  modalUiState.inspectedQuestPouchId === qi.id &&
                  modalUiState.activeEquipTooltipOwner === 'inventory';
                return `
                  <button
                    type="button"
                    class="compact-icon-tile${isSel ? ' is-selected' : ''}"
                    data-inspect-qp="${qi.id}"
                    data-tt-anchor="1"
                    data-tt-owner="inventory"
                    data-base-border-color="#d6a84c"
                    style="border-color:${isSel ? '#ffe07d' : '#d6a84c'};"
                    title="${esc(qi.name)} • Quest Item (Cannot be banked)"
                    aria-label="${esc(qi.name)} (Quest Item)"
                  >
                    <img src="${getItemSpriteDataUrl(qi.icon)}" alt="" class="item-sprite-img" draggable="false" />
                    ${qi.quantity > 1 ? `<span class="compact-tile-qty">×${qi.quantity}</span>` : ''}
                  </button>`;
              })
              .join('')}</div>`
          : `<div class="quest-inv-list">${questPouch
              .map(
                (qi) => `
                  <div class="quest-inv-card" title="${esc(qi.description)}">
                    <div class="item-icon-tile item-icon-tile-sm" style="border-color:#d6a84c;">
                      <img src="${getItemSpriteDataUrl(qi.icon)}" alt="" class="item-sprite-img" draggable="false" />
                    </div>
                    <div class="quest-inv-card-body">
                      <div class="quest-inv-card-head">
                        <strong>${esc(qi.name)}${qi.quantity > 1 ? ` ×${qi.quantity}` : ''}</strong>
                        <span class="item-rarity-pill" style="color:#fde68a;">Quest Item</span>
                      </div>
                      <div class="quest-inv-card-desc">${esc(qi.description)}</div>
                    </div>
                  </div>`
              )
              .join('')}</div>`;

    const isSharedMode = ctx.bankVaultTab === 'shared';
    container.innerHTML = `
      ${bagInventoryTabsHtml}
      ${
        isBankOpen
          ? `<div class="bank-mode-strip">
               <span class="bank-mode-pill">${isSharedMode ? 'Shared Vault' : 'Banking'}</span>
               <span class="bank-mode-meta">${pixelIconHtml('lock', 'px-icon-xs')} Quest items stay with you</span>
               <div class="bag-toolbar-right">${bagQuestBtnHtml}</div>
             </div>`
          : `<div class="bag-toolbar-row">
               ${renderBagSortToolbarHtml(player, bagQuestBtnHtml)}
               <div class="bag-toolbar-right">
                 <span class="gold-pill">${player.gold}g</span>
               </div>
             </div>`
      }
      ${
        isBankOpen
          ? `<div class="quest-inv-nonbank-banner" role="status">
               ${pixelIconHtml('lock', 'px-icon-xs')}
               <span>Quest items stay in your Quest pouch and cannot be banked.</span>
             </div>`
          : `<div class="quest-inv-header">
               <h3 class="section-heading" style="margin:0;">Quest Items</h3>
               <span class="quest-inv-note">Separate from Bag • Cannot be banked, sold, traded, or dropped</span>
             </div>`
      }
      ${questItemsBodyHtml}
    `;

    bindBagSubTabButtons();
    bindEquipTooltipScrollDismiss(container, 'inventory');
    if (!isBankOpen) {
      bindBagSortButton(container, ctx);
    }

    container.querySelectorAll<HTMLButtonElement>('[data-inspect-qp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.inspectQp!;
        if (modalUiState.activeEquipTooltipOwner === 'inventory' && modalUiState.activeEquipTooltipKey === `qp:${id}`) {
          dismissEquipTooltip('inventory');
          return;
        }
        const qi = questPouch.find((q) => q.id === id);
        if (qi) openQuestItemTooltip(qi, btn);
      });
    });

    if (modalUiState.activeEquipTooltipOwner === 'inventory' && modalUiState.inspectedQuestPouchId) {
      const liveQi = questPouch.find((q) => q.id === modalUiState.inspectedQuestPouchId);
      const anchor = liveQi ? container.querySelector<HTMLButtonElement>(`[data-inspect-qp="${liveQi.id}"]`) : null;
      if (liveQi && anchor) openQuestItemTooltip(liveQi, anchor);
      else dismissEquipTooltip('inventory');
    }
    return;
  }

  const matchesBagItem = (item: ItemInstance, includeRarity: boolean): boolean => {
    if (item.kind === 'quest') return false;
    if (includeRarity && modalUiState.bagRarityFilter !== 'all') {
      const minIdx = RARITY_ORDER.indexOf(modalUiState.bagRarityFilter);
      const itemIdx = RARITY_ORDER.indexOf(item.rarity);
      if (itemIdx < minIdx) return false;
    }
    if (!bagQuery) return true;
    return (
      item.name.toLowerCase().includes(bagQuery) ||
      item.description.toLowerCase().includes(bagQuery) ||
      item.rarity.toLowerCase().includes(bagQuery)
    );
  };

  if (isBankOpen) {
    const isSharedMode = ctx.bankVaultTab === 'shared';
    // Prune stale or newly locked items from Flow A multi-select batch set
    const unlockedBagIdSet = new Set(player.inventory.filter((i) => !i.locked && i.kind !== 'quest').map((i) => i.id));
    for (const sid of Array.from(selectedBagDepositIds)) {
      if (!unlockedBagIdSet.has(sid)) selectedBagDepositIds.delete(sid);
    }

    const openBankBagItemTooltip = (item: ItemInstance, anchorEl: HTMLElement): void => {
      const r = RARITY_TABLE[item.rarity];
      const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : {};
      const statLine = item.kind === 'equipment' ? formatStats(eff) : esc(item.description);
      const qtySuffix = item.quantity > 1 ? ` ×${item.quantity}` : '';
      const upgSuffix = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
      const compareHtml =
        item.kind === 'equipment' && item.slot ? renderEquipCompareHtml(player, eff, item.slot, true) : '';
      const initialSplit = Math.max(
        1,
        Math.min(item.quantity, bankSplitQtyByItemId.get(`bag:${item.id}`) ?? item.quantity)
      );
      bankSplitQtyByItemId.set(`bag:${item.id}`, initialSplit);
      const transferFee = isSharedMode ? getSharedVaultTransferFee(item, initialSplit) : 0;
      const canAffordFee = !isSharedMode || player.gold >= transferFee;
      const tooltipHtml = `
        <div class="equip-tooltip-head">
          ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${r.color}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : ''}${esc(item.name)}${upgSuffix}${qtySuffix}</strong>
              <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              ${renderItemClassBadge(item, player)}
              <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
            </div>
          </div>
        </div>
        <div class="equip-tooltip-stats">${statLine}</div>
        ${compareHtml}
        ${renderLegendaryAspectCallout(item, true)}
        ${!item.locked ? renderStackSplitRowHtml(item.quantity, initialSplit) : ''}
        ${
          isSharedMode && !item.locked
            ? `<div data-tt-fee-line="1" style="font-size:0.68rem; color:${canAffordFee ? '#fde68a' : '#fca5a5'}; margin-top:4px;">${pixelIconHtml('coin', 'px-icon-xs')} Account Transfer Fee: <strong>${transferFee}g</strong>${canAffordFee ? '' : ` (Have ${player.gold}g)`}</div>`
            : ''
        }
        ${
          item.locked
            ? `<div class="bank-tt-lock-note">Locked in Bag — unlock to deposit.</div>
               <div class="equip-tooltip-actions">
                 <button type="button" class="btn-secondary btn-xs" data-tt-unlock="${item.id}">${pixelIconHtml('unlock', 'px-icon-xs')} Unlock</button>
               </div>`
            : isSharedMode
              ? `<div class="equip-tooltip-actions" style="align-items:center; justify-content:space-between;">
                   <button type="button" class="btn-primary btn-xs" data-tt-shared-deposit="${item.id}" ${canAffordFee ? '' : 'disabled'}>
                     Send${item.quantity > 1 ? ` ×${initialSplit}` : ''} to Shared Vault (-${transferFee}g)
                   </button>
                 </div>`
              : `<div class="equip-tooltip-actions" style="align-items:center; justify-content:space-between;">
                   <div style="display:flex; gap:4px; align-items:center;">
                     <button type="button" class="btn-primary btn-xs" data-tt-deposit="${item.id}">Deposit${item.quantity > 1 ? ` ×${initialSplit}` : ''}</button>
                     <button type="button" class="btn-secondary btn-xs" data-tt-lock="${item.id}" title="Lock item so Deposit All keeps it safe">${pixelIconHtml('lock', 'px-icon-xs')}</button>
                   </div>
                   <span class="bank-tt-batch-hint">Tap more to batch</span>
                 </div>`
        }
      `;
      modalUiState.inspectedPouchItemKey = null;
      mountAnchoredTooltip({
        owner: 'inventory',
        key: `bank-bag:${item.id}`,
        anchorEl,
        html: tooltipHtml,
        borderColor: r.color,
        preferredSide: 'vertical',
        ariaLabel: item.name,
        highlightAnchor: Boolean(item.locked || isSharedMode),
        bindEvents: (tooltipEl) => {
          let chosenQty = initialSplit;
          const syncSplitUi = (nextQty: number) => {
            chosenQty = Math.max(1, Math.min(item.quantity, nextQty));
            bankSplitQtyByItemId.set(`bag:${item.id}`, chosenQty);
            tooltipEl.querySelectorAll<HTMLButtonElement>('[data-split-qty]').forEach((chip) => {
              chip.classList.toggle('active', Number(chip.dataset.splitQty) === chosenQty);
            });
            if (isSharedMode) {
              const fee = getSharedVaultTransferFee(item, chosenQty);
              const afford = player.gold >= fee;
              const feeLine = tooltipEl.querySelector<HTMLElement>('[data-tt-fee-line]');
              if (feeLine) {
                feeLine.style.color = afford ? '#fde68a' : '#fca5a5';
                feeLine.innerHTML = `${pixelIconHtml('coin', 'px-icon-xs')} Account Transfer Fee: <strong>${fee}g</strong>${afford ? '' : ` (Have ${player.gold}g)`}`;
              }
              const sharedBtn = tooltipEl.querySelector<HTMLButtonElement>('[data-tt-shared-deposit]');
              if (sharedBtn) {
                sharedBtn.disabled = !afford;
                sharedBtn.textContent = `Send${item.quantity > 1 ? ` ×${chosenQty}` : ''} to Shared Vault (-${fee}g)`;
              }
            } else {
              const depBtn = tooltipEl.querySelector<HTMLButtonElement>('[data-tt-deposit]');
              if (depBtn) {
                depBtn.textContent = `Deposit${item.quantity > 1 ? ` ×${chosenQty}` : ''}`;
              }
            }
          };

          tooltipEl.querySelectorAll<HTMLButtonElement>('[data-split-qty]').forEach((chip) => {
            chip.addEventListener('click', () => {
              syncSplitUi(Number(chip.dataset.splitQty));
            });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            selectedBagDepositIds.delete(item.id);
            dismissEquipTooltip('inventory');
            renderBag(container, ctx);
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-deposit]')?.addEventListener('click', () => {
            selectedBagDepositIds.delete(item.id);
            bankSplitQtyByItemId.delete(`bag:${item.id}`);
            dismissEquipTooltip('inventory');
            ctx.send({ type: 'bank_deposit', itemId: item.id, quantity: chosenQty });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-shared-deposit]')?.addEventListener('click', () => {
            selectedBagDepositIds.delete(item.id);
            bankSplitQtyByItemId.delete(`bag:${item.id}`);
            dismissEquipTooltip('inventory');
            ctx.send({ type: 'shared_bank_deposit', itemId: item.id, quantity: chosenQty });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-unlock], [data-tt-lock]')?.addEventListener('click', () => {
            selectedBagDepositIds.delete(item.id);
            dismissEquipTooltip('inventory');
            ctx.send({ type: 'toggle_lock_item', itemId: item.id });
          });
        }
      });
    };

    const visibleBagItems = player.inventory.filter((it) => matchesBagItem(it, false));
    const bagTilesHtml =
      player.inventory.length === 0
        ? '<p style="color:var(--ink-muted); font-size:0.76rem; margin:8px 0;">Your Backpack is empty.</p>'
        : visibleBagItems.length === 0
          ? `<p style="color:var(--ink-muted); font-size:0.76rem; margin:8px 0;">No items match "${esc(modalUiState.bagSearchQuery)}".</p>`
          : `<div class="compact-icon-grid bank-dual-grid">${visibleBagItems
              .map((item) => {
                const r = RARITY_TABLE[item.rarity];
                const clsMeta = getItemClassBadgeMeta(item);
                const isPicked = !isSharedMode && selectedBagDepositIds.has(item.id);
                const feeHint = isSharedMode ? ` • Transfer Fee ${getSharedVaultTransferFee(item, item.quantity)}g` : '';
                return `
                  <button
                    type="button"
                    class="compact-icon-tile${isPicked ? ' is-bank-picked' : ''}${item.locked ? ' is-item-locked' : ''}"
                    data-bank-bag-tile="${item.id}"
                    data-tt-anchor="1"
                    data-tt-owner="inventory"
                    data-base-border-color="${r.color}"
                    style="border-color:${isPicked ? '#4ade80' : r.color};"
                    title="${esc(item.name)} • ${esc(clsMeta.label)}${feeHint}${item.locked ? ' (Locked)' : ''}"
                    aria-label="${esc(item.name)} (${esc(clsMeta.label)})"
                  >
                    <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                    ${isPicked ? '<span class="bank-pick-check" aria-hidden="true">✓</span>' : ''}
                    ${item.locked ? `<span class="compact-tile-lock" aria-hidden="true">${pixelIconHtml('lock', 'px-icon-xs')}</span>` : ''}
                    ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
                    ${item.quantity > 1 ? `<span class="compact-tile-qty">×${item.quantity}</span>` : renderItemClassCornerPip(item, player.classId, 'is-br')}
                  </button>`;
              })
              .join('')}</div>`;

    const selCount = selectedBagDepositIds.size;
    const unlockedCount = unlockedBagIdSet.size;
    const bankSearchHasQuery = Boolean(bagQuery);
    const bankShowSearch = modalUiState.bagSearchOpen || bankSearchHasQuery;

    container.innerHTML = `
      ${bagInventoryTabsHtml}
      <div class="bank-mode-strip">
        <span class="bank-mode-pill">${isSharedMode ? 'Shared Vault' : 'Banking'}</span>
        <span class="bank-mode-meta">${isSharedMode ? `${pixelIconHtml('coin', 'px-icon-xs')} ${player.gold}g` : `${pixelIconHtml('lock', 'px-icon-xs')} Locked safe`}</span>
        <div class="bag-toolbar-right">
          ${bagQuestBtnHtml}
          <button type="button" id="btn-bag-search-toggle" class="bag-search-toggle-btn${bankShowSearch ? ' is-active' : ''}" title="${bankShowSearch ? 'Hide search' : 'Search bag'}" aria-label="Search Backpack" aria-expanded="${bankShowSearch ? 'true' : 'false'}">
            ${searchIconSvg}${bankSearchHasQuery ? '<span class="bag-search-toggle-dot" aria-hidden="true"></span>' : ''}
          </button>
        </div>
      </div>
      ${
        bankShowSearch
          ? `<div class="bag-search-bar">
               <input
                 id="bag-search-input"
                 class="bag-search-input"
                 type="text"
                 placeholder="Search bag..."
                 value="${esc(modalUiState.bagSearchQuery)}"
                 aria-label="Search Backpack"
               />
               ${modalUiState.bagSearchQuery ? '<button type="button" class="btn-secondary btn-xs" id="btn-bag-search-clear" aria-label="Clear search">✕</button>' : ''}
             </div>`
          : ''
      }
      ${bagTilesHtml}
      ${
        isSharedMode
          ? `<div class="bank-batch-bar">
               <span class="bank-batch-status">Tap any unlocked item to send to Account Shared Vault</span>
             </div>`
          : `<div class="bank-batch-bar">
               <span class="bank-batch-status">${selCount > 0 ? `<strong>${selCount}</strong> selected` : 'Tap 1 or multiple items'}</span>
               <div class="bank-batch-actions">
                 ${selCount > 0 ? '<button type="button" class="btn-secondary btn-xs" id="btn-bag-bank-clear">Clear</button>' : ''}
                 <button type="button" class="btn-primary btn-xs bank-btn-emerald" id="btn-bag-deposit-selected" ${selCount === 0 ? 'disabled' : ''}>
                   ${selCount > 0 ? `Deposit (${selCount})` : 'Deposit Selected'}
                 </button>
                 <button type="button" class="btn-primary btn-xs" id="btn-bag-deposit-all" ${unlockedCount === 0 ? 'disabled' : ''} title="Deposit all unlocked items from Backpack into Bank Vault">
                   Deposit All (${unlockedCount})
                 </button>
               </div>
             </div>`
      }
    `;

    bindBagSubTabButtons();
    bindEquipTooltipScrollDismiss(container, 'inventory');

    container.querySelector<HTMLButtonElement>('#btn-bag-search-toggle')?.addEventListener('click', () => {
      if (bankShowSearch) {
        modalUiState.bagSearchOpen = false;
        modalUiState.bagSearchQuery = '';
      } else {
        modalUiState.bagSearchOpen = true;
      }
      dismissEquipTooltip('inventory');
      renderBag(container, ctx);
      if (modalUiState.bagSearchOpen) {
        container.querySelector<HTMLInputElement>('#bag-search-input')?.focus();
      }
    });
    const bagSearchEl = container.querySelector<HTMLInputElement>('#bag-search-input');
    bagSearchEl?.addEventListener('input', () => {
      const start = bagSearchEl.selectionStart ?? bagSearchEl.value.length;
      modalUiState.bagSearchQuery = bagSearchEl.value;
      dismissEquipTooltip('inventory');
      renderBag(container, ctx);
      const nextInput = container.querySelector<HTMLInputElement>('#bag-search-input');
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(start, start);
      }
    });
    container.querySelector<HTMLButtonElement>('#btn-bag-search-clear')?.addEventListener('click', () => {
      modalUiState.bagSearchQuery = '';
      dismissEquipTooltip('inventory');
      renderBag(container, ctx);
    });

    container.querySelectorAll<HTMLButtonElement>('[data-bank-bag-tile]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.bankBagTile!;
        const item = player.inventory.find((i) => i.id === id);
        if (!item) return;

        if (isSharedMode || item.locked) {
          if (modalUiState.activeEquipTooltipOwner === 'inventory' && modalUiState.activeEquipTooltipKey === `bank-bag:${id}`) {
            dismissEquipTooltip('inventory');
          } else {
            openBankBagItemTooltip(item, btn);
          }
          return;
        }

        if (selectedBagDepositIds.has(id)) {
          selectedBagDepositIds.delete(id);
        } else {
          selectedBagDepositIds.add(id);
        }

        const scroller = container.closest<HTMLElement>('.rpg-window-scroll');
        const prevScroll = scroller?.scrollTop ?? 0;
        renderBag(container, ctx);
        if (scroller) scroller.scrollTop = prevScroll;

        if (selectedBagDepositIds.size === 1) {
          const [onlyId] = Array.from(selectedBagDepositIds);
          const onlyItem = player.inventory.find((i) => i.id === onlyId);
          const freshAnchor = container.querySelector<HTMLButtonElement>(`[data-bank-bag-tile="${onlyId}"]`);
          if (onlyItem && freshAnchor) {
            openBankBagItemTooltip(onlyItem, freshAnchor);
          }
        } else {
          dismissEquipTooltip('inventory');
        }
      });
    });

    container.querySelector<HTMLButtonElement>('#btn-bag-bank-clear')?.addEventListener('click', () => {
      selectedBagDepositIds.clear();
      dismissEquipTooltip('inventory');
      renderBag(container, ctx);
    });

    container.querySelector<HTMLButtonElement>('#btn-bag-deposit-selected')?.addEventListener('click', () => {
      const ids = Array.from(selectedBagDepositIds);
      if (ids.length === 0) return;
      selectedBagDepositIds.clear();
      dismissEquipTooltip('inventory');
      if (ids.length === 1) {
        ctx.send({ type: 'bank_deposit', itemId: ids[0] });
      } else {
        ctx.send({ type: 'bank_deposit_batch', itemIds: ids });
      }
    });

    container.querySelector<HTMLButtonElement>('#btn-bag-deposit-all')?.addEventListener('click', () => {
      selectedBagDepositIds.clear();
      dismissEquipTooltip('inventory');
      ctx.send({ type: 'bank_deposit_all' });
    });

    // If a single-item Bank Bag tooltip was already open before a live snapshot refresh, re-anchor cleanly
    if (modalUiState.activeEquipTooltipOwner === 'inventory' && modalUiState.activeEquipTooltipKey?.startsWith('bank-bag:')) {
      const openId = modalUiState.activeEquipTooltipKey.slice('bank-bag:'.length);
      const liveItem = player.inventory.find((i) => i.id === openId);
      const anchor = liveItem ? container.querySelector<HTMLButtonElement>(`[data-bank-bag-tile="${openId}"]`) : null;
      if (liveItem && anchor && (isSharedMode || liveItem.locked || selectedBagDepositIds.size === 1)) {
        openBankBagItemTooltip(liveItem, anchor);
      } else {
        dismissEquipTooltip('inventory');
      }
    }
    return;
  }

  const getOutOfStockGhostTemplates = (visibleItems: readonly ItemInstance[], hasFilter: boolean) => {
    if (hasFilter) return { ghostQ: null as ItemTemplate | null, ghostE: null as ItemTemplate | null };
    const hasQInBag = Boolean(slotQ && visibleItems.some((it) => it.kind === 'consumable' && it.templateId === slotQ));
    const hasEInBag = Boolean(slotE && visibleItems.some((it) => it.kind === 'consumable' && it.templateId === slotE));
    const ghostQ = slotQ && !hasQInBag && ITEM_TEMPLATES[slotQ] ? ITEM_TEMPLATES[slotQ] : null;
    const ghostE = slotE && !hasEInBag && ITEM_TEMPLATES[slotE] ? ITEM_TEMPLATES[slotE] : null;
    return { ghostQ, ghostE };
  };

  if (compactPhone) {
    const openCompactBagTooltip = (item: ItemInstance, anchorEl: HTMLElement): void => {
      const r = RARITY_TABLE[item.rarity];
      const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : {};
      const statLine = item.kind === 'equipment' ? formatStats(eff) : esc(item.description);
      const qtySuffix = item.quantity > 1 ? ` ×${item.quantity}` : '';
      const upgSuffix = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
      const tagLabel = item.kind === 'tool' ? 'Tool • Weapon' : r.label;
      const tpl = ITEM_TEMPLATES[item.templateId];
      const slotRole = item.kind === 'consumable' ? getConsumableQuickSlotRole(item.templateId) : null;
      const canBindQ = slotRole === 'food_hp';
      const canBindE = slotRole === 'mp_potion';
      const isBoundQ = canBindQ && slotQ === item.templateId;
      const isBoundE = canBindE && slotE === item.templateId;
      const reqStats = item.reqStats ?? tpl?.reqStats;
      const equipCheck = checkItemEquipRequirements(player, item);
      const reqStatMetLine =
        equipCheck.ok && item.kind === 'equipment' && reqStats
          ? `<div class="item-req-line met">Req: ${CORE_STAT_KEYS.filter((k) => (reqStats[k] ?? 0) > 0)
              .map((k) => `${reqStats[k]} ${CORE_STAT_META[k].label}`)
              .join(' • ')} ✓</div>`
          : '';
      const reqLine = !equipCheck.ok
        ? equipCheck.reasons.map((reason) => `<div class="item-req-line unmet">! ${esc(reason)}</div>`).join('')
        : reqStatMetLine;
      const sid = item.setId ?? tpl?.setId;
      const setBadge = sid ? `<span class="set-tag-pill" style="color:${SET_BONUS_DEFS[sid].color}">${esc(SET_BONUS_DEFS[sid].name)} Set</span>` : '';
      const scrollBadge = getItemScrollBadge(item);
      const compareHtml =
        item.kind === 'equipment' && item.slot ? renderEquipCompareHtml(player, eff, item.slot, true) : '';
      const isEquippable = equipCheck.isEquippable;

      const isQuestItem = item.kind === 'quest' || tpl?.kind === 'quest';
      const needsDropConfirm =
        item.rarity === 'rare' || item.rarity === 'epic' || item.rarity === 'mythic' || item.upgradeLevel > 0;
      const dropLockTitle = item.locked
        ? 'Locked — unlock item before dropping'
        : 'Drop onto the ground (disappears in 1 min)';
      const dropButtonsHtml = isQuestItem
        ? ''
        : item.quantity > 1
          ? `<button type="button" class="btn-secondary btn-xs btn-drop-item" data-drop-item="${item.id}:1"${item.locked ? ' disabled' : ''} title="${dropLockTitle}">Drop ×1</button>
             <button type="button" class="btn-secondary btn-xs btn-drop-item" data-drop-item="${item.id}:${item.quantity}"${item.locked ? ' disabled' : ''} title="${dropLockTitle}">Drop All</button>`
          : `<button type="button" class="btn-secondary btn-xs btn-drop-item" data-drop-item="${item.id}:1"${item.locked ? ' disabled' : ''} title="${dropLockTitle}">Drop</button>`;
      const consumableUseLabel =
        tpl?.icon === 'food' ? 'Eat' : tpl?.icon === 'elixir' || slotRole === 'mp_potion' || tpl?.icon === 'hp_pot' || tpl?.icon === 'potion_hp' ? 'Drink' : 'Use';
      const bagBuffHint =
        slotRole === 'inventory_only' && (tpl?.icon === 'elixir' || tpl?.foodBuff)
          ? '<span class="item-rarity-pill" style="color:#86efac;">Bag Buff</span>'
          : '';

      const html = `
        <div class="equip-tooltip-head">
          ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${r.color}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : ''}${esc(item.name)}${upgSuffix}${qtySuffix}</strong>
              <button type="button" class="equip-tooltip-close" data-close-bag-inspect="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              ${isBoundQ ? '<span class="quick-bound-pill is-q">Q · Quickbar</span>' : isBoundE ? '<span class="quick-bound-pill is-e">E · Quickbar</span>' : ''}
              ${renderItemClassBadge(item, player)}
              <span class="item-rarity-pill" style="color:${r.color}">${tagLabel}</span>
              ${bagBuffHint}
            </div>
          </div>
        </div>
        <div class="equip-tooltip-stats">${statLine}</div>
        ${compareHtml}
        ${renderLegendaryAspectCallout(item, false)}
        ${reqLine}
        ${scrollBadge || setBadge ? `<div class="item-meta-pills">${scrollBadge}${setBadge}</div>` : ''}
        <div class="equip-tooltip-actions">
          ${(() => {
            const pKind = getPackablePouchForBagItem(item);
            return pKind
              ? `<button type="button" class="btn-primary btn-xs bank-btn-emerald" data-pack-bag-item="${pKind}:${item.id}">To ${esc(RESOURCE_POUCH_META[pKind].shortName)}</button>`
              : '';
          })()}
          ${(() => {
            const isBeltTool = Boolean(getToolBeltSlotForTemplate(item.templateId));
            const beltBtn = isBeltTool
              ? `<button type="button" class="btn-primary btn-xs bank-btn-emerald" data-stow-tool="${item.id}">To Tool Belt</button>`
              : '';
            const equipBtn = isEquippable
              ? `<button type="button" class="${isBeltTool ? 'btn-secondary' : 'btn-primary'} btn-xs${equipCheck.ok ? '' : ' is-equip-blocked'}" data-equip="${item.id}">${isBeltTool ? 'Hold in Hand' : 'Equip'}</button>`
              : '';
            return `${beltBtn}${equipBtn}`;
          })()}
          ${item.kind === 'consumable' ? `<button type="button" class="btn-primary btn-xs" data-use="${item.id}">${consumableUseLabel}</button>` : ''}
          ${
            canBindQ
              ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-bind-quick="0:${item.templateId}">${isBoundQ ? 'Unbind (Q)' : 'Bind Food (Q)'}</button>`
              : ''
          }
          ${
            canBindE
              ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundE ? ' is-bound' : ''}" data-bind-quick="1:${item.templateId}">${isBoundE ? 'Unbind (E)' : 'Bind MP (E)'}</button>`
              : ''
          }
          <button type="button" class="btn-secondary btn-xs btn-lock-item${item.locked ? ' is-locked' : ''}" data-toggle-lock="${item.id}" title="${item.locked ? 'Unlock item' : 'Lock item to prevent selling, trading, or dropping'}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} Locked` : `${pixelIconHtml('unlock', 'px-icon-xs')} Lock`}</button>
          ${dropButtonsHtml}
        </div>
      `;

      modalUiState.inspectedQuestPouchId = null;
      modalUiState.inspectedPouchItemKey = null;
      modalUiState.inspectedBagItemId = item.id;
      mountAnchoredTooltip({
        owner: 'inventory',
        key: `bag:${item.id}`,
        anchorEl,
        html,
        borderColor: r.color,
        preferredSide: 'left',
        ariaLabel: item.name,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-bag-inspect]')?.addEventListener('click', () => {
            dismissEquipTooltip('inventory');
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-pack-bag-item]')?.addEventListener('click', () => {
            const [pKind, id] = tooltipEl.querySelector<HTMLButtonElement>('[data-pack-bag-item]')!.dataset.packBagItem!.split(':');
            dismissEquipTooltip('inventory');
            ctx.send({ type: 'pouch_pack_from_bag', pouch: pKind as ResourcePouchKind, itemId: id });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-stow-tool]')?.addEventListener('click', () => {
            dismissEquipTooltip('inventory');
            ctx.send({ type: 'tool_belt_stow', itemId: item.id });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-equip]')?.addEventListener('click', () => {
            const check = checkItemEquipRequirements(player, item);
            if (!check.ok) {
              showEquipErrorPopup(item, check.reasons);
              return;
            }
            dismissEquipTooltip('inventory');
            ctx.send({ type: 'equip_item', itemId: item.id });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-use]')?.addEventListener('click', () => {
            if (item.quantity <= 1) dismissEquipTooltip('inventory');
            ctx.send({ type: 'use_item', itemId: item.id });
          });
          tooltipEl.querySelectorAll<HTMLButtonElement>('[data-bind-quick]').forEach((b) => {
            b.addEventListener('click', () => {
              const [slotIdxStr, tplId] = b.dataset.bindQuick!.split(':');
              const idx = Number(slotIdxStr);
              if (idx === 0 || idx === 1) {
                const next = toggleQuickConsumableSlot(getQuickConsumableSlots(player), idx, tplId);
                ctx.send({ type: 'set_quick_consumables', slots: next });
              }
            });
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-toggle-lock]')?.addEventListener('click', () => {
            ctx.send({ type: 'toggle_lock_item', itemId: item.id });
          });
          tooltipEl.querySelectorAll<HTMLButtonElement>('[data-drop-item]').forEach((b) => {
            let confirmTimer: number | null = null;
            const origLabel = b.textContent ?? 'Drop';
            b.addEventListener('click', () => {
              const [id, qStr] = b.dataset.dropItem!.split(':');
              const dropQty = Number(qStr) || 1;
              if (needsDropConfirm && b.dataset.dropConfirmed !== '1') {
                b.dataset.dropConfirmed = '1';
                b.classList.add('is-confirming');
                b.textContent = 'Confirm?';
                if (confirmTimer !== null) window.clearTimeout(confirmTimer);
                confirmTimer = window.setTimeout(() => {
                  delete b.dataset.dropConfirmed;
                  b.classList.remove('is-confirming');
                  b.textContent = origLabel;
                }, 3500);
                return;
              }
              if (confirmTimer !== null) window.clearTimeout(confirmTimer);
              if (dropQty >= item.quantity) {
                dismissEquipTooltip('inventory');
              }
              ctx.send({ type: 'drop_item', itemId: id, quantity: dropQty });
            });
          });
        }
      });
    };

    const hasBagFilter = Boolean(bagQuery || modalUiState.bagRarityFilter !== 'all');
    const showSearchDrawer = modalUiState.bagSearchOpen || hasBagFilter;
    const searchIconSvg =
      '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg>';

    const bagFilterBarHtml = showSearchDrawer
      ? `
      <div class="bag-filter-controls">
        <div class="bag-search-bar">
          <input
            id="bag-search-input"
            class="bag-search-input"
            type="text"
            placeholder="Search bag..."
            value="${esc(modalUiState.bagSearchQuery)}"
            aria-label="Search Backpack"
          />
          ${modalUiState.bagSearchQuery ? '<button type="button" class="btn-secondary btn-xs" id="btn-bag-search-clear" aria-label="Clear search">✕</button>' : ''}
        </div>
        <div class="bag-rarity-pills" role="group" aria-label="Filter Backpack by Rarity">
          ${(['all', 'uncommon', 'rare', 'epic'] as const)
            .map((rf) => {
              const lbl = rf === 'all' ? 'All' : `${RARITY_TABLE[rf].label}+`;
              return `<button type="button" class="bag-rarity-pill${modalUiState.bagRarityFilter === rf ? ' active' : ''}" data-bag-rarity-filter="${rf}">${lbl}</button>`;
            })
            .join('')}
        </div>
      </div>
    `
      : '';

    const visibleBagItems = orderBagItemsWithQuickSlotsFirst(
      player.inventory.filter((it) => matchesBagItem(it, true)),
      [slotQ, slotE]
    );
    const { ghostQ, ghostE } = getOutOfStockGhostTemplates(visibleBagItems, hasBagFilter);

    const openCompactGhostQuickTooltip = (slotIdx: 0 | 1, tpl: ItemTemplate, anchorEl: HTMLElement): void => {
      const isQ = slotIdx === 0;
      const keyChar = isQ ? 'Q' : 'E';
      const roleLabel = isQ ? 'Food (HP)' : 'Mana (MP)';
      const borderColor = isQ ? '#f5b942' : '#38bdf8';
      const ghostRarity: Rarity = tpl.defaultRarity ?? 'common';
      const r = RARITY_TABLE[ghostRarity];
      const html = `
        <div class="equip-tooltip-head">
          ${renderItemIconTile(tpl.id, ghostRarity, { compact: true, viewerClassId: player.classId })}
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${r.color}">${esc(tpl.name)} ×0</strong>
              <button type="button" class="equip-tooltip-close" data-close-bag-inspect="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              <span class="quick-bound-pill ${isQ ? 'is-q' : 'is-e'}">${keyChar} · Quickbar</span>
              <span class="item-rarity-pill" style="color:#fca5a5;">Out of Stock</span>
            </div>
          </div>
        </div>
        <div class="equip-tooltip-stats">You have none left in your bag, but this item is still slotted on your ${roleLabel} Quickbar (${keyChar}).</div>
        <div class="equip-tooltip-actions">
          <button type="button" class="btn-secondary btn-xs btn-bind-slot is-bound" data-unbind-ghost-quick="${slotIdx}">Unbind (${keyChar})</button>
        </div>
      `;
      modalUiState.inspectedQuestPouchId = null;
      modalUiState.inspectedPouchItemKey = null;
      modalUiState.inspectedBagItemId = null;
      mountAnchoredTooltip({
        owner: 'inventory',
        key: `ghost-quick:${slotIdx}`,
        anchorEl,
        html,
        borderColor,
        preferredSide: 'left',
        ariaLabel: `${tpl.name} (${keyChar} Quickslot, out of stock)`,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-bag-inspect]')?.addEventListener('click', () => {
            dismissEquipTooltip('inventory');
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-unbind-ghost-quick]')?.addEventListener('click', () => {
            const next = toggleQuickConsumableSlot(getQuickConsumableSlots(player), slotIdx, '');
            dismissEquipTooltip('inventory');
            ctx.send({ type: 'set_quick_consumables', slots: next });
          });
        }
      });
    };

    const renderGhostTileHtml = (slotIdx: 0 | 1, tpl: ItemTemplate): string => {
      const isQ = slotIdx === 0;
      const keyChar = isQ ? 'Q' : 'E';
      const boundTileCls = isQ ? ' is-quick-bound-q is-quick-ghost' : ' is-quick-bound-e is-quick-ghost';
      const baseBorderColor = isQ ? '#f5b942' : '#38bdf8';
      const isSel = modalUiState.activeEquipTooltipOwner === 'inventory' && modalUiState.activeEquipTooltipKey === `ghost-quick:${slotIdx}`;
      return `
        <button
          type="button"
          class="compact-icon-tile${boundTileCls}${isSel ? ' is-selected' : ''}"
          data-inspect-ghost-quick="${slotIdx}"
          data-tt-anchor="1"
          data-tt-owner="inventory"
          data-base-border-color="${baseBorderColor}"
          style="border-color:${isSel ? '#ffe07d' : baseBorderColor};"
          title="${esc(tpl.name)} • Bound to ${keyChar} (×0 — Tap to Unbind)"
          aria-label="${esc(tpl.name)}, bound to ${keyChar}, out of stock"
        >
          <img src="${getItemSpriteDataUrl(tpl.id)}" alt="" class="item-sprite-img" draggable="false" />
          <span class="compact-tile-key ${isQ ? 'is-q' : 'is-e'}">${keyChar}</span>
          <span class="compact-tile-qty is-zero">×0</span>
        </button>`;
    };

    const renderRealTileHtml = (item: ItemInstance): string => {
      const r = RARITY_TABLE[item.rarity];
      const clsMeta = getItemClassBadgeMeta(item);
      const slotRole = item.kind === 'consumable' ? getConsumableQuickSlotRole(item.templateId) : null;
      const boundKey =
        slotRole === 'food_hp' && slotQ === item.templateId
          ? 'Q'
          : slotRole === 'mp_potion' && slotE === item.templateId
            ? 'E'
            : '';
      const boundTileCls = boundKey === 'Q' ? ' is-quick-bound-q' : boundKey === 'E' ? ' is-quick-bound-e' : '';
      const baseBorderColor = boundKey === 'Q' ? '#f5b942' : boundKey === 'E' ? '#38bdf8' : r.color;
      const equipCheck = checkItemEquipRequirements(player, item);
      const reqFail = equipCheck.isEquippable && !equipCheck.ok;
      const isSel = modalUiState.inspectedBagItemId === item.id && modalUiState.activeEquipTooltipOwner === 'inventory';
      return `
        <button
          type="button"
          class="compact-icon-tile${boundTileCls}${isSel ? ' is-selected' : ''}${item.locked ? ' is-item-locked' : ''}"
          data-inspect-bag="${item.id}"
          data-tt-anchor="1"
          data-tt-owner="inventory"
          data-base-border-color="${baseBorderColor}"
          style="border-color:${isSel ? '#ffe07d' : baseBorderColor};"
          title="${esc(item.name)} • ${esc(clsMeta.label)}${boundKey ? ` • Bound to ${boundKey}` : ''}${item.locked ? ' (Locked)' : ''}"
          aria-label="${esc(item.name)} (${esc(clsMeta.label)})${boundKey ? `, bound to ${boundKey}` : ''}"
        >
          <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
          ${boundKey ? `<span class="compact-tile-key ${boundKey === 'Q' ? 'is-q' : 'is-e'}">${boundKey}</span>` : reqFail ? `<span class="compact-tile-warn">!</span>` : ''}
          ${item.locked ? `<span class="compact-tile-lock" aria-hidden="true">${pixelIconHtml('lock', 'px-icon-xs')}</span>` : ''}
          ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
          ${item.quantity > 1 ? `<span class="compact-tile-qty">×${item.quantity}</span>` : renderItemClassCornerPip(item, player.classId, 'is-br')}
        </button>`;
    };

    const qRealItems = visibleBagItems.filter((it) => it.kind === 'consumable' && slotQ && it.templateId === slotQ);
    const eRealItems = visibleBagItems.filter((it) => it.kind === 'consumable' && slotE && it.templateId === slotE);
    const otherRealItems = visibleBagItems.filter((it) => !qRealItems.includes(it) && !eRealItems.includes(it));

    const orderedTilesList: string[] = [
      ...(qRealItems.length > 0 ? qRealItems.map(renderRealTileHtml) : ghostQ ? [renderGhostTileHtml(0, ghostQ)] : []),
      ...(eRealItems.length > 0 ? eRealItems.map(renderRealTileHtml) : ghostE ? [renderGhostTileHtml(1, ghostE)] : []),
      ...otherRealItems.map(renderRealTileHtml)
    ];

    const bagTilesHtml =
      player.inventory.length === 0 && orderedTilesList.length === 0
        ? '<p style="color:var(--ink-muted); font-size:0.78rem; margin:4px 0;">Your bag is empty.</p>'
        : orderedTilesList.length === 0
          ? '<p style="color:var(--ink-muted); font-size:0.78rem; margin:4px 0;">No items match the current search or rarity filter.</p>'
          : `<div class="compact-icon-grid">${orderedTilesList.join('')}</div>`;

    container.innerHTML = `
      ${bagInventoryTabsHtml}
      <div class="bag-toolbar-row">
        ${renderBagSortToolbarHtml(player, bagQuestBtnHtml)}
        <div class="bag-toolbar-right">
          <span class="gold-pill">${player.gold}g</span>
          <button
            type="button"
            id="btn-bag-search-toggle"
            class="bag-search-toggle-btn${showSearchDrawer ? ' is-active' : ''}"
            title="${showSearchDrawer ? 'Hide search & filter' : 'Search or filter bag'}"
            aria-label="Search Backpack"
            aria-expanded="${showSearchDrawer ? 'true' : 'false'}"
          >
            ${searchIconSvg}${hasBagFilter ? '<span class="bag-search-toggle-dot" aria-hidden="true"></span>' : ''}
          </button>
        </div>
      </div>
      ${bagFilterBarHtml}
      ${bagTilesHtml}
    `;

    bindEquipTooltipScrollDismiss(container, 'inventory');

    container.querySelectorAll<HTMLButtonElement>('[data-inspect-bag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.inspectBag!;
        if (modalUiState.activeEquipTooltipOwner === 'inventory' && modalUiState.activeEquipTooltipKey === `bag:${id}`) {
          dismissEquipTooltip('inventory');
          return;
        }
        const item = player.inventory.find((i) => i.id === id);
        if (item) openCompactBagTooltip(item, btn);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-inspect-ghost-quick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotIdx = Number(btn.dataset.inspectGhostQuick) as 0 | 1;
        const tpl = slotIdx === 0 ? ghostQ : ghostE;
        if (!tpl) return;
        if (
          modalUiState.activeEquipTooltipOwner === 'inventory' &&
          modalUiState.activeEquipTooltipKey === `ghost-quick:${slotIdx}`
        ) {
          dismissEquipTooltip('inventory');
          return;
        }
        openCompactGhostQuickTooltip(slotIdx, tpl, btn);
      });
    });

    // Re-sync live tooltip after inventory snapshot update (e.g. Lock toggle or Bind/Unbind Q/E)
    if (modalUiState.activeEquipTooltipOwner === 'inventory') {
      if (modalUiState.inspectedBagItemId) {
        const live = player.inventory.find((i) => i.id === modalUiState.inspectedBagItemId);
        const anchor = live ? container.querySelector<HTMLButtonElement>(`[data-inspect-bag="${live.id}"]`) : null;
        if (live && anchor) openCompactBagTooltip(live, anchor);
        else dismissEquipTooltip('inventory');
      } else if (modalUiState.activeEquipTooltipKey?.startsWith('ghost-quick:')) {
        const slotIdx = Number(modalUiState.activeEquipTooltipKey.slice('ghost-quick:'.length)) as 0 | 1;
        const tpl = slotIdx === 0 ? ghostQ : ghostE;
        const anchor = tpl ? container.querySelector<HTMLButtonElement>(`[data-inspect-ghost-quick="${slotIdx}"]`) : null;
        if (tpl && anchor) openCompactGhostQuickTooltip(slotIdx, tpl, anchor);
        else dismissEquipTooltip('inventory');
      }
    }
  } else {
    const hasBagFilter = Boolean(bagQuery || modalUiState.bagRarityFilter !== 'all');
    const showSearchDrawer = modalUiState.bagSearchOpen || hasBagFilter;
    const searchIconSvg =
      '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg>';

    const bagFilterBarHtml = showSearchDrawer
      ? `
      <div class="bag-filter-controls">
        <div class="bag-search-bar">
          <input
            id="bag-search-input"
            class="bag-search-input"
            type="text"
            placeholder="Search bag..."
            value="${esc(modalUiState.bagSearchQuery)}"
            aria-label="Search Backpack"
          />
          ${modalUiState.bagSearchQuery ? '<button type="button" class="btn-secondary btn-xs" id="btn-bag-search-clear" aria-label="Clear search">✕</button>' : ''}
        </div>
        <div class="bag-rarity-pills" role="group" aria-label="Filter Backpack by Rarity">
          ${(['all', 'uncommon', 'rare', 'epic'] as const)
            .map((rf) => {
              const lbl = rf === 'all' ? 'All' : `${RARITY_TABLE[rf].label}+`;
              return `<button type="button" class="bag-rarity-pill${modalUiState.bagRarityFilter === rf ? ' active' : ''}" data-bag-rarity-filter="${rf}">${lbl}</button>`;
            })
            .join('')}
        </div>
      </div>
    `
      : '';

    const visibleBagItems = orderBagItemsWithQuickSlotsFirst(
      player.inventory.filter((it) => matchesBagItem(it, true)),
      [slotQ, slotE]
    );
    const { ghostQ, ghostE } = getOutOfStockGhostTemplates(visibleBagItems, hasBagFilter);

    const renderGhostCardHtml = (slotIdx: 0 | 1, tpl: ItemTemplate): string => {
      const isQ = slotIdx === 0;
      const keyChar = isQ ? 'Q' : 'E';
      const roleLabel = isQ ? 'Food (HP)' : 'Mana (MP)';
      const ghostRarity: Rarity = tpl.defaultRarity ?? 'common';
      const r = RARITY_TABLE[ghostRarity];
      const boundCardCls = isQ ? ' is-quick-bound-q is-quick-ghost' : ' is-quick-bound-e is-quick-ghost';
      return `
        <div class="item-card item-card-with-sprite${boundCardCls}" data-ghost-quick-card="${slotIdx}">
          ${renderItemIconTile(tpl.id, ghostRarity, { viewerClassId: player.classId })}
          <div class="item-card-content">
            <div class="item-card-top">
              <span class="item-name" style="color: ${r.color}">${esc(tpl.name)} ×0</span>
              <span class="item-card-pills">
                <span class="quick-bound-pill ${isQ ? 'is-q' : 'is-e'}">${keyChar} · Quickbar</span>
                <span class="item-rarity-pill" style="color:#fca5a5;">Out of Stock</span>
              </span>
            </div>
            <div class="item-stats-line">None left in your bag — still slotted on your ${roleLabel} Quickbar (${keyChar}).</div>
            <div class="item-actions">
              <button type="button" class="btn-secondary btn-bind-slot is-bound" data-unbind-quick="${slotIdx}">Unbind (${keyChar})</button>
            </div>
          </div>
        </div>`;
    };

    const renderRealCardHtml = (item: ItemInstance): string => {
      const r = RARITY_TABLE[item.rarity];
      const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : {};
      const statLine = item.kind === 'equipment' ? formatStats(eff) : esc(item.description);
      const qtySuffix = item.quantity > 1 ? ` ×${item.quantity}` : '';
      const upgSuffix = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
      const tagLabel = item.kind === 'tool' ? 'Tool • Belt' : r.label;
      const tpl = ITEM_TEMPLATES[item.templateId];
      const slotRole = item.kind === 'consumable' ? getConsumableQuickSlotRole(item.templateId) : null;
      const canBindQ = slotRole === 'food_hp';
      const canBindE = slotRole === 'mp_potion';
      const isBoundQ = canBindQ && slotQ === item.templateId;
      const isBoundE = canBindE && slotE === item.templateId;
      const boundCardCls = isBoundQ ? ' is-quick-bound-q' : isBoundE ? ' is-quick-bound-e' : '';
      const quickBoundPill = isBoundQ
        ? '<span class="quick-bound-pill is-q">Q · Quickbar</span>'
        : isBoundE
          ? '<span class="quick-bound-pill is-e">E · Quickbar</span>'
          : '';
      const consumableUseLabel =
        tpl?.icon === 'food'
          ? 'Eat'
          : tpl?.icon === 'elixir' || slotRole === 'mp_potion' || tpl?.icon === 'hp_pot' || tpl?.icon === 'potion_hp'
            ? 'Drink'
            : 'Use';
      const bagBuffPill =
        slotRole === 'inventory_only' && (tpl?.icon === 'elixir' || tpl?.foodBuff)
          ? '<span class="item-rarity-pill" style="color:#86efac;">Bag Buff</span>'
          : '';
      const reqStats = item.reqStats ?? tpl?.reqStats;
      const equipCheck = checkItemEquipRequirements(player, item);
      const reqStatMetLine =
        equipCheck.ok && item.kind === 'equipment' && reqStats
          ? `<div class="item-req-line met">Req: ${CORE_STAT_KEYS.filter((k) => (reqStats[k] ?? 0) > 0)
              .map((k) => `${reqStats[k]} ${CORE_STAT_META[k].label}`)
              .join(' • ')} ✓</div>`
          : '';
      const reqLine = !equipCheck.ok
        ? equipCheck.reasons.map((reason) => `<div class="item-req-line unmet">! ${esc(reason)}</div>`).join('')
        : reqStatMetLine;
      const sid = item.setId ?? tpl?.setId;
      const setBadge = sid ? `<span class="set-tag-pill" style="color:${SET_BONUS_DEFS[sid].color}">${esc(SET_BONUS_DEFS[sid].name)} Set</span>` : '';
      const scrollBadge = getItemScrollBadge(item);
      const compareHtml =
        item.kind === 'equipment' && item.slot ? renderEquipCompareHtml(player, eff, item.slot, false) : '';
      const isEquippable = equipCheck.isEquippable;
      return `
        <div class="item-card item-card-with-sprite${boundCardCls}${item.locked ? ' item-card-locked' : ''}" data-bag-card-id="${item.id}" style="border-color: ${r.color}44">
          ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, viewerClassId: player.classId })}
          <div class="item-card-content">
            <div class="item-card-top">
              <span class="item-name" style="color: ${r.color}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : ''}${esc(item.name)}${upgSuffix}${qtySuffix}</span>
              <span class="item-card-pills">
                ${quickBoundPill}
                ${renderItemClassBadge(item, player)}
                <span class="item-rarity-pill" style="color: ${r.color}">${tagLabel}</span>
                ${bagBuffPill}
              </span>
            </div>
            <div class="item-stats-line">${statLine}</div>
            ${compareHtml}
            ${renderLegendaryAspectCallout(item)}
            ${reqLine}
            ${scrollBadge || setBadge ? `<div class="item-meta-pills">${scrollBadge}${setBadge}</div>` : ''}
            <div class="item-actions">
              ${(() => {
                const pKind = getPackablePouchForBagItem(item);
                return pKind
                  ? `<button type="button" class="btn-primary bank-btn-emerald" data-pack-bag-item="${pKind}:${item.id}">To ${esc(RESOURCE_POUCH_META[pKind].shortName)}</button>`
                  : '';
              })()}
              ${getToolBeltSlotForTemplate(item.templateId) ? `<button type="button" class="btn-primary bank-btn-emerald" data-stow-tool="${item.id}">To Tool Belt</button>` : ''}
              ${isEquippable ? `<button type="button" class="btn-secondary${equipCheck.ok ? '' : ' is-equip-blocked'}" data-equip="${item.id}">Equip</button>` : ''}
              ${item.kind === 'consumable' ? `<button type="button" class="btn-secondary" data-use="${item.id}">${consumableUseLabel}</button>` : ''}
              ${
                canBindQ
                  ? `<button type="button" class="btn-secondary btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-bind-quick="0:${item.templateId}">${isBoundQ ? 'Unbind (Q)' : 'Bind Food (Q)'}</button>`
                  : ''
              }
              ${
                canBindE
                  ? `<button type="button" class="btn-secondary btn-bind-slot${isBoundE ? ' is-bound' : ''}" data-bind-quick="1:${item.templateId}">${isBoundE ? 'Unbind (E)' : 'Bind MP (E)'}</button>`
                  : ''
              }
              <button type="button" class="btn-secondary btn-lock-item${item.locked ? ' is-locked' : ''}" data-toggle-lock="${item.id}" title="${item.locked ? 'Unlock item' : 'Lock item to prevent selling, trading & dropping'}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} Locked` : `${pixelIconHtml('unlock', 'px-icon-xs')} Lock`}</button>
              ${(() => {
                const isQuest = item.kind === 'quest' || tpl?.kind === 'quest';
                if (isQuest) return '';
                const title = item.locked
                  ? 'Locked — unlock item before dropping'
                  : 'Drop onto the ground (disappears in 1 min)';
                if (item.quantity > 1) {
                  return `<button type="button" class="btn-secondary btn-drop-item" data-drop-item="${item.id}:1"${item.locked ? ' disabled' : ''} title="${title}">Drop ×1</button>
                    <button type="button" class="btn-secondary btn-drop-item" data-drop-item="${item.id}:${item.quantity}"${item.locked ? ' disabled' : ''} title="${title}">Drop All</button>`;
                }
                return `<button type="button" class="btn-secondary btn-drop-item" data-drop-item="${item.id}:1"${item.locked ? ' disabled' : ''} title="${title}">Drop</button>`;
              })()}
            </div>
          </div>
        </div>`;
    };

    const qRealItems = visibleBagItems.filter((it) => it.kind === 'consumable' && slotQ && it.templateId === slotQ);
    const eRealItems = visibleBagItems.filter((it) => it.kind === 'consumable' && slotE && it.templateId === slotE);
    const otherRealItems = visibleBagItems.filter((it) => !qRealItems.includes(it) && !eRealItems.includes(it));

    const orderedCardsList: string[] = [
      ...(qRealItems.length > 0 ? qRealItems.map(renderRealCardHtml) : ghostQ ? [renderGhostCardHtml(0, ghostQ)] : []),
      ...(eRealItems.length > 0 ? eRealItems.map(renderRealCardHtml) : ghostE ? [renderGhostCardHtml(1, ghostE)] : []),
      ...otherRealItems.map(renderRealCardHtml)
    ];

    const bagCards =
      player.inventory.length === 0 && orderedCardsList.length === 0
        ? '<p style="color: var(--ink-muted); font-size: 0.82rem;">Your bag is empty. Hunt monsters, fish at Mirrorlake Shores, or chop timber in Whisperwood Grove!</p>'
        : orderedCardsList.length === 0
          ? '<p style="color: var(--ink-muted); font-size: 0.82rem;">No backpack items match the current search or rarity filter.</p>'
          : orderedCardsList.join('');

    container.innerHTML = `
      ${bagInventoryTabsHtml}
      <div class="bag-toolbar-row">
        ${renderBagSortToolbarHtml(player, bagQuestBtnHtml)}
        <div class="bag-toolbar-right">
          <span class="gold-pill">${player.gold}g</span>
          <button
            type="button"
            id="btn-bag-search-toggle"
            class="bag-search-toggle-btn${showSearchDrawer ? ' is-active' : ''}"
            title="${showSearchDrawer ? 'Hide search & filter' : 'Search or filter bag'}"
            aria-label="Search Backpack"
            aria-expanded="${showSearchDrawer ? 'true' : 'false'}"
          >
            ${searchIconSvg}${hasBagFilter ? '<span class="bag-search-toggle-dot" aria-hidden="true"></span>' : ''}
          </button>
        </div>
      </div>
      ${bagFilterBarHtml}
      <div style="display:flex; flex-direction:column; gap:7px;">${bagCards}</div>
    `;
    bindEquipTooltipScrollDismiss(container, 'inventory');
  }

  bindBagSubTabButtons();

  container.querySelector<HTMLButtonElement>('#btn-bag-search-toggle')?.addEventListener('click', () => {
    const currentlyOpen = modalUiState.bagSearchOpen || Boolean(modalUiState.bagSearchQuery.trim() || modalUiState.bagRarityFilter !== 'all');
    if (currentlyOpen) {
      modalUiState.bagSearchOpen = false;
      modalUiState.bagSearchQuery = '';
      modalUiState.bagRarityFilter = 'all';
    } else {
      modalUiState.bagSearchOpen = true;
    }
    dismissEquipTooltip('inventory');
    renderBag(container, ctx);
    if (modalUiState.bagSearchOpen) {
      container.querySelector<HTMLInputElement>('#bag-search-input')?.focus();
    }
  });
  const bagSearchEl = container.querySelector<HTMLInputElement>('#bag-search-input');
  bagSearchEl?.addEventListener('input', () => {
    const start = bagSearchEl.selectionStart ?? bagSearchEl.value.length;
    modalUiState.bagSearchQuery = bagSearchEl.value;
    dismissEquipTooltip('inventory');
    renderBag(container, ctx);
    const nextInput = container.querySelector<HTMLInputElement>('#bag-search-input');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(start, start);
    }
  });
  container.querySelector<HTMLButtonElement>('#btn-bag-search-clear')?.addEventListener('click', () => {
    modalUiState.bagSearchQuery = '';
    dismissEquipTooltip('inventory');
    renderBag(container, ctx);
  });
  container.querySelectorAll<HTMLButtonElement>('[data-bag-rarity-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rf = btn.dataset.bagRarityFilter as 'all' | 'uncommon' | 'rare' | 'epic' | undefined;
      if (!rf) return;
      modalUiState.bagRarityFilter = rf;
      dismissEquipTooltip('inventory');
      renderBag(container, ctx);
    });
  });

  bindBagSortButton(container, ctx);
  container.querySelectorAll<HTMLButtonElement>('[data-pack-bag-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [pKind, id] = btn.dataset.packBagItem!.split(':');
      ctx.send({ type: 'pouch_pack_from_bag', pouch: pKind as ResourcePouchKind, itemId: id });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-stow-tool]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'tool_belt_stow', itemId: btn.dataset.stowTool! }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-toggle-lock]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'toggle_lock_item', itemId: btn.dataset.toggleLock! }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-drop-item]').forEach((btn) => {
    let confirmTimer: number | null = null;
    const origLabel = btn.textContent ?? 'Drop';
    btn.addEventListener('click', () => {
      const [id, qStr] = btn.dataset.dropItem!.split(':');
      const dropQty = Number(qStr) || 1;
      const targetItem = player.inventory.find((i) => i.id === id);
      const needsConfirm =
        targetItem &&
        (targetItem.rarity === 'rare' ||
          targetItem.rarity === 'epic' ||
          targetItem.rarity === 'mythic' ||
          targetItem.upgradeLevel > 0);
      if (needsConfirm && btn.dataset.dropConfirmed !== '1') {
        btn.dataset.dropConfirmed = '1';
        btn.classList.add('is-confirming');
        btn.textContent = 'Confirm?';
        if (confirmTimer !== null) window.clearTimeout(confirmTimer);
        confirmTimer = window.setTimeout(() => {
          delete btn.dataset.dropConfirmed;
          btn.classList.remove('is-confirming');
          btn.textContent = origLabel;
        }, 3500);
        return;
      }
      if (confirmTimer !== null) window.clearTimeout(confirmTimer);
      ctx.send({ type: 'drop_item', itemId: id, quantity: dropQty });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-equip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.equip!;
      const targetItem = player.inventory.find((i) => i.id === targetId);
      if (targetItem) {
        const check = checkItemEquipRequirements(player, targetItem);
        if (!check.ok) {
          showEquipErrorPopup(targetItem, check.reasons);
          return;
        }
      }
      ctx.send({ type: 'equip_item', itemId: targetId });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-use]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'use_item', itemId: btn.dataset.use! }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-bind-quick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [slotIdxStr, tplId] = btn.dataset.bindQuick!.split(':');
      const idx = Number(slotIdxStr);
      if (idx === 0 || idx === 1) {
        const next = toggleQuickConsumableSlot(getQuickConsumableSlots(player), idx, tplId);
        ctx.send({ type: 'set_quick_consumables', slots: next });
      }
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-unbind-quick]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const idx = Number(btn.dataset.unbindQuick);
      if (idx === 0 || idx === 1) {
        const next = toggleQuickConsumableSlot(getQuickConsumableSlots(player), idx, '');
        ctx.send({ type: 'set_quick_consumables', slots: next });
        dismissEquipTooltip('inventory');
      }
    });
  });
}

function renderForge(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone } = ctx;
  const allGear: Array<{ item: ItemInstance; equipped: boolean }> = [];
  for (const eq of Object.values(player.equipment)) {
    if (eq) allGear.push({ item: eq, equipped: true });
  }
  for (const inv of player.inventory) {
    if (inv.kind === 'equipment') allGear.push({ item: inv, equipped: false });
  }

  const stones = player.inventory.find((i) => i.templateId === 'starlight_stone')?.quantity ?? 0;
  const charms = player.inventory.find((i) => i.templateId === 'safe_charm')?.quantity ?? 0;

  const selected = allGear.find((g) => g.item.id === ctx.selectedForgeItemId)?.item ?? allGear[0]?.item ?? null;
  const tier = selected ? getUpgradeTier(selected.upgradeLevel) : null;

  const resultBanner = ctx.lastUpgradeResult
    ? `<div class="forge-result ${ctx.lastUpgradeResult.success ? 'ok' : 'fail'}">${esc(ctx.lastUpgradeResult.message)}</div>`
    : '';
  const scrollBanner = ctx.lastScrollResult
    ? `<div class="forge-result ${ctx.lastScrollResult.success ? 'ok' : 'fail'}">${esc(ctx.lastScrollResult.message)}</div>`
    : '';

  let forgeDetail = '<p style="color:var(--ink-muted); font-size:0.84rem;">No equipment found to upgrade.</p>';
  let scrollDetail = '';
  if (selected) {
    const r = RARITY_TABLE[selected.rarity];
    const currentStats = getEffectiveItemStats(selected);
    const nextPreview = tier
      ? getEffectiveItemStats({ ...selected, upgradeLevel: selected.upgradeLevel + 1 })
      : currentStats;
    const itemTpl = ITEM_TEMPLATES[selected.templateId];
    const slotsLeft =
      typeof selected.scrollSlotsRemaining === 'number'
        ? selected.scrollSlotsRemaining
        : itemTpl
          ? getDefaultScrollSlots(itemTpl)
          : 5;
    const scrollPassedCount = selected.scrollSuccesses ?? 0;

    const canAfford = tier !== null && player.gold >= tier.goldCost && stones >= tier.stoneCost;
    forgeDetail = `
      <div class="forge-panel">
        <div class="item-card-with-sprite" style="align-items:center;">
          ${renderItemIconTile(selected.templateId, selected.rarity, { upgradeLevel: selected.upgradeLevel, compact: compactPhone, viewerClassId: player.classId })}
          <div class="item-card-content">
            <div class="item-card-top">
              <span class="item-name" style="color:${r.color}; font-size:${compactPhone ? '0.84rem' : '0.95rem'};">
                ${esc(selected.name)} +${selected.upgradeLevel} ${tier ? `→ +${tier.targetLevel}` : '(MAX)'}
              </span>
              <span class="item-card-pills">
                ${renderItemClassBadge(selected, player)}
                <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
              </span>
            </div>
            <div class="item-stats-line"><strong>Current:</strong> ${formatStats(currentStats)}</div>
            ${tier ? `<div class="item-stats-line" style="color:#8ae69a;"><strong>Next (+${tier.targetLevel}):</strong> ${formatStats(nextPreview)}</div>` : ''}
            ${selected.slot && player.equipment[selected.slot]?.id !== selected.id ? renderEquipCompareHtml(player, currentStats, selected.slot, compactPhone) : ''}
            ${renderLegendaryAspectCallout(selected, compactPhone)}
            <div class="item-meta-pills" style="margin-top:3px;">
              <span class="scroll-slot-pill">Scroll Slots Left: ${slotsLeft}${scrollPassedCount > 0 ? ` • Passed ×${scrollPassedCount}` : ''}</span>
              ${
                selected.imbuedRune
                  ? `<span class="rune-imbue-pill" style="border-color:${selected.imbuedRune.color}; color:${selected.imbuedRune.color};">◆ ${esc(selected.imbuedRune.name)} (${formatStats(selected.imbuedRune.stats)})</span>`
                  : ''
              }
            </div>
          </div>
        </div>
        ${
          tier
            ? `
          <div class="forge-odds-row">
            <div class="stat-box"><span>SUCCESS</span><strong>${Math.round(tier.successRate * 100)}%</strong></div>
            <div class="stat-box"><span>GOLD</span><strong>${tier.goldCost}g</strong></div>
            <div class="stat-box"><span>STONES</span><strong>${tier.stoneCost} / ${stones}</strong></div>
          </div>
          ${
            tier.downgradeOnFail
              ? `<label class="forge-checkbox">
                  <input id="forge-charm-toggle" type="checkbox" ${ctx.useSafeCharm ? 'checked' : ''} ${charms < 1 ? 'disabled' : ''} />
                  Use Warding Charm (${charms} owned)
                </label>`
              : `<div style="font-size:0.72rem; color:#8ce09b;">Safe tier (+1 to +4): Failure will NOT downgrade.</div>`
          }
          <button id="btn-forge-upgrade" type="button" class="btn-primary" ${canAfford ? '' : 'disabled'}>
            Temper to +${tier.targetLevel}
          </button>`
            : `<div style="color:var(--gold-bright); font-weight:700;">Max Enhancement (+${MAX_UPGRADE_LEVEL}) Achieved!</div>`
        }
        ${(() => {
          const isEquipped = selected.slot ? player.equipment[selected.slot]?.id === selected.id : false;
          const canReforgeRarity = selected.rarity === 'rare' || selected.rarity === 'epic' || selected.rarity === 'mythic';
          const canAffordReforge = canReforgeRarity && player.gold >= FORGE_REFORGE_GOLD_COST && stones >= 1;
          const salvageYield = !isEquipped ? getEquipmentSalvageYield(selected) : null;
          const canSalvage = Boolean(salvageYield && !selected.locked);
          const isSalvageArmed = forgeSalvageConfirmItemId === selected.id;
          const rcLv = player.skills?.runecrafting?.level ?? 1;
          const runeButtons = Object.values(RUNE_IMBUE_DEFS)
            .map((def) => {
              const owned = player.inventory.find((i) => i.templateId === def.templateId)?.quantity ?? 0;
              const ok = owned > 0 && rcLv >= def.reqRunecraftingLevel && player.gold >= FORGE_IMBUE_GOLD_COST;
              return `<button type="button" class="btn-secondary btn-xs" data-forge-imbue="${def.templateId}" ${ok ? '' : 'disabled'} title="${esc(def.summary)} • Requires Enchanting Lv.${def.reqRunecraftingLevel} & ${FORGE_IMBUE_GOLD_COST}g">
                ◆ ${esc(def.name)} (×${owned})
              </button>`;
            })
            .join('');
          const salvageSummary = salvageYield
            ? `+${salvageYield.stones} Stone${salvageYield.stones === 1 ? '' : 's'}, +${salvageYield.essence} Essence, +${salvageYield.gold}g`
            : isEquipped
              ? 'Unequip to salvage Rare+ gear'
              : 'Requires Rare, Epic, or Mythic gear';
          return `
            <div style="border-top:1px solid rgba(255,215,130,0.16); padding-top:8px; margin-top:8px;">
              <div style="font-size:0.7rem; font-weight:700; color:var(--gold-bright); margin-bottom:4px;">Skilling Gear Craft — Reforge, Rune Imbue &amp; Salvage</div>
              <div class="forge-endgame-row">
                <button type="button" class="btn-secondary btn-xs" id="btn-forge-reforge" ${canAffordReforge ? '' : 'disabled'} title="Reroll Rare+ bonus affixes safely for 1 Stone + ${FORGE_REFORGE_GOLD_COST}g (+35 Smithing XP)">
                  ${pixelIconHtml('hammer', 'px-icon-xs')} Reforge (${FORGE_REFORGE_GOLD_COST}g + 1 Stone)
                </button>
                <button type="button" class="${isSalvageArmed ? 'btn-danger' : 'btn-secondary'} btn-xs" id="btn-forge-salvage" ${canSalvage ? '' : 'disabled'} title="${esc(salvageSummary)}${selected.locked ? ' (Unlock item first)' : ''}">
                  ${pixelIconHtml('sparkle', 'px-icon-xs')} ${
                    selected.locked
                      ? 'Locked (Salvage)'
                      : isSalvageArmed && salvageYield
                        ? `Confirm Salvage (${salvageYield.stones}S / ${salvageYield.essence}E / ${salvageYield.gold}g)`
                        : salvageYield
                          ? `Salvage (+${salvageYield.stones} Stone, +${salvageYield.essence} Essence)`
                          : 'Salvage (Rare+ Bag Gear)'
                  }
                </button>
                ${runeButtons}
              </div>
              <div style="font-size:0.65rem; color:var(--ink-muted); margin-top:4px;">
                ${canReforgeRarity ? 'Reforge rerolls bonus stats safely.' : 'Reforge & Salvage require Rare+ gear.'} ${esc(salvageSummary)}. Rune Imbues cost ${FORGE_IMBUE_GOLD_COST}g + 1 Rune (RC Lv.3/5/8).
              </div>
            </div>`;
        })()}
      </div>`;

    const openForgeScrollTooltip = (sid: string, anchorEl: HTMLElement): void => {
      const stpl = ITEM_TEMPLATES[sid];
      const spec = stpl?.scrollSpec;
      if (!stpl || !spec) return;
      const owned = player.inventory.find((i) => i.templateId === sid)?.quantity ?? 0;
      const compatible = !spec.targetSlots || (selected.slot ? spec.targetSlots.includes(selected.slot) : false);
      const canApply = compatible && slotsLeft > 0 && owned > 0;
      const sr = RARITY_TABLE[stpl.defaultRarity ?? 'common'];
      modalUiState.inspectedForgeScrollId = sid;
      const html = `
        <div class="equip-tooltip-head">
          ${renderItemIconTile(stpl.id, stpl.defaultRarity ?? 'common', { quantity: owned > 0 ? owned : undefined, compact: true })}
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${sr.color}">${esc(stpl.name)}</strong>
              <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              <span class="item-rarity-pill">${Math.round(spec.successRate * 100)}% Success</span>
              <span class="item-rarity-pill">Owned ×${owned}</span>
            </div>
          </div>
        </div>
        <div class="equip-tooltip-stats">${formatStats(spec.stats)}${spec.destroyOnFailChance ? ` • ${pixelIconHtml('warning', 'px-icon-xs')} 50% Boom on fail` : ''}</div>
        ${!compatible ? `<div style="font-size:0.68rem; color:#fca5a5;">Only for ${spec.targetSlots?.join('/')}</div>` : ''}
        ${slotsLeft <= 0 ? `<div style="font-size:0.68rem; color:#fca5a5;">No scroll slots left on this item.</div>` : ''}
        <div class="equip-tooltip-actions">
          <button type="button" class="btn-primary btn-xs" data-tt-apply-scroll="${stpl.id}" ${canApply ? '' : 'disabled'}>
            Apply Scroll
          </button>
        </div>`;
      mountAnchoredTooltip({
        owner: 'forge',
        key: `forge-scroll:${sid}`,
        anchorEl,
        html,
        borderColor: sr.color,
        preferredSide: 'right',
        ariaLabel: stpl.name,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('forge');
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-apply-scroll]')?.addEventListener('click', () => {
            const charmEl = container.querySelector<HTMLInputElement>('#scroll-charm-toggle');
            ctx.send({
              type: 'apply_scroll',
              itemId: selected.id,
              scrollTemplateId: sid,
              useSafeCharm: Boolean(charmEl?.checked ?? ctx.useSafeCharm)
            });
          });
        }
      });
    };

    if (compactPhone) {
      const scrollTiles = SCROLL_TEMPLATE_IDS.map((sid) => {
        const stpl = ITEM_TEMPLATES[sid];
        const spec = stpl?.scrollSpec;
        if (!stpl || !spec) return '';
        const owned = player.inventory.find((i) => i.templateId === sid)?.quantity ?? 0;
        const compatible = !spec.targetSlots || (selected.slot ? spec.targetSlots.includes(selected.slot) : false);
        const sr = RARITY_TABLE[stpl.defaultRarity ?? 'common'];
        const isSel = modalUiState.activeEquipTooltipOwner === 'forge' && modalUiState.inspectedForgeScrollId === sid;
        return `
          <button
            type="button"
            class="compact-icon-tile${isSel ? ' is-selected' : ''}${!compatible || owned === 0 ? ' is-dimmed' : ''}"
            data-inspect-scroll="${sid}"
            data-tt-anchor="1"
            data-tt-owner="forge"
            data-base-border-color="${sr.color}"
            style="border-color:${isSel ? '#ffe07d' : sr.color};"
            title="${esc(stpl.name)}"
          >
            <img src="${getItemSpriteDataUrl(stpl.id)}" alt="" class="item-sprite-img" draggable="false" />
            <span class="compact-tile-upg">${Math.round(spec.successRate * 100)}%</span>
            <span class="compact-tile-qty">×${owned}</span>
          </button>`;
      }).join('');

      scrollDetail = `
        <div class="forge-panel scroll-slotting-panel">
          <div class="quick-slots-head">
            <span class="section-heading" style="margin:0;">Scroll Slotting (${slotsLeft} Left)</span>
            <span class="quick-slots-hint">Tap scroll to apply</span>
          </div>
          ${
            charms > 0
              ? `<label class="forge-checkbox">
                  <input id="scroll-charm-toggle" type="checkbox" ${ctx.useSafeCharm ? 'checked' : ''} />
                  Protect Dark Scrolls w/ Charm (${charms})
                </label>`
              : ''
          }
          <div class="compact-icon-grid">${scrollTiles}</div>
        </div>`;
    } else {
      const scrollCards = SCROLL_TEMPLATE_IDS.map((sid) => {
        const stpl = ITEM_TEMPLATES[sid];
        const spec = stpl?.scrollSpec;
        if (!stpl || !spec) return '';
        const owned = player.inventory.find((i) => i.templateId === sid)?.quantity ?? 0;
        const compatible = !spec.targetSlots || (selected.slot ? spec.targetSlots.includes(selected.slot) : false);
        const canApply = compatible && slotsLeft > 0 && owned > 0;
        const sr = RARITY_TABLE[stpl.defaultRarity ?? 'common'];
        return `
          <div class="scroll-apply-card${!compatible ? ' scroll-incompatible' : ''}" style="border-color:${sr.color}44;">
            ${renderItemIconTile(stpl.id, stpl.defaultRarity ?? 'common', { quantity: owned > 0 ? owned : undefined, compact: true })}
            <div class="scroll-apply-body">
              <div class="item-card-top">
                <strong style="color:${sr.color}; font-size:0.77rem;">${esc(stpl.name)}</strong>
                <span class="item-rarity-pill">${Math.round(spec.successRate * 100)}% • ×${owned}</span>
              </div>
              <div class="item-stats-line">${formatStats(spec.stats)}${spec.destroyOnFailChance ? ` • ${pixelIconHtml('warning', 'px-icon-xs')} 50% Boom on fail` : ''}</div>
              ${!compatible ? `<div style="font-size:0.67rem; color:#fca5a5;">Only for ${spec.targetSlots?.join('/')}</div>` : ''}
            </div>
            <button type="button" class="btn-secondary btn-xs" data-apply-scroll="${sid}" ${canApply ? '' : 'disabled'}>
              Apply
            </button>
          </div>`;
      }).join('');

      scrollDetail = `
        <div class="forge-panel scroll-slotting-panel">
          <div class="quick-slots-head">
            <span class="section-heading" style="margin:0;">Scroll Slotting (${slotsLeft} Slots Remaining)</span>
            <span class="quick-slots-hint">Buy scrolls at Quartermaster or loot bosses</span>
          </div>
          ${
            charms > 0
              ? `<label class="forge-checkbox">
                  <input id="scroll-charm-toggle" type="checkbox" ${ctx.useSafeCharm ? 'checked' : ''} />
                  Protect Dark Chaos Scrolls with Warding Charm (${charms} owned)
                </label>`
              : ''
          }
          <div class="scroll-apply-grid">${scrollCards}</div>
        </div>`;
    }

    // Store reference on container dataset via closure helper below
    (container as HTMLElement & { __openForgeScrollTooltip?: (sid: string, el: HTMLElement) => void }).__openForgeScrollTooltip =
      openForgeScrollTooltip;
  }

  const gearPickerHtml = `
    <div>
      <h3 class="section-heading">${compactPhone ? `Pick Gear (${allGear.length})` : `Select Equipment (${allGear.length})`}</h3>
      <div class="compact-icon-grid">
        ${allGear
          .map(({ item, equipped }) => {
            const r = RARITY_TABLE[item.rarity];
            const active = selected?.id === item.id;
            return `
              <button
                type="button"
                class="compact-icon-tile${active ? ' is-selected' : ''}"
                data-pick-forge="${item.id}"
                style="border-color:${active ? '#ffe07d' : r.color};"
                title="${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}${equipped ? ' (Equipped)' : ' (Bag)'}"
              >
                <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                ${equipped ? '<span class="compact-tile-key">EQ</span>' : ''}
                ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
                ${renderItemClassCornerPip(item, player.classId, 'is-br')}
              </button>`;
          })
          .join('')}
      </div>
    </div>`;

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; font-size:0.76rem; color:var(--ink-muted);">
      <span>Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></span>
      <span>Stones: <strong style="color:#6fe6ff">${stones}</strong></span>
      <span>Charms: <strong style="color:#8ae69a">${charms}</strong></span>
    </div>
    ${resultBanner}
    ${scrollBanner}
    ${gearPickerHtml}
    ${forgeDetail}
    ${scrollDetail}
  `;

  bindEquipTooltipScrollDismiss(container, 'forge');

  const charmCheckbox = container.querySelector<HTMLInputElement>('#forge-charm-toggle');
  const scrollCharmCheckbox = container.querySelector<HTMLInputElement>('#scroll-charm-toggle');
  charmCheckbox?.addEventListener('change', () => ctx.onToggleSafeCharm(charmCheckbox.checked));
  scrollCharmCheckbox?.addEventListener('change', () => ctx.onToggleSafeCharm(scrollCharmCheckbox.checked));

  container.querySelector('#btn-forge-upgrade')?.addEventListener('click', () => {
    if (!selected) return;
    ctx.send({
      type: 'upgrade_item',
      itemId: selected.id,
      useSafeCharm: Boolean(charmCheckbox?.checked ?? ctx.useSafeCharm)
    });
  });

  container.querySelector('#btn-forge-reforge')?.addEventListener('click', () => {
    if (!selected) return;
    forgeSalvageConfirmItemId = null;
    ctx.send({ type: 'forge_reforge_item', itemId: selected.id });
  });

  container.querySelector('#btn-forge-salvage')?.addEventListener('click', () => {
    if (!selected) return;
    if (forgeSalvageConfirmItemId !== selected.id) {
      forgeSalvageConfirmItemId = selected.id;
      renderForge(container, ctx);
      return;
    }
    forgeSalvageConfirmItemId = null;
    ctx.send({ type: 'forge_salvage_item', itemId: selected.id });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-forge-imbue]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!selected) return;
      forgeSalvageConfirmItemId = null;
      const runeTemplateId = btn.dataset.forgeImbue;
      if (!runeTemplateId) return;
      ctx.send({ type: 'forge_imbue_rune', itemId: selected.id, runeTemplateId });
    });
  });

  const openScrollTt = (
    container as HTMLElement & { __openForgeScrollTooltip?: (sid: string, el: HTMLElement) => void }
  ).__openForgeScrollTooltip;

  container.querySelectorAll<HTMLButtonElement>('[data-inspect-scroll]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.inspectScroll!;
      if (modalUiState.activeEquipTooltipOwner === 'forge' && modalUiState.activeEquipTooltipKey === `forge-scroll:${sid}`) {
        dismissEquipTooltip('forge');
      } else {
        openScrollTt?.(sid, btn);
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-apply-scroll]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!selected) return;
      const scrollId = btn.dataset.applyScroll;
      if (!scrollId) return;
      ctx.send({
        type: 'apply_scroll',
        itemId: selected.id,
        scrollTemplateId: scrollId,
        useSafeCharm: Boolean(scrollCharmCheckbox?.checked ?? ctx.useSafeCharm)
      });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pick-forge]').forEach((btn) => {
    btn.addEventListener('click', () => {
      forgeSalvageConfirmItemId = null;
      dismissEquipTooltip('forge');
      ctx.onSelectForgeItem(btn.dataset.pickForge!);
    });
  });

  if (compactPhone && modalUiState.activeEquipTooltipOwner === 'forge' && modalUiState.inspectedForgeScrollId && openScrollTt) {
    const anchor = container.querySelector<HTMLButtonElement>(`[data-inspect-scroll="${modalUiState.inspectedForgeScrollId}"]`);
    if (anchor) {
      openScrollTt(modalUiState.inspectedForgeScrollId, anchor);
    } else {
      dismissEquipTooltip('forge');
    }
  }
}

const JOB_INSTRUCTOR_INFO: Record<ClassId, { npcId: string; name: string; shortName: string; hall: string }> = {
  knight: {
    npcId: 'npc_instructor_knight',
    name: 'Sir Gareth (Knight Master)',
    shortName: 'Sir Gareth',
    hall: 'Knight Fortress'
  },
  wizard: {
    npcId: 'npc_instructor_wizard',
    name: 'Archmage Selene (Wizard Master)',
    shortName: 'Archmage Selene',
    hall: 'Arcane Tower'
  },
  ranger: {
    npcId: 'npc_instructor_ranger',
    name: 'Huntmaster Cael (Bowman Master)',
    shortName: 'Huntmaster Cael',
    hall: 'Archery Tower'
  }
};

const TREE_TIER_LOCK_SVG =
  '<span class="ability-tree-tier-lock-icon" aria-hidden="true"><svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="7.2" width="9" height="6.8" rx="1.5"/><path d="M5.5 7.2V5.2a2.5 2.5 0 0 1 5 0v2"/></svg></span>';

function renderSpells(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone, abilitiesTab } = ctx;
  const cls = CLASS_DEFS[player.classId];
  const instructor = JOB_INSTRUCTOR_INFO[player.classId];
  const jobTier = getPlayerJobTier(player);
  const subDef = player.subClass ? SUBCLASS_DEFS[player.subClass] : null;
  const unspentSp = Math.max(0, Math.floor(player.unspentSp ?? 0));

  const tabsHtml = `
    <div class="talents-tabs" role="tablist" aria-label="Abilities Tabs">
      <button type="button" role="tab" class="talents-tab-btn${abilitiesTab === 'bars' ? ' active' : ''}" data-abilities-tab="bars" id="tab-abilities-bars">
        Action Bars
      </button>
      <button type="button" role="tab" class="talents-tab-btn${abilitiesTab === 'tree' ? ' active' : ''}" data-abilities-tab="tree" id="tab-abilities-tree">
        Skill Tree${unspentSp > 0 ? ` <span class="tab-badge">${unspentSp}</span>` : ''}
      </button>
    </div>
  `;

  if (abilitiesTab === 'tree') {
    renderAbilityTreeView(container, ctx, tabsHtml);
    return;
  }

  if (modalUiState.activeEquipTooltipOwner === 'spells' && modalUiState.activeEquipTooltipKey?.startsWith('tree-node:')) {
    dismissEquipTooltip('spells');
  }

  const beginnerSpells = getBeginnerSpells();
  const firstJobSpells = getFirstJobSpellsForClass(player.classId);
  const secondJobSpells = getSecondJobSpellsForClass(player.classId, player.subClass);
  const thirdDef = player.thirdJob
    ? THIRD_JOB_DEFS[player.thirdJob]
    : getThirdJobForSubClass(player.subClass);
  const thirdJobSpells = getThirdJobSpellsForClass(player.classId, thirdDef?.id ?? player.thirdJob);
  const mirrorTrialCleared = Boolean(
    player.questFlags?.third_job_mirror_cleared ||
      (player.subClass && player.questFlags?.[`third_job_mirror_cleared_${player.subClass}`])
  );
  const allVisibleSpells: SpellDef[] = [
    ...beginnerSpells,
    ...firstJobSpells,
    ...secondJobSpells,
    ...thirdJobSpells
  ];
  const equippedBasic = getEquippedBasicAttack(player);
  const equippedMainSpell = getEquippedMainSpell(player);
  const effectiveBasic = getEffectiveBasicAttack(player);
  const effectiveMainSpell = getEffectiveMainSpell(player);
  const activeMainId = equippedMainSpell ? equippedMainSpell.id : equippedBasic.id;
  const activeMainVis = effectiveMainSpell
    ? getAbilityVisual(effectiveMainSpell.id) ?? getBasicAttackVisual(effectiveBasic.id)
    : getBasicAttackVisual(effectiveBasic.id);
  const activeMainName = effectiveMainSpell ? effectiveMainSpell.name : effectiveBasic.name;
  const classBasicAttacks = getBasicAttacksForClass(player.classId, player.subClass);

  const bars = getPlayerActionBars(player);
  const activeBarIdx = Math.max(0, Math.min(bars.length - 1, player.activeActionBar ?? 0));
  const selBar = Math.max(0, Math.min(bars.length - 1, ctx.selectedActionBarIdx));
  const selSlot = Math.max(0, Math.min(ACTION_BAR_SLOTS - 1, ctx.selectedActionSlotIdx));
  const selectingMain = Boolean(modalUiState.selectingMainAttackSlot);
  const currentEntry = bars[selBar]?.[selSlot] ?? '';

  const getSpellLockReason = (sp: SpellDef): string => {
    const tier =
      sp.jobTier ?? (sp.classId === 'beginner' ? 0 : sp.requiredThirdJob ? 3 : sp.requiredSubClass ? 2 : 1);
    if (tier === 1 && jobTier < 1) {
      return `1st Job (${cls.name}) • Lv.${sp.unlockLevel}`;
    }
    if (tier === 2 && !player.subClass) {
      return `2nd Job • Lv.${SUBCLASS_UNLOCK_LEVEL}`;
    }
    if (tier === 3 && !player.thirdJob) {
      return `3rd Job Awakening • Lv.${THIRD_JOB_UNLOCK_LEVEL}`;
    }
    if (sp.requiredThirdJob && sp.requiredThirdJob !== player.thirdJob) {
      return `${THIRD_JOB_DEFS[sp.requiredThirdJob].name} 3rd Job`;
    }
    if (sp.requiredSubClass && sp.requiredSubClass !== player.subClass) {
      return `${SUBCLASS_DEFS[sp.requiredSubClass].name} 2nd Job`;
    }
    return `Unlocks Lv.${sp.unlockLevel}`;
  };

  const getBasicLockReason = (atk: BasicAttackDef): string => {
    if (atk.jobTier === 1 && jobTier < 1) {
      return `1st Job (${cls.name}) • Lv.${atk.unlockLevel}`;
    }
    if (atk.jobTier === 2 && !player.subClass) {
      return `2nd Job • Lv.${SUBCLASS_UNLOCK_LEVEL}`;
    }
    if (atk.requiredSubClass && atk.requiredSubClass !== player.subClass) {
      return `${SUBCLASS_DEFS[atk.requiredSubClass].name} 2nd Job`;
    }
    return `Unlocks Lv.${atk.unlockLevel}`;
  };

  const getBasicTierLabel = (tier: JobTier): string =>
    tier === 0 ? 'Starter' : tier === 1 ? '1st Job' : tier === 2 ? '2nd Job' : '3rd Job';

  const getSpellKindTag = (sp: SpellDef): string =>
    isMovementSlotSpell(sp)
      ? '<span class="spell-role-tag tag-move">Dodge / Move</span>'
      : sp.raidWide
        ? '<span class="spell-role-tag tag-party">8P Raid</span>'
        : sp.isSpammable
          ? '<span class="spell-role-tag tag-spam">Main OK</span>'
          : sp.kind === 'party_buff'
            ? '<span class="spell-role-tag tag-party">Party Buff</span>'
            : sp.kind === 'aura_circle'
              ? '<span class="spell-role-tag tag-circle">Ground Aura</span>'
              : sp.kind === 'self_buff'
                ? '<span class="spell-role-tag tag-self">Self Buff</span>'
                : '';

  const getSpellSubTag = (sp: Pick<SpellDef, 'requiredSubClass' | 'requiredThirdJob'>): string =>
    sp.requiredThirdJob && THIRD_JOB_DEFS[sp.requiredThirdJob]
      ? `<span class="spell-role-tag tag-job" style="border-color:${THIRD_JOB_DEFS[sp.requiredThirdJob].color}88; color:${THIRD_JOB_DEFS[sp.requiredThirdJob].color}">${esc(THIRD_JOB_DEFS[sp.requiredThirdJob].crestGlyph)} ${esc(THIRD_JOB_DEFS[sp.requiredThirdJob].name)}</span>`
      : sp.requiredSubClass
        ? `<span class="spell-role-tag tag-job" style="border-color:${SUBCLASS_DEFS[sp.requiredSubClass].color}88; color:${SUBCLASS_DEFS[sp.requiredSubClass].color}">${esc(SUBCLASS_DEFS[sp.requiredSubClass].name)}</span>`
        : '';

  const jobSections: Array<{
    key: string;
    title: string;
    subtitle: string;
    accent: string;
    statusHtml: string;
    basicAttacks: BasicAttackDef[];
    spells: SpellDef[];
  }> = [
    {
      key: 'starter',
      title: 'Starter Abilities',
      subtitle: 'Beginner • Lv.1–9',
      accent: '#d6cbb5',
      statusHtml: '<span class="ab-job-pill is-unlocked">Unlocked</span>',
      basicAttacks: classBasicAttacks.filter((a) => a.jobTier === 0),
      spells: beginnerSpells
    },
    {
      key: 'job1',
      title: `1st Job — ${cls.name}`,
      subtitle: `Lv.${FIRST_JOB_UNLOCK_LEVEL}–29`,
      accent: cls.accentColor,
      statusHtml:
        jobTier >= 1
          ? '<span class="ab-job-pill is-unlocked">Active Job</span>'
          : player.level >= FIRST_JOB_UNLOCK_LEVEL
            ? `<span class="ab-job-pill is-ready-instructor" title="Visit ${esc(instructor.name)} inside Valenhold's ${esc(instructor.hall)} to advance!">Visit ${esc(instructor.shortName)}</span>`
            : `<span class="ab-job-pill is-locked">Lv.${FIRST_JOB_UNLOCK_LEVEL} Required</span>`,
      basicAttacks: classBasicAttacks.filter((a) => a.jobTier === 1),
      spells: firstJobSpells
    },
    ...(player.level >= 15 || jobTier >= 2 || Boolean(subDef)
      ? [
          {
            key: 'job2' as const,
            title: `2nd Job — ${subDef ? subDef.name : 'Specialization'}`,
            subtitle: `Lv.${SUBCLASS_UNLOCK_LEVEL}+`,
            accent: subDef ? subDef.color : '#facc15',
            statusHtml:
              subDef
                ? '<span class="ab-job-pill is-unlocked">Mastered</span>'
                : jobTier >= 1 && player.level >= SUBCLASS_UNLOCK_LEVEL
                  ? `<span class="ab-job-pill is-ready-instructor" title="Visit ${esc(instructor.name)} inside Valenhold's ${esc(instructor.hall)} to choose your 2nd Job!">Visit ${esc(instructor.shortName)}</span>`
                  : `<span class="ab-job-pill is-locked">Lv.${SUBCLASS_UNLOCK_LEVEL} Required</span>`,
            basicAttacks: classBasicAttacks.filter((a) => a.jobTier === 2),
            spells: secondJobSpells
          }
        ]
      : []),
    ...(player.level >= 50 || jobTier >= 3 || Boolean(player.thirdJob)
      ? [
          {
            key: 'job3' as const,
            title: `3rd Job — ${thirdDef ? `${thirdDef.crestGlyph} ${thirdDef.name}` : 'Awakening'}`,
            subtitle: `Lv.${THIRD_JOB_UNLOCK_LEVEL}+ • Starloom Monolith`,
            accent: thirdDef ? thirdDef.color : '#fde047',
            statusHtml:
              player.thirdJob
                ? '<span class="ab-job-pill is-unlocked">Awakened ✦</span>'
                : jobTier >= 2 && player.level >= THIRD_JOB_UNLOCK_LEVEL
                  ? mirrorTrialCleared
                    ? `<button type="button" class="btn-primary btn-xs" data-awaken-third-job="1">Awaken 3rd Job (+${THIRD_JOB_BONUS_SP} Ability Points)</button>`
                    : `<button type="button" class="btn-primary btn-xs" data-start-third-trial="1">Enter Mirror Trial</button>`
                  : `<span class="ab-job-pill is-locked">Lv.${THIRD_JOB_UNLOCK_LEVEL} Required</span>`,
            basicAttacks: [],
            spells: thirdJobSpells
          }
        ]
      : [])
  ];

  // Clean, non-blocking HUD Button Loadout Dock (scrolls away cleanly so abilities have full room!)
  const barTabsHtml = bars
    .map((_, bIdx) => {
      const isSelectedBar = bIdx === selBar;
      const isActiveBar = bIdx === activeBarIdx;
      const customLabel = (ctx.actionBarNames?.[bIdx] ?? '').trim();
      const tabLabel = customLabel ? `${bIdx + 1}·${customLabel}` : `Bar ${bIdx + 1}`;
      return `
        <button
          type="button"
          class="ab-dock-tab${isSelectedBar ? ' is-selected' : ''}"
          data-select-bar-tab="${bIdx}"
          title="${isActiveBar ? 'Currently active in combat' : `Edit Bar ${bIdx + 1}`}"
        >
          ${isActiveBar ? '<span class="ab-dock-tab-dot" aria-hidden="true"></span>' : ''}
          <span>${esc(tabLabel)}</span>
        </button>`;
    })
    .join('');

  const selBarEntries = bars[selBar] ?? Array(ACTION_BAR_SLOTS).fill('');
  const dockMainSlotHtml = `
    <button
      type="button"
      class="ab-dock-slot is-main-slot${selectingMain ? ' selected' : ''}"
      data-select-main-slot="1"
      title="Big Red Main Attack Button — tap to change your main spammable attack"
    >
      <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${activeMainVis.bg2}, ${activeMainVis.bg} 82%); border-color:${activeMainVis.rim}; color:${activeMainVis.fg};">${activeMainVis.iconSvg}</span>
      <span class="ab-dock-slot-meta">
        <span class="ab-dock-slot-tag">MAIN</span>
        <strong class="ab-dock-slot-name">${esc(activeMainVis.short)}</strong>
      </span>
    </button>
  `;

  const slotDirArrows = ['←', '↖', '↑', '↘', '↗'] as const;
  const dockBarSlotsHtml = [0, 1, 2, 3, 4]
    .map((sIdx) => {
      const entryId = selBarEntries[sIdx] ?? '';
      const vis = getAbilityVisual(entryId);
      const isSelected = !selectingMain && sIdx === selSlot;
      const orbHtml = vis
        ? `<span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>`
        : `<span class="ab-editor-orb ab-editor-orb-empty">${SVG_ICONS.plus}</span>`;
      return `
        <button
          type="button"
          class="ab-dock-slot${isSelected ? ' selected' : ''}"
          data-select-slot="${selBar}:${sIdx}"
        >
          ${orbHtml}
          <span class="ab-dock-slot-meta">
            <span class="ab-dock-slot-tag">Slot ${sIdx + 1} ${slotDirArrows[sIdx]}</span>
            <strong class="ab-dock-slot-name">${vis ? esc(vis.short) : 'Empty'}</strong>
          </span>
        </button>`;
    })
    .join('');

  const [quickQ, quickE] = getQuickConsumableSlots(player);
  const renderAbQuickSlotHtml = (slotIdx: 0 | 1): string => {
    const isQ = slotIdx === 0;
    const keyChar = isQ ? 'Q' : 'E';
    const roleLabel = isQ ? 'Food (HP)' : 'Mana (MP)';
    const boundTplId = isQ ? quickQ : quickE;
    const tpl = boundTplId ? ITEM_TEMPLATES[boundTplId] : null;
    const qty = boundTplId ? getConsumableQuantity(player, boundTplId) : 0;
    const slotCls = isQ ? 'is-slot-q' : 'is-slot-e';
    const keyCls = isQ ? 'is-q' : 'is-e';
    if (!tpl) {
      return `
        <div class="bag-quick-slot ${slotCls} is-empty">
          <button
            type="button"
            class="bag-quick-slot-main"
            data-ab-focus-quick="${slotIdx}"
            title="Scroll to Consumables to bind ${roleLabel} to ${keyChar}"
          >
            <span class="bag-quick-icon-wrap is-empty">
              <span class="bag-quick-key ${keyCls}">${keyChar}</span>
            </span>
            <span class="bag-quick-meta">
              <span class="bag-quick-name">${roleLabel}</span>
              <span class="bag-quick-sub">Empty • Tap</span>
            </span>
          </button>
        </div>`;
    }
    return `
      <div class="bag-quick-slot ${slotCls} is-bound${qty <= 0 ? ' is-out-of-stock' : ''}">
        <button
          type="button"
          class="bag-quick-slot-main"
          data-ab-focus-quick="${slotIdx}"
          title="${esc(tpl.name)} bound to ${keyChar} (${qty} owned) — tap to change"
        >
          <span class="bag-quick-icon-wrap ${keyCls}">
            <img src="${getItemSpriteDataUrl(boundTplId)}" alt="" class="bag-quick-sprite" draggable="false" />
            <span class="bag-quick-key ${keyCls}">${keyChar}</span>
          </span>
          <span class="bag-quick-meta">
            <span class="bag-quick-name">${esc(tpl.name)}</span>
            <span class="bag-quick-sub">${qty > 0 ? `×${qty} • Bar` : '×0 • Empty'}</span>
          </span>
        </button>
        <button
          type="button"
          class="bag-quick-unbind-btn"
          data-ab-unbind-quick="${slotIdx}"
          title="Remove ${esc(tpl.name)} from ${keyChar} quickslot"
          aria-label="Remove ${esc(tpl.name)} from ${keyChar} quickslot"
        >✕</button>
      </div>`;
  };

  const abQuickSlotsHtml = `
    <div class="ab-quickslots-wrap">
      <div class="bag-quickbar-dock" role="region" aria-label="Quickbar Slots Q and E">
        ${renderAbQuickSlotHtml(0)}
        ${renderAbQuickSlotHtml(1)}
      </div>
    </div>
  `;

  const customSelName = (ctx.actionBarNames?.[selBar] ?? '').trim();
  const isConfirmingDelBar = modalUiState.confirmDeleteBarIdx === selBar;
  const compactBarDockHtml = `
    <div class="ab-bars-dock">
      <div class="ab-dock-bar-tabs">
        ${barTabsHtml}
        ${
          bars.length < MAX_ACTION_BARS
            ? `<button type="button" id="btn-add-action-bar" class="ab-dock-tab ab-dock-tab-add" title="Create another action bar">+ Add Bar</button>`
            : ''
        }
        <span class="ab-dock-tab-actions">
          ${
            selBar !== activeBarIdx
              ? `<button type="button" class="ab-dock-action-activate" data-activate-bar="${selBar}">Set Active</button>`
              : ''
          }
          ${
            bars.length > 1
              ? `<button type="button" class="ab-dock-action-del${isConfirmingDelBar ? ' is-confirm' : ''}" data-remove-bar="${selBar}" title="Delete Bar ${selBar + 1}">${isConfirmingDelBar ? 'Confirm Del?' : 'Del Bar'}</button>`
              : ''
          }
        </span>
      </div>
      <div class="ab-dock-slots-row" aria-label="Main Attack and 5 Action Bar Slots">
        ${dockMainSlotHtml}
        ${dockBarSlotsHtml}
      </div>
      ${abQuickSlotsHtml}
    </div>
  `;

  // Slim 1-line sticky target banner — ONLY ~28px tall so 85%+ of the panel stays open when scrolling!
  const selectedSlotPillClass = selectingMain ? 'is-main' : 'is-slot';
  const selectedSlotPillLabel = selectingMain ? 'MAIN' : `Bar ${selBar + 1} · Slot ${selSlot + 1}`;
  const selectedSlotPrompt = selectingMain ? 'Tap a Main Attack' : 'Tap ability below';
  const stickyClearBtnHtml =
    !selectingMain && currentEntry
      ? `<button type="button" class="ab-sticky-clear-btn" data-bind-entry="">Clear Slot ${selSlot + 1}</button>`
      : '';

  const stickyTargetBarHtml = `
    <div class="ab-target-sticky">
      <span class="ab-target-pill ${selectedSlotPillClass}">${esc(selectedSlotPillLabel)}</span>
      <span class="ab-target-text">${esc(selectedSlotPrompt)}</span>
      <span class="ab-target-actions">
        ${stickyClearBtnHtml}
        <button type="button" class="ab-sticky-top-btn" id="btn-scroll-bars-top" title="Scroll back up to Action Bars">↑ Bars</button>
      </span>
    </div>
  `;

  const bindableConsumables = getAllBindableConsumables();

  if (compactPhone) {
    const openCompactSpellTooltip = (entryId: string, anchorEl: HTMLElement): void => {
      const basicAtk = entryId.startsWith('basic:') ? BASIC_ATTACKS[entryId.slice(6)] ?? null : null;
      const sp = !basicAtk ? allVisibleSpells.find((s) => s.id === entryId) ?? null : null;
      const pot = !basicAtk && !sp ? bindableConsumables.find((p) => p.id === entryId) ?? null : null;
      if (!basicAtk && !sp && !pot) return;
      modalUiState.inspectedSpellEntryId = entryId;

      let html = '';
      let borderColor = '#e5b864';
      let ariaLabel = 'Ability Details';

      if (basicAtk) {
        const unlocked = isBasicAttackUnlockedForPlayer(player, basicAtk);
        const vis = getBasicAttackVisual(basicAtk.id);
        const isEquipped = activeMainId === basicAtk.id;
        const reachLabel = basicAtk.range <= 2.2 ? 'Melee' : `Ranged (${basicAtk.range})`;
        borderColor = isEquipped ? '#4ade80' : vis.rim;
        ariaLabel = basicAtk.name;
        html = `
          <div class="equip-tooltip-head">
            <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
            <div class="equip-tooltip-title-col">
              <div class="equip-tooltip-title-row">
                <strong style="color:${unlocked ? vis.rim : 'var(--ink-muted)'}">${esc(basicAtk.name)}</strong>
                <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
              </div>
              <div class="equip-tooltip-badges">
                <span class="spell-role-tag tag-main-atk">Main Attack</span>
                <span class="item-rarity-pill">${reachLabel} • ${Math.round(basicAtk.powerMultiplier * 100)}% dmg</span>
                ${getSpellSubTag(basicAtk)}
              </div>
            </div>
          </div>
          <div class="equip-tooltip-stats">${esc(basicAtk.description)}</div>
          <div class="equip-tooltip-actions">
            ${
              isEquipped
                ? '<span class="skill-node-state state-active">ACTIVE ON MAIN BUTTON ✓</span>'
                : unlocked
                  ? `<button type="button" class="btn-primary btn-xs" data-tt-set-basic="${basicAtk.id}">Set as Main Attack</button>`
                  : `<span class="item-rarity-pill" style="color:#fca5a5;">${esc(getBasicLockReason(basicAtk))}</span>`
            }
          </div>`;
      } else if (sp) {
        const unlocked = isSpellUnlockedForPlayer(player, sp);
        const vis = getAbilityVisual(sp.id)!;
        const wpnCheck = checkSpellWeaponRequirement(player, sp);
        const wpnTagHtml =
          wpnCheck.requirement === 'none'
            ? `<span class="spell-role-tag tag-unarmed-ok">${esc(wpnCheck.shortBadge)}</span>`
            : `<span class="spell-role-tag ${wpnCheck.ok ? 'tag-weapon' : 'tag-weapon-missing'}">${wpnCheck.ok ? esc(wpnCheck.shortBadge) : `Needs ${esc(wpnCheck.shortBadge)}`}</span>`;
        const isBoundHere = !selectingMain && currentEntry === sp.id;
        const canSetMain = isSpellBindableToMainAttack(sp);
        const isOnMain = activeMainId === sp.id;
        borderColor = isOnMain ? '#4ade80' : vis.rim;
        ariaLabel = sp.name;
        const cdText = sp.cooldownMs < 1000 ? `${(sp.cooldownMs / 1000).toFixed(2)}s` : `${(sp.cooldownMs / 1000).toFixed(1)}s`;
        const costText = sp.mpCost > 0 ? `${sp.mpCost} MP` : 'No MP';
        let catalystTagHtml = '';
        if (doesSpellConsumeArrow(sp)) {
          const equippedAmmo = player.equipment.ammo;
          const ammoQty = equippedAmmo ? equippedAmmo.quantity : 0;
          catalystTagHtml = `<span class="item-rarity-pill" style="color:${ammoQty > 0 ? '#5eead4' : '#fca5a5'}; border-color:${ammoQty > 0 ? 'rgba(45,212,191,0.5)' : 'rgba(248,113,113,0.55)'};">Uses 1 Arrow (${ammoQty > 0 ? `${ammoQty} ready` : 'Equip Arrows'})</span>`;
        }
        html = `
          <div class="equip-tooltip-head">
            <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
            <div class="equip-tooltip-title-col">
              <div class="equip-tooltip-title-row">
                <strong style="color:${unlocked ? vis.rim : 'var(--ink-muted)'}">${esc(sp.name)}</strong>
                <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
              </div>
              <div class="equip-tooltip-badges">
                <span class="item-rarity-pill">${costText} • ${cdText} CD</span>
                ${catalystTagHtml}
                ${wpnTagHtml}${getSpellSubTag(sp)}${getSpellKindTag(sp)}
              </div>
            </div>
          </div>
          <div class="equip-tooltip-stats">${esc(sp.description)}${!wpnCheck.ok && wpnCheck.missingHint ? `<div style="margin-top:4px; color:#fca5a5; font-weight:700;">${esc(wpnCheck.missingHint)}</div>` : ''}</div>
          <div class="equip-tooltip-actions" style="display:flex; gap:6px; flex-wrap:wrap;">
            ${
              unlocked
                ? `${
                    canSetMain
                      ? isOnMain
                        ? '<span class="skill-node-state state-active">ON MAIN ✓</span>'
                        : `<button type="button" class="${selectingMain ? 'btn-primary' : 'btn-secondary'} btn-xs" data-tt-set-basic="${sp.id}">${selectingMain ? 'Set as Main Attack' : 'Set as Main'}</button>`
                      : ''
                  }<button type="button" class="${canSetMain && selectingMain ? 'btn-secondary' : 'btn-primary'} btn-xs" data-tt-bind-entry="${sp.id}">
                    ${isBoundHere ? `In Slot ${selSlot + 1} ✓` : `Put in Slot ${selSlot + 1}`}
                  </button>`
                : `<span class="item-rarity-pill" style="color:#fca5a5;">${esc(getSpellLockReason(sp))}</span>`
            }
          </div>`;
      } else if (pot) {
        const qty = pot.itemId ? getPotionQuantity(player, pot.itemId) : 0;
        const tpl = pot.itemId ? ITEM_TEMPLATES[pot.itemId] : undefined;
        const isBoundHere = currentEntry === pot.id;
        const slotRole = pot.itemId ? getConsumableQuickSlotRole(pot.itemId) : null;
        const isBoundQ = slotRole === 'food_hp' && quickQ === pot.itemId;
        const isBoundE = slotRole === 'mp_potion' && quickE === pot.itemId;
        borderColor = isBoundQ ? '#f5b942' : isBoundE ? '#38bdf8' : pot.rim;
        ariaLabel = pot.name;
        html = `
          <div class="equip-tooltip-head">
            <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${pot.bg2}, ${pot.bg} 82%); border-color:${pot.rim}; color:${pot.fg};">${pot.iconSvg}</span>
            <div class="equip-tooltip-title-col">
              <div class="equip-tooltip-title-row">
                <strong style="color:${pot.rim}">${esc(pot.name)}</strong>
                <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
              </div>
              <div class="equip-tooltip-badges">
                ${isBoundQ ? '<span class="quick-bound-pill is-q">Q · Quickbar</span>' : isBoundE ? '<span class="quick-bound-pill is-e">E · Quickbar</span>' : ''}
                <span class="item-rarity-pill">Owned ×${qty}</span>
              </div>
            </div>
          </div>
          <div class="equip-tooltip-stats">${esc(tpl?.description ?? 'Consumable item')}</div>
          <div class="equip-tooltip-actions" style="display:flex; gap:6px; flex-wrap:wrap;">
            ${
              slotRole === 'food_hp' && pot.itemId
                ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-tt-bind-quick="0:${pot.itemId}">${isBoundQ ? 'Unbind (Q)' : 'Bind Food (Q)'}</button>`
                : slotRole === 'mp_potion' && pot.itemId
                  ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundE ? ' is-bound' : ''}" data-tt-bind-quick="1:${pot.itemId}">${isBoundE ? 'Unbind (E)' : 'Bind MP (E)'}</button>`
                  : ''
            }
            <button type="button" class="btn-primary btn-xs" data-tt-bind-entry="${pot.id}">
              ${isBoundHere ? `In Slot ${selSlot + 1} ✓` : `Put in Slot ${selSlot + 1}`}
            </button>
          </div>`;
      }

      mountAnchoredTooltip({
        owner: 'spells',
        key: `spell:${entryId}`,
        anchorEl,
        html,
        borderColor,
        preferredSide: 'right',
        ariaLabel,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('spells');
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-set-basic]')?.addEventListener('click', () => {
            const attackId = tooltipEl.querySelector<HTMLButtonElement>('[data-tt-set-basic]')?.dataset.ttSetBasic;
            if (attackId) {
              modalUiState.confirmDeleteBarIdx = null;
              ctx.send({ type: 'set_basic_attack', attackId });
              dismissEquipTooltip('spells');
            }
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-bind-quick]')?.addEventListener('click', () => {
            const raw = tooltipEl.querySelector<HTMLButtonElement>('[data-tt-bind-quick]')?.dataset.ttBindQuick;
            if (!raw) return;
            const [slotIdxStr, tplId] = raw.split(':');
            const idx = Number(slotIdxStr);
            if (idx === 0 || idx === 1) {
              const next = toggleQuickConsumableSlot(getQuickConsumableSlots(player), idx, tplId);
              ctx.send({ type: 'set_quick_consumables', slots: next });
            }
          });
          tooltipEl.querySelector<HTMLButtonElement>('[data-tt-bind-entry]')?.addEventListener('click', () => {
            modalUiState.selectingMainAttackSlot = false;
            modalUiState.confirmDeleteBarIdx = null;
            const nextBars = bars.map((b) => [...b]);
            nextBars[selBar][selSlot] = entryId;
            ctx.send({
              type: 'set_action_bars',
              actionBars: nextBars,
              activeActionBar: activeBarIdx
            });
            dismissEquipTooltip('spells');
            if (entryId) {
              const nextEmpty = nextBars[selBar].findIndex((e, i) => !e && i !== selSlot);
              if (nextEmpty !== -1) {
                ctx.onSelectActionSlot(selBar, nextEmpty);
              }
            }
          });
        }
      });
    };

    const compactJobSectionsHtml = jobSections
      .map((sec) => {
        const basicTiles = sec.basicAttacks
          .map((atk) => {
            const unlocked = isBasicAttackUnlockedForPlayer(player, atk);
            const vis = getBasicAttackVisual(atk.id);
            const isEquipped = activeMainId === atk.id;
            const entryKey = `basic:${atk.id}`;
            const isSel = modalUiState.activeEquipTooltipOwner === 'spells' && modalUiState.inspectedSpellEntryId === entryKey;
            const reachShort = atk.range <= 2.2 ? 'Melee' : 'Ranged';
            return `
              <button
                type="button"
                class="compact-orb-tile is-basic-attack${isSel ? ' is-selected' : ''}${isEquipped ? ' is-bound' : ''}${!unlocked ? ' is-dimmed' : ''}"
                data-inspect-spell="${entryKey}"
                data-tt-anchor="1"
                data-tt-owner="spells"
                title="${esc(atk.name)} (Main Attack)"
              >
                <span class="compact-orb-main-tag">${isEquipped ? 'MAIN ✓' : 'MAIN'}</span>
                <span class="ab-editor-orb compact-orb-sm" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
                <span class="compact-orb-label">${esc(vis.short)}</span>
                <span class="compact-orb-sub">${isEquipped ? 'Active' : unlocked ? reachShort : `Lv.${atk.unlockLevel}`}</span>
              </button>`;
          })
          .join('');
        const tiles = sec.spells
          .map((sp) => {
            const unlocked = isSpellUnlockedForPlayer(player, sp);
            const vis = getAbilityVisual(sp.id)!;
            const isOnMain = activeMainId === sp.id;
            const slotIdxOnSelBar = selBarEntries.indexOf(sp.id);
            const isBoundAny = isOnMain || slotIdxOnSelBar !== -1;
            const isSel = modalUiState.activeEquipTooltipOwner === 'spells' && modalUiState.inspectedSpellEntryId === sp.id;
            const dimmed = !unlocked;
            const topTagHtml = isOnMain
              ? '<span class="compact-orb-main-tag">MAIN</span>'
              : slotIdxOnSelBar !== -1
                ? `<span class="compact-orb-main-tag" style="background:#166534;color:#dcfce7;">SLOT ${slotIdxOnSelBar + 1}</span>`
                : isMovementSlotSpell(sp)
                  ? '<span class="compact-orb-main-tag" style="background:#115e59;color:#99f6e4;">DODGE</span>'
                  : sp.isSpammable
                    ? '<span class="compact-orb-main-tag" style="background:#0369a1;color:#e0f2fe;">MAIN OK</span>'
                    : '';
            const subLabel = !unlocked
              ? `Lv.${sp.unlockLevel}`
              : isOnMain
                ? 'Main'
                : sp.mpCost > 0
                  ? `${sp.mpCost} MP`
                  : 'Free';
            return `
              <button
                type="button"
                class="compact-orb-tile${isSel ? ' is-selected' : ''}${isBoundAny ? ' is-bound' : ''}${dimmed ? ' is-dimmed' : ''}"
                data-inspect-spell="${sp.id}"
                data-tt-anchor="1"
                data-tt-owner="spells"
                title="${esc(sp.name)}"
              >
                ${topTagHtml}
                <span class="ab-editor-orb compact-orb-sm" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
                <span class="compact-orb-label">${esc(vis.short)}</span>
                <span class="compact-orb-sub">${subLabel}</span>
              </button>`;
          })
          .join('');
        return `
          <div class="ab-job-section" data-job-section="${sec.key}">
            <div class="ab-job-section-head" style="border-left-color:${sec.accent};">
              <div>
                <strong style="color:${sec.accent}">${esc(sec.title)}</strong>
                <span class="ab-job-section-sub">${esc(sec.subtitle)}</span>
              </div>
              ${sec.statusHtml}
            </div>
            <div class="compact-orb-grid">${basicTiles}${tiles}</div>
          </div>`;
      })
      .join('');

    const compactPotTiles = bindableConsumables
      .map((pot) => {
        const qty = pot.itemId ? getPotionQuantity(player, pot.itemId) : 0;
        const slotIdxOnSelBar = selBarEntries.indexOf(pot.id);
        const slotRole = pot.itemId ? getConsumableQuickSlotRole(pot.itemId) : null;
        const isBoundQ = slotRole === 'food_hp' && quickQ === pot.itemId;
        const isBoundE = slotRole === 'mp_potion' && quickE === pot.itemId;
        const isSel = modalUiState.activeEquipTooltipOwner === 'spells' && modalUiState.inspectedSpellEntryId === pot.id;
        const potTopTag = isBoundQ
          ? '<span class="compact-orb-main-tag" style="background:#9a6518;color:#fffbeb;border:1px solid #fde047;">Q</span>'
          : isBoundE
            ? '<span class="compact-orb-main-tag" style="background:#1d5d96;color:#f0f9ff;border:1px solid #7dd3fc;">E</span>'
            : slotIdxOnSelBar !== -1
              ? `<span class="compact-orb-main-tag" style="background:#166534;color:#dcfce7;">SLOT ${slotIdxOnSelBar + 1}</span>`
              : '';
        return `
          <button
            type="button"
            class="compact-orb-tile${isSel ? ' is-selected' : ''}${isBoundQ || isBoundE || slotIdxOnSelBar !== -1 ? ' is-bound' : ''}${qty === 0 ? ' is-dimmed' : ''}"
            data-inspect-spell="${pot.id}"
            data-tt-anchor="1"
            data-tt-owner="spells"
            title="${esc(pot.name)}"
          >
            ${potTopTag}
            <span class="ab-editor-orb compact-orb-sm" style="background:radial-gradient(circle at 30% 25%, ${pot.bg2}, ${pot.bg} 82%); border-color:${pot.rim}; color:${pot.fg};">${pot.iconSvg}</span>
            <span class="compact-orb-label">${esc(pot.short)}</span>
            <span class="compact-orb-sub">×${qty}</span>
          </button>`;
      })
      .join('');

    container.innerHTML = `
      ${tabsHtml}
      ${compactBarDockHtml}
      ${stickyTargetBarHtml}
      ${compactJobSectionsHtml}
      <div class="ab-job-section" data-job-section="consumables">
        <div class="ab-job-section-head" style="border-left-color:#f5b041;">
          <div>
            <strong style="color:#f5b041">Consumables</strong>
            <span class="ab-job-section-sub">Q / E &amp; Action Bar</span>
          </div>
        </div>
        <div class="compact-orb-grid">${compactPotTiles}</div>
      </div>
    `;

    bindEquipTooltipScrollDismiss(container, 'spells');

    container.querySelectorAll<HTMLButtonElement>('[data-inspect-spell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.inspectSpell!;
        if (modalUiState.activeEquipTooltipOwner === 'spells' && modalUiState.activeEquipTooltipKey === `spell:${id}`) {
          dismissEquipTooltip('spells');
        } else {
          openCompactSpellTooltip(id, btn);
        }
      });
    });

    if (modalUiState.activeEquipTooltipOwner === 'spells' && modalUiState.inspectedSpellEntryId) {
      const anchor = container.querySelector<HTMLButtonElement>(`[data-inspect-spell="${modalUiState.inspectedSpellEntryId}"]`);
      if (anchor) {
        openCompactSpellTooltip(modalUiState.inspectedSpellEntryId, anchor);
      } else {
        dismissEquipTooltip('spells');
      }
    }
  } else {
    const desktopJobSectionsHtml = jobSections
      .map((sec) => {
        const basicCardsHtml = sec.basicAttacks
          .map((atk) => {
            const unlocked = isBasicAttackUnlockedForPlayer(player, atk);
            const vis = getBasicAttackVisual(atk.id);
            const isEquipped = activeMainId === atk.id;
            const badgeText = !unlocked
              ? getBasicLockReason(atk)
              : isEquipped
                ? 'Active Main Button ✓'
                : `Set Main • Range ${atk.range}t`;
            return `
              <button
                type="button"
                class="ab-palette-card ab-basic-attack-card${isEquipped ? ' bound-here' : ''}${!unlocked ? ' locked' : ''}"
                data-set-basic-attack="${atk.id}"
                ${unlocked && !isEquipped ? '' : 'disabled'}
              >
                <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
                <span class="ab-palette-body">
                  <span class="ab-palette-top">
                    <strong style="color:${unlocked ? vis.rim : 'var(--ink-muted)'}">${esc(atk.name)} <span class="spell-role-tag tag-main-atk">Main Attack</span> ${getSpellSubTag(atk)}</strong>
                    <span class="item-rarity-pill">${esc(badgeText)}</span>
                  </span>
                  <span class="ab-palette-desc">${esc(atk.description)}</span>
                </span>
              </button>
            `;
          })
          .join('');
        const cardsHtml = sec.spells
          .map((sp) => {
            const unlocked = isSpellUnlockedForPlayer(player, sp);
            const vis = getAbilityVisual(sp.id)!;
            const isBoundHere = !selectingMain && currentEntry === sp.id;
            const isOnMain = activeMainId === sp.id;
            const canSetMain = isSpellBindableToMainAttack(sp);
            const slotIdxOnSelBar = selBarEntries.indexOf(sp.id);
            const boundElsewhere = !isBoundHere && bars.some((b) => b.includes(sp.id));
            const cdText = sp.cooldownMs < 1000 ? `${(sp.cooldownMs / 1000).toFixed(2)}s` : `${(sp.cooldownMs / 1000).toFixed(1)}s`;
            const badgeText = !unlocked
              ? getSpellLockReason(sp)
              : isOnMain
                ? 'On Main Button ✓'
                : isBoundHere
                  ? 'Bound Here'
                  : slotIdxOnSelBar !== -1
                    ? `On Slot ${slotIdxOnSelBar + 1}`
                    : boundElsewhere
                      ? 'Bound'
                      : `${sp.mpCost} MP • ${cdText}`;
            const mainClickAttr =
              selectingMain && canSetMain ? `data-set-basic-attack="${sp.id}"` : `data-bind-entry="${sp.id}"`;
            const cardDisabled = !unlocked;
            return `
              <div class="ab-palette-card-wrap">
                <button
                  type="button"
                  class="ab-palette-card${isBoundHere || (selectingMain && isOnMain) ? ' bound-here' : ''}${cardDisabled ? ' locked' : ''}"
                  ${mainClickAttr}
                  ${cardDisabled ? 'disabled' : ''}
                >
                  <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
                  <span class="ab-palette-body">
                    <span class="ab-palette-top">
                      <strong style="color:${unlocked ? vis.rim : 'var(--ink-muted)'}">${esc(sp.name)} ${getSpellSubTag(sp)}${getSpellKindTag(sp)}</strong>
                      <span class="item-rarity-pill">${esc(badgeText)}</span>
                    </span>
                    <span class="ab-palette-desc">${esc(sp.description)}</span>
                  </span>
                </button>
                ${
                  unlocked && canSetMain
                    ? `<button type="button" class="ab-set-main-mini${isOnMain ? ' is-active' : ''}" data-set-basic-attack="${sp.id}" ${isOnMain ? 'disabled' : ''}>${isOnMain ? 'Main ✓' : 'Set Main'}</button>`
                    : ''
                }
              </div>
            `;
          })
          .join('');
        return `
          <div class="ab-job-section" data-job-section="${sec.key}">
            <div class="ab-job-section-head" style="border-left-color:${sec.accent};">
              <div>
                <strong style="color:${sec.accent}">${esc(sec.title)}</strong>
                <span class="ab-job-section-sub">${esc(sec.subtitle)}</span>
              </div>
              ${sec.statusHtml}
            </div>
            <div class="ab-palette-list">${basicCardsHtml}${cardsHtml}</div>
          </div>`;
      })
      .join('');

    const potionCardsHtml = bindableConsumables
      .map((pot) => {
        const qty = pot.itemId ? getPotionQuantity(player, pot.itemId) : 0;
        const tpl = pot.itemId ? ITEM_TEMPLATES[pot.itemId] : undefined;
        const isBoundHere = !selectingMain && currentEntry === pot.id;
        const slotRole = pot.itemId ? getConsumableQuickSlotRole(pot.itemId) : null;
        const isBoundQ = slotRole === 'food_hp' && quickQ === pot.itemId;
        const isBoundE = slotRole === 'mp_potion' && quickE === pot.itemId;
        const quickPill = isBoundQ
          ? '<span class="quick-bound-pill is-q">Q · Quickbar</span>'
          : isBoundE
            ? '<span class="quick-bound-pill is-e">E · Quickbar</span>'
            : '';
        const quickBtn =
          slotRole === 'food_hp' && pot.itemId
            ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-ab-bind-quick="0:${pot.itemId}">${isBoundQ ? 'Unbind (Q)' : 'Bind Food (Q)'}</button>`
            : slotRole === 'mp_potion' && pot.itemId
              ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundE ? ' is-bound' : ''}" data-ab-bind-quick="1:${pot.itemId}">${isBoundE ? 'Unbind (E)' : 'Bind MP (E)'}</button>`
              : '';
        return `
          <div class="ab-palette-card ab-palette-compact${isBoundHere ? ' bound-here' : ''}${isBoundQ ? ' is-quick-bound-q' : isBoundE ? ' is-quick-bound-e' : ''}">
            <span class="ab-editor-orb" style="background:radial-gradient(circle at 30% 25%, ${pot.bg2}, ${pot.bg} 82%); border-color:${pot.rim}; color:${pot.fg};">${pot.iconSvg}</span>
            <span class="ab-palette-body">
              <span class="ab-palette-top">
                <strong style="color:${pot.rim}">${esc(pot.name)}</strong>
                <span style="display:inline-flex; gap:4px; align-items:center;">
                  ${quickPill}
                  <span class="item-rarity-pill">×${qty}</span>
                </span>
              </span>
              <span class="ab-palette-desc">${esc(tpl?.description ?? 'Consumable item')}</span>
              <span class="ab-palette-actions" style="display:flex; gap:5px; flex-wrap:wrap; margin-top:4px;">
                ${quickBtn}
                <button type="button" class="btn-secondary btn-xs" data-bind-entry="${pot.id}">${isBoundHere ? `In Slot ${selSlot + 1} ✓` : `Put in Slot ${selSlot + 1}`}</button>
              </span>
            </span>
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      ${tabsHtml}
      ${compactBarDockHtml}
      ${stickyTargetBarHtml}
      <div class="ab-palette-section">
        <div class="ab-palette-header">
          <h3 class="section-heading">
            ${
              selectingMain
                ? `Set Main Attack Button (Active: ${esc(activeMainName)} • ${getBasicTierLabel(equippedBasic.jobTier)})`
                : `Put in Bar ${selBar + 1} · Slot ${selSlot + 1}`
            }
          </h3>
          <div style="display:flex; gap:6px; align-items:center;">
            <input
              type="text"
              class="ab-bar-name-input"
              data-bar-name="${selBar}"
              maxlength="12"
              placeholder="Name Bar ${selBar + 1}..."
              value="${esc(customSelName)}"
              aria-label="Label for Action Bar ${selBar + 1}"
            />
          </div>
        </div>
        ${desktopJobSectionsHtml}
        <div class="ab-job-section" data-job-section="consumables" style="margin-top:8px;">
          <div class="ab-job-section-head" style="border-left-color:#f5b041;">
            <div>
              <strong style="color:#f5b041">Consumables</strong>
              <span class="ab-job-section-sub">Q / E &amp; Action Bar</span>
            </div>
          </div>
          <div class="ab-palette-grid">${potionCardsHtml}</div>
        </div>
      </div>
    `;
  }

  container.querySelectorAll<HTMLButtonElement>('[data-abilities-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.confirmDeleteBarIdx = null;
      dismissEquipTooltip('spells');
      const next = btn.dataset.abilitiesTab as AbilitiesTabMode;
      if (next) ctx.onSetAbilitiesTab(next);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-start-third-trial]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('spells');
      ctx.send({ type: 'start_third_job_trial' });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-awaken-third-job]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('spells');
      ctx.send({ type: 'awaken_third_job' });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-select-bar-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.selectBarTab!);
      modalUiState.selectingMainAttackSlot = false;
      modalUiState.confirmDeleteBarIdx = null;
      ctx.onSelectActionSlot(idx, selSlot);
    });
  });

  container.querySelector<HTMLButtonElement>('[data-select-main-slot]')?.addEventListener('click', () => {
    modalUiState.selectingMainAttackSlot = true;
    modalUiState.confirmDeleteBarIdx = null;
    dismissEquipTooltip('spells');
    renderSpells(container, ctx);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-select-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.selectingMainAttackSlot = false;
      modalUiState.confirmDeleteBarIdx = null;
      const [b, s] = btn.dataset.selectSlot!.split(':').map(Number);
      ctx.onSelectActionSlot(b, s);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-activate-bar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.activateBar!);
      modalUiState.selectingMainAttackSlot = false;
      modalUiState.confirmDeleteBarIdx = null;
      ctx.onSelectActionSlot(idx, 0);
      ctx.send({ type: 'set_active_action_bar', index: idx });
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-add-action-bar')?.addEventListener('click', () => {
    if (bars.length >= MAX_ACTION_BARS) return;
    modalUiState.selectingMainAttackSlot = false;
    modalUiState.confirmDeleteBarIdx = null;
    const nextBars = [...bars.map((b) => [...b]), Array(ACTION_BAR_SLOTS).fill('')];
    const newBarIdx = nextBars.length - 1;
    ctx.onSelectActionSlot(newBarIdx, 0);
    ctx.send({ type: 'set_action_bars', actionBars: nextBars, activeActionBar: activeBarIdx });
  });

  container.querySelector<HTMLButtonElement>('#btn-scroll-bars-top')?.addEventListener('click', () => {
    const scroller = container.closest<HTMLElement>('.rpg-window-scroll') ?? container;
    scroller.scrollTo({ top: 0, behavior: 'smooth' });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-remove-bar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (bars.length <= 1) return;
      const rmIdx = Number(btn.dataset.removeBar!);
      if (modalUiState.confirmDeleteBarIdx !== rmIdx) {
        modalUiState.confirmDeleteBarIdx = rmIdx;
        renderSpells(container, ctx);
        return;
      }
      modalUiState.confirmDeleteBarIdx = null;
      const nextBars = bars.map((b) => [...b]).filter((_, idx) => idx !== rmIdx);
      const nextActive = Math.min(activeBarIdx, nextBars.length - 1);
      ctx.onSelectActionSlot(Math.min(selBar, nextBars.length - 1), selSlot);
      ctx.send({ type: 'set_action_bars', actionBars: nextBars, activeActionBar: nextActive });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-bind-entry]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.selectingMainAttackSlot = false;
      modalUiState.confirmDeleteBarIdx = null;
      const entryId = btn.dataset.bindEntry ?? '';
      const nextBars = bars.map((b) => [...b]);
      nextBars[selBar][selSlot] = entryId;
      ctx.send({ type: 'set_action_bars', actionBars: nextBars, activeActionBar: activeBarIdx });
      if (entryId) {
        const nextEmpty = nextBars[selBar].findIndex((e, i) => !e && i !== selSlot);
        if (nextEmpty !== -1) {
          ctx.onSelectActionSlot(selBar, nextEmpty);
        }
      }
    });
  });

  const barNameTimers = new Map<number, number>();
  container.querySelectorAll<HTMLInputElement>('[data-bar-name]').forEach((inp) => {
    const commitName = () => {
      const idx = Number(inp.dataset.barName);
      if (Number.isFinite(idx)) {
        ctx.onRenameActionBar(idx, inp.value.trim().slice(0, 12));
      }
    };
    inp.addEventListener('input', () => {
      const idx = Number(inp.dataset.barName);
      if (!Number.isFinite(idx)) return;
      const prev = barNameTimers.get(idx);
      if (prev) window.clearTimeout(prev);
      barNameTimers.set(
        idx,
        window.setTimeout(() => {
          barNameTimers.delete(idx);
          commitName();
        }, 350)
      );
    });
    inp.addEventListener('change', () => {
      const idx = Number(inp.dataset.barName);
      const prev = barNameTimers.get(idx);
      if (prev) {
        window.clearTimeout(prev);
        barNameTimers.delete(idx);
      }
      commitName();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-set-basic-attack]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const attackId = btn.dataset.setBasicAttack;
      if (attackId) ctx.send({ type: 'set_basic_attack', attackId });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ab-unbind-quick]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const idx = Number(btn.dataset.abUnbindQuick);
      if (idx === 0 || idx === 1) {
        const next = toggleQuickConsumableSlot(getQuickConsumableSlots(player), idx, '');
        ctx.send({ type: 'set_quick_consumables', slots: next });
        dismissEquipTooltip('spells');
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ab-bind-quick]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const [slotIdxStr, tplId] = btn.dataset.abBindQuick!.split(':');
      const idx = Number(slotIdxStr);
      if (idx === 0 || idx === 1) {
        const next = toggleQuickConsumableSlot(getQuickConsumableSlots(player), idx, tplId);
        ctx.send({ type: 'set_quick_consumables', slots: next });
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ab-focus-quick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sec = container.querySelector<HTMLElement>('[data-job-section="consumables"]');
      sec?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function renderAbilityTreeView(container: HTMLElement, ctx: ModalContext, tabsHtml: string): void {
  const { player } = ctx;
  const cls = CLASS_DEFS[player.classId];
  const instructor = JOB_INSTRUCTOR_INFO[player.classId];
  const unspentSp = Math.max(0, Math.floor(player.unspentSp ?? 0));
  const jobTier = getPlayerJobTier(player);
  const subDef = player.subClass ? SUBCLASS_DEFS[player.subClass] : null;
  const thirdDef = player.thirdJob
    ? THIRD_JOB_DEFS[player.thirdJob]
    : getThirdJobForSubClass(player.subClass);
  const spScroll = player.inventory.find((i) => i.templateId === 'sp_reset_scroll');

  if (lastTreePlayerId !== player.id) {
    lastTreePlayerId = player.id;
    treeTierTab = null;
  }

  const tier1Locked = jobTier < 1;
  const tier2Locked = jobTier < 2 || !subDef;
  const tier3Locked = jobTier < 3 || !player.thirdJob;
  const paragonLocked = tier2Locked || player.level < PARAGON_UNLOCK_LEVEL;
  const maxUnlockedTier: JobTier = !tier3Locked ? 3 : !tier2Locked ? 2 : !tier1Locked ? 1 : 0;

  const spent0 = getTierPointsSpent(player, 0);
  const max0 = getTierMaxPoints(player.classId, 0);
  const spent1 = getTierPointsSpent(player, 1);
  const max1 = getTierMaxPoints(player.classId, 1);
  const spent2 = getTierPointsSpent(player, 2);
  const max2 = subDef ? getTierMaxPoints(player.classId, 2, subDef.id) : 21;
  const spent3 = getTierPointsSpent(player, 3);
  const max3 = player.thirdJob ? getTierMaxPoints(player.classId, 3, player.subClass, player.thirdJob) : 9;
  const spentParagon = getParagonPointsSpent(player);
  const maxParagon = getParagonMaxPoints();

  const tier1PointGate = !tier1Locked ? getPriorTierPointGate(player, 1) : { blocked: false };
  const tier2PointGate = !tier2Locked ? getPriorTierPointGate(player, 2) : { blocked: false };
  const tier3PointGate = !tier3Locked ? getPriorTierPointGate(player, 3) : { blocked: false };
  const paragonPointGate = !paragonLocked ? getParagonPointGate(player) : { blocked: false };

  const defaultTab: JobTier | 'paragon' =
    !tier3Locked && !tier3PointGate.blocked && spent3 < max3
      ? 3
      : !paragonLocked && !paragonPointGate.blocked
        ? 'paragon'
        : maxUnlockedTier;
  let activeTreeTab: JobTier | 'paragon' = treeTierTab ?? defaultTab;
  if (activeTreeTab === 'paragon' && paragonLocked) {
    activeTreeTab = maxUnlockedTier;
    treeTierTab = maxUnlockedTier;
  } else if (typeof activeTreeTab === 'number' && activeTreeTab > maxUnlockedTier) {
    activeTreeTab = maxUnlockedTier;
    treeTierTab = maxUnlockedTier;
  }

  const isParagonView = activeTreeTab === 'paragon';
  const activeTierGate =
    activeTreeTab === 'paragon' ? paragonPointGate : getPriorTierPointGate(player, activeTreeTab);

  if (modalUiState.activeEquipTooltipOwner === 'spells' && modalUiState.activeEquipTooltipKey && !modalUiState.activeEquipTooltipKey.startsWith('tree-node:')) {
    dismissEquipTooltip('spells');
  }

  const starterBranches = getSkillBranchesForTier(player.classId, 0);
  const firstJobBranches = getSkillBranchesForTier(player.classId, 1);
  const secondJobBranches = getSkillBranchesForTier(player.classId, 2, player.subClass);
  const thirdJobBranches = getSkillBranchesForTier(player.classId, 3, player.subClass, player.thirdJob);
  const allVisibleBranches = [
    ...starterBranches,
    ...firstJobBranches,
    ...secondJobBranches,
    ...thirdJobBranches
  ];
  const tierBranches =
    activeTreeTab === 0
      ? starterBranches
      : activeTreeTab === 1
        ? firstJobBranches
        : activeTreeTab === 2
          ? secondJobBranches
          : thirdJobBranches;
  const allNodes = getSkillNodesForClass(player.classId, player.subClass, player.thirdJob);

  const openTreeNodeTooltip = (nodeId: string, anchorEl: HTMLElement): void => {
    const pNode = PARAGON_NODES.find((n) => n.id === nodeId);
    if (pNode) {
      const pBranch = PARAGON_BRANCHES.find((b) => b.id === pNode.branchId);
      const accent = pBranch?.accent ?? '#c084fc';
      const vis = getSkillNodeVisual(pNode.id, accent);
      const rank = getSkillRank(player, pNode.id);
      const check = canAllocateSkillNode(player, pNode.id);
      const maxed = rank >= pNode.maxRank;
      const spentInBranch = getParagonBranchPointsSpent(player, pNode.branchId);
      const pct = Math.min(100, Math.round((rank / Math.max(1, pNode.maxRank)) * 100));
      const canAdd5 = check.ok && !maxed && unspentSp >= 5 && rank + 5 <= pNode.maxRank;
      modalUiState.inspectedTreeNodeId = nodeId;

      const html = `
        <div class="equip-tooltip-head">
          <span class="tree-node-socket tree-tt-socket is-passive" style="--node-bg:${vis.bg}; --node-bg2:${vis.bg2}; --node-rim:${vis.rim}; --node-fg:${vis.fg};">
            ${vis.iconSvg}
          </span>
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${accent}">${esc(pNode.name)}</strong>
              <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              <span class="item-rarity-pill" style="color:#d8b4fe;">PARAGON</span>
              <span class="item-rarity-pill">Rank ${rank}/${pNode.maxRank}</span>
              ${pBranch ? `<span class="item-rarity-pill">${esc(pBranch.name)}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="tree-tt-pips-row">
          <div class="paragon-rank-bar" aria-hidden="true"><div class="paragon-rank-bar-fill" style="width:${pct}%; background:${accent};"></div></div>
          <span class="tree-tt-req${spentInBranch >= pNode.reqBranchPoints ? ' is-met' : ''}">${
            pNode.reqBranchPoints > 0
              ? `1 pt/rank • Req ${pNode.reqBranchPoints} pts (${spentInBranch}/${pNode.reqBranchPoints})`
              : '1 pt/rank • Paragon Root'
          }</span>
        </div>
        <div class="equip-tooltip-stats">${esc(pNode.description)}</div>
        <div class="equip-tooltip-actions">
          ${
            maxed
              ? '<span class="skill-node-state state-active">MAX RANK ACTIVE ✓</span>'
              : check.ok
                ? `<button type="button" class="btn-primary btn-xs" data-alloc-sp="${pNode.id}" data-alloc-amt="1">+1 Rank (${unspentSp} left)</button>${
                    canAdd5
                      ? ` <button type="button" class="btn-secondary btn-xs" data-alloc-sp="${pNode.id}" data-alloc-amt="5">+5 Ranks</button>`
                      : ''
                  }`
                : `<span class="tree-tt-lock-reason">${esc(check.reason ?? 'Requirements not met')}</span>`
          }
        </div>`;

      mountAnchoredTooltip({
        owner: 'spells',
        key: `tree-node:${nodeId}`,
        anchorEl,
        html,
        borderColor: maxed ? '#4ade80' : accent,
        preferredSide: 'right',
        ariaLabel: pNode.name,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('spells');
          });
          tooltipEl.querySelectorAll<HTMLButtonElement>('[data-alloc-sp]').forEach((allocBtn) => {
            allocBtn.addEventListener('click', () => {
              const amt = Number(allocBtn.dataset.allocAmt ?? '1');
              ctx.send({ type: 'allocate_sp', nodeId: pNode.id, amount: amt });
            });
          });
        }
      });
      return;
    }

    const node = allNodes.find((n) => n.id === nodeId);
    if (!node) return;
    const br = allVisibleBranches.find((b) => b.id === node.branchId);
    const accent = br?.accent ?? '#f2c15a';
    const vis = getSkillNodeVisual(node.id, accent);
    const rank = getSkillRank(player, node.id);
    const check = canAllocateSkillNode(player, node.id);
    const maxed = rank >= node.maxRank;
    const rival = node.exclusiveGroup
      ? allNodes.find((other) => other.id !== node.id && other.exclusiveGroup === node.exclusiveGroup)
      : undefined;
    const lockedByRival = Boolean(rival && rank === 0 && getSkillRank(player, rival.id) > 0);
    const spentInBranch = getBranchPointsSpent(player, node.branchId);
    const isKeystone = node.id.startsWith('key_');
    const kindLabel = isKeystone
      ? '3RD JOB KEYSTONE'
      : node.kind === 'mutator'
        ? 'MUTATOR RUNE'
        : node.kind === 'passive'
          ? 'PASSIVE'
          : 'MASTERY';
    const pips = Array.from(
      { length: node.maxRank },
      (_, i) => `<span class="rank-pip${i < rank ? ' filled' : ''}"></span>`
    ).join('');
    const isFirstNode = !isKeystone && (node.kind === 'mastery' || node.reqBranchPoints === 0);
    const linkedSpell = isFirstNode ? (SPELLS[node.spellId ?? br?.spellId ?? ''] ?? null) : null;
    const abilityDescHtml = linkedSpell
      ? `
        <div class="tree-tt-ability-box">
          <div class="tree-tt-ability-head">
            <span class="tree-tt-ability-tag">ABILITY</span>
            <span class="tree-tt-ability-meta">${linkedSpell.mpCost > 0 ? `${linkedSpell.mpCost} MP` : '0 MP'} • ${(linkedSpell.cooldownMs / 1000).toFixed(1)}s CD${linkedSpell.range > 0 ? ` • ${linkedSpell.range}t` : ''}</span>
          </div>
          <div class="tree-tt-ability-desc">${esc(linkedSpell.description)}</div>
        </div>
        <div class="tree-tt-mastery-label">Mastery Upgrade</div>
      `
      : '';
    modalUiState.inspectedTreeNodeId = nodeId;

    const html = `
      <div class="equip-tooltip-head">
        <span class="tree-node-socket tree-tt-socket is-${node.kind}" style="--node-bg:${vis.bg}; --node-bg2:${vis.bg2}; --node-rim:${vis.rim}; --node-fg:${vis.fg};">
          ${vis.iconSvg}
        </span>
        <div class="equip-tooltip-title-col">
          <div class="equip-tooltip-title-row">
            <strong style="color:${accent}">${esc(node.name)}</strong>
            <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
          </div>
          <div class="equip-tooltip-badges">
            <span class="item-rarity-pill" style="color:${isKeystone ? '#fde047' : node.kind === 'mutator' ? '#f4b860' : node.kind === 'passive' ? '#7dd3fc' : '#fde68a'};">${kindLabel}</span>
            <span class="item-rarity-pill">Rank ${rank}/${node.maxRank}</span>
            ${br ? `<span class="item-rarity-pill">${esc(br.name)}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="tree-tt-pips-row">
        <div class="rank-pips">${pips}</div>
        <span class="tree-tt-req${spentInBranch >= node.reqBranchPoints ? ' is-met' : ''}">${
          node.reqBranchPoints > 0
            ? `1 pt/rank • Req ${node.reqBranchPoints} pt${node.reqBranchPoints === 1 ? '' : 's'} (${spentInBranch}/${node.reqBranchPoints})`
            : isKeystone
              ? '1 pt/rank • Awakening Keystone'
              : '1 pt/rank • Base Tier'
        }</span>
      </div>
      ${abilityDescHtml}
      <div class="equip-tooltip-stats">${esc(node.description)}</div>
      ${rival ? `<div class="tree-tt-exclusive-note">Exclusive choice with <strong>${esc(rival.name)}</strong></div>` : ''}
      <div class="equip-tooltip-actions">
        ${
          maxed
            ? '<span class="skill-node-state state-active">MAX RANK ACTIVE ✓</span>'
            : lockedByRival
              ? `<span class="skill-node-state state-locked">EXCLUSIVE • LOCKED</span>`
              : check.ok
                ? `<button type="button" class="btn-primary btn-xs" data-alloc-sp="${node.id}">${
                    node.kind === 'mutator' ? 'Unlock Mutator (1 Pt)' : `+1 Rank • 1 Pt (${unspentSp} left)`
                  }</button>`
                : `<span class="tree-tt-lock-reason">${esc(check.reason ?? 'Requirements not met')}</span>`
        }
      </div>`;

    mountAnchoredTooltip({
      owner: 'spells',
      key: `tree-node:${nodeId}`,
      anchorEl,
      html,
      borderColor: maxed ? '#4ade80' : accent,
      preferredSide: 'right',
      ariaLabel: node.name,
      bindEvents: (tooltipEl) => {
        tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
          dismissEquipTooltip('spells');
        });
        tooltipEl.querySelector<HTMLButtonElement>('[data-alloc-sp]')?.addEventListener('click', () => {
          ctx.send({ type: 'allocate_sp', nodeId: node.id });
        });
      }
    });
  };

  const branchCols = isParagonView
    ? PARAGON_BRANCHES.map((br) => {
        const spentInBranch = getParagonBranchPointsSpent(player, br.id);
        const maxInBranch = getParagonBranchMaxPoints(br.id);
        const nodes = PARAGON_NODES.filter((n) => n.branchId === br.id);
        const rootNode = nodes.find((n) => n.slot === 'root');
        const leftNode = nodes.find((n) => n.slot === 'left');
        const rightNode = nodes.find((n) => n.slot === 'right');
        const branchLocked = paragonLocked || activeTierGate.blocked;
        const rootRank = rootNode ? getSkillRank(player, rootNode.id) : 0;
        const leftRank = leftNode ? getSkillRank(player, leftNode.id) : 0;
        const rightRank = rightNode ? getSkillRank(player, rightNode.id) : 0;

        const stemTopState = rootRank > 0 ? 'is-active' : 'is-locked';
        const leftEdgeState = leftRank > 0 ? 'is-active' : spentInBranch >= 10 ? 'is-ready' : 'is-locked';
        const rightEdgeState = rightRank > 0 ? 'is-active' : spentInBranch >= 25 ? 'is-ready' : 'is-locked';

        const renderParagonNode = (node: (typeof nodes)[number], leftPct: number, topPct: number): string => {
          const rank = getSkillRank(player, node.id);
          const check = canAllocateSkillNode(player, node.id);
          const maxed = rank >= node.maxRank;
          const vis = getSkillNodeVisual(node.id, br.accent);
          const isSel = modalUiState.activeEquipTooltipOwner === 'spells' && modalUiState.inspectedTreeNodeId === node.id;
          const statusClass = maxed
            ? 'is-maxed'
            : rank > 0
              ? check.ok
                ? 'is-invested is-available'
                : 'is-invested'
              : check.ok
                ? 'is-available'
                : 'is-locked';
          return `
            <button
              type="button"
              class="tree-node-btn ${statusClass}${isSel ? ' is-selected' : ''}"
              data-tree-node="${node.id}"
              data-node-kind="passive"
              data-tt-anchor="1"
              data-tt-owner="spells"
              style="left:${leftPct}%; top:${topPct}%; --node-bg:${vis.bg}; --node-bg2:${vis.bg2}; --node-rim:${vis.rim}; --node-fg:${vis.fg}; --branch-accent:${br.accent};"
              title="${esc(node.name)} (${rank}/${node.maxRank})"
              aria-label="${esc(node.name)} (${rank}/${node.maxRank})"
              ${activeTierGate.blocked ? 'tabindex="-1" aria-disabled="true"' : ''}
            >
              <span class="tree-node-socket is-passive">
                ${vis.iconSvg}
                ${check.ok && !maxed ? '<span class="tree-node-plus" aria-hidden="true">+</span>' : ''}
                <span class="tree-node-rank-pill">${rank}/${node.maxRank}</span>
              </span>
              <span class="tree-node-label">${esc(vis.short)}</span>
            </button>`;
        };

        return `
          <div class="ability-tree-branch${branchLocked ? ' is-branch-locked' : ''}" style="--branch-accent:${br.accent};">
            <div class="ability-tree-branch-head">
              <strong class="ability-tree-branch-title" style="color:${br.accent}">${esc(br.name)}</strong>
              <span class="branch-pts-pill${spentInBranch >= maxInBranch ? ' is-maxed' : ''}">${spentInBranch}/${maxInBranch}</span>
            </div>
            <div class="ability-tree-stage is-paragon-stage">
              <svg class="ability-tree-edges" viewBox="0 0 160 190" preserveAspectRatio="none" aria-hidden="true">
                <path class="tree-edge ${stemTopState}" d="M 80 34 L 80 80" />
                <path class="tree-edge ${leftEdgeState}" d="M 80 80 C 80 100, 42 94, 42 126" />
                <path class="tree-edge ${rightEdgeState}" d="M 80 80 C 80 100, 118 94, 118 126" />
              </svg>
              ${rootNode ? renderParagonNode(rootNode, 50, 22) : ''}
              ${leftNode ? renderParagonNode(leftNode, 26, 70) : ''}
              ${rightNode ? renderParagonNode(rightNode, 74, 70) : ''}
            </div>
          </div>`;
      }).join('')
    : tierBranches
        .map((br) => {
          const spentInBranch = getBranchPointsSpent(player, br.id);
          const maxInBranch = getBranchMaxPoints(br.id);
          const nodes = allNodes.filter((n) => n.branchId === br.id);
          const mastery = nodes.find((n) => n.kind === 'mastery');
          const mutators = nodes.filter((n) => n.kind === 'mutator');
          const mutLeft = mutators[0];
          const mutRight = mutators[1];
          const passive = nodes.find((n) => n.kind === 'passive');

          const lockedByJob = br.jobTier > jobTier;
          const lockedBySub = Boolean(br.requiredSubClass && br.requiredSubClass !== player.subClass);
          const lockedByThird = Boolean(br.requiredThirdJob && br.requiredThirdJob !== player.thirdJob);
          const lockedByLevel = (br.unlockLevel ?? 1) > player.level;
          const branchLocked = lockedByJob || lockedBySub || lockedByThird || lockedByLevel || activeTierGate.blocked;

          const branchPillHtml = lockedByJob
            ? `<span class="branch-pts-pill is-locked">${br.jobTier === 1 ? '1st Job' : br.jobTier === 2 ? '2nd Job' : '3rd Job'}</span>`
            : lockedByThird && br.requiredThirdJob
              ? `<span class="branch-pts-pill is-locked">${esc(THIRD_JOB_DEFS[br.requiredThirdJob].badge)}</span>`
              : lockedBySub && br.requiredSubClass
                ? `<span class="branch-pts-pill is-locked">${esc(SUBCLASS_DEFS[br.requiredSubClass].badge)}</span>`
                : lockedByLevel
                  ? `<span class="branch-pts-pill is-locked">Lv.${br.unlockLevel}</span>`
                  : `<span class="branch-pts-pill${spentInBranch >= maxInBranch ? ' is-maxed' : ''}">${spentInBranch}/${maxInBranch}</span>`;

          const masteryRank = mastery ? getSkillRank(player, mastery.id) : 0;
          const mutLeftRank = mutLeft ? getSkillRank(player, mutLeft.id) : 0;
          const mutRightRank = mutRight ? getSkillRank(player, mutRight.id) : 0;
          const passiveRank = passive ? getSkillRank(player, passive.id) : 0;

          const stemTopState = masteryRank > 0 ? 'is-active' : 'is-locked';
          const forkLeftState =
            mutLeftRank > 0
              ? 'is-active'
              : mutRightRank > 0
                ? 'is-rival'
                : spentInBranch >= 1
                  ? 'is-ready'
                  : 'is-locked';
          const forkRightState =
            mutRightRank > 0
              ? 'is-active'
              : mutLeftRank > 0
                ? 'is-rival'
                : spentInBranch >= 1
                  ? 'is-ready'
                  : 'is-locked';
          const mergeLeftState =
            mutLeftRank > 0 && passiveRank > 0
              ? 'is-active'
              : mutLeftRank > 0 && spentInBranch >= 2
                ? 'is-ready'
                : mutRightRank > 0
                  ? 'is-rival'
                  : 'is-locked';
          const mergeRightState =
            mutRightRank > 0 && passiveRank > 0
              ? 'is-active'
              : mutRightRank > 0 && spentInBranch >= 2
                ? 'is-ready'
                : mutLeftRank > 0
                  ? 'is-rival'
                  : 'is-locked';
          const spineBypassState =
            spentInBranch >= 2 && mutLeftRank === 0 && mutRightRank === 0
              ? passiveRank > 0
                ? 'is-active'
                : 'is-ready'
              : 'is-hidden';
          const stemBottomState = passiveRank > 0 ? 'is-active' : spentInBranch >= 2 ? 'is-ready' : 'is-locked';

          const renderTreeNode = (node: (typeof nodes)[number], leftPct: number, topPct: number): string => {
            const rank = getSkillRank(player, node.id);
            const check = canAllocateSkillNode(player, node.id);
            const maxed = rank >= node.maxRank;
            const lockedByRival =
              Boolean(node.exclusiveGroup) &&
              rank === 0 &&
              allNodes.some(
                (other) => other.id !== node.id && other.exclusiveGroup === node.exclusiveGroup && getSkillRank(player, other.id) > 0
              );
            const vis = getSkillNodeVisual(node.id, br.accent);
            const isSel = modalUiState.activeEquipTooltipOwner === 'spells' && modalUiState.inspectedTreeNodeId === node.id;
            const statusClass = maxed
              ? 'is-maxed'
              : lockedByRival
                ? 'is-rival-locked'
                : rank > 0
                  ? check.ok
                    ? 'is-invested is-available'
                    : 'is-invested'
                  : check.ok
                    ? 'is-available'
                    : 'is-locked';

            return `
              <button
                type="button"
                class="tree-node-btn ${statusClass}${isSel ? ' is-selected' : ''}"
                data-tree-node="${node.id}"
                data-node-kind="${node.kind}"
                data-tt-anchor="1"
                data-tt-owner="spells"
                style="left:${leftPct}%; top:${topPct}%; --node-bg:${vis.bg}; --node-bg2:${vis.bg2}; --node-rim:${vis.rim}; --node-fg:${vis.fg}; --branch-accent:${br.accent};"
                title="${esc(node.name)} (${rank}/${node.maxRank})"
                aria-label="${esc(node.name)} (${rank}/${node.maxRank})"
                ${activeTierGate.blocked ? 'tabindex="-1" aria-disabled="true"' : ''}
              >
                <span class="tree-node-socket is-${node.kind}">
                  ${vis.iconSvg}
                  ${check.ok && !maxed ? '<span class="tree-node-plus" aria-hidden="true">+</span>' : ''}
                  ${lockedByRival ? '<span class="tree-node-rival-x" aria-hidden="true">✕</span>' : ''}
                  <span class="tree-node-rank-pill">${rank}/${node.maxRank}</span>
                </span>
                <span class="tree-node-label">${esc(vis.short)}</span>
              </button>`;
          };

          const singleNode = nodes.length === 1 && !mutLeft && !mutRight ? nodes[0] : null;
          if (singleNode) {
            const singleRank = getSkillRank(player, singleNode.id);
            const singleIsKeystone = singleNode.id.startsWith('key_');
            return `
              <div class="ability-tree-branch${branchLocked ? ' is-branch-locked' : ''}" style="--branch-accent:${br.accent};">
                <div class="ability-tree-branch-head">
                  <strong class="ability-tree-branch-title" style="color:${br.accent}">${esc(br.name)}</strong>
                  ${branchPillHtml}
                </div>
                <div class="ability-tree-stage" style="min-height:132px;">
                  <svg class="ability-tree-edges" viewBox="0 0 160 140" preserveAspectRatio="none" aria-hidden="true">
                    <circle cx="80" cy="64" r="38" fill="none" stroke="${br.accent}" stroke-opacity="${singleRank > 0 ? '0.45' : '0.18'}" stroke-width="2" stroke-dasharray="${singleIsKeystone ? '5 4' : 'none'}" />
                  </svg>
                  ${renderTreeNode(singleNode, 50, 46)}
                </div>
              </div>`;
          }

          return `
            <div class="ability-tree-branch${branchLocked ? ' is-branch-locked' : ''}" style="--branch-accent:${br.accent};">
              <div class="ability-tree-branch-head">
                <strong class="ability-tree-branch-title" style="color:${br.accent}">${esc(br.name)}</strong>
                ${branchPillHtml}
              </div>
              <div class="ability-tree-stage">
                <svg class="ability-tree-edges" viewBox="0 0 160 220" preserveAspectRatio="none" aria-hidden="true">
                  <path class="tree-edge ${stemTopState}" d="M 80 29 L 80 72" />
                  <path class="tree-edge ${forkLeftState}" d="M 80 72 C 80 86, 40 78, 40 100" />
                  <path class="tree-edge ${forkRightState}" d="M 80 72 C 80 86, 120 78, 120 100" />
                  <line class="tree-edge-or-line" x1="60" y1="100" x2="100" y2="100" />
                  <path class="tree-edge tree-edge-bypass ${spineBypassState}" d="M 80 72 L 80 138" />
                  <path class="tree-edge ${mergeLeftState}" d="M 40 100 C 40 126, 80 122, 80 138" />
                  <path class="tree-edge ${mergeRightState}" d="M 120 100 C 120 126, 80 122, 80 138" />
                  <path class="tree-edge ${stemBottomState}" d="M 80 138 L 80 170" />
                </svg>
                <span class="tree-or-pill" style="left:50%; top:45.5%;">OR</span>
                ${mastery ? renderTreeNode(mastery, 50, 16.5) : ''}
                ${mutLeft ? renderTreeNode(mutLeft, 25, 49) : ''}
                ${mutRight ? renderTreeNode(mutRight, 75, 49) : ''}
                ${passive ? renderTreeNode(passive, 50, 81) : ''}
              </div>
            </div>`;
        })
        .join('');

  const visibleBranchCount = isParagonView ? PARAGON_BRANCHES.length : tierBranches.length;
  const gridColsClass = visibleBranchCount <= 2 || visibleBranchCount === 4 ? ' is-cols-2' : '';
  const tierSubtitle =
    isParagonView
      ? `Paragon Mastery (Lv.${PARAGON_UNLOCK_LEVEL}–200) • ${spentParagon}/${maxParagon} pts`
      : activeTreeTab === 0
        ? 'Starter Trees (Lv.1–9) • 20 pts max'
        : activeTreeTab === 1
          ? `${cls.name} 1st Job Trees (Lv.10–29) • 42 pts max`
          : activeTreeTab === 2
            ? `${subDef ? subDef.name : '2nd Job'} Trees (Lv.30–39) • ${max2} pts max`
            : `${thirdDef ? `${thirdDef.crestGlyph} ${thirdDef.name}` : '3rd Job'} Awakening Trees (Lv.${THIRD_JOB_UNLOCK_LEVEL}+) • ${max3} pts max`;

  const canChallengeMirror = jobTier === 2 && player.level >= THIRD_JOB_UNLOCK_LEVEL && !player.thirdJob && Boolean(thirdDef);
  const mirrorClearedFlag = Boolean(
    player.questFlags?.third_job_mirror_cleared ||
      (player.subClass && player.questFlags?.[`third_job_mirror_cleared_${player.subClass}`])
  );
  const thirdJobCtaHtml = canChallengeMirror && thirdDef
    ? `
      <div class="talents-banner" style="border-color:${thirdDef.color}88; margin-bottom:8px;">
        <div>
          <div class="talents-banner-title" style="color:${thirdDef.color};">${esc(thirdDef.crestGlyph)} 3rd Job Awakening Ready: ${esc(thirdDef.name)}</div>
          <div class="talents-banner-sub">${
            mirrorClearedFlag
              ? `Mirror Trial conquered! Awaken now to claim +${THIRD_JOB_BONUS_SP} Ability Points, 2 Lv.${THIRD_JOB_UNLOCK_LEVEL} abilities, and the ${esc(thirdDef.keystoneName)} keystone.`
              : `Enter the Starloom Mirror Sanctum to duel your ${esc(thirdDef.name)} Phantom and unlock your Lv.${THIRD_JOB_UNLOCK_LEVEL} 3rd Job!`
          }</div>
        </div>
        <div class="talents-banner-actions">
          ${
            mirrorClearedFlag
              ? `<button type="button" class="btn-primary btn-xs" data-awaken-third-job="1">Awaken 3rd Job (+${THIRD_JOB_BONUS_SP} Ability Points)</button>`
              : `<button type="button" class="btn-primary btn-xs" data-start-third-trial="1">Enter Mirror Trial</button>`
          }
        </div>
      </div>`
    : '';

  const gateOverlayHtml = activeTierGate.blocked
    ? `
      <div class="ability-tree-gate-overlay" role="status" aria-live="polite">
        <div class="ability-tree-gate-card">
          <div class="ability-tree-gate-icon" aria-hidden="true">${TREE_TIER_LOCK_SVG}</div>
          <div class="ability-tree-gate-title">${esc(activeTierGate.targetTierLabel ?? 'Job')} Ability Tree Locked</div>
          <p class="ability-tree-gate-msg">${esc(activeTierGate.message ?? '')}</p>
          <button type="button" class="btn-primary btn-xs" data-goto-tree-tier="${activeTierGate.requiredTier ?? 0}">
            Go to ${esc(activeTierGate.requiredTierLabel ?? 'Beginner')} Abilities${typeof activeTierGate.remaining === 'number' ? ` (${activeTierGate.remaining} left)` : ''}
          </button>
        </div>
      </div>`
    : '';

  container.innerHTML = `
    ${tabsHtml}
    <div class="talents-body">
      ${thirdJobCtaHtml}
      <div class="talents-banner ability-tree-top-bar">
        <div>
          <div class="talents-banner-title">Ability Points: <strong style="color:#c084fc">${unspentSp}</strong></div>
          <div class="talents-banner-sub">${esc(tierSubtitle)} • +2 pts every level</div>
        </div>
        <div class="talents-banner-actions">
          ${spScroll ? `<button type="button" class="btn-secondary btn-xs" id="btn-use-sp-reset">Reset (×${spScroll.quantity})</button>` : '<span class="talents-hint-pill">Reset Scroll at Quartermaster</span>'}
        </div>
      </div>
      <div class="ability-tree-tier-tabs" role="tablist" aria-label="Ability Tree Job Tier">
        <button type="button" role="tab" class="ability-tree-tier-btn${activeTreeTab === 0 ? ' active' : ''}" data-tree-tier="0">
          <span>Beginner</span>
          <span class="ability-tree-tier-count">${spent0}/${max0}</span>
        </button>
        <button
          type="button"
          role="tab"
          class="ability-tree-tier-btn${activeTreeTab === 1 ? ' active' : ''}${tier1Locked ? ' is-tier-locked' : tier1PointGate.blocked ? ' is-tier-point-gated' : ''}"
          data-tree-tier="1"
          ${tier1Locked ? `disabled aria-disabled="true" title="Unlock 1st Job (${esc(cls.name)}) at Lv.${FIRST_JOB_UNLOCK_LEVEL} via ${esc(instructor.shortName)} in ${esc(instructor.hall)}"` : tier1PointGate.blocked ? `title="${esc(tier1PointGate.message ?? '')}"` : ''}
        >
          <span>1st Job</span>
          <span class="ability-tree-tier-count">${tier1Locked ? `${TREE_TIER_LOCK_SVG}Lv.${FIRST_JOB_UNLOCK_LEVEL}` : tier1PointGate.blocked ? `${TREE_TIER_LOCK_SVG}${spent1}/${max1}` : `${spent1}/${max1}`}</span>
        </button>
        ${
          player.level >= 15 || maxUnlockedTier >= 2
            ? `<button
          type="button"
          role="tab"
          class="ability-tree-tier-btn${activeTreeTab === 2 ? ' active' : ''}${tier2Locked ? ' is-tier-locked' : tier2PointGate.blocked ? ' is-tier-point-gated' : ''}"
          data-tree-tier="2"
          ${tier2Locked ? `disabled aria-disabled="true" title="Unlock 2nd Job at Lv.${SUBCLASS_UNLOCK_LEVEL} via ${esc(instructor.shortName)} in ${esc(instructor.hall)}"` : tier2PointGate.blocked ? `title="${esc(tier2PointGate.message ?? '')}"` : ''}
        >
          <span>2nd Job</span>
          <span class="ability-tree-tier-count">${tier2Locked ? `${TREE_TIER_LOCK_SVG}Lv.${SUBCLASS_UNLOCK_LEVEL}` : tier2PointGate.blocked ? `${TREE_TIER_LOCK_SVG}${spent2}/${max2}` : `${spent2}/${max2}`}</span>
        </button>`
            : ''
        }
        ${
          player.level >= 50 || !tier3Locked
            ? `<button
          type="button"
          role="tab"
          class="ability-tree-tier-btn${activeTreeTab === 3 ? ' active' : ''}${tier3Locked ? ' is-tier-locked' : tier3PointGate.blocked ? ' is-tier-point-gated' : ''}"
          data-tree-tier="3"
          ${tier3Locked ? `disabled aria-disabled="true" title="Awaken 3rd Job at Lv.${THIRD_JOB_UNLOCK_LEVEL} via the Starloom Mirror Trial"` : tier3PointGate.blocked ? `title="${esc(tier3PointGate.message ?? '')}"` : ''}
        >
          <span>3rd Job</span>
          <span class="ability-tree-tier-count">${tier3Locked ? `${TREE_TIER_LOCK_SVG}Lv.${THIRD_JOB_UNLOCK_LEVEL}` : tier3PointGate.blocked ? `${TREE_TIER_LOCK_SVG}${spent3}/${max3}` : `${spent3}/${max3}`}</span>
        </button>`
            : ''
        }
        ${
          player.level >= 30 || !paragonLocked
            ? `<button
          type="button"
          role="tab"
          class="ability-tree-tier-btn${isParagonView ? ' active' : ''}${paragonLocked ? ' is-tier-locked' : paragonPointGate.blocked ? ' is-tier-point-gated' : ''}"
          data-tree-tier="paragon"
          ${paragonLocked ? `disabled aria-disabled="true" title="Unlock Paragon Mastery at Lv.${PARAGON_UNLOCK_LEVEL} after claiming 2nd Job"` : paragonPointGate.blocked ? `title="${esc(paragonPointGate.message ?? '')}"` : ''}
        >
          <span>Paragon</span>
          <span class="ability-tree-tier-count">${paragonLocked ? `${TREE_TIER_LOCK_SVG}Lv.${PARAGON_UNLOCK_LEVEL}` : paragonPointGate.blocked ? `${TREE_TIER_LOCK_SVG}${spentParagon}/${maxParagon}` : `${spentParagon}/${maxParagon}`}</span>
        </button>`
            : ''
        }
      </div>
      <div class="ability-tree-grid-wrap${activeTierGate.blocked ? ' is-tier-point-gated' : ''}">
        <div class="ability-tree-grid${gridColsClass}"${activeTierGate.blocked ? ' aria-hidden="true"' : ''}>${branchCols}</div>
        ${gateOverlayHtml}
      </div>
    </div>
  `;

  bindEquipTooltipScrollDismiss(container, 'spells');

  container.querySelectorAll<HTMLButtonElement>('[data-abilities-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('spells');
      const next = btn.dataset.abilitiesTab as AbilitiesTabMode;
      if (next) ctx.onSetAbilitiesTab(next);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-start-third-trial]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('spells');
      ctx.send({ type: 'start_third_job_trial' });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-awaken-third-job]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('spells');
      ctx.send({ type: 'awaken_third_job' });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-tree-tier], [data-goto-tree-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      const raw = btn.dataset.treeTier ?? btn.dataset.gotoTreeTier;
      if (raw === 'paragon') {
        if (paragonLocked) return;
        dismissEquipTooltip('spells');
        treeTierTab = 'paragon';
        renderSpells(container, ctx);
        return;
      }
      const nextTier = Number(raw) as JobTier;
      if (nextTier > maxUnlockedTier) return;
      dismissEquipTooltip('spells');
      if (nextTier === 0 || nextTier === 1 || nextTier === 2 || nextTier === 3) {
        treeTierTab = nextTier;
        renderSpells(container, ctx);
      }
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-use-sp-reset')?.addEventListener('click', () => {
    if (spScroll) {
      dismissEquipTooltip('spells');
      ctx.send({ type: 'use_item', itemId: spScroll.id });
    }
  });

  if (activeTierGate.blocked) {
    dismissEquipTooltip('spells');
    return;
  }

  container.querySelectorAll<HTMLButtonElement>('[data-tree-node]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nodeId = btn.dataset.treeNode;
      if (!nodeId) return;
      if (modalUiState.activeEquipTooltipOwner === 'spells' && modalUiState.activeEquipTooltipKey === `tree-node:${nodeId}`) {
        dismissEquipTooltip('spells');
      } else {
        openTreeNodeTooltip(nodeId, btn);
      }
    });
  });

  if (modalUiState.activeEquipTooltipOwner === 'spells' && modalUiState.inspectedTreeNodeId) {
    const anchor = container.querySelector<HTMLButtonElement>(`[data-tree-node="${modalUiState.inspectedTreeNodeId}"]`);
    if (anchor) {
      openTreeNodeTooltip(modalUiState.inspectedTreeNodeId, anchor);
    } else {
      dismissEquipTooltip('spells');
    }
  }
}

let partyModalTab: 'party' | 'lfg' = 'party';
type LfgActivityKey = 'pq' | 'rift' | 'trial' | 'world_boss' | 'open_world';
let lfgActivityFilter: 'all' | LfgActivityKey = 'all';

const LFG_ACTIVITY_META: Array<{ id: LfgActivityKey; label: string }> = [
  { id: 'pq', label: 'Party Quests' },
  { id: 'rift', label: 'Arcane Rifts' },
  { id: 'trial', label: 'Endless Trial' },
  { id: 'world_boss', label: 'World Boss' },
  { id: 'open_world', label: 'Open World' }
];


function renderMerchant(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone } = ctx;
  const buybackList = player.buybackItems ?? [];
  const sellableCount = player.inventory.filter((it) => it.kind !== 'quest').length;
  const tabsHtml = `
    <div class="talents-tabs" style="margin-bottom:6px;">
      <button type="button" class="talents-tab-btn${merchantTab === 'stock' ? ' active' : ''}" data-merchant-tab="stock">Shop Stock</button>
      <button type="button" class="talents-tab-btn${merchantTab === 'sell' ? ' active' : ''}" data-merchant-tab="sell">Sell (${sellableCount})</button>
      <button type="button" class="talents-tab-btn${merchantTab === 'buyback' ? ' active' : ''}" data-merchant-tab="buyback">Buyback (${buybackList.length})</button>
    </div>`;

  const bindMerchantTabs = () => {
    container.querySelectorAll<HTMLButtonElement>('[data-merchant-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const raw = btn.dataset.merchantTab;
        const next: 'stock' | 'sell' | 'buyback' = raw === 'sell' ? 'sell' : raw === 'buyback' ? 'buyback' : 'stock';
        if (next !== merchantTab) {
          merchantTab = next;
          dismissEquipTooltip('merchant');
          renderMerchant(container, ctx);
        }
      });
    });
  };

  if (merchantTab === 'sell') {
    renderShopSellTab(container, ctx, 'merchant', tabsHtml, bindMerchantTabs, () => renderMerchant(container, ctx));
    return;
  }

  if (merchantTab === 'buyback') {
    const bbRows =
      buybackList.length === 0
        ? `<div class="panel-card" style="padding:12px; text-align:center; color:var(--ink-muted); font-size:0.78rem;">
             No recently sold items this session. Up to 10 items sold individually or via Sell All appear here at their exact sale price!
           </div>`
        : buybackList
            .map((entry) => {
              const item = entry.item;
              const r = RARITY_TABLE[item.rarity];
              const canAfford = player.gold >= entry.soldPrice;
              const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : {};
              const statLine = item.kind === 'equipment' ? formatStats(eff) : esc(item.description);
              const upgSuffix = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
              const qtySuffix = item.quantity > 1 ? ` ×${item.quantity}` : '';
              return `
                <div class="item-card item-card-with-sprite" style="border-color:${r.color}66;">
                  ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
                  <div class="item-card-content">
                    <div class="item-card-top">
                      <span class="item-name" style="color:${r.color};">${esc(item.name)}${upgSuffix}${qtySuffix}</span>
                      <span class="item-card-pills">
                        ${renderItemClassBadge(item, player)}
                        <span class="gold-pill">${entry.soldPrice}g</span>
                      </span>
                    </div>
                    <div class="item-stats-line">${statLine}</div>
                    <div class="item-actions">
                      <button type="button" class="btn-primary btn-xs" data-buyback-id="${item.id}" ${canAfford ? '' : 'disabled'}>
                        Buy Back (${entry.soldPrice}g)
                      </button>
                    </div>
                  </div>
                </div>`;
            })
            .join('');

    container.innerHTML = `
      ${tabsHtml}
      <div class="bag-section-bar">
        <div style="font-size:0.8rem; color:var(--ink-muted);">Your Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong> • Exact sale price refund</div>
        ${renderSellJunkBtnHtml(player, compactPhone)}
      </div>
      ${renderSellAllSafetyBannerHtml(player)}
      <div class="shop-grid">${bbRows}</div>
    `;

    bindMerchantTabs();
    bindBagSellButtons(container, ctx, () => renderMerchant(container, ctx));
    container.querySelectorAll<HTMLButtonElement>('[data-buyback-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.buybackId;
        if (id) ctx.send({ type: 'buyback_item', itemId: id });
      });
    });
    return;
  }

  const splitFutureStock = player.level < 20;
  const accessibleStock = splitFutureStock
    ? MERCHANT_STOCK.filter((offer) => !offer.minLevel || offer.minLevel <= player.level)
    : MERCHANT_STOCK;
  const futureStock = splitFutureStock
    ? MERCHANT_STOCK.filter((offer) => Boolean(offer.minLevel && offer.minLevel > player.level))
    : [];
  const futureLevelRange =
    futureStock.length > 0
      ? (() => {
          const levels = futureStock.map((o) => o.minLevel ?? 20);
          const lo = Math.min(...levels);
          const hi = Math.max(...levels);
          return lo === hi ? `Lv.${lo}` : `Lv.${lo}–${hi}`;
        })()
      : '';
  const futureSummary = `Future-Tier Stock (${futureLevelRange} • ${futureStock.length} locked)`;

  if (compactPhone) {
    renderCompactShopGrid(
      container,
      ctx,
      'merchant',
      accessibleStock,
      `${tabsHtml}<div class="bag-section-bar" style="margin-bottom:2px;">
        <div style="font-size:0.76rem; color:var(--ink-muted);">Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></div>
        ${renderSellJunkBtnHtml(player, true)}
      </div>${renderSellAllSafetyBannerHtml(player)}`,
      () => renderMerchant(container, ctx),
      false,
      futureStock.length > 0 ? { summary: futureSummary, offers: futureStock } : undefined
    );
    bindMerchantTabs();
    return;
  }

  const renderDesktopOfferCard = (offer: (typeof MERCHANT_STOCK)[number]): string => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    const shopRarity: Rarity =
      offer.templateId === 'safe_charm' ? 'rare' : offer.templateId === 'starlight_stone' ? 'uncommon' : 'common';
    const reqUnlock = getRequiredQuestUnlockForTemplate(offer.templateId);
    const questLocked = Boolean(reqUnlock && !hasQuestUnlock(player, reqUnlock));
    const levelLocked = Boolean(offer.minLevel && player.level < offer.minLevel);
    const isLocked = questLocked || levelLocked;
    const lockMeta = reqUnlock ? QUEST_UNLOCK_METADATA[reqUnlock] : null;
    const compareHtml =
      tpl.kind === 'equipment' && tpl.slot && tpl.baseStats
        ? renderEquipCompareHtml(player, tpl.baseStats, tpl.slot, false)
        : '';
    return `
      <div class="item-card item-card-with-sprite${isLocked ? ' shop-item-locked' : ''}">
        ${renderItemIconTile(offer.templateId, shopRarity, { compact: true, viewerClassId: player.classId })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name">${esc(tpl.name)}</span>
            <span class="item-card-pills">
              ${renderItemClassBadge(tpl, player)}
              <span class="gold-pill">${offer.price}g</span>
            </span>
          </div>
          <div class="item-stats-line">${esc(tpl.description)}</div>
          ${compareHtml}
          ${
            questLocked && lockMeta
              ? `<div class="quest-lock-note">${pixelIconHtml('lock', 'px-icon-xs')} Quest Required: <strong>${esc(lockMeta.questName)}</strong></div>`
              : levelLocked
                ? `<div class="quest-lock-note">${pixelIconHtml('lock', 'px-icon-xs')} Requires Character <strong>Lv.${offer.minLevel}</strong></div>`
                : ''
          }
          <div class="item-actions">
            <button type="button" class="btn-secondary" data-buy="${offer.templateId}" ${isLocked || player.gold < offer.price ? 'disabled' : ''}>
              ${questLocked ? `${pixelIconHtml('lock', 'px-icon-xs')} Quest Locked` : levelLocked ? `${pixelIconHtml('lock', 'px-icon-xs')} Requires Lv.${offer.minLevel}` : `Buy (${offer.price}g)`}
            </button>
          </div>
        </div>
      </div>`;
  };

  const rows = accessibleStock.map(renderDesktopOfferCard).join('');
  const futureBlockHtml =
    futureStock.length > 0
      ? `
        <details class="progressive-disclosure-block">
          <summary>${esc(futureSummary)}</summary>
          <div class="shop-grid">${futureStock.map(renderDesktopOfferCard).join('')}</div>
        </details>`
      : '';

  container.innerHTML = `
    ${tabsHtml}
    <div class="bag-section-bar">
      <div style="font-size:0.8rem; color:var(--ink-muted);">Your Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></div>
      ${renderSellJunkBtnHtml(player, false)}
    </div>
    ${renderSellAllSafetyBannerHtml(player)}
    <div class="shop-grid">${rows}</div>
    ${futureBlockHtml}
  `;

  bindMerchantTabs();
  bindBagSellButtons(container, ctx, () => renderMerchant(container, ctx));
  container.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'buy_item', templateId: btn.dataset.buy! }));
  });
}

function renderSettings(container: HTMLElement, ctx: ModalContext): void {
  const pct = Math.round(ctx.minimapScale * 100);
  const musicPct = Math.round(ctx.musicVolume * 100);
  const sfxPct = Math.round(ctx.sfxVolume * 100);
  const presets = [
    { label: 'S · 75%', scale: 0.75 },
    { label: 'M · 100%', scale: 1.0 },
    { label: 'L · 135%', scale: 1.35 },
    { label: 'XL · 170%', scale: 1.7 }
  ];
  const presetHtml = presets
    .map(
      (p) =>
        `<button type="button" class="settings-preset-btn${Math.abs(ctx.minimapScale - p.scale) < 0.03 ? ' active' : ''}" data-minimap-preset="${p.scale}" ${ctx.showMinimap ? '' : 'disabled'}>${p.label}</button>`
    )
    .join('');

  const musicPresets = [
    { label: 'Soft · 30%', vol: 0.3 },
    { label: 'Cozy · 55%', vol: 0.55 },
    { label: 'Full · 90%', vol: 0.9 }
  ];
  const musicPresetHtml = musicPresets
    .map(
      (p) =>
        `<button type="button" class="settings-preset-btn${Math.abs(ctx.musicVolume - p.vol) < 0.04 ? ' active' : ''}" data-music-preset="${p.vol}" ${ctx.musicEnabled ? '' : 'disabled'}>${p.label}</button>`
    )
    .join('');

  const sfxPresets = [
    { label: 'Soft · 35%', vol: 0.35 },
    { label: 'Cozy · 75%', vol: 0.75 },
    { label: 'Full · 100%', vol: 1.0 }
  ];
  const sfxPresetHtml = sfxPresets
    .map(
      (p) =>
        `<button type="button" class="settings-preset-btn${Math.abs(ctx.sfxVolume - p.vol) < 0.04 ? ' active' : ''}" data-sfx-preset="${p.vol}" ${ctx.soundEnabled ? '' : 'disabled'}>${p.label}</button>`
    )
    .join('');

  const canSkipStarfall = isTutorialZoneId(ctx.player.zoneId) && !ctx.player.tutorial?.completed;
  if (!canSkipStarfall && modalUiState.confirmSkipStarfall) {
    modalUiState.confirmSkipStarfall = false;
  }
  const starfallSkipCardHtml = canSkipStarfall
    ? `
      <div class="settings-summary-card settings-skip-card">
        <div class="settings-toggle-row">
          <div class="settings-toggle-info">
            <strong>Skip Starfall Isle — Sail to Valenhold Haven</strong>
            <span class="settings-toggle-desc">Board the mainland ferry immediately with your class starter armor, 3× Grilled Perch, and 2× Sapphire Potions. You cannot return to Starfall Isle after departing.</span>
          </div>
          ${
            modalUiState.confirmSkipStarfall
              ? `<div class="settings-skip-confirm-actions">
                   <button type="button" id="btn-confirm-skip-starfall" class="btn-primary btn-xs">Confirm &amp; Sail Now</button>
                   <button type="button" id="btn-cancel-skip-starfall" class="btn-secondary btn-xs">Cancel</button>
                 </div>`
              : `<button type="button" id="btn-start-skip-starfall" class="btn-secondary btn-xs">Sail to Valenhold</button>`
          }
        </div>
      </div>`
    : '';

  const modFastXpEnabled = Boolean(ctx.player.isModerator && ctx.player.fastXpEnabled);
  const modFastXpCardHtml = ctx.player.isModerator
    ? `
      <div class="settings-summary-card settings-mod-card">
        <div class="settings-mod-header">
          ${pixelIconHtml('mod_badge', 'px-icon-xs')}
          <span>Moderator Tools</span>
        </div>
        <div class="settings-toggle-row">
          <div class="settings-toggle-info">
            <strong>Fast XP Mode (Personal)</strong>
            <span class="settings-toggle-desc">Boosts only your own character to 5× Character XP &amp; 3× Skill XP for rapid live testing while other players remain on standard 1× rates.</span>
            <span id="modal-mod-fast-xp-pill" class="settings-mod-rate-pill${modFastXpEnabled ? ' is-active' : ''}">${modFastXpEnabled ? 'Active: 5× Character XP • 3× Skill XP' : 'Off: Standard 1× Rates'}</span>
          </div>
          <label class="settings-switch" aria-label="Toggle Moderator Fast XP">
            <input id="modal-toggle-mod-fast-xp" type="checkbox" ${modFastXpEnabled ? 'checked' : ''} />
            <span class="settings-switch-slider"></span>
          </label>
        </div>
      </div>`
    : '';

  container.innerHTML = `
    ${starfallSkipCardHtml}
    ${modFastXpCardHtml}
    <div class="settings-summary-card">
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Zone Background Music</strong>
          <span class="settings-toggle-desc">Whimsical area-themed music that crossfades as you travel between towns, lakes, forests, mines, ruins, and dungeons.</span>
          <span class="music-now-playing-pill">♪ Now Playing: <strong>${esc(ctx.currentTrackTitle)}</strong> — ${esc(ctx.currentTrackVibe)}</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Background Music">
          <input id="modal-toggle-music" type="checkbox" ${ctx.musicEnabled ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div id="modal-music-vol-row" class="settings-range-row${ctx.musicEnabled ? '' : ' settings-row-disabled'}">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>Music Volume</strong>
            <span class="settings-toggle-desc">Balance background melodies beneath combat &amp; skilling SFX.</span>
          </div>
          <span id="modal-music-vol-value" class="settings-range-value">${musicPct}%</span>
        </div>
        <input
          id="modal-music-vol-slider"
          class="settings-range-slider"
          type="range"
          min="10"
          max="100"
          step="5"
          value="${musicPct}"
          aria-label="Music Volume Percentage"
          ${ctx.musicEnabled ? '' : 'disabled'}
        />
        <div class="settings-size-presets" role="group" aria-label="Music Volume Presets">
          ${musicPresetHtml}
        </div>
      </div>
      ${
        ctx.musicCatalog && ctx.musicCatalog.length > 0 && ctx.onPreviewMusicTrack
          ? `<div id="modal-music-jukebox-row" class="settings-range-row music-jukebox-row">
              <div class="settings-range-head">
                <div class="settings-toggle-info">
                  <strong>Soundtrack Jukebox</strong>
                  <span class="settings-toggle-desc">Audition any realm&apos;s theme, or follow your current zone automatically.</span>
                </div>
              </div>
              <div class="music-jukebox-controls">
                <select id="modal-music-jukebox-select" class="music-jukebox-select" aria-label="Preview Soundtrack Theme">
                  <option value="" ${!ctx.previewTrackId ? 'selected' : ''}>Auto — Follow Current Zone</option>
                  ${ctx.musicCatalog
                    .map(
                      (t) =>
                        `<option value="${esc(t.id)}" ${ctx.previewTrackId === t.id ? 'selected' : ''}>♪ ${esc(t.title)}</option>`
                    )
                    .join('')}
                </select>
                ${
                  ctx.previewTrackId
                    ? '<button type="button" id="modal-music-jukebox-reset" class="btn-secondary btn-xs">Zone Auto</button>'
                    : ''
                }
                ${
                  ctx.onToggleCombatPreview
                    ? `<button type="button" id="modal-music-boss-preview" class="btn-secondary btn-xs${ctx.combatPreviewActive ? ' is-boss-preview-active' : ''}" title="Preview synchronized orchestral boss percussion &amp; brass intensity layer">${ctx.combatPreviewActive ? 'Boss Layer: ON' : 'Test Boss Layer'}</button>`
                    : ''
                }
              </div>
            </div>`
          : ''
      }
      ${
        ctx.onChangeMusicQuality
          ? `<div class="settings-range-row${ctx.musicEnabled ? '' : ' settings-row-disabled'}">
              <div class="settings-range-head">
                <div class="settings-toggle-info">
                  <strong>Orchestral Audio Engine</strong>
                  <span class="settings-toggle-desc">Stream pre-rendered studio orchestral stems per zone (auto-falls back offline) or use live real-time Web Audio synthesis.</span>
                </div>
              </div>
              <div class="settings-size-presets" role="group" aria-label="Orchestral Audio Engine">
                <button type="button" class="settings-preset-btn${(ctx.musicQualityMode ?? 'studio') === 'studio' ? ' active' : ''}" data-music-quality="studio" ${ctx.musicEnabled ? '' : 'disabled'}>Studio Orchestra</button>
                <button type="button" class="settings-preset-btn${ctx.musicQualityMode === 'synth' ? ' active' : ''}" data-music-quality="synth" ${ctx.musicEnabled ? '' : 'disabled'}>Live Synth</button>
              </div>
            </div>`
          : ''
      }
      ${
        ctx.onToggleDynamicCombatMusic
          ? `<div class="settings-toggle-row${ctx.musicEnabled ? '' : ' settings-row-disabled'}">
              <div class="settings-toggle-info">
                <strong>Dynamic Combat &amp; Boss Music</strong>
                <span class="settings-toggle-desc">Smoothly swell synchronized orchestral timpani, urgent strings, and brass horns during combat and boss fights.</span>
              </div>
              <label class="settings-switch" aria-label="Toggle Dynamic Combat Music">
                <input id="modal-toggle-dynamic-combat-music" type="checkbox" ${ctx.dynamicCombatMusic !== false ? 'checked' : ''} ${ctx.musicEnabled ? '' : 'disabled'} />
                <span class="settings-switch-slider"></span>
              </label>
            </div>`
          : ''
      }
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Sound Effects (SFX)</strong>
          <span class="settings-toggle-desc">Play spatialized retro combat, ability, loot, pet, and terrain footstep audio.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Sound Effects">
          <input id="modal-toggle-sound" type="checkbox" ${ctx.soundEnabled ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div id="modal-sfx-vol-row" class="settings-range-row${ctx.soundEnabled ? '' : ' settings-row-disabled'}">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>SFX Volume</strong>
            <span class="settings-toggle-desc">Master gain for combat hits, crits, chimes, and footsteps (0%–100%).</span>
          </div>
          <span id="modal-sfx-vol-value" class="settings-range-value">${sfxPct}%</span>
        </div>
        <input
          id="modal-sfx-vol-slider"
          class="settings-range-slider"
          type="range"
          min="0"
          max="100"
          step="5"
          value="${sfxPct}"
          aria-label="SFX Volume Percentage"
          ${ctx.soundEnabled ? '' : 'disabled'}
        />
        <div class="settings-size-presets" role="group" aria-label="SFX Volume Presets">
          ${sfxPresetHtml}
        </div>
      </div>
      ${
        ctx.onPreviewSfxFanfare
          ? `<div id="modal-sfx-fanfare-row" class="settings-range-row${ctx.soundEnabled ? '' : ' settings-row-disabled'}">
              <div class="settings-range-head">
                <div class="settings-toggle-info">
                  <strong>Orchestral SFX Fanfares</strong>
                  <span class="settings-toggle-desc">Studio harp, celesta, French horn &amp; timpani stings with smooth BGM ducking. Tap any cue to audition:</span>
                </div>
              </div>
              <div class="settings-size-presets" role="group" aria-label="Audition Orchestral SFX Fanfares">
                <button type="button" class="settings-preset-btn" data-sfx-fanfare="level_up" ${ctx.soundEnabled ? '' : 'disabled'}>Level Up</button>
                <button type="button" class="settings-preset-btn" data-sfx-fanfare="job_advance" ${ctx.soundEnabled ? '' : 'disabled'}>Job</button>
                <button type="button" class="settings-preset-btn" data-sfx-fanfare="quest_complete" ${ctx.soundEnabled ? '' : 'disabled'}>Quest</button>
                <button type="button" class="settings-preset-btn" data-sfx-fanfare="mythic_drop" ${ctx.soundEnabled ? '' : 'disabled'}>Mythic</button>
                <button type="button" class="settings-preset-btn" data-sfx-fanfare="pq_clear" ${ctx.soundEnabled ? '' : 'disabled'}>PQ Clear</button>
                <button type="button" class="settings-preset-btn" data-sfx-fanfare="forge_success" ${ctx.soundEnabled ? '' : 'disabled'}>Forge</button>
                <button type="button" class="settings-preset-btn" data-sfx-fanfare="boss_horn" ${ctx.soundEnabled ? '' : 'disabled'}>Boss Horn</button>
                <button type="button" class="settings-preset-btn" data-sfx-fanfare="boss_spawn" ${ctx.soundEnabled ? '' : 'disabled'}>Boss Herald</button>
                <button type="button" class="settings-preset-btn" data-sfx-fanfare="boss_victory" ${ctx.soundEnabled ? '' : 'disabled'}>Boss Victory</button>
                <button type="button" class="settings-preset-btn" data-sfx-fanfare="defeat" ${ctx.soundEnabled ? '' : 'disabled'}>Defeat</button>
              </div>
            </div>`
          : ''
      }
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Minimap Overlay</strong>
          <span class="settings-toggle-desc">Show the top-right radar minimap with portals, allies, and nearby enemies.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Minimap Overlay">
          <input id="modal-toggle-minimap" type="checkbox" ${ctx.showMinimap ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div id="modal-minimap-size-row" class="settings-range-row${ctx.showMinimap ? '' : ' settings-row-disabled'}">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>Minimap Size</strong>
            <span class="settings-toggle-desc">Scale the minimap from compact (60%) to extra large (180%).</span>
          </div>
          <span id="modal-minimap-size-value" class="settings-range-value">${pct}%</span>
        </div>
        <input
          id="modal-minimap-size-slider"
          class="settings-range-slider"
          type="range"
          min="60"
          max="180"
          step="5"
          value="${pct}"
          aria-label="Minimap Size Percentage"
          ${ctx.showMinimap ? '' : 'disabled'}
        />
        <div class="settings-size-presets" role="group" aria-label="Minimap Size Presets">
          ${presetHtml}
        </div>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Biome Weather Particles</strong>
          <span class="settings-toggle-desc">Snowflakes, desert sand wisps, volcanic embers, falling petals, and lake sparkles.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Weather Particles">
          <input id="modal-toggle-weather" type="checkbox" ${ctx.showWeather ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>3rd Job Awakening Aura</strong>
          <span class="settings-toggle-desc">Display the golden class-tinted Starloom ring beneath Level 70+ awakened 3rd Job heroes.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle 3rd Job Awakening Aura">
          <input id="modal-toggle-third-job-aura" type="checkbox" ${ctx.showThirdJobAura ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Proximity Sign Labels</strong>
          <span class="settings-toggle-desc">Show concise, semi-transparent tooltips when walking near town shops and roadside signs.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Proximity Sign Labels">
          <input id="modal-toggle-proximity-signs" type="checkbox" ${ctx.showProximitySigns ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Day / Night Atmosphere</strong>
          <span class="settings-toggle-desc">Optional 24-minute outdoor dawn, golden dusk, and starlit twilight lighting with glowing lanterns &amp; fireflies.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Day/Night Atmosphere">
          <input id="modal-toggle-day-night" type="checkbox" ${ctx.dayNightCycle ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Auto-Pickup Gold Coins</strong>
          <span class="settings-toggle-desc">Automatically vacuum nearby gold coins dropped by monsters within 1.5 tiles.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Auto-Pickup Gold">
          <input id="modal-toggle-auto-gold" type="checkbox" ${ctx.player.lootSettings?.autoGoldPickup !== false ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-range-row">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>Loot Display &amp; Auto-Loot Filter</strong>
            <span class="settings-toggle-desc">Hide ground beams &amp; skip pet auto-loot below your chosen item rarity.</span>
          </div>
        </div>
        <div class="settings-size-presets" role="group" aria-label="Minimum Loot Filter Rarity">
          ${(['common', 'uncommon', 'rare', 'epic'] as const)
            .map((rar) => {
              const curRar = ctx.player.lootSettings?.minLootRarity ?? 'common';
              const label = rar === 'common' ? 'All' : `${RARITY_TABLE[rar].label}+`;
              return `<button type="button" class="settings-preset-btn${curRar === rar ? ' active' : ''}" data-loot-filter="${rar}">${label}</button>`;
            })
            .join('')}
        </div>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Camera Zoom</strong>
          <span class="settings-toggle-desc">Adjust battlefield camera scale (100%, 125%, 82%).</span>
        </div>
        <button id="modal-btn-zoom" type="button" class="btn-secondary">${esc(ctx.zoomLabel)}</button>
      </div>
      <div class="settings-range-row">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>Interface Layout</strong>
            <span class="settings-toggle-desc">Auto matches iPad &amp; touch tablets to the streamlined horizontal iPhone HUD and menus.</span>
          </div>
        </div>
        <div class="settings-size-presets" role="group" aria-label="Interface Layout Mode">
          <button type="button" class="settings-preset-btn${ctx.hudLayoutPref === 'auto' ? ' active' : ''}" data-hud-layout="auto">Auto</button>
          <button type="button" class="settings-preset-btn${ctx.hudLayoutPref === 'compact' ? ' active' : ''}" data-hud-layout="compact">Mobile &amp; iPad</button>
          <button type="button" class="settings-preset-btn${ctx.hudLayoutPref === 'desktop' ? ' active' : ''}" data-hud-layout="desktop">Desktop</button>
        </div>
      </div>
      <div class="settings-range-row">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>UI Font Scale</strong>
            <span class="settings-toggle-desc">Increase menu, tooltip, and chat text legibility across screens.</span>
          </div>
        </div>
        <div class="settings-size-presets" role="group" aria-label="UI Font Scale">
          <button type="button" class="settings-preset-btn${ctx.uiFontScale === 1 ? ' active' : ''}" data-ui-font-scale="1">100%</button>
          <button type="button" class="settings-preset-btn${ctx.uiFontScale === 1.15 ? ' active' : ''}" data-ui-font-scale="1.15">115%</button>
          <button type="button" class="settings-preset-btn${ctx.uiFontScale === 1.3 ? ' active' : ''}" data-ui-font-scale="1.3">130%</button>
        </div>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Reduced Screen Shake</strong>
          <span class="settings-toggle-desc">Dampen heavy critical hit and boss-slam camera shake.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Reduced Screen Shake">
          <input id="modal-toggle-reduced-shake" type="checkbox" ${ctx.reducedScreenShake ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-range-row">
        <div class="settings-range-head">
          <div class="settings-toggle-info">
            <strong>Floating Damage Text Size</strong>
            <span class="settings-toggle-desc">Scale floating damage numbers and combat callouts on the battlefield.</span>
          </div>
        </div>
        <div class="settings-size-presets" role="group" aria-label="Floating Damage Text Size">
          <button type="button" class="settings-preset-btn${ctx.damageTextScale === 'compact' ? ' active' : ''}" data-dmg-text-scale="compact">Compact</button>
          <button type="button" class="settings-preset-btn${ctx.damageTextScale === 'normal' ? ' active' : ''}" data-dmg-text-scale="normal">Normal</button>
          <button type="button" class="settings-preset-btn${ctx.damageTextScale === 'large' ? ' active' : ''}" data-dmg-text-scale="large">Large</button>
        </div>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Colorblind-Friendly Aggro &amp; Telegraphs</strong>
          <span class="settings-toggle-desc">Use high-contrast amber, vermilion, and sky-blue hues for boss telegraphs, aggro rings, and status tags.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Colorblind-Friendly Palette">
          <input id="modal-toggle-colorblind" type="checkbox" ${ctx.colorblindMode ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Left-Handed Touch Layout</strong>
          <span class="settings-toggle-desc">Mirror the touch movement stick to the bottom-right and combat buttons to the bottom-left.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Left-Handed Touch Layout">
          <input id="modal-toggle-left-handed" type="checkbox" ${ctx.leftHandedHud ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Live Combat Meter (DPS / HPS)</strong>
          <span class="settings-toggle-desc">Off by default (Advanced): show a compact tappable DPS, HPS &amp; ability breakdown pill during combat and Training Dummy parses.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Live Combat Meter">
          <input id="modal-toggle-combat-meter" type="checkbox" ${ctx.showCombatMeter ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="settings-toggle-row">
        <div class="settings-toggle-info">
          <strong>Tap Ground to Walk</strong>
          <span class="settings-toggle-desc">Tap open ground tiles to auto-path there (tapping NPCs, resource nodes &amp; loot always auto-approaches; press R to cycle targets).</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Tap Ground to Walk">
          <input id="modal-toggle-tap-ground-walk" type="checkbox" ${ctx.tapGroundToWalk ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
    </div>

    <div class="settings-summary-card damage-skin-card">
      <div class="damage-skin-header">
        <div>
          <strong>Combat Damage Skins</strong>
          <div class="settings-toggle-desc">Customize your floating combat hits &amp; critical strikes.</div>
        </div>
        <span class="item-rarity-pill" style="color:var(--gold-bright);">
          ${DAMAGE_SKIN_LIST.filter((s) => isDamageSkinUnlocked(ctx.player, s.id)).length} / ${DAMAGE_SKIN_LIST.length} Unlocked
        </span>
      </div>
      <div class="damage-skin-grid">
        ${DAMAGE_SKIN_LIST.map((skin) => {
          const unlocked = isDamageSkinUnlocked(ctx.player, skin.id);
          const active = (ctx.player.damageSkin ?? 'classic') === skin.id;
          return `
            <button
              type="button"
              class="damage-skin-tile${active ? ' is-active' : ''}${unlocked ? '' : ' is-locked'}"
              data-damage-skin="${skin.id}"
              ${unlocked ? '' : 'disabled'}
              title="${esc(unlocked ? skin.tagline : `Locked: ${skin.unlockLabel}`)}"
            >
              <div class="damage-skin-preview">
                <span class="dmg-sample-hit" style="color:${skin.hitColor}; font-family:${skin.fontFamily}; text-shadow: 0 1px 0 ${skin.critOutline}, 1px 0 0 ${skin.critOutline}, -1px 0 0 ${skin.critOutline}, 0 -1px 0 ${skin.critOutline};">84</span>
                <span class="dmg-sample-crit" style="color:${skin.critColor}; font-family:${skin.fontFamily}; text-shadow: 0 2px 0 ${skin.critOutline}, 1px 0 0 ${skin.critOutline}, -1px 0 0 ${skin.critOutline}, 0 -1px 0 ${skin.critOutline};">${esc(skin.sampleText)}</span>
              </div>
              <div class="damage-skin-meta">
                <strong>${esc(skin.name)}</strong>
                <span>${unlocked ? (active ? 'Equipped ✓' : 'Tap to Equip') : `${pixelIconHtml('lock', 'px-icon-xs')} ${esc(skin.unlockLabel)}`}</span>
              </div>
            </button>`;
        }).join('')}
      </div>
    </div>

    <div class="settings-summary-card keybinds-card">
      <div class="damage-skin-header">
        <div>
          <strong>Keyboard Shortcuts</strong>
          <div class="settings-toggle-desc">Tap any shortcut to assign a new key (Esc cancels).</div>
        </div>
        <button type="button" class="btn-secondary btn-xs" id="btn-reset-keybinds">Reset Defaults</button>
      </div>
      <div class="keybinds-grid">
        ${KEYBIND_LABELS.map((entry) => {
          const isCapturing = modalUiState.capturingKeybindAction === entry.id;
          const boundKey = ctx.keybinds[entry.id] ?? DEFAULT_KEYBINDS[entry.id];
          return `
            <div class="keybind-row">
              <span class="keybind-label">${esc(entry.label)}</span>
              <button
                type="button"
                class="keybind-cap-btn${isCapturing ? ' is-capturing' : ''}"
                data-rebind-action="${entry.id}"
                aria-label="Rebind ${esc(entry.label)}"
              >${isCapturing ? 'Press key...' : esc(formatKeybindDisplay(boundKey))}</button>
            </div>`;
        }).join('')}
      </div>
    </div>

    <div class="settings-summary-card">
      <div class="damage-skin-header">
        <div>
          <strong>Community Safety, Privacy &amp; Support</strong>
          <div class="settings-toggle-desc">Review our zero-tolerance Community Guidelines, Privacy Policy, or contact Support.</div>
        </div>
      </div>
      <div class="settings-legal-btn-row">
        <button type="button" class="btn-secondary btn-xs" data-settings-legal="terms">Terms &amp; Guidelines</button>
        <button type="button" class="btn-secondary btn-xs" data-settings-legal="privacy">Privacy Policy</button>
        <button type="button" class="btn-secondary btn-xs" data-settings-legal="support">Support</button>
      </div>
    </div>

    ${
      ctx.isOnlineAccount && ctx.onDeleteAccount
        ? `
          <div class="danger-zone-card" id="modal-delete-account-card">
            <h3>Delete Account Permanently</h3>
            <p>
              Permanently deletes your Lutik account${ctx.accountEmail ? ` (<strong>${esc(ctx.accountEmail)}</strong>)` : ''}, all characters, shared bank items, guild memberships, market listings, and player mail. <strong>This cannot be undone.</strong>
            </p>
            <label class="field-label" for="modal-delete-account-input">Type DELETE to confirm</label>
            <input
              id="modal-delete-account-input"
              type="text"
              autocomplete="off"
              spellcheck="false"
              placeholder="Type DELETE"
            />
            <div class="danger-zone-actions">
              <button type="button" id="modal-btn-confirm-delete-account" class="btn-danger" disabled>
                Delete Account Permanently
              </button>
            </div>
            <p id="modal-delete-account-error" class="auth-error" hidden></p>
          </div>
        `
        : ''
    }
  `;

  const sizeRow = container.querySelector<HTMLElement>('#modal-minimap-size-row');
  const sizeVal = container.querySelector<HTMLElement>('#modal-minimap-size-value');
  const sizeSlider = container.querySelector<HTMLInputElement>('#modal-minimap-size-slider');
  const presetBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-minimap-preset]'));

  const syncSizeUi = (scale: number, enabled: boolean) => {
    const nextPct = Math.round(scale * 100);
    if (sizeVal) sizeVal.textContent = `${nextPct}%`;
    if (sizeSlider) {
      sizeSlider.value = String(nextPct);
      sizeSlider.disabled = !enabled;
    }
    if (sizeRow) sizeRow.classList.toggle('settings-row-disabled', !enabled);
    presetBtns.forEach((btn) => {
      const s = Number(btn.dataset.minimapPreset);
      btn.classList.toggle('active', Math.abs(scale - s) < 0.03);
      btn.disabled = !enabled;
    });
  };

  const musicVolRow = container.querySelector<HTMLElement>('#modal-music-vol-row');
  const musicVolVal = container.querySelector<HTMLElement>('#modal-music-vol-value');
  const musicVolSlider = container.querySelector<HTMLInputElement>('#modal-music-vol-slider');
  const musicPresetBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-music-preset]'));

  const syncMusicVolUi = (vol: number, enabled: boolean) => {
    const nextPct = Math.round(vol * 100);
    if (musicVolVal) musicVolVal.textContent = `${nextPct}%`;
    if (musicVolSlider) {
      musicVolSlider.value = String(nextPct);
      musicVolSlider.disabled = !enabled;
    }
    if (musicVolRow) musicVolRow.classList.toggle('settings-row-disabled', !enabled);
    musicPresetBtns.forEach((btn) => {
      const v = Number(btn.dataset.musicPreset);
      btn.classList.toggle('active', Math.abs(vol - v) < 0.04);
      btn.disabled = !enabled;
    });
  };

  const sfxVolRow = container.querySelector<HTMLElement>('#modal-sfx-vol-row');
  const sfxVolVal = container.querySelector<HTMLElement>('#modal-sfx-vol-value');
  const sfxVolSlider = container.querySelector<HTMLInputElement>('#modal-sfx-vol-slider');
  const sfxPresetBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-sfx-preset]'));
  const sfxFanfareRow = container.querySelector<HTMLElement>('#modal-sfx-fanfare-row');
  const sfxFanfareBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-sfx-fanfare]'));

  const syncSfxVolUi = (vol: number, enabled: boolean) => {
    const nextPct = Math.round(vol * 100);
    if (sfxVolVal) sfxVolVal.textContent = `${nextPct}%`;
    if (sfxVolSlider) {
      sfxVolSlider.value = String(nextPct);
      sfxVolSlider.disabled = !enabled;
    }
    if (sfxVolRow) sfxVolRow.classList.toggle('settings-row-disabled', !enabled);
    sfxPresetBtns.forEach((btn) => {
      const v = Number(btn.dataset.sfxPreset);
      btn.classList.toggle('active', Math.abs(vol - v) < 0.04);
      btn.disabled = !enabled;
    });
    if (sfxFanfareRow) sfxFanfareRow.classList.toggle('settings-row-disabled', !enabled);
    sfxFanfareBtns.forEach((btn) => {
      btn.disabled = !enabled;
    });
  };

  container.querySelector<HTMLInputElement>('#modal-toggle-music')?.addEventListener('change', (ev) => {
    const enabled = (ev.currentTarget as HTMLInputElement).checked;
    ctx.onToggleMusic(enabled);
    const curVol = musicVolSlider ? Number(musicVolSlider.value) / 100 : ctx.musicVolume;
    syncMusicVolUi(curVol, enabled);
  });

  musicVolSlider?.addEventListener('input', () => {
    const vol = Number(musicVolSlider.value) / 100;
    ctx.onChangeMusicVolume(vol);
    syncMusicVolUi(vol, true);
  });

  musicPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const vol = Number(btn.dataset.musicPreset);
      ctx.onChangeMusicVolume(vol);
      syncMusicVolUi(vol, true);
    });
  });

  container.querySelector<HTMLSelectElement>('#modal-music-jukebox-select')?.addEventListener('change', (ev) => {
    const val = (ev.currentTarget as HTMLSelectElement).value;
    ctx.onPreviewMusicTrack?.(val ? val : null);
  });

  container.querySelector<HTMLButtonElement>('#modal-music-jukebox-reset')?.addEventListener('click', () => {
    ctx.onPreviewMusicTrack?.(null);
  });

  container.querySelector<HTMLButtonElement>('#modal-music-boss-preview')?.addEventListener('click', () => {
    ctx.onToggleCombatPreview?.(!ctx.combatPreviewActive);
  });

  Array.from(container.querySelectorAll<HTMLButtonElement>('[data-music-quality]')).forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.musicQuality === 'synth' ? 'synth' : 'studio';
      ctx.onChangeMusicQuality?.(mode);
    });
  });

  container
    .querySelector<HTMLInputElement>('#modal-toggle-dynamic-combat-music')
    ?.addEventListener('change', (ev) => {
      const enabled = (ev.currentTarget as HTMLInputElement).checked;
      ctx.onToggleDynamicCombatMusic?.(enabled);
    });

  container.querySelector<HTMLInputElement>('#modal-toggle-minimap')?.addEventListener('change', (ev) => {
    const enabled = (ev.currentTarget as HTMLInputElement).checked;
    ctx.onToggleMinimap(enabled);
    const curScale = sizeSlider ? Number(sizeSlider.value) / 100 : ctx.minimapScale;
    syncSizeUi(curScale, enabled);
  });

  sizeSlider?.addEventListener('input', () => {
    const scale = Number(sizeSlider.value) / 100;
    ctx.onChangeMinimapScale(scale);
    syncSizeUi(scale, true);
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const scale = Number(btn.dataset.minimapPreset);
      ctx.onChangeMinimapScale(scale);
      syncSizeUi(scale, true);
    });
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-sound')?.addEventListener('change', (ev) => {
    const enabled = (ev.currentTarget as HTMLInputElement).checked;
    ctx.onToggleSound(enabled);
    const curVol = sfxVolSlider ? Number(sfxVolSlider.value) / 100 : ctx.sfxVolume;
    syncSfxVolUi(curVol, enabled);
  });

  sfxVolSlider?.addEventListener('input', () => {
    const vol = Number(sfxVolSlider.value) / 100;
    ctx.onChangeSfxVolume(vol);
    syncSfxVolUi(vol, true);
  });

  sfxPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const vol = Number(btn.dataset.sfxPreset);
      ctx.onChangeSfxVolume(vol);
      syncSfxVolUi(vol, true);
    });
  });

  sfxFanfareBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.sfxFanfare as
        | Parameters<NonNullable<typeof ctx.onPreviewSfxFanfare>>[0]
        | undefined;
      if (id) {
        ctx.onPreviewSfxFanfare?.(id);
      }
    });
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-weather')?.addEventListener('change', (ev) => {
    ctx.onToggleWeather((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-third-job-aura')?.addEventListener('change', (ev) => {
    ctx.onToggleThirdJobAura((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-proximity-signs')?.addEventListener('change', (ev) => {
    ctx.onToggleProximitySigns((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-day-night')?.addEventListener('change', (ev) => {
    ctx.onToggleDayNightCycle((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-auto-gold')?.addEventListener('change', (ev) => {
    ctx.send({
      type: 'set_loot_settings',
      autoGoldPickup: (ev.currentTarget as HTMLInputElement).checked
    });
  });

  const lootFilterBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-loot-filter]'));
  lootFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const rar = btn.dataset.lootFilter as Rarity | undefined;
      if (!rar) return;
      lootFilterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      ctx.send({ type: 'set_loot_settings', minLootRarity: rar });
    });
  });

  container.querySelector<HTMLButtonElement>('#modal-btn-zoom')?.addEventListener('click', () => {
    ctx.onCycleZoom();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-hud-layout]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pref = btn.dataset.hudLayout as 'auto' | 'compact' | 'desktop' | undefined;
      if (pref) ctx.onChangeHudLayout(pref);
    });
  });

  const fontScaleBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-ui-font-scale]'));
  fontScaleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const raw = Number(btn.dataset.uiFontScale);
      const scale: 1 | 1.15 | 1.3 = raw === 1.3 ? 1.3 : raw === 1.15 ? 1.15 : 1;
      fontScaleBtns.forEach((b) => b.classList.toggle('active', b === btn));
      ctx.onChangeUiFontScale(scale);
    });
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-reduced-shake')?.addEventListener('change', (ev) => {
    ctx.onToggleReducedShake((ev.currentTarget as HTMLInputElement).checked);
  });

  const dmgScaleBtns = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-dmg-text-scale]'));
  dmgScaleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const scale = btn.dataset.dmgTextScale as 'compact' | 'normal' | 'large' | undefined;
      if (!scale) return;
      dmgScaleBtns.forEach((b) => b.classList.toggle('active', b === btn));
      ctx.onChangeDamageTextScale(scale);
    });
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-colorblind')?.addEventListener('change', (ev) => {
    ctx.onToggleColorblindMode((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-left-handed')?.addEventListener('change', (ev) => {
    ctx.onToggleLeftHandedHud((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-combat-meter')?.addEventListener('change', (ev) => {
    ctx.onToggleCombatMeter((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-tap-ground-walk')?.addEventListener('change', (ev) => {
    ctx.onToggleTapGroundToWalk((ev.currentTarget as HTMLInputElement).checked);
  });

  container.querySelector<HTMLInputElement>('#modal-toggle-mod-fast-xp')?.addEventListener('change', (ev) => {
    if (!ctx.player.isModerator) return;
    const enabled = (ev.currentTarget as HTMLInputElement).checked;
    const pill = container.querySelector<HTMLElement>('#modal-mod-fast-xp-pill');
    if (pill) {
      pill.classList.toggle('is-active', enabled);
      pill.textContent = enabled ? 'Active: 5× Character XP • 3× Skill XP' : 'Off: Standard 1× Rates';
    }
    ctx.send({ type: 'set_mod_fast_xp', enabled });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-damage-skin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const skinId = btn.dataset.damageSkin as DamageSkinId | undefined;
      if (skinId) ctx.send({ type: 'set_damage_skin', skinId });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-rebind-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.rebindAction as KeybindActionId | undefined;
      if (!action) return;
      modalUiState.capturingKeybindAction = modalUiState.capturingKeybindAction === action ? null : action;
      renderSettings(container, ctx);
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-reset-keybinds')?.addEventListener('click', () => {
    modalUiState.capturingKeybindAction = null;
    ctx.onResetKeybinds();
  });

  container.querySelector<HTMLButtonElement>('#btn-start-skip-starfall')?.addEventListener('click', () => {
    modalUiState.confirmSkipStarfall = true;
    renderSettings(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-cancel-skip-starfall')?.addEventListener('click', () => {
    modalUiState.confirmSkipStarfall = false;
    renderSettings(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-confirm-skip-starfall')?.addEventListener('click', () => {
    modalUiState.confirmSkipStarfall = false;
    ctx.send({ type: 'tutorial_skip' });
    ctx.onClose();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-settings-legal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const doc = btn.dataset.settingsLegal as 'privacy' | 'terms' | 'support' | undefined;
      if (doc) ctx.onOpenLegalDoc?.(doc);
    });
  });

  const delInput = container.querySelector<HTMLInputElement>('#modal-delete-account-input');
  const delBtn = container.querySelector<HTMLButtonElement>('#modal-btn-confirm-delete-account');
  const delErr = container.querySelector<HTMLElement>('#modal-delete-account-error');
  if (delInput && delBtn && ctx.onDeleteAccount) {
    delInput.addEventListener('input', () => {
      delBtn.disabled = delInput.value.trim().toUpperCase() !== 'DELETE';
      if (delErr) delErr.hidden = true;
    });
    delBtn.addEventListener('click', async () => {
      if (delInput.value.trim().toUpperCase() !== 'DELETE') return;
      delBtn.disabled = true;
      delBtn.textContent = 'Deleting Account...';
      if (delErr) delErr.hidden = true;
      try {
        await ctx.onDeleteAccount?.();
      } catch (err) {
        if (delErr) {
          delErr.textContent = err instanceof Error ? err.message : 'Failed to delete account.';
          delErr.hidden = false;
        }
        delBtn.textContent = 'Delete Account Permanently';
        delBtn.disabled = delInput.value.trim().toUpperCase() !== 'DELETE';
      }
    });
  }
}


function renderQuests(container: HTMLElement, ctx: ModalContext): void {
  const { player, questsTab, miniEvent, serverNow } = ctx;
  const qp = getPlayerQuestPoints(player);
  const pct = qp.totalCount > 0 ? Math.round((qp.completedCount / qp.totalCount) * 100) : 0;
  const bountyBoard = ensureDailyBountiesState(player.dailyBounties, serverNow);
  const claimableBounties = getClaimableDailyBountyCount(bountyBoard);
  const townBoardState = ensureTownBoardState(player.townBoard, serverNow);
  const activeBoardContracts = townBoardState.activeContracts.filter((c) => !c.claimed);
  const readyBoardCount = activeBoardContracts.filter((c) => isTownBoardContractReady(player, c)).length;
  const boardChestReady =
    !townBoardState.dailyChestClaimed && townBoardState.completedToday >= TOWN_BOARD_DAILY_CHEST_TARGET;
  const tasksBadgeCount = claimableBounties + readyBoardCount + (boardChestReady ? 1 : 0);

  const searchIconSvg =
    '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg>';
  const showQuestSearch = modalUiState.questSearchOpen || Boolean(ctx.questSearch);

  const buildQuestsTopBarHtml = (showSearchBtn: boolean) => `
    <div class="quest-top-bar">
      <div class="quest-seg-tabs" role="tablist" aria-label="Quests and Tasks">
        <button type="button" role="tab" class="quest-seg-btn${questsTab === 'quests' ? ' active' : ''}" data-quests-tab="quests" id="tab-quests-list">
          Quests
        </button>
        <button type="button" role="tab" class="quest-seg-btn${questsTab === 'bounties' ? ' active' : ''}" data-quests-tab="bounties" id="tab-daily-bounties">
          Tasks${tasksBadgeCount > 0 ? ` <span class="tab-badge tab-badge-gold">${tasksBadgeCount}</span>` : activeBoardContracts.length > 0 ? ` <span class="tab-badge">${activeBoardContracts.length}</span>` : ''}
        </button>
      </div>
      <div class="quest-top-right">
        <div
          class="quest-progress-chip"
          title="Quest Points: ${qp.earned}/${qp.total} • Completed ${qp.completedCount} of ${qp.totalCount} Quests (${pct}%) • Red = Open • Yellow = Active • Green = Done"
        >
          <span class="quest-progress-chip-qp">${qp.earned}/${qp.total} QP</span>
          <span class="quest-progress-chip-sep" aria-hidden="true">·</span>
          <span class="quest-progress-chip-done">${qp.completedCount}/${qp.totalCount}</span>
          <span class="quest-progress-chip-track" aria-hidden="true">
            <span class="quest-progress-chip-fill" style="width:${pct}%;"></span>
          </span>
        </div>
        ${
          showSearchBtn
            ? `<button
                 type="button"
                 id="btn-quest-search-toggle"
                 class="bag-search-toggle-btn${showQuestSearch ? ' is-active' : ''}"
                 title="${showQuestSearch ? 'Hide quest search' : 'Search quests, NPCs, or unlocks'}"
                 aria-label="Search Quests"
                 aria-expanded="${showQuestSearch ? 'true' : 'false'}"
               >
                 ${searchIconSvg}${ctx.questSearch ? '<span class="bag-search-toggle-dot" aria-hidden="true"></span>' : ''}
               </button>`
            : ''
        }
      </div>
    </div>`;

  if (questsTab === 'bounties') {
    const trackedCount = getTrackedQuestIds(player).length;
    const localActive = activeBoardContracts.filter(
      (c) => Boolean(c.isLocalRequest || TOWN_BOARD_CONTRACT_BY_ID[c.templateId]?.isLocalRequest)
    );
    const dailyActive = activeBoardContracts.filter(
      (c) => !(c.isLocalRequest || TOWN_BOARD_CONTRACT_BY_ID[c.templateId]?.isLocalRequest)
    );

    const renderManagedBoardCard = (ac: (typeof activeBoardContracts)[number]) => {
      const tpl = TOWN_BOARD_CONTRACT_BY_ID[ac.templateId];
      const bDef = TOWN_QUEST_BOARDS[ac.boardId];
      if (!tpl) return '';
      const current = getTownBoardContractEffectiveProgress(player, ac);
      const target = Math.max(1, ac.target);
      const progPct = Math.min(100, Math.round((current / target) * 100));
      const done = isTownBoardContractReady(player, ac);
      const trackId = makeBoardTrackId(ac.id);
      const isTracked = isTrackedObjective(player, trackId);
      const isDelivery = Boolean(tpl.consumeItems && tpl.consumeItems.length > 0);
      const modePill = isDelivery
        ? `<span class="tqb-mode-pill is-delivery">Delivery · Consumes Items</span>`
        : `<span class="tqb-mode-pill is-patrol">Patrol · Keep Loot</span>`;
      const trackBtn = `<button type="button" class="btn-secondary btn-xs btn-quest-pin${isTracked ? ' is-pinned' : ''}" data-pin-quest="${esc(trackId)}" title="${isTracked ? 'Unpin from HUD Task Tracker' : `Pin to HUD Task Tracker (${trackedCount}/${MAX_TRACKED_QUESTS})`}">${pixelIconHtml('pin', 'px-icon-xs')} ${isTracked ? 'Pinned' : 'Pin'}</button>`;
      return `
        <div class="bounty-card${done ? ' is-ready' : ''}">
          <div class="bounty-card-top">
            <span class="bounty-cat-pill" style="color:${ac.isLocalRequest || tpl.isLocalRequest ? '#38bdf8' : '#fde047'}; border-color:${ac.isLocalRequest || tpl.isLocalRequest ? '#38bdf866' : '#facc1566'};">${esc(bDef?.townName ?? 'TASK BOARD')}</span>
            <strong class="bounty-title">${esc(tpl.title)}</strong>
            ${modePill}
          </div>
          <div class="bounty-desc">${tpl.requesterName ? `<strong>${esc(tpl.requesterName)}:</strong> ` : ''}${esc(tpl.description)}</div>
          <div class="bounty-bottom-row">
            <div class="bounty-prog-wrap">
              <div class="skill-xp-track" style="height:7px;">
                <div class="skill-xp-fill" style="width:${progPct}%; background:${done ? '#4ade80' : '#f59e0b'};"></div>
              </div>
              <span class="bounty-prog-text">${current} / ${target}</span>
            </div>
            <div class="tqb-actions">
              ${trackBtn}
              ${
                done
                  ? `<span class="tqb-stat-chip is-gold">Turn in · ${esc(bDef?.townName ?? 'Board')}</span>`
                  : `<button type="button" class="btn-secondary btn-xs" data-bounty-abandon-board="${esc(ac.id)}">Abandon</button>`
              }
            </div>
          </div>
        </div>`;
    };

    const localSectionHtml = `
      <div class="tqb-active-strip">
        <div class="tqb-section-head" style="border-bottom-color:rgba(56,189,248,0.3);">
          <span class="tqb-section-title">${pixelIconHtml('npc_quest_board', 'px-icon-xs')} Local Requests (${localActive.length}/${MAX_ACTIVE_LOCAL_BOARD_REQUESTS})</span>
          <span class="tqb-section-hint">HUD Tracker ${trackedCount}/${MAX_TRACKED_QUESTS} • Turn in at posting board</span>
        </div>
        ${
          localActive.length > 0
            ? localActive.map(renderManagedBoardCard).join('')
            : `<div class="bounty-reset-sub" style="padding:4px 2px;">No active Local Requests. Visit your Era’s Hub Task Board (Valenhold Haven in Era 1) for regional NPC work orders tied to Zone Diaries!</div>`
        }
      </div>`;

    const dailyChestScaled = scaleTownBoardReward(
      { baseGold: TOWN_BOARD_DAILY_CHEST_REWARD.baseGold, baseXp: TOWN_BOARD_DAILY_CHEST_REWARD.baseXp },
      player.level
    );
    const dailyBoardSectionHtml = `
      <div class="tqb-active-strip">
        <div class="tqb-section-head" style="border-bottom-color:rgba(250,204,21,0.3);">
          <span class="tqb-section-title">${pixelIconHtml('scroll', 'px-icon-xs')} Daily Board Contracts (${dailyActive.length}/${MAX_ACTIVE_TOWN_BOARD_CONTRACTS})</span>
          <span class="tqb-section-hint">${Math.min(townBoardState.completedToday, TOWN_BOARD_DAILY_CHEST_TARGET)}/${TOWN_BOARD_DAILY_CHEST_TARGET} Daily Bonus • ${townBoardState.streak}d Streak</span>
        </div>
        ${
          dailyActive.length > 0
            ? dailyActive.map(renderManagedBoardCard).join('')
            : `<div class="bounty-reset-sub" style="padding:4px 2px;">Pick up up to 3 rotating Daily Contracts at any mainland Task Board for pure XP &amp; Gold.</div>`
        }
        ${
          boardChestReady
            ? `<button type="button" class="btn-primary btn-xs" id="btn-bounty-claim-board-chest">🏆 Claim 3/3 Daily Bonus (+${dailyChestScaled.gold.toLocaleString()}g &amp; +${dailyChestScaled.xp.toLocaleString()} XP)</button>`
            : ''
        }
      </div>`;

    const slayerTask = player.slayerTask;
    const slayerSectionHtml =
      slayerTask && slayerTask.killed < slayerTask.required
        ? (() => {
            const sPct = Math.min(100, Math.round((slayerTask.killed / Math.max(1, slayerTask.required)) * 100));
            const sTracked = isTrackedObjective(player, SLAYER_TRACK_ID);
            return `
              <div class="tqb-active-strip">
                <div class="tqb-section-head" style="border-bottom-color:rgba(248,113,113,0.35);">
                  <span class="tqb-section-title">${pixelIconHtml('npc_slayer_master', 'px-icon-xs')} Active Slayer Assignment</span>
                  <span class="tqb-section-hint">Streak ${player.slayerStreak ?? 0}</span>
                </div>
                <div class="bounty-card">
                  <div class="bounty-card-top">
                    <span class="bounty-cat-pill" style="color:#f87171; border-color:#f8717166;">${slayerTask.isBossTask ? 'BOSS SLAYER' : 'SLAYER'}</span>
                    <strong class="bounty-title">Slay ${esc(slayerTask.monsterName)}</strong>
                    <span class="bounty-reward-pill">${esc(slayerTask.zoneName)}</span>
                  </div>
                  <div class="bounty-bottom-row">
                    <div class="bounty-prog-wrap">
                      <div class="skill-xp-track" style="height:7px;">
                        <div class="skill-xp-fill" style="width:${sPct}%; background:#f87171;"></div>
                      </div>
                      <span class="bounty-prog-text">${slayerTask.killed} / ${slayerTask.required}</span>
                    </div>
                    <div class="tqb-actions">
                      <button type="button" class="btn-secondary btn-xs btn-quest-pin${sTracked ? ' is-pinned' : ''}" data-pin-quest="${SLAYER_TRACK_ID}">${pixelIconHtml('pin', 'px-icon-xs')} ${sTracked ? 'Pinned' : 'Pin'}</button>
                      <button type="button" class="btn-secondary btn-xs" id="btn-tasks-open-slayer">Slayer →</button>
                    </div>
                  </div>
                </div>
              </div>`;
          })()
        : '';

    const allDone = bountyBoard.tasks.every((t) => t.progress >= t.target);
    const doneCount = bountyBoard.tasks.filter((t) => t.progress >= t.target).length;
    const catLabel: Record<string, { name: string; color: string }> = {
      combat: { name: 'COMBAT', color: '#f87171' },
      skilling: { name: 'SKILLING', color: '#4ade80' },
      event: { name: 'WORLD EVENT', color: '#facc15' }
    };

    let miniEventHtml = '';
    if (miniEvent) {
      const remSec =
        miniEvent.state === 'active'
          ? Math.max(0, Math.ceil((miniEvent.endsAt - serverNow) / 1000))
          : Math.max(0, Math.ceil((miniEvent.nextStartsAt - serverNow) / 1000));
      const m = Math.floor(remSec / 60);
      const s = String(remSec % 60).padStart(2, '0');
      miniEventHtml = `
        <div class="mini-event-card${miniEvent.state === 'active' ? ' is-live' : ''}" style="--event-accent:${miniEvent.accentColor};">
          <div class="mini-event-head">
            <strong style="color:${miniEvent.accentColor};">
              ${pixelIconHtml(getMiniEventPixelIcon(miniEvent.skill), 'px-icon-sm')} ${esc(miniEvent.name)}
            </strong>
            <span class="mini-event-timer">${miniEvent.state === 'active' ? `LIVE • ${m}:${s}` : `Next in ${m}:${s}`}</span>
          </div>
          <div class="mini-event-desc">${esc(miniEvent.description)}</div>
          <div class="mini-event-foot">
            <span class="mini-event-zone">${pixelIconHtml('pin', 'px-icon-xs')} ${esc(miniEvent.zoneName)} • +${miniEvent.bonusXpPct}% ${esc(miniEvent.skill.toUpperCase())} XP</span>
            <button type="button" class="btn-secondary btn-xs" id="btn-bounty-open-map">Open World Map →</button>
          </div>
        </div>`;
    }

    const tasksHtml = bountyBoard.tasks
      .map((t) => {
        const meta = catLabel[t.category] ?? { name: 'TASK', color: '#facc15' };
        const progPct = Math.min(100, Math.round((t.progress / Math.max(1, t.target)) * 100));
        const ready = t.progress >= t.target && !t.claimed;
        const trackId = makeBountyTrackId(t.id);
        const isTracked = !t.claimed && isTrackedObjective(player, trackId);
        const trackBtnHtml = !t.claimed
          ? `<button type="button" class="btn-secondary btn-xs btn-quest-pin${isTracked ? ' is-pinned' : ''}" data-pin-quest="${esc(trackId)}" title="${isTracked ? 'Remove from HUD Tracker' : `Pin to HUD Tracker (${trackedCount}/${MAX_TRACKED_QUESTS})`}">${pixelIconHtml('pin', 'px-icon-xs')} ${isTracked ? 'Pinned' : 'Pin'}</button>`
          : '';
        return `
          <div class="bounty-card${t.claimed ? ' is-claimed' : ready ? ' is-ready' : ''}">
            <div class="bounty-card-top">
              <span class="bounty-cat-pill" style="color:${meta.color}; border-color:${meta.color}66;">${meta.name}</span>
              <strong class="bounty-title">${esc(t.title)}</strong>
              <span class="bounty-reward-pill">+${t.rewardGold}g • +${t.rewardXp} XP</span>
            </div>
            <div class="bounty-desc">${esc(t.description)}</div>
            <div class="bounty-bottom-row">
              <div class="bounty-prog-wrap">
                <div class="skill-xp-track" style="height:7px;">
                  <div class="skill-xp-fill" style="width:${progPct}%; background:${t.claimed || ready ? '#4ade80' : meta.color};"></div>
                </div>
                <span class="bounty-prog-text">${t.progress} / ${t.target}</span>
              </div>
              <div class="tqb-actions">
                ${trackBtnHtml}
                <button
                  type="button"
                  class="${ready ? 'btn-primary' : 'btn-secondary'} btn-xs"
                  data-claim-bounty="${esc(t.id)}"
                  ${ready ? '' : 'disabled'}
                >
                  ${t.claimed ? 'Claimed ✓' : ready ? 'Claim' : 'In Progress'}
                </button>
              </div>
            </div>
          </div>`;
      })
      .join('');

    container.innerHTML = `
      ${buildQuestsTopBarHtml(false)}
      ${localSectionHtml}
      ${dailyBoardSectionHtml}
      ${slayerSectionHtml}
      ${miniEventHtml}
      <div class="bounty-header-strip">
        <div>
          <strong>Daily Realm Bounties (${doneCount}/3)</strong>
          <span class="bounty-reset-sub">UTC Day ${esc(bountyBoard.dateKey)} • Resets daily at 00:00 UTC</span>
        </div>
        <span class="bounty-streak-pill">${pixelIconHtml('node_fire', 'px-icon-xs')} Streak: ${bountyBoard.streak}d</span>
      </div>
      <div class="bounty-list">${tasksHtml}</div>
      <div class="bounty-bonus-chest${allDone && !bountyBoard.bonusClaimed ? ' is-ready' : ''}">
        <div class="bounty-bonus-info">
          <strong>${pixelIconHtml('trophy', 'px-icon-sm')} 3/3 Daily Realm Bonus</strong>
          <span>+${DAILY_BOUNTY_BONUS_REWARD.gold}g • +${DAILY_BOUNTY_BONUS_REWARD.xp} XP</span>
        </div>
        <button
          type="button"
          class="${allDone && !bountyBoard.bonusClaimed ? 'btn-primary' : 'btn-secondary'} btn-xs"
          id="btn-claim-bounty-bonus"
          ${allDone && !bountyBoard.bonusClaimed ? '' : 'disabled'}
        >
          ${bountyBoard.bonusClaimed ? 'Bonus Claimed ✓' : allDone ? 'Claim Bonus!' : `${doneCount}/3 Done`}
        </button>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-quests-tab]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.onSetQuestsTab(btn.dataset.questsTab as 'quests' | 'bounties'));
    });
    container.querySelector('#btn-bounty-open-map')?.addEventListener('click', () => {
      if (miniEvent) modalUiState.selectedWorldMapZoneId = miniEvent.zoneId;
      ctx.onOpenModal?.('world_map');
    });
    container.querySelector('#btn-tasks-open-slayer')?.addEventListener('click', () => {
      ctx.onOpenModal?.('slayer');
    });
    container.querySelectorAll<HTMLButtonElement>('[data-claim-bounty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.send({ type: 'claim_bounty', bountyId: btn.dataset.claimBounty! });
      });
    });
    container.querySelector('#btn-claim-bounty-bonus')?.addEventListener('click', () => {
      ctx.send({ type: 'claim_bounty_bonus' });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-bounty-abandon-board]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.send({ type: 'board_abandon_contract', contractId: btn.dataset.bountyAbandonBoard! });
      });
    });
    container.querySelector('#btn-bounty-claim-board-chest')?.addEventListener('click', () => {
      ctx.send({ type: 'board_claim_daily_chest' });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-pin-quest]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        ctx.send({ type: 'pin_quest', questId: btn.dataset.pinQuest! });
      });
    });
    return;
  }

  // Detail View: Quest Journal for a selected quest
  if (ctx.selectedQuestId && QUEST_DEFINITIONS[ctx.selectedQuestId]) {
    const q = QUEST_DEFINITIONS[ctx.selectedQuestId];
    const rec = getQuestProgress(player, q.id);
    const status = rec.status;
    const reqCheck = checkQuestRequirements(player, q);
    const statusLabel =
      status === 'completed' ? 'Completed' : status === 'in_progress' ? 'In Progress' : 'Not Started';
    const questLength = getQuestLength(q);
    const questLenLabel = questLength.charAt(0).toUpperCase() + questLength.slice(1);
    const regionLabel = getQuestRegionLabel(q);

    let journalBody = '';
    if (status === 'not_started') {
      journalBody = `
        <div class="quest-journal-entry quest-journal-unstarted">
          <p>${esc(q.startHint)}</p>
          <p class="quest-journal-sub">${esc(q.shortSummary)}</p>
        </div>`;
    } else {
      const lines = q.stages
        .map((st, idx) => {
          if (status === 'completed' || idx < rec.stage) {
            return `<li class="quest-log-done"><s>${esc(st.journalEntry)}</s></li>`;
          }
          if (idx === rec.stage) {
            const counts = getStageProgressCounts(player, q, idx);
            const progHtml = counts
              ? `<div class="quest-step-progress">
                   <div class="quest-step-progress-track">
                     <div class="quest-step-progress-fill" style="width:${Math.round((counts.current / Math.max(1, counts.target)) * 100)}%"></div>
                   </div>
                   <span>${counts.current} / ${counts.target}</span>
                 </div>`
              : '';
            const hintHtml = st.hintText
              ? `<div style="margin-top:6px;">
                   <button type="button" class="btn-secondary btn-xs" id="btn-quest-toggle-hint">Show Hint</button>
                   <div id="quest-hint-box" style="display:none; margin-top:5px; padding:6px 8px; border-radius:6px; background:rgba(250,204,21,0.10); border:1px solid rgba(250,204,21,0.32); color:#fef08a; font-size:11.5px; line-height:1.4;">${esc(st.hintText)}</div>
                 </div>`
              : '';
            return `
              <li class="quest-log-active">
                <div class="quest-log-active-title">➤ ${esc(st.objectiveLabel)}</div>
                <div class="quest-log-active-desc">${esc(st.journalEntry)}</div>
                ${progHtml}
                ${hintHtml}
              </li>`;
          }
          return '';
        })
        .join('');

      const completeBox =
        status === 'completed'
          ? `<div class="quest-complete-inline">
               <strong>✓ QUEST COMPLETE!</strong>
               <p>${esc(q.completionSummary)}</p>
             </div>`
          : '';

      journalBody = `<ul class="quest-journal-list">${lines}</ul>${completeBox}`;
    }

    const reqHtml =
      reqCheck.checks.length > 0
        ? reqCheck.checks
            .map(
              (c) =>
                `<span class="quest-req-chip${c.met ? ' met' : ' unmet'}">${c.met ? '✓' : '✗'} ${esc(c.label)}</span>`
            )
            .join('')
        : '<span class="quest-req-chip met">✓ None — ready to begin</span>';

    const allRewardItems = [
      ...(q.rewards.classItems?.[player.classId] ?? []),
      ...(q.rewards.items ?? [])
    ];
    const rewardItemsHtml = allRewardItems
      .map((entry, idx) => {
        const tpl = ITEM_TEMPLATES[entry.templateId];
        if (!tpl) return '';
        const qty = entry.quantity ?? 1;
        const rarity: Rarity = tpl.defaultRarity ?? 'common';
        const r = RARITY_TABLE[rarity];
        return `
          <button
            type="button"
            class="quest-reward-tile"
            data-inspect-quest-reward="${esc(tpl.id)}"
            data-reward-qty="${qty}"
            data-reward-idx="${idx}"
            data-tt-anchor="1"
            data-tt-owner="quests"
            data-base-border-color="${r.color}"
            style="border-color:${r.color};"
            title="${esc(tpl.name)}${qty > 1 ? ` ×${qty}` : ''} — Tap to inspect"
            aria-label="${esc(tpl.name)}"
          >
            <img src="${getItemSpriteDataUrl(tpl.id)}" alt="" class="item-sprite-img" draggable="false" />
            ${qty > 1 ? `<span class="quest-reward-qty">×${qty}</span>` : ''}
          </button>`;
      })
      .join('');

    const unlocksHtml = (q.rewards.unlocks ?? [])
      .map((u) => `<div class="quest-unlock-pill">${pixelIconHtml('unlock', 'px-icon-xs')} ${esc(getQuestUnlockLabel(u))}</div>`)
      .join('');

    const isPinned = isTrackedObjective(player, q.id);
    const canPin = status === 'in_progress' || (status === 'not_started' && q.storyLine === 'main');
    const pinBtnHtml = canPin
      ? `<button type="button" class="btn-secondary btn-xs btn-quest-pin${isPinned ? ' is-pinned' : ''}" data-pin-quest="${q.id}" title="${isPinned ? 'Unpin Quest Helper from HUD' : 'Optional: Pin Quest Helper to HUD & Compass'}">${isPinned ? `${pixelIconHtml('pin', 'px-icon-xs')} Helper Pinned ✓` : `${pixelIconHtml('pin', 'px-icon-xs')} Pin Helper`}</button>`
      : '';

    const sfStepsHtml = q.isTutorialQuest
      ? `<div class="starfall-unified-steps">${STARFALL_CHAPTER_META.map((ch) => {
          const st = getQuestStatus(player, ch.questId);
          const cls = st === 'completed' ? 'is-done' : ch.questId === q.id ? 'is-active' : '';
          return `<span class="starfall-step-pill ${cls}">${ch.chapter}. ${esc(ch.shortTitle)}${st === 'completed' ? ' ✓' : ''}</span>`;
        }).join('')}</div>`
      : '';

    const rewardMetaPills: string[] = [];
    if (q.rewards.gold && q.rewards.gold > 0) rewardMetaPills.push(`${q.rewards.gold}g`);
    if (q.rewards.xp && q.rewards.xp > 0) rewardMetaPills.push(`${q.rewards.xp} Hero XP`);
    if (q.rewards.skillXp) {
      for (const [skillId, amount] of Object.entries(q.rewards.skillXp)) {
        if (amount && amount > 0) {
          const skillName = skillId.charAt(0).toUpperCase() + skillId.slice(1);
          rewardMetaPills.push(`+${amount} ${skillName} XP`);
        }
      }
    }
    if (!q.isGrindHunt && q.rewards.questPoints > 0) rewardMetaPills.push(`${q.rewards.questPoints} QP`);

    container.innerHTML = `
      <div class="quest-detail-nav">
        <button type="button" class="btn-secondary btn-xs" id="btn-quest-back">← All Quests</button>
        <div style="display:flex; align-items:center; gap:6px; margin-left:auto;">
          ${pinBtnHtml}
          <span class="quest-qp-pill">${q.questPoints} QP • ${QUEST_DIFF_LABEL[q.difficulty] ?? q.difficulty} • ${questLenLabel}</span>
        </div>
      </div>

      <div class="quest-detail-header status-${status}">
        <div class="quest-detail-title-row">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="quest-region-pill">${esc(regionLabel)}</span>
            <h3 class="quest-title-${status}">${esc(q.isTutorialQuest ? `Starfall Awakening — ${q.name.replace(/^Starfall\s+Ch\.\s*\d+:\s*/i, '')}` : q.name)}</h3>
          </div>
          <span class="quest-status-badge status-${status}">${statusLabel}</span>
        </div>
        <div class="quest-meta-line">
          <span>Start NPC: <strong>${esc(q.startNpcName)}</strong></span>
          <span>•</span>
          <span>${esc(q.startLocationHint)}</span>
        </div>
        ${sfStepsHtml}
      </div>

      <div class="quest-section-box">
        <div class="section-heading">Requirements</div>
        <div class="quest-req-row">${reqHtml}</div>
      </div>

      <div class="quest-section-box">
        <div class="section-heading">Quest Journal</div>
        ${journalBody}
      </div>

      <div class="quest-section-box">
        <div class="section-heading">Rewards &amp; Unlocks</div>
        ${
          rewardItemsHtml
            ? `<div class="quest-reward-items-row" aria-label="Reward Loot Items">${rewardItemsHtml}</div>`
            : ''
        }
        ${
          rewardMetaPills.length > 0
            ? `<div class="quest-reward-meta-row">${rewardMetaPills.map((p) => `<span class="quest-reward-meta-pill">${esc(p)}</span>`).join('')}</div>`
            : ''
        }
        ${
          !rewardItemsHtml && rewardMetaPills.length === 0
            ? `<ul class="quest-reward-list">${q.rewards.summaryLines.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>`
            : ''
        }
        ${unlocksHtml ? `<div class="quest-unlocks-col">${unlocksHtml}</div>` : ''}
      </div>
    `;

    bindEquipTooltipScrollDismiss(container, 'quests');
    container.querySelectorAll<HTMLButtonElement>('[data-inspect-quest-reward]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.inspectQuestReward!;
        const qty = Number(btn.dataset.rewardQty ?? '1');
        const idx = btn.dataset.rewardIdx ?? '0';
        const tpl = ITEM_TEMPLATES[tid];
        if (!tpl) return;
        const ttKey = `qreward:${q.id}:${idx}:${tid}`;
        if (modalUiState.activeEquipTooltipOwner === 'quests' && modalUiState.activeEquipTooltipKey === ttKey) {
          dismissEquipTooltip('quests');
          return;
        }
        const rarity: Rarity = tpl.defaultRarity ?? 'common';
        const r = RARITY_TABLE[rarity];
        const compareHtml =
          tpl.kind === 'equipment' && tpl.slot && tpl.baseStats
            ? renderEquipCompareHtml(player, tpl.baseStats, tpl.slot, true)
            : '';
        const html = `
          <div class="equip-tooltip-head">
            ${renderItemIconTile(tpl.id, rarity, { compact: true, viewerClassId: player.classId })}
            <div class="equip-tooltip-title-col">
              <div class="equip-tooltip-title-row">
                <strong style="color:${r.color}">${esc(tpl.name)}${qty > 1 ? ` ×${qty}` : ''}</strong>
                <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
              </div>
              <div class="equip-tooltip-badges">
                ${renderItemClassBadge(tpl, player)}
                <span class="item-rarity-pill" style="color:${r.color};">${esc(r.label)}</span>
              </div>
            </div>
          </div>
          <div class="equip-tooltip-stats">${esc(tpl.description)}</div>
          ${compareHtml}`;
        mountAnchoredTooltip({
          owner: 'quests',
          key: ttKey,
          anchorEl: btn,
          html,
          borderColor: r.color,
          preferredSide: 'left',
          ariaLabel: tpl.name,
          bindEvents: (tooltipEl) => {
            tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
              dismissEquipTooltip('quests');
            });
          }
        });
      });
    });

    const hintBtn = container.querySelector<HTMLButtonElement>('#btn-quest-toggle-hint');
    const hintBox = container.querySelector<HTMLElement>('#quest-hint-box');
    hintBtn?.addEventListener('click', () => {
      if (!hintBox) return;
      const open = hintBox.style.display !== 'none';
      hintBox.style.display = open ? 'none' : 'block';
      hintBtn.textContent = open ? 'Show Hint' : 'Hide Hint';
    });
    container.querySelector<HTMLButtonElement>('#btn-quest-back')?.addEventListener('click', () => {
      dismissEquipTooltip('quests');
      ctx.onSelectQuest(null);
    });
    container.querySelector<HTMLButtonElement>('[data-pin-quest]')?.addEventListener('click', (ev) => {
      const btn = ev.currentTarget as HTMLButtonElement;
      const qid = btn.dataset.pinQuest!;
      ctx.send({ type: 'pin_quest', questId: qid });
    });
    return;
  }

  // Quest List View: Unified 1-entry "Starfall Awakening" on Starfall Isle; open OSRS Quests on mainland!
  const searchLower = ctx.questSearch.trim().toLowerCase();
  const onStarfallIsle = isTutorialZoneId(player.zoneId);
  const sfUnified = getStarfallUnifiedProgress(player);

  if (onStarfallIsle) {
    const activeTutQuest =
      (sfUnified.activeChapterId ? QUEST_DEFINITIONS[sfUnified.activeChapterId] : null) ??
      getNextTutorialQuest(player) ??
      QUEST_DEFINITIONS.quest_tut_01_tide_and_shore;
    const rec = getQuestProgress(player, activeTutQuest.id);
    const activeStage = rec.status === 'in_progress' ? activeTutQuest.stages[rec.stage] : null;
    const counts = activeStage ? getStageProgressCounts(player, activeTutQuest, rec.stage) : null;
    const stepLine =
      rec.status === 'in_progress' && activeStage
        ? `➤ ${activeStage.objectiveLabel}${counts ? ` (${counts.current}/${counts.target})` : ''}`
        : `Speak to ${activeTutQuest.startNpcName} • ${activeTutQuest.startLocationHint}`;
    const isPinned = isTrackedObjective(player, activeTutQuest.id);
    const sfStepsHtml = STARFALL_CHAPTER_META.map((ch) => {
      const st = getQuestStatus(player, ch.questId);
      const cls = st === 'completed' ? 'is-done' : ch.questId === activeTutQuest.id ? 'is-active' : '';
      return `<span class="starfall-step-pill ${cls}">${ch.chapter}. ${esc(ch.shortTitle)}${st === 'completed' ? ' ✓' : ''}</span>`;
    }).join('');

    container.innerHTML = `
      ${buildQuestsTopBarHtml(false)}
      <div class="quest-list">
        <div class="quest-row-wrap">
          <button type="button" class="quest-row status-${sfUnified.status} is-main-story" data-quest-id="${activeTutQuest.id}">
            <span class="quest-status-dot status-${sfUnified.status}" aria-hidden="true"></span>
            <div class="quest-row-body">
              <div class="quest-row-top">
                <span class="quest-row-name quest-title-${sfUnified.status}">${esc(sfUnified.name)}</span>
                <span class="quest-row-badges">
                  <span class="quest-region-pill">Starfall Isle</span>
                  <span class="quest-len-pill">Part ${Math.min(sfUnified.totalChapters, sfUnified.completedChapters + 1)}/${sfUnified.totalChapters}</span>
                  <span class="quest-qp-tag">${sfUnified.earnedQp}/${sfUnified.totalQp} QP</span>
                </span>
              </div>
              <div class="quest-row-sub">${esc(stepLine)}</div>
              <div class="starfall-unified-steps">${sfStepsHtml}</div>
            </div>
            <span class="quest-row-chevron" aria-hidden="true">›</span>
          </button>
          <button type="button" class="quest-row-pin-btn${isPinned ? ' is-pinned' : ''}" data-pin-quest="${activeTutQuest.id}" title="${isPinned ? 'Unpin from HUD' : 'Pin to HUD'}">${pixelIconHtml('pin', 'px-icon-xs')}</button>
        </div>
      </div>
      <div class="bounty-reset-sub" style="margin-top:8px;">Tap <strong>Starfall Awakening</strong> to open your full Quest Journal — and once you reach Starfall Harbor, check the <strong>Tasks</strong> tab to manage Task Board requests!</div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-quests-tab]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.onSetQuestsTab(btn.dataset.questsTab as 'quests' | 'bounties'));
    });
    container.querySelectorAll<HTMLButtonElement>('[data-quest-id]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.onSelectQuest(btn.dataset.questId!));
    });
    container.querySelectorAll<HTMLButtonElement>('[data-pin-quest]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        ctx.send({ type: 'pin_quest', questId: btn.dataset.pinQuest! });
      });
    });
    return;
  }

  const nextStory = getNextMainStoryQuest(player);
  const baseQuests = QUEST_LIST.filter((q) => !q.isTutorialQuest && !q.isGrindHunt);
  const isEra1FocusEligible = player.level < 20 && !searchLower;
  const isHigherEraLocked = (q: (typeof QUEST_LIST)[number]): boolean =>
    (q.requirements.minLevel ?? 1) > 20 &&
    getQuestStatus(player, q.id) === 'not_started' &&
    q.id !== nextStory?.id;
  const higherEraHiddenCount = isEra1FocusEligible ? baseQuests.filter(isHigherEraLocked).length : 0;
  const visibleQuests =
    isEra1FocusEligible && !modalUiState.showHigherEraQuests
      ? baseQuests.filter((q) => !isHigherEraLocked(q))
      : baseQuests;

  const filtered = visibleQuests.filter((q) => {
    const st = getQuestStatus(player, q.id);
    if (ctx.questFilter === 'in_progress' || ctx.questFilter === 'not_started' || ctx.questFilter === 'completed') {
      if (st !== ctx.questFilter) return false;
    }
    if (!searchLower) return true;
    return (
      q.name.toLowerCase().includes(searchLower) ||
      q.startNpcName.toLowerCase().includes(searchLower) ||
      q.startLocationHint.toLowerCase().includes(searchLower) ||
      getQuestRegionLabel(q).toLowerCase().includes(searchLower) ||
      q.shortSummary.toLowerCase().includes(searchLower) ||
      q.rewards.summaryLines.some((s) => s.toLowerCase().includes(searchLower))
    );
  });

  const orderedQuests = [...filtered].sort((a, b) => {
    const rank = (id: string) => {
      const s = getQuestStatus(player, id);
      return s === 'in_progress' ? 0 : s === 'not_started' ? 1 : 2;
    };
    const diff = rank(a.id) - rank(b.id);
    return diff !== 0 ? diff : a.order - b.order;
  });

  const visibleCompleted = visibleQuests.filter((q) => getQuestStatus(player, q.id) === 'completed').length;
  const visibleInProgress = visibleQuests.filter((q) => getQuestStatus(player, q.id) === 'in_progress').length;
  const unstartedCount = visibleQuests.length - visibleCompleted - visibleInProgress;
  const filters: Array<{ id: QuestFilterMode; label: string; dotClass?: string }> = [
    { id: 'all', label: `All (${visibleQuests.length})` },
    { id: 'in_progress', label: `Active (${visibleInProgress})`, dotClass: 'dot-yellow' },
    { id: 'not_started', label: `Open (${unstartedCount})`, dotClass: 'dot-red' },
    { id: 'completed', label: `Done (${visibleCompleted})`, dotClass: 'dot-green' }
  ];

  const eraDisclosureBarHtml =
    higherEraHiddenCount > 0
      ? `
        <div class="quest-era-disclosure-row">
          <span class="quest-era-disclosure-label">${
            modalUiState.showHigherEraQuests
              ? 'Showing All Regions (Lv.1–134)'
              : 'Heartland Valleys • Era 1 (Lv.1–20)'
          }</span>
          <button type="button" id="btn-toggle-higher-era-quests" class="btn-secondary btn-xs">
            ${
              modalUiState.showHigherEraQuests
                ? 'Focus Era 1 (Lv.1–20)'
                : `Show Later Eras (+${higherEraHiddenCount})`
            }
          </button>
        </div>`
      : '';

  const rowsHtml =
    orderedQuests.length > 0
      ? orderedQuests
          .map((q) => {
            const rec = getQuestProgress(player, q.id);
            const st = rec.status;
            const reqCheck = checkQuestRequirements(player, q);
            const activeStage = st === 'in_progress' ? q.stages[rec.stage] : null;
            const counts = activeStage ? getStageProgressCounts(player, q, rec.stage) : null;
            const canRowPin = st === 'in_progress';
            const isPinned = canRowPin && isTrackedObjective(player, q.id);
            const qLen = getQuestLength(q);
            const qLenShort = qLen === 'short' ? 'Short' : qLen === 'long' ? 'Long' : 'Med';
            const regionShort = getQuestRegionLabel(q).split('•')[0].trim();

            let subLineHtml = '';
            if (st === 'in_progress' && activeStage) {
              const prog = counts ? ` (${counts.current}/${counts.target})` : '';
              subLineHtml = `➤ ${esc(activeStage.objectiveLabel)}${esc(prog)}`;
            } else if (st === 'completed') {
              const unlockText = (q.rewards.unlocks ?? []).map((u) => getQuestUnlockLabel(u)).join(', ');
              subLineHtml = unlockText ? `✓ Unlocked: ${esc(unlockText)}` : `✓ ${esc(q.shortSummary)}`;
            } else if (!reqCheck.met) {
              const unmet = reqCheck.checks
                .filter((c) => !c.met)
                .map((c) => c.label)
                .join(', ');
              subLineHtml = `${pixelIconHtml('lock', 'px-icon-xs')} Requires ${esc(unmet)}`;
            } else {
              subLineHtml = `${esc(regionShort)} • Speak to ${esc(q.startNpcName)} (${esc(q.startLocationHint)})`;
            }

            const rowPinBtn = canRowPin
              ? `<button type="button" class="quest-row-pin-btn${isPinned ? ' is-pinned' : ''}" data-pin-quest="${q.id}" title="${isPinned ? 'Unpin Quest Helper' : 'Optional: Pin Quest Helper to HUD'}">${pixelIconHtml('pin', 'px-icon-xs')}</button>`
              : '';

            return `
              <div class="quest-row-wrap">
                <button type="button" class="quest-row status-${st}" data-quest-id="${q.id}">
                  <span class="quest-status-dot status-${st}" aria-hidden="true"></span>
                  <div class="quest-row-body">
                    <div class="quest-row-top">
                      <span class="quest-row-name quest-title-${st}">${esc(q.name)}</span>
                      <span class="quest-row-badges">
                        <span class="quest-len-pill">${qLenShort}</span>
                        <span class="quest-len-pill">${esc(QUEST_DIFF_LABEL[q.difficulty] ?? q.difficulty)}</span>
                        <span class="quest-qp-tag">${q.questPoints} QP</span>
                      </span>
                    </div>
                    <div class="quest-row-sub">${subLineHtml}</div>
                  </div>
                  <span class="quest-row-chevron" aria-hidden="true">›</span>
                </button>
                ${rowPinBtn}
              </div>`;
          })
          .join('')
      : `<div class="quest-empty-note">No quests match your filter.</div>`;

  const starfallDoneCardHtml =
    sfUnified.status === 'completed' && (ctx.questFilter === 'all' || ctx.questFilter === 'completed') && !searchLower
      ? `
        <div class="quest-row-wrap">
          <button type="button" class="quest-row status-completed" data-quest-id="quest_tut_06_harbor_trial">
            <span class="quest-status-dot status-completed" aria-hidden="true"></span>
            <div class="quest-row-body">
              <div class="quest-row-top">
                <span class="quest-row-name quest-title-completed">Starfall Awakening</span>
                <span class="quest-row-badges">
                  <span class="quest-region-pill">Starfall Isle</span>
                  <span class="quest-qp-tag">${sfUnified.earnedQp} QP</span>
                </span>
              </div>
              <div class="quest-row-sub">✓ Completed all 6 chapters of Starfall Isle &amp; sailed to Valenhold Haven.</div>
            </div>
            <span class="quest-row-chevron" aria-hidden="true">›</span>
          </button>
        </div>`
      : '';

  const searchBarHtml = showQuestSearch
    ? `
      <div class="quest-search-row">
        <input
          id="quest-search-input"
          type="search"
          class="quest-search-input"
          placeholder="Search quests, regions, NPCs, or unlocks..."
          value="${esc(ctx.questSearch)}"
          autocomplete="off"
        />
        <button type="button" id="btn-quest-search-clear" class="quest-search-clear-btn" title="Close search" aria-label="Close search">×</button>
      </div>`
    : '';

  container.innerHTML = `
    ${buildQuestsTopBarHtml(true)}
    ${searchBarHtml}
    <div class="quest-filter-row" role="tablist" aria-label="Filter quests">
      ${filters
        .map(
          (f) => `
        <button type="button" class="quest-filter-pill${ctx.questFilter === f.id ? ' active' : ''}" data-quest-filter="${f.id}">
          ${f.dotClass ? `<span class="qf-dot ${f.dotClass}"></span>` : ''}${esc(f.label)}
        </button>`
        )
        .join('')}
    </div>
    ${eraDisclosureBarHtml}
    <div class="quest-list">${rowsHtml}${starfallDoneCardHtml}</div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-quests-tab]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.onSetQuestsTab(btn.dataset.questsTab as 'quests' | 'bounties'));
  });

  container.querySelector<HTMLButtonElement>('#btn-toggle-higher-era-quests')?.addEventListener('click', () => {
    modalUiState.showHigherEraQuests = !modalUiState.showHigherEraQuests;
    renderQuests(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-quest-search-toggle')?.addEventListener('click', () => {
    if (showQuestSearch) {
      modalUiState.questSearchOpen = false;
      if (ctx.questSearch) {
        ctx.onSetQuestSearch('');
      } else {
        renderQuests(container, ctx);
      }
    } else {
      modalUiState.questSearchOpen = true;
      renderQuests(container, ctx);
      container.querySelector<HTMLInputElement>('#quest-search-input')?.focus();
    }
  });

  container.querySelector<HTMLButtonElement>('#btn-quest-search-clear')?.addEventListener('click', () => {
    modalUiState.questSearchOpen = false;
    if (ctx.questSearch) {
      ctx.onSetQuestSearch('');
    } else {
      renderQuests(container, ctx);
    }
  });

  container.querySelectorAll<HTMLButtonElement>('[data-quest-id]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.onSelectQuest(btn.dataset.questId!));
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pin-quest]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      ctx.send({ type: 'pin_quest', questId: btn.dataset.pinQuest! });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-quest-filter]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.onSetQuestFilter(btn.dataset.questFilter as QuestFilterMode));
  });

  const searchInput = container.querySelector<HTMLInputElement>('#quest-search-input');
  searchInput?.addEventListener('input', () => {
    ctx.onSetQuestSearch(searchInput.value);
  });
}

function renderDialogue(container: HTMLElement, ctx: ModalContext): void {
  const dlg = ctx.activeDialogue;
  if (!dlg) {
    container.innerHTML = `<div class="quest-empty-note">Conversation ended.</div>`;
    return;
  }

  const portraitUrl = ctx.getNpcSpriteUrl(dlg.npc.sprite);
  const choicesHtml = dlg.choices
    .map((ch) => {
      const cls =
        ch.tone === 'turnin'
          ? 'btn-dialogue-choice tone-turnin'
          : ch.tone === 'quest'
            ? 'btn-dialogue-choice tone-quest'
            : ch.tone === 'primary'
              ? 'btn-dialogue-choice tone-primary'
              : 'btn-dialogue-choice tone-secondary';
      return `
        <button
          type="button"
          class="${cls}"
          data-dlg-action="${ch.action}"
          data-dlg-quest="${ch.questId ?? ''}"
          data-dlg-riddle="${ch.riddleOptionId ?? ''}"
          ${ch.disabled ? 'disabled' : ''}
        >
          <span class="dlg-choice-label">${esc(ch.label)}</span>
          ${ch.hint ? `<span class="dlg-choice-hint">${esc(ch.hint)}</span>` : ''}
        </button>`;
    })
    .join('');

  container.innerHTML = `
    <div class="npc-dialogue-card">
      <div class="npc-dialogue-header">
        <div class="npc-portrait-frame">
          ${portraitUrl ? `<img src="${portraitUrl}" alt="${esc(dlg.npc.name)}" class="npc-portrait-img" draggable="false" />` : pixelIconHtml(getNpcRoleIconKey(dlg.npc.role), 'px-icon-lg')}
        </div>
        <div class="npc-dialogue-meta">
          <strong class="npc-dialogue-name">${esc(dlg.npc.name)}</strong>
          ${dlg.questBadge ? `<span class="npc-quest-badge">${esc(dlg.questBadge)}</span>` : ''}
        </div>
      </div>
      <div class="npc-dialogue-bubble">“${esc(dlg.greeting)}”</div>
      <div class="npc-dialogue-choices">${choicesHtml}</div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-dlg-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.dlgAction as
        | 'accept_quest'
        | 'advance_quest'
        | 'open_service'
        | 'chat'
        | 'tutorial_complete'
        | 'tutorial_skip'
        | 'close';
      if (action === 'chat') return;
      const questId = btn.dataset.dlgQuest || undefined;
      const riddleOptionId = btn.dataset.dlgRiddle || undefined;
      ctx.onQuestDialogueAction(dlg.npc.id, action, questId, riddleOptionId);
    });
  });
}

function renderQuestComplete(container: HTMLElement, ctx: ModalContext): void {
  const ev = ctx.questCompleteEvent;
  if (!ev) {
    container.innerHTML = `<div class="quest-empty-note">Quest completed!</div>`;
    return;
  }

  const itemsHtml = (ev.items ?? [])
    .map((it) => {
      const tpl = ITEM_TEMPLATES[it.templateId];
      const rarity: Rarity = tpl?.defaultRarity ?? 'common';
      return `
        <div class="qc-reward-chip">
          ${renderItemIconTile(it.templateId, rarity, { compact: true, quantity: it.quantity > 1 ? it.quantity : undefined })}
          <span>${it.quantity > 1 ? `${it.quantity}× ` : ''}${esc(it.name)}</span>
        </div>`;
    })
    .join('');

  const statPills: string[] = [`+${ev.questPoints} Quest Point${ev.questPoints === 1 ? '' : 's'}`];
  if (ev.gold) statPills.push(`+${ev.gold} Gold`);
  if (ev.xp) statPills.push(`+${ev.xp} Combat XP`);
  for (const sk of ev.skillXp ?? []) {
    const label = sk.skill.charAt(0).toUpperCase() + sk.skill.slice(1);
    statPills.push(`+${sk.xp} ${label} XP`);
  }

  const unlocksHtml = ev.unlockLabels
    .map((label) => `<div class="quest-unlock-pill">${pixelIconHtml('unlock', 'px-icon-xs')} Unlocked: ${esc(label)}</div>`)
    .join('');

  container.innerHTML = `
    <div class="quest-complete-scroll">
      <div class="qc-banner-kicker">★ CONGRATULATIONS ★</div>
      <h3 class="qc-quest-title">You have completed ${esc(ev.questName)}!</h3>
      <p class="qc-summary">${esc(ev.completionSummary)}</p>

      <div class="qc-qp-total">Total Quest Points: <strong>${ev.totalQuestPoints}</strong></div>

      <div class="qc-stat-pills">
        ${statPills.map((p) => `<span class="qc-stat-pill">${esc(p)}</span>`).join('')}
      </div>

      ${itemsHtml ? `<div class="qc-items-grid">${itemsHtml}</div>` : ''}
      ${unlocksHtml ? `<div class="quest-unlocks-col">${unlocksHtml}</div>` : ''}

      <div class="qc-footer-actions">
        <button type="button" class="btn-primary" id="btn-qc-continue">Continue Adventure</button>
      </div>
    </div>
  `;

  container.querySelector<HTMLButtonElement>('#btn-qc-continue')?.addEventListener('click', () => {
    ctx.onClose();
  });
}

function renderTalents(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const stats = computePlayerStats(player);
  const core = getPlayerCoreStats(player);
  const unspentAp = Math.max(0, Math.floor(player.unspentAp ?? 0));
  const apScroll = player.inventory.find((i) => i.templateId === 'ap_reset_scroll');

  const statRows = CORE_STAT_KEYS.map((key) => {
    const meta = CORE_STAT_META[key];
    const val = core[key];
    return `
      <div class="ap-stat-row">
        <div class="ap-stat-left">
          <span class="ap-stat-tag" style="border-color:${meta.color}66; color:${meta.color}">${meta.label}</span>
          <div class="ap-stat-info">
            <strong>${meta.fullName}</strong>
            <span>${meta.summary}</span>
          </div>
        </div>
        <div class="ap-stat-right">
          <strong class="ap-stat-val" style="color:${meta.color}">${val}</strong>
          <button type="button" class="btn-secondary btn-xs" data-alloc-ap="${key}:1" ${unspentAp < 1 ? 'disabled' : ''}>+1</button>
          <button type="button" class="btn-secondary btn-xs" data-alloc-ap="${key}:5" ${unspentAp < 5 ? 'disabled' : ''}>+5</button>
        </div>
      </div>
    `;
  }).join('');

  const prog = getCharacterProgressionSummary(player);
  const focusTier = prog.nextGearTier ?? prog.currentGearTier;
  const allSets = getAllGearSetsSorted();
  const equippedCountBySet = new Map<string, number>();
  for (const s of stats.activeSets) {
    equippedCountBySet.set(s.id, s.equippedCount);
  }

  const activeTab = modalUiState.gearBrowserTab;
  const activeFilter = modalUiState.gearSetsFilter;

  const filteredSets = allSets.filter((s) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'combat') return s.category === 'combat';
    if (activeFilter === 'skilling') return s.category === 'skilling';
    if (activeFilter === 'monsters') return s.sourcePillar === 'monsters';
    if (activeFilter === 'boss_pq') return s.sourcePillar === 'pq_dungeon' || s.sourcePillar === 'boss_raid';
    if (activeFilter === 'crafting') return s.sourcePillar === 'crafting';
    return true;
  });

  const diffLegendHtml = (['accessible', 'contested', 'challenge', 'masterwork'] as const)
    .map((dKey) => {
      const m = GEAR_DIFFICULTY_META[dKey];
      return `<span class="gear-diff-pill" style="border-color:${m.color}66; color:${m.color};">${esc(m.shortLabel)} ${m.powerMultiplier.toFixed(2).replace(/\.00$/, '')}×</span>`;
    })
    .join('');

  const filterDefs: Array<{ id: typeof activeFilter; label: string }> = [
    { id: 'all', label: `All (${allSets.length})` },
    { id: 'combat', label: 'Combat' },
    { id: 'skilling', label: 'Skilling' },
    { id: 'monsters', label: 'Monsters' },
    { id: 'boss_pq', label: 'Boss / PQ' },
    { id: 'crafting', label: 'Crafting' }
  ];

  const setsBrowserHtml = `
    <div class="gear-diff-legend">${diffLegendHtml}</div>
    <div class="gear-filter-row">
      ${filterDefs
        .map(
          (f) =>
            `<button type="button" class="gear-filter-pill${activeFilter === f.id ? ' is-active' : ''}" data-gear-set-filter="${f.id}">${esc(f.label)}</button>`
        )
        .join('')}
    </div>
    <div class="gear-sets-list">
      ${filteredSets
        .map((s) => {
          const diffMeta = GEAR_DIFFICULTY_META[s.difficulty];
          const srcMeta = GEAR_SOURCE_PILLAR_META[s.sourcePillar];
          const eqCount = equippedCountBySet.get(s.id) ?? 0;
          const bonusLines = s.tiers
            .map((t) => `<div class="gear-set-bonus-line"><strong>${t.pieces}pc</strong>${esc(t.label)}</div>`)
            .join('');
          return `
            <div class="gear-set-card${eqCount > 0 ? ' is-equipped' : ''}">
              <div class="gear-set-card-head">
                <div class="gear-set-card-left">
                  <span class="gear-set-lv" style="color:${s.color}; border-color:${s.color}66;">Lv.${s.reqLevel}</span>
                  <span class="gear-set-name" style="color:${s.color};">${esc(s.name)}</span>
                </div>
                <div class="gear-set-badges">
                  ${eqCount > 0 ? `<span class="gear-set-badge" style="color:#4ade80; border-color:#4ade8077;">Equipped ${eqCount}/${s.pieceIds.length}</span>` : `<span class="gear-set-badge">${s.pieceIds.length}pc</span>`}
                  <span class="gear-set-badge" style="color:${diffMeta.color}; border-color:${diffMeta.color}66;">${esc(diffMeta.shortLabel)}</span>
                  <span class="gear-set-badge" style="color:${srcMeta.color}; border-color:${srcMeta.color}55;">${esc(srcMeta.shortLabel)}</span>
                </div>
              </div>
              <div class="gear-set-role">${esc(s.roleTag)}</div>
              <div class="gear-set-bonuses">${bonusLines}</div>
              <div class="gear-set-source">Where: ${esc(s.howToObtain)}</div>
            </div>`;
        })
        .join('')}
    </div>
  `;

  const sourcePillarsHtml = (['monsters', 'pq_dungeon', 'boss_raid', 'crafting'] as const)
    .map((pKey) => {
      const meta = GEAR_SOURCE_PILLAR_META[pKey];
      return `
        <div class="gear-source-chip" style="border-color:${meta.color}44;">
          <strong style="color:${meta.color};">${esc(meta.shortLabel)}</strong>
          <span>${esc(focusTier.sources[pKey])}</span>
        </div>`;
    })
    .join('');

  const bandsBrowserHtml = `
    <div class="gear-ladder-summary">
      <div class="gear-ladder-box">
        <span class="gear-ladder-box-kicker">Current Power Band · ${esc(prog.currentGearTier.levelRangeLabel)}</span>
        <span class="gear-ladder-box-name" style="color:${prog.currentGearTier.accentColor};">${esc(prog.currentGearTier.name)}</span>
        <span class="gear-ladder-box-meta">Era ${prog.currentGearTier.era} · ${getGearSetsForBand(prog.currentGearTier.tier).length} Live Sets</span>
      </div>
      ${
        prog.nextGearTier
          ? `<div class="gear-ladder-box is-next">
               <span class="gear-ladder-box-kicker">Next Reference Band · ${esc(prog.nextGearTier.levelRangeLabel)}</span>
               <span class="gear-ladder-box-name" style="color:${prog.nextGearTier.accentColor};">${esc(prog.nextGearTier.name)}</span>
               <span class="gear-ladder-box-meta">Era ${prog.nextGearTier.era} · ${esc(prog.nextGearTier.regionName)}</span>
             </div>`
          : `<div class="gear-ladder-box is-next">
               <span class="gear-ladder-box-kicker">Mythic Cap Reached!</span>
               <span class="gear-ladder-box-name" style="color:#f472b6;">Lv.200 Eternium Pinnacle</span>
               <span class="gear-ladder-box-meta">Max Combat Tier across all 10 Eras</span>
             </div>`
      }
    </div>
    <div class="gear-source-caption">Reference Sources for ${esc(focusTier.levelRangeLabel)} (${esc(focusTier.regionName)})</div>
    <div class="gear-source-grid">${sourcePillarsHtml}</div>
    <div class="gear-ladder-all">
      ${GEAR_TIER_BANDS.map((band) => {
        const isCur = band.tier === prog.currentGearTier.tier;
        const isNext = prog.nextGearTier?.tier === band.tier;
        const liveCount = getGearSetsForBand(band.tier).length;
        return `
          <div class="gear-ladder-row${isCur ? ' is-current' : isNext ? ' is-next' : ''}">
            <div class="gear-ladder-row-left">
              <span class="gear-ladder-lv" style="color:${band.accentColor}; border-color:${band.accentColor}66;">${esc(band.levelRangeLabel)}</span>
              <div style="min-width:0;">
                <div class="gear-ladder-row-title">${esc(band.name)}${isCur ? ' (Current)' : isNext ? ' (Next)' : ''}</div>
                <div class="gear-ladder-row-sub">Era ${band.era} · ${esc(band.regionName)} · ${esc(band.materialTheme)}</div>
              </div>
            </div>
            <span class="gear-ladder-status ${liveCount > 0 || band.status === 'playable' ? 'is-live' : 'is-planned'}">${liveCount > 0 ? `${liveCount} Set${liveCount === 1 ? '' : 's'}` : band.status === 'playable' ? 'Live' : 'Era ' + band.era}</span>
          </div>`;
      }).join('')}
    </div>
  `;

  const extraPerkChips = [
    stats.damageReductionPct > 0 ? `<span class="hp-bd-chip">Dmg Red <strong>-${Math.round(stats.damageReductionPct * 100)}%</strong></span>` : '',
    stats.passiveHpRegen > 0 ? `<span class="hp-bd-chip">HP Regen <strong>+${stats.passiveHpRegen}/t</strong></span>` : '',
    stats.lifeLeechOnCrit > 0 ? `<span class="hp-bd-chip">Crit Leech <strong>${Math.round(stats.lifeLeechOnCrit * 100)}%</strong></span>` : '',
    stats.aoeRadiusBonus > 0 ? `<span class="hp-bd-chip">AoE Radius <strong>+${stats.aoeRadiusBonus}t</strong></span>` : '',
    stats.healPowerPct > 0 ? `<span class="hp-bd-chip">Heal Power <strong>+${Math.round(stats.healPowerPct * 100)}%</strong></span>` : '',
    stats.shieldPowerPct > 0 ? `<span class="hp-bd-chip">Shield Power <strong>+${Math.round(stats.shieldPowerPct * 100)}%</strong></span>` : ''
  ]
    .filter(Boolean)
    .join('');

  container.innerHTML = `
    <div class="talents-body">
      <div class="talents-banner">
        <div>
          <div class="talents-banner-title">Available Stat Points: <strong style="color:var(--gold-bright)">${unspentAp}</strong></div>
          <div class="talents-prog-line">Combat Lv.${prog.combatLevel}/${prog.maxCombatLevel} • <span style="color:${prog.era.color}; font-weight:700;">Era ${prog.era.era} (${esc(prog.era.name)})</span> • Total Skill Lv.${prog.totalLevel}/${prog.maxTotalLevel}</div>
        </div>
        <div class="talents-banner-actions">
          <button type="button" class="btn-primary btn-xs" id="btn-auto-ap" ${unspentAp <= 0 ? 'disabled' : ''}>Auto-Assign (${unspentAp})</button>
          ${apScroll ? `<button type="button" class="btn-secondary btn-xs" id="btn-use-ap-reset">Use Stat Reset (×${apScroll.quantity})</button>` : ''}
        </div>
      </div>

      <div class="ap-stats-grid">${statRows}</div>

      <div class="derived-combat-card">
        <div class="section-heading" style="margin:0 0 8px 0;">Derived Combat Stats</div>
        <div class="derived-stats-grid">
          <div class="stat-box"><span>ATTACK</span><strong>${stats.attackPower}</strong></div>
          <div class="stat-box"><span>MAGIC</span><strong>${stats.magicPower}</strong></div>
          <div class="stat-box"><span>DEFENSE</span><strong>${stats.defense}</strong></div>
          <div class="stat-box"><span>CRIT</span><strong>${stats.critChance}%</strong></div>
          <div class="stat-box"><span>CRIT DMG</span><strong>${Math.round(stats.critDamageMultiplier * 100)}%</strong></div>
          <div class="stat-box"><span>RANGE</span><strong>${stats.attackRange}t</strong></div>
          <div class="stat-box"><span>CDR</span><strong>${Math.round((1 - stats.cooldownMultiplier) * 100)}%</strong></div>
          <div class="stat-box"><span>MAX HP / MP</span><strong>${stats.maxHp + Math.max(0, Math.round(player.shieldHp ?? 0))} / ${stats.maxMp}</strong></div>
        </div>
        <div class="hp-breakdown-strip">
          <span class="hp-bd-label">HP Breakdown</span>
          <span class="hp-bd-chip">Base &amp; Lv <strong>${stats.hpBreakdown.base}</strong></span>
          ${stats.hpBreakdown.gear > 0 ? `<span class="hp-bd-chip">Gear <strong>+${stats.hpBreakdown.gear}</strong></span>` : ''}
          ${stats.hpBreakdown.stats > 0 ? `<span class="hp-bd-chip">Stats <strong>+${stats.hpBreakdown.stats}</strong></span>` : ''}
          ${stats.hpBreakdown.skills > 0 ? `<span class="hp-bd-chip">Abilities <strong>+${stats.hpBreakdown.skills}</strong></span>` : ''}
          ${Math.max(0, Math.round(player.shieldHp ?? 0)) > 0 ? `<span class="hp-bd-chip is-shield">Active Shield <strong>+${Math.round(player.shieldHp)}</strong></span>` : ''}
          ${extraPerkChips}
        </div>
      </div>

      <div class="gear-ladder-card">
        <div class="gear-ladder-head">
          <div>
            <div class="gear-ladder-title">Gear Sets &amp; Power Scaling (Lv.1 → 200)</div>
            <div class="gear-ladder-sub">Sets span varying levels &amp; playstyles — harder crafts &amp; bosses punch above their level</div>
          </div>
          <div class="gear-browser-tabs">
            <button type="button" class="gear-browser-tab${activeTab === 'sets' ? ' is-active' : ''}" data-gear-browser-tab="sets">Live Sets (${allSets.length})</button>
            <button type="button" class="gear-browser-tab${activeTab === 'bands' ? ' is-active' : ''}" data-gear-browser-tab="bands">Lv.1–200 Bands</button>
          </div>
        </div>
        ${activeTab === 'sets' ? setsBrowserHtml : bandsBrowserHtml}
      </div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-alloc-ap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [stat, amtStr] = (btn.dataset.allocAp ?? '').split(':');
      if (!stat) return;
      ctx.send({ type: 'allocate_ap', stat: stat as CoreStatKey, amount: Number(amtStr) || 1 });
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-auto-ap')?.addEventListener('click', () => {
    ctx.send({ type: 'auto_allocate_ap' });
  });

  container.querySelector<HTMLButtonElement>('#btn-use-ap-reset')?.addEventListener('click', () => {
    if (apScroll) ctx.send({ type: 'use_item', itemId: apScroll.id });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-gear-browser-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.gearBrowserTab as 'sets' | 'bands' | undefined;
      if (!next || modalUiState.gearBrowserTab === next) return;
      modalUiState.gearBrowserTab = next;
      renderTalents(container, ctx);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-gear-set-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.gearSetFilter as typeof modalUiState.gearSetsFilter | undefined;
      if (!next || modalUiState.gearSetsFilter === next) return;
      modalUiState.gearSetsFilter = next;
      renderTalents(container, ctx);
    });
  });
}

function getClassIdForJobInstructor(npc: NpcState | null, fallbackClass: ClassId): ClassId {
  if (!npc) return fallbackClass;
  if (npc.id === 'npc_instructor_knight' || npc.sprite === 'npc_instructor_knight') return 'knight';
  if (npc.id === 'npc_instructor_wizard' || npc.sprite === 'npc_instructor_wizard') return 'wizard';
  if (npc.id === 'npc_instructor_ranger' || npc.sprite === 'npc_instructor_ranger') return 'ranger';
  return fallbackClass;
}

function renderJobInstructor(container: HTMLElement, ctx: ModalContext): void {
  const { player, activeJobInstructor } = ctx;
  const viewClassId = getClassIdForJobInstructor(activeJobInstructor, player.classId);
  const isOwnClass = viewClassId === player.classId;
  const cls = CLASS_DEFS[viewClassId];
  const ownCls = CLASS_DEFS[player.classId];
  const ownInstructor = JOB_INSTRUCTOR_INFO[player.classId];
  const viewInstructor = JOB_INSTRUCTOR_INFO[viewClassId];
  const jobTier = getPlayerJobTier(player);
  const subDef = player.subClass ? SUBCLASS_DEFS[player.subClass] : null;
  const canAdvanceFirstJob = isOwnClass && jobTier < 1 && player.level >= FIRST_JOB_UNLOCK_LEVEL;
  const canAdvanceSecondJob =
    isOwnClass && jobTier >= 1 && player.level >= SUBCLASS_UNLOCK_LEVEL && !player.subClass;
  const firstJobDone = isOwnClass && jobTier >= 1;
  const secondJobUnlocked = isOwnClass && firstJobDone && player.level >= SUBCLASS_UNLOCK_LEVEL;

  const npcSpriteKey = activeJobInstructor?.sprite ?? viewInstructor.npcId;
  const npcPortraitUrl = ctx.getNpcSpriteUrl(npcSpriteKey);
  const npcName = activeJobInstructor?.name ?? viewInstructor.name;
  const npcQuote =
    activeJobInstructor?.dialogue ??
    `Train hard to unlock your Level ${FIRST_JOB_UNLOCK_LEVEL} 1st Job and Level ${SUBCLASS_UNLOCK_LEVEL} 2nd Job specialization!`;

  const heroHtml = `
    <div class="job-instructor-hero" style="border-color:${cls.accentColor}66;">
      <div class="job-instructor-portrait" style="border-color:${cls.accentColor}88;">
        ${npcPortraitUrl ? `<img src="${npcPortraitUrl}" alt="" draggable="false" />` : ''}
      </div>
      <div class="job-instructor-meta">
        <div class="job-instructor-name" style="color:${cls.accentColor}">${esc(npcName)}</div>
        <div class="job-instructor-quote">${esc(npcQuote)}</div>
      </div>
    </div>
  `;

  const previewNoteHtml = !isOwnClass
    ? `<div class="job-instructor-preview-note">
         Previewing <strong>${esc(cls.name)}</strong> job paths. To advance your <strong>${esc(ownCls.name)}</strong>, visit <strong>${esc(ownInstructor.shortName)}</strong> inside Valenhold's ${esc(ownInstructor.hall)}.
       </div>`
    : '';

  const subs = getSubClassesForClass(viewClassId);
  const starterWeaponTpl = ITEM_TEMPLATES[cls.starterWeaponId];
  const beginnerWeaponTpl = ITEM_TEMPLATES[cls.beginnerWeaponId];
  const firstJobCoreSpells = getFirstJobSpellsForClass(viewClassId).filter((s) => s.unlockLevel <= FIRST_JOB_UNLOCK_LEVEL);
  const firstJobBasic = getBasicAttacksForClass(viewClassId).find((a) => a.jobTier === 1);

  const firstJobRewardGear =
    viewClassId === 'knight'
      ? `${starterWeaponTpl?.name ?? 'Iron Runeblade'} + Oak Buckler`
      : starterWeaponTpl?.name ?? 'Class Weapon';

  const firstJobBasicPreview = firstJobBasic
    ? (() => {
        const vis = getBasicAttackVisual(firstJobBasic.id);
        return `
          <div class="subclass-spell-row">
            <span class="subclass-spell-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
            <div class="subclass-spell-info">
              <strong style="color:${vis.rim}">${esc(firstJobBasic.name)} <span class="spell-role-tag tag-main-atk">Main Attack</span> <span style="color:var(--ink-muted); font-weight:500;">(Range ${firstJobBasic.range}t)</span></strong>
              <span>${esc(firstJobBasic.description)}</span>
            </div>
          </div>`;
      })()
    : '';

  const firstJobSpellsPreview = firstJobCoreSpells
    .map((sp) => {
      const vis = getAbilityVisual(sp.id);
      const orb = vis
        ? `<span class="subclass-spell-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>`
        : '';
      return `
        <div class="subclass-spell-row">
          ${orb}
          <div class="subclass-spell-info">
            <strong style="color:${sp.color}">${esc(sp.name)} <span style="color:var(--ink-muted); font-weight:500;">(${sp.mpCost} MP • ${(sp.cooldownMs / 1000).toFixed(1)}s)</span></strong>
            <span>${esc(sp.description)}</span>
          </div>
        </div>`;
    })
    .join('');

  const firstJobCardHtml = `
    <div class="first-job-card${firstJobDone ? ' is-chosen' : canAdvanceFirstJob ? ' is-ready' : ''}" style="border-color:${firstJobDone ? cls.accentColor : canAdvanceFirstJob ? '#fde047' : `${cls.accentColor}55`}">
      <div class="subclass-card-head">
        <div class="item-icon-tile item-icon-tile-sm" style="border-color:${cls.accentColor}88;">
          <img src="${getItemSpriteDataUrl(cls.starterWeaponId)}" alt="" class="item-sprite-img" draggable="false" />
        </div>
        <div>
          <h4 style="color:${cls.accentColor}; margin:0;">1st Job — ${esc(cls.name)} (Lv.${FIRST_JOB_UNLOCK_LEVEL})</h4>
          <span class="subclass-title">${esc(cls.title)} • Upgrades from Beginner (${esc(beginnerWeaponTpl?.name ?? 'Training Gear')})</span>
        </div>
        ${firstJobDone ? '<span class="skill-node-state state-active">COMPLETED ✓</span>' : canAdvanceFirstJob ? '<span class="tab-badge tab-badge-gold">READY!</span>' : ''}
      </div>
      <p class="subclass-desc">${esc(cls.description)}</p>
      <ul class="subclass-perks">
        <li>Unlocks real <strong>${esc(cls.name)} weapons &amp; shields</strong> (grants <strong>${esc(firstJobRewardGear)}</strong> immediately!)</li>
        <li>Upgrades your Main Attack to <strong>${esc(firstJobBasic?.name ?? `${cls.name} Attack`)}</strong> &amp; grants <strong>+2 Bonus Ability Points</strong></li>
        <li>Unlocks your full 1st Job <strong>${esc(cls.name)}</strong> Ability Trees across Lv.10–20 (enough points to max all by Lv.30!)</li>
      </ul>
      <div class="subclass-spells-box">
        <div class="subclass-spells-heading">Core 1st Job Abilities &amp; Main Attack (Lv.${FIRST_JOB_UNLOCK_LEVEL})</div>
        ${firstJobBasicPreview}${firstJobSpellsPreview}
      </div>
      <div class="subclass-footer">
        ${
          !isOwnClass
            ? `<span style="color:var(--ink-muted); font-size:0.74rem;">${esc(cls.name)} 1st Job Path</span>`
            : firstJobDone
              ? `<span style="color:#6ee787; font-size:0.78rem; font-weight:700;">★ 1st Job (${esc(cls.name)}) Active</span>`
              : `<button type="button" class="btn-primary" id="btn-advance-first-job" data-advance-first-job="1" ${canAdvanceFirstJob ? '' : 'disabled'}>${
                  canAdvanceFirstJob
                    ? `Advance to 1st Job: ${esc(cls.name)} (+2 Pts)`
                    : `Unlocks at Lv.${FIRST_JOB_UNLOCK_LEVEL} (${player.level}/${FIRST_JOB_UNLOCK_LEVEL})`
                }</button>`
        }
      </div>
    </div>
  `;

  const jobCards = subs
    .map((sc) => {
      const isChosen = isOwnClass && player.subClass === sc.id;
      const disabled = !secondJobUnlocked || Boolean(player.subClass);
      const exclusiveSpells = getSubClassSpells(sc.id);
      const subBasic = getBasicAttacksForClass(viewClassId, sc.id).find((a) => a.jobTier === 2);
      const subBasicHtml = subBasic
        ? (() => {
            const vis = getBasicAttackVisual(subBasic.id);
            return `
              <div class="subclass-spell-row">
                <span class="subclass-spell-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>
                <div class="subclass-spell-info">
                  <strong style="color:${vis.rim}">${esc(subBasic.name)} <span class="spell-role-tag tag-main-atk">Main Attack</span> <span style="color:var(--ink-muted); font-weight:500;">(Range ${subBasic.range}t)</span></strong>
                  <span>${esc(subBasic.description)}</span>
                </div>
              </div>`;
          })()
        : '';
      const exclusiveSpellsHtml =
        exclusiveSpells.length > 0 || subBasicHtml
          ? `<div class="subclass-spells-box">
              <div class="subclass-spells-heading">Exclusive 2nd Job Main Attack &amp; Abilities</div>
              ${subBasicHtml}
              ${exclusiveSpells
                .map((sp) => {
                  const vis = getAbilityVisual(sp.id);
                  const orb = vis
                    ? `<span class="subclass-spell-orb" style="background:radial-gradient(circle at 30% 25%, ${vis.bg2}, ${vis.bg} 82%); border-color:${vis.rim}; color:${vis.fg};">${vis.iconSvg}</span>`
                    : '';
                  return `
                    <div class="subclass-spell-row">
                      ${orb}
                      <div class="subclass-spell-info">
                        <strong style="color:${sp.color}">${esc(sp.name)} <span style="color:var(--ink-muted); font-weight:500;">(${sp.mpCost} MP • ${(sp.cooldownMs / 1000).toFixed(1)}s)</span></strong>
                        <span>${esc(sp.description)}</span>
                      </div>
                    </div>`;
                })
                .join('')}
            </div>`
          : '';

      return `
        <div class="subclass-card${isChosen ? ' is-chosen' : ''}" style="border-color:${isChosen ? sc.color : `${sc.color}44`}">
          <div class="subclass-card-head">
            <span class="subclass-badge" style="border-color:${sc.color}; color:${sc.color}">${esc(sc.badge)}</span>
            <div>
              <h4 style="color:${sc.color}; margin:0;">${esc(sc.name)}</h4>
              <span class="subclass-title">${esc(sc.title)}</span>
            </div>
            ${isChosen ? '<span class="skill-node-state state-active">ACTIVE JOB</span>' : ''}
          </div>
          <p class="subclass-desc">${esc(sc.description)}</p>
          <ul class="subclass-perks">
            ${sc.perks.map((p) => `<li>${esc(p)}</li>`).join('')}
          </ul>
          ${exclusiveSpellsHtml}
          <div class="subclass-footer">
            ${
              !isOwnClass
                ? `<span style="color:var(--ink-muted); font-size:0.74rem;">${esc(cls.name)} 2nd Job Path</span>`
                : isChosen
                  ? '<span style="color:var(--gold-bright); font-size:0.78rem; font-weight:700;">★ 2nd Job Mastery Active</span>'
                  : player.subClass
                    ? `<button type="button" class="btn-secondary" data-respec-subclass="${sc.id}">Switch to ${esc(sc.name)} (${
                        player.inventory.some((i) => i.templateId === 'subclass_respec_scroll')
                          ? 'Use Tome'
                          : '1,500g'
                      })</button>`
                    : `<button type="button" class="btn-primary" data-choose-subclass="${sc.id}" ${disabled ? 'disabled' : ''}>${
                        !firstJobDone
                          ? `Requires 1st Job (Lv.${FIRST_JOB_UNLOCK_LEVEL}) &amp; Lv.${SUBCLASS_UNLOCK_LEVEL}`
                          : !secondJobUnlocked
                            ? `Unlocks at Lv.${SUBCLASS_UNLOCK_LEVEL}`
                            : `Advance to ${esc(sc.name)} (+2 Pts)`
                      }</button>`
            }
          </div>
        </div>
      `;
    })
    .join('');

  const thirdDef = player.thirdJob
    ? THIRD_JOB_DEFS[player.thirdJob]
    : getThirdJobForSubClass(player.subClass);
  const canAwakenThird =
    isOwnClass && jobTier === 2 && Boolean(player.subClass) && player.level >= THIRD_JOB_UNLOCK_LEVEL && !player.thirdJob;
  const mirrorCleared = Boolean(
    player.questFlags?.third_job_mirror_cleared ||
      (player.subClass && player.questFlags?.[`third_job_mirror_cleared_${player.subClass}`])
  );

  const thirdJobCardHtml =
    isOwnClass && thirdDef && (player.level >= 50 || jobTier >= 2)
      ? `
        <h3 class="section-heading" style="margin:10px 0 4px;">3rd Job Awakening (Lv.${THIRD_JOB_UNLOCK_LEVEL})</h3>
        <div class="subclass-card${player.thirdJob ? ' is-chosen' : canAwakenThird ? ' is-ready' : ''}" style="--sub-accent:${thirdDef.color}; border-color:${thirdDef.color}88;">
          <div class="subclass-card-head">
            <div>
              <strong style="color:${thirdDef.color};">${esc(thirdDef.crestGlyph)} ${esc(thirdDef.name)}</strong>
              <span class="subclass-title">${esc(thirdDef.title)} • ${esc(thirdDef.raidRole)}</span>
            </div>
            <span class="subclass-badge" style="border-color:${thirdDef.color}; color:${thirdDef.color};">${esc(thirdDef.badge)}</span>
          </div>
          <p class="subclass-desc">${esc(thirdDef.description)}</p>
          <ul class="subclass-perks">${thirdDef.perks.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
          <div class="subclass-actions">
            ${
              player.thirdJob
                ? `<span class="ab-job-pill is-unlocked">✦ Awakened 3rd Job Active</span>`
                : canAwakenThird
                  ? mirrorCleared
                    ? `<button type="button" class="btn-primary btn-sm" data-awaken-third-job="1">Awaken as ${esc(thirdDef.name)} (+${THIRD_JOB_BONUS_SP} Ability Points)</button>`
                    : `<button type="button" class="btn-primary btn-sm" data-start-third-trial="1">Enter Starloom Mirror Trial</button>`
                  : `<button type="button" class="btn-secondary btn-sm" disabled>Unlocks at Level ${THIRD_JOB_UNLOCK_LEVEL}</button>`
            }
          </div>
        </div>`
      : '';

  const roadmapHtml = isOwnClass
    ? `
      <div class="job-roadmap-strip">
        <div class="job-step${jobTier === 0 ? ' is-current' : ' is-done'}">
          <span class="job-step-lvl">Lv.1</span>
          <strong>Beginner</strong>
        </div>
        <span class="job-step-arrow">→</span>
        <div class="job-step${jobTier === 1 ? ' is-current' : jobTier >= 2 ? ' is-done' : canAdvanceFirstJob ? ' is-ready' : ''}">
          <span class="job-step-lvl">Lv.${FIRST_JOB_UNLOCK_LEVEL}</span>
          <strong>1st Job: ${esc(cls.name)}</strong>
        </div>
        <span class="job-step-arrow">→</span>
        <div class="job-step${jobTier === 2 ? ' is-current' : jobTier >= 3 ? ' is-done' : canAdvanceSecondJob ? ' is-ready' : ''}">
          <span class="job-step-lvl">Lv.${SUBCLASS_UNLOCK_LEVEL}</span>
          <strong>2nd Job: ${subDef ? esc(subDef.name) : 'Specialization'}</strong>
        </div>
        <span class="job-step-arrow">→</span>
        <div class="job-step${jobTier >= 3 ? ' is-current' : canAwakenThird ? ' is-ready' : ''}">
          <span class="job-step-lvl">Lv.${THIRD_JOB_UNLOCK_LEVEL}</span>
          <strong>3rd Job: ${thirdDef ? esc(thirdDef.name) : 'Awakening'}</strong>
        </div>
      </div>

      <div class="talents-banner">
        <div>
          <div class="talents-banner-title">Current Job: <span style="color:${player.thirdJob && thirdDef ? thirdDef.color : subDef ? subDef.color : jobTier === 0 ? '#d6cbb5' : cls.accentColor}">${player.thirdJob && thirdDef ? `${esc(thirdDef.crestGlyph)} ` : ''}${esc(getPlayerJobDisplayName(player))}</span> • Level ${player.level}</div>
          <div class="talents-banner-sub">${
            player.thirdJob && thirdDef
              ? `You have awakened as ${thirdDef.name} (${thirdDef.title})! Switching 2nd Job below will also remap your 3rd Job powers cleanly.`
              : subDef
                ? `You have mastered the 2nd Job path of the ${subDef.title}. ${canAwakenThird ? `Challenge your Lv.${THIRD_JOB_UNLOCK_LEVEL} Mirror Trial below to awaken your 3rd Job!` : `Reach Level ${THIRD_JOB_UNLOCK_LEVEL} to unlock your 3rd Job Awakening, or switch paths below.`}`
                : canAdvanceFirstJob
                  ? `You reached Level ${FIRST_JOB_UNLOCK_LEVEL}! Advance to ${cls.name} below to unlock real weapons, 1st Job abilities & +2 Ability Points.`
                  : jobTier === 0
                    ? `Train as a Beginner until Level ${FIRST_JOB_UNLOCK_LEVEL} to advance into your 1st Job (${cls.name}), then specialize at Level ${SUBCLASS_UNLOCK_LEVEL}!`
                    : secondJobUnlocked
                      ? `Choose your Level ${SUBCLASS_UNLOCK_LEVEL} 2nd Job specialization below (+2 Bonus Ability Points)!`
                      : `Reach Level ${SUBCLASS_UNLOCK_LEVEL} to specialize your ${cls.name} into an elite 2nd Job.`
          }</div>
        </div>
      </div>
    `
    : '';

  container.innerHTML = `
    <div class="talents-body">
      ${heroHtml}
      ${previewNoteHtml}
      ${roadmapHtml}
      ${firstJobCardHtml}
      <h3 class="section-heading" style="margin:8px 0 4px;">2nd Job Specializations (Lv.${SUBCLASS_UNLOCK_LEVEL})</h3>
      <div class="subclass-grid">${jobCards}</div>
      ${thirdJobCardHtml}
    </div>
  `;

  if (isOwnClass) {
    container.querySelector<HTMLButtonElement>('[data-advance-first-job]')?.addEventListener('click', () => {
      ctx.send({ type: 'advance_first_job' });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-choose-subclass]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sc = btn.dataset.chooseSubclass as SubClassId;
        if (sc) ctx.send({ type: 'choose_subclass', subClass: sc });
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-respec-subclass]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sc = btn.dataset.respecSubclass as SubClassId;
        if (sc) ctx.send({ type: 'respec_subclass', subClass: sc });
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-start-third-trial]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.send({ type: 'start_third_job_trial' });
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-awaken-third-job]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.send({ type: 'awaken_third_job' });
      });
    });
  }
}

function renderBank(container: HTMLElement, ctx: ModalContext): void {
  const { player, bankFilter, bankVaultTab } = ctx;
  const personalBankItems = player.bank ?? [];
  const sharedBankItems = player.sharedBank ?? [];
  const isSharedTab = bankVaultTab === 'shared';
  const bankItems = isSharedTab ? sharedBankItems : personalBankItems;
  const maxBankSlots = isSharedTab ? MAX_SHARED_BANK_SIZE : getPlayerMaxBankSlots(player);

  // Prune withdrawn items from Flow A vault multi-select set
  if (!isSharedTab) {
    const bankIdSet = new Set(personalBankItems.map((i) => i.id));
    for (const sid of Array.from(selectedVaultWithdrawIds)) {
      if (!bankIdSet.has(sid)) selectedVaultWithdrawIds.delete(sid);
    }
  } else {
    selectedVaultWithdrawIds.clear();
  }

  const vaultModeTabsHtml = `
    <div class="talents-tabs" style="margin-bottom:6px;">
      <button type="button" class="talents-tab-btn${!isSharedTab ? ' active' : ''}" data-bank-vault-tab="personal">
        ${pixelIconHtml('npc_banker', 'px-icon-xs')} Personal (${personalBankItems.length}/${getPlayerMaxBankSlots(player)})
      </button>
      <button type="button" class="talents-tab-btn${isSharedTab ? ' active' : ''}" data-bank-vault-tab="shared">
        ${pixelIconHtml('crate', 'px-icon-xs')} Shared Account (${sharedBankItems.length}/${MAX_SHARED_BANK_SIZE})
      </button>
    </div>`;

  const bankQuery = modalUiState.bankSearchQuery.trim().toLowerCase();
  const matchesFilter = (item: ItemInstance): boolean => {
    if (bankQuery) {
      const hit =
        item.name.toLowerCase().includes(bankQuery) ||
        item.description.toLowerCase().includes(bankQuery) ||
        item.rarity.toLowerCase().includes(bankQuery);
      if (!hit) return false;
    }
    if (bankFilter === 'all') return true;
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (bankFilter === 'scroll') return Boolean(tpl?.scrollSpec || item.templateId.includes('reset_scroll'));
    if (bankFilter === 'equipment') return item.kind === 'equipment' || item.kind === 'tool';
    if (bankFilter === 'consumable') return item.kind === 'consumable';
    return item.kind === 'material' && !tpl?.scrollSpec;
  };

  const filteredBank = bankItems.filter(matchesFilter);
  const filters: Array<{ id: BankFilterMode; label: string }> = [
    { id: 'all', label: `All (${bankItems.length})` },
    { id: 'equipment', label: 'Gear' },
    { id: 'material', label: 'Res' },
    { id: 'consumable', label: 'Food' },
    { id: 'scroll', label: 'Scrolls' }
  ];

  const tabsHtml = filters
    .map(
      (f) =>
        `<button type="button" class="talents-tab-btn${bankFilter === f.id ? ' active' : ''}" data-bank-filter="${f.id}">${f.label}</button>`
    )
    .join('');

  const openBankVaultItemTooltip = (item: ItemInstance, anchorEl: HTMLElement): void => {
    const r = RARITY_TABLE[item.rarity];
    const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : {};
    const statLine = item.kind === 'equipment' ? formatStats(eff) : esc(item.description);
    const upgSuffix = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
    const qtySuffix = item.quantity > 1 ? ` ×${item.quantity}` : '';
    const compareHtml =
      item.kind === 'equipment' && item.slot ? renderEquipCompareHtml(player, eff, item.slot, true) : '';
    const initialSplit = Math.max(
      1,
      Math.min(item.quantity, bankSplitQtyByItemId.get(`vault:${item.id}`) ?? item.quantity)
    );
    bankSplitQtyByItemId.set(`vault:${item.id}`, initialSplit);
    const transferFee = isSharedTab ? getSharedVaultTransferFee(item, initialSplit) : 0;
    const canAffordFee = !isSharedTab || player.gold >= transferFee;

    const tooltipHtml = `
      <div class="equip-tooltip-head">
        ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
        <div class="equip-tooltip-title-col">
          <div class="equip-tooltip-title-row">
            <strong style="color:${r.color}">${item.locked ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : ''}${esc(item.name)}${upgSuffix}${qtySuffix}</strong>
            <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
          </div>
          <div class="equip-tooltip-badges">
            ${renderItemClassBadge(item, player)}
            <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
          </div>
        </div>
      </div>
      <div class="equip-tooltip-stats">${statLine}</div>
      ${compareHtml}
      ${renderLegendaryAspectCallout(item, true)}
      ${renderStackSplitRowHtml(item.quantity, initialSplit)}
      ${
        isSharedTab
          ? `<div data-tt-fee-line="1" style="font-size:0.68rem; color:${canAffordFee ? '#fde68a' : '#fca5a5'}; margin-top:4px;">${pixelIconHtml('coin', 'px-icon-xs')} Royal Transfer Fee: <strong>${transferFee}g</strong>${canAffordFee ? '' : ` (Have ${player.gold}g)`}</div>
             <div class="equip-tooltip-actions">
               <button type="button" class="btn-primary btn-xs" data-tt-shared-withdraw="${item.id}" ${canAffordFee ? '' : 'disabled'}>
                 Withdraw${item.quantity > 1 ? ` ×${initialSplit}` : ''} to Bag (-${transferFee}g)
               </button>
             </div>`
          : `<div class="equip-tooltip-actions" style="align-items:center; justify-content:space-between;">
               <button type="button" class="btn-primary btn-xs" data-tt-withdraw="${item.id}">
                 Withdraw${item.quantity > 1 ? ` ×${initialSplit}` : ''}
               </button>
               <span class="bank-tt-batch-hint">Tap more to batch</span>
             </div>`
      }`;

    mountAnchoredTooltip({
      owner: 'bank',
      key: `bank-vault:${item.id}`,
      anchorEl,
      html: tooltipHtml,
      borderColor: r.color,
      preferredSide: 'vertical',
      ariaLabel: item.name,
      highlightAnchor: isSharedTab,
      bindEvents: (tooltipEl) => {
        let chosenQty = initialSplit;
        const syncSplitUi = (nextQty: number) => {
          chosenQty = Math.max(1, Math.min(item.quantity, nextQty));
          bankSplitQtyByItemId.set(`vault:${item.id}`, chosenQty);
          tooltipEl.querySelectorAll<HTMLButtonElement>('[data-split-qty]').forEach((chip) => {
            chip.classList.toggle('active', Number(chip.dataset.splitQty) === chosenQty);
          });
          if (isSharedTab) {
            const fee = getSharedVaultTransferFee(item, chosenQty);
            const afford = player.gold >= fee;
            const feeLine = tooltipEl.querySelector<HTMLElement>('[data-tt-fee-line]');
            if (feeLine) {
              feeLine.style.color = afford ? '#fde68a' : '#fca5a5';
              feeLine.innerHTML = `${pixelIconHtml('coin', 'px-icon-xs')} Royal Transfer Fee: <strong>${fee}g</strong>${afford ? '' : ` (Have ${player.gold}g)`}`;
            }
            const sharedBtn = tooltipEl.querySelector<HTMLButtonElement>('[data-tt-shared-withdraw]');
            if (sharedBtn) {
              sharedBtn.disabled = !afford;
              sharedBtn.textContent = `Withdraw${item.quantity > 1 ? ` ×${chosenQty}` : ''} to Bag (-${fee}g)`;
            }
          } else {
            const wBtn = tooltipEl.querySelector<HTMLButtonElement>('[data-tt-withdraw]');
            if (wBtn) {
              wBtn.textContent = `Withdraw${item.quantity > 1 ? ` ×${chosenQty}` : ''}`;
            }
          }
        };

        tooltipEl.querySelectorAll<HTMLButtonElement>('[data-split-qty]').forEach((chip) => {
          chip.addEventListener('click', () => {
            syncSplitUi(Number(chip.dataset.splitQty));
          });
        });
        tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
          selectedVaultWithdrawIds.delete(item.id);
          dismissEquipTooltip('bank');
          renderBank(container, ctx);
        });
        tooltipEl.querySelector<HTMLButtonElement>('[data-tt-withdraw]')?.addEventListener('click', () => {
          selectedVaultWithdrawIds.delete(item.id);
          bankSplitQtyByItemId.delete(`vault:${item.id}`);
          dismissEquipTooltip('bank');
          ctx.send({ type: 'bank_withdraw', itemId: item.id, quantity: chosenQty });
        });
        tooltipEl.querySelector<HTMLButtonElement>('[data-tt-shared-withdraw]')?.addEventListener('click', () => {
          bankSplitQtyByItemId.delete(`vault:${item.id}`);
          dismissEquipTooltip('bank');
          ctx.send({ type: 'shared_bank_withdraw', itemId: item.id, quantity: chosenQty });
        });
      }
    });
  };

  const vaultGridHtml =
    filteredBank.length === 0
      ? bankQuery
        ? `<p style="color:var(--ink-muted); font-size:0.76rem; margin:8px 0;">No vault items match "${esc(modalUiState.bankSearchQuery)}".</p>`
        : isSharedTab
          ? '<p style="color:var(--ink-muted); font-size:0.76rem; margin:8px 0;">Account Shared Vault is empty. Tap any unlocked item in your Backpack beside this window to transfer items across your 5 character slots (gold transfer fee applies).</p>'
          : '<p style="color:var(--ink-muted); font-size:0.76rem; margin:8px 0;">Empty vault tab. Select items from your Backpack beside this window to deposit!</p>'
      : `<div class="compact-icon-grid bank-dual-grid">${filteredBank
          .map((item) => {
            const r = RARITY_TABLE[item.rarity];
            const clsMeta = getItemClassBadgeMeta(item);
            const isPicked = !isSharedTab && selectedVaultWithdrawIds.has(item.id);
            const feeHint = isSharedTab ? ` • Withdraw Fee ${getSharedVaultTransferFee(item, item.quantity)}g` : '';
            return `
              <button
                type="button"
                class="compact-icon-tile${isPicked ? ' is-bank-picked' : ''}${item.locked ? ' is-item-locked' : ''}"
                data-bank-vault-tile="${item.id}"
                data-tt-anchor="1"
                data-tt-owner="bank"
                data-base-border-color="${r.color}"
                style="border-color:${isPicked ? '#4ade80' : r.color};"
                title="${esc(item.name)} • ${esc(clsMeta.label)}${feeHint}${item.locked ? ' (Locked)' : ''}"
                aria-label="${esc(item.name)} (${esc(clsMeta.label)})"
              >
                <img src="${getItemSpriteDataUrl(item.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                ${isPicked ? '<span class="bank-pick-check" aria-hidden="true">✓</span>' : ''}
                ${item.locked ? `<span class="compact-tile-lock" aria-hidden="true">${pixelIconHtml('lock', 'px-icon-xs')}</span>` : ''}
                ${item.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${item.upgradeLevel}</span>` : ''}
                ${item.quantity > 1 ? `<span class="compact-tile-qty">×${item.quantity}</span>` : renderItemClassCornerPip(item, player.classId, 'is-br')}
              </button>`;
          })
          .join('')}</div>`;

  const selCount = selectedVaultWithdrawIds.size;
  const fees = SHARED_VAULT_TRANSFER_FEE_BY_RARITY;
  const rawBagMats = player.inventory.reduce((sum, i) => (i.kind === 'material' && !i.locked ? sum + i.quantity : sum), 0);
  const rawPouchMats = getResourcePouchTotalUsed(player.resourcePouches);
  const totalDepositRawCount = rawBagMats + rawPouchMats;

  container.innerHTML = `
    ${vaultModeTabsHtml}
    ${
      isSharedTab
        ? `<div class="panel-card" style="padding:6px 8px; margin-bottom:6px; border-color:rgba(250,204,21,0.38); font-size:0.68rem; color:var(--ink-muted);">
             <strong style="color:var(--gold-bright);">${pixelIconHtml('coin', 'px-icon-xs')} Account Shared Vault (${sharedBankItems.length}/${MAX_SHARED_BANK_SIZE})</strong> — Accessible by all 5 character slots on your account.<br />
             Royal Transfer Fee per move: Common ${fees.common}g · Uncommon ${fees.uncommon}g · Rare ${fees.rare}g · Epic ${fees.epic}g · Mythic ${fees.mythic}g (+25g/upgrade).
           </div>`
        : `<div class="compact-quick-bar" style="flex-wrap:wrap; gap:5px;">
             <span style="font-size:0.72rem; color:var(--ink-muted);">${pixelIconHtml('npc_banker', 'px-icon-xs')} Vault: <strong style="color:var(--gold-bright)">${bankItems.length}/${maxBankSlots}</strong>${maxBankSlots > MAX_BANK_SIZE ? ` <span style="color:#86efac;">(+${maxBankSlots - MAX_BANK_SIZE} Guild)</span>` : ''}</span>
             <div style="margin-left:auto; display:flex; gap:4px; flex-wrap:wrap;">
               <button type="button" class="btn-secondary btn-xs" id="btn-bank-sort" title="Merge stacks &amp; sort Vault by category and class">⇅ Sort</button>
               <button type="button" class="btn-secondary btn-xs" id="btn-bank-quick-stack" title="Deposit unlocked Bag items matching existing Bank stacks">${pixelIconHtml('crate', 'px-icon-xs')} Quick-Stack</button>
               <button type="button" class="${totalDepositRawCount > 0 ? 'btn-primary bank-btn-emerald' : 'btn-secondary'} btn-xs" id="btn-bank-deposit-resources" ${totalDepositRawCount === 0 ? 'disabled' : ''} title="Deposit all raw resources from Skill Pouches &amp; Backpack into Bank Vault">Deposit Raw${totalDepositRawCount > 0 ? ` (${totalDepositRawCount})` : ''}</button>
             </div>
           </div>`
    }
    <div class="bag-search-bar">
      <input
        id="bank-search-input"
        class="bag-search-input"
        type="text"
        placeholder="Search vault..."
        value="${esc(modalUiState.bankSearchQuery)}"
        aria-label="Search Bank Vault"
      />
      ${modalUiState.bankSearchQuery ? '<button type="button" class="btn-secondary btn-xs" id="btn-bank-search-clear" aria-label="Clear search">✕</button>' : ''}
    </div>
    <div class="talents-tabs">${tabsHtml}</div>
    ${vaultGridHtml}
    ${
      isSharedTab
        ? `<div class="bank-batch-bar">
             <span class="bank-batch-status">Tap any item to withdraw (-Transfer Fee) • Your Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></span>
           </div>`
        : `<div class="bank-batch-bar">
             <span class="bank-batch-status">${selCount > 0 ? `<strong>${selCount}</strong> selected` : 'Tap 1 or multiple items'}</span>
             <div class="bank-batch-actions">
               ${selCount > 0 ? '<button type="button" class="btn-secondary btn-xs" id="btn-bank-vault-clear">Clear</button>' : ''}
               <button type="button" class="btn-primary btn-xs bank-btn-emerald" id="btn-bank-withdraw-selected" ${selCount === 0 ? 'disabled' : ''}>
                 ${selCount > 0 ? `Withdraw (${selCount})` : 'Withdraw Selected'}
               </button>
             </div>
           </div>`
    }
  `;

  bindEquipTooltipScrollDismiss(container, 'bank');

  const bankSearchEl = container.querySelector<HTMLInputElement>('#bank-search-input');
  bankSearchEl?.addEventListener('input', () => {
    const start = bankSearchEl.selectionStart ?? bankSearchEl.value.length;
    modalUiState.bankSearchQuery = bankSearchEl.value;
    dismissEquipTooltip('bank');
    renderBank(container, ctx);
    const nextInput = container.querySelector<HTMLInputElement>('#bank-search-input');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(start, start);
    }
  });
  container.querySelector<HTMLButtonElement>('#btn-bank-search-clear')?.addEventListener('click', () => {
    modalUiState.bankSearchQuery = '';
    dismissEquipTooltip('bank');
    renderBank(container, ctx);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-bank-vault-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.bankVaultTab === 'shared' ? 'shared' : 'personal';
      if (next !== bankVaultTab) {
        clearBankMultiSelection();
        ctx.onSetBankVaultTab(next);
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-bank-vault-tile]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.bankVaultTile!;
      const item = bankItems.find((i) => i.id === id);
      if (!item) return;

      if (isSharedTab) {
        if (modalUiState.activeEquipTooltipOwner === 'bank' && modalUiState.activeEquipTooltipKey === `bank-vault:${id}`) {
          dismissEquipTooltip('bank');
        } else {
          openBankVaultItemTooltip(item, btn);
        }
        return;
      }

      if (selectedVaultWithdrawIds.has(id)) {
        selectedVaultWithdrawIds.delete(id);
      } else {
        selectedVaultWithdrawIds.add(id);
      }

      const scroller = container.closest<HTMLElement>('.rpg-window-scroll');
      const prevScroll = scroller?.scrollTop ?? 0;
      renderBank(container, ctx);
      if (scroller) scroller.scrollTop = prevScroll;

      if (selectedVaultWithdrawIds.size === 1) {
        const [onlyId] = Array.from(selectedVaultWithdrawIds);
        const onlyItem = bankItems.find((i) => i.id === onlyId);
        const freshAnchor = container.querySelector<HTMLButtonElement>(`[data-bank-vault-tile="${onlyId}"]`);
        if (onlyItem && freshAnchor) {
          openBankVaultItemTooltip(onlyItem, freshAnchor);
        }
      } else {
        dismissEquipTooltip('bank');
      }
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-bank-vault-clear')?.addEventListener('click', () => {
    selectedVaultWithdrawIds.clear();
    dismissEquipTooltip('bank');
    renderBank(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-bank-withdraw-selected')?.addEventListener('click', () => {
    const ids = Array.from(selectedVaultWithdrawIds);
    if (ids.length === 0) return;
    selectedVaultWithdrawIds.clear();
    dismissEquipTooltip('bank');
    if (ids.length === 1) {
      ctx.send({ type: 'bank_withdraw', itemId: ids[0] });
    } else {
      ctx.send({ type: 'bank_withdraw_batch', itemIds: ids });
    }
  });

  container.querySelector<HTMLButtonElement>('#btn-bank-sort')?.addEventListener('click', () => {
    dismissEquipTooltip('bank');
    ctx.send({ type: 'bank_sort' });
  });

  container.querySelector<HTMLButtonElement>('#btn-bank-quick-stack')?.addEventListener('click', () => {
    dismissEquipTooltip('bank');
    ctx.send({ type: 'bank_quick_stack' });
  });

  container.querySelector<HTMLButtonElement>('#btn-bank-deposit-resources')?.addEventListener('click', () => {
    dismissEquipTooltip('bank');
    ctx.send({ type: 'bank_deposit_resources' });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-bank-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('bank');
      const f = btn.dataset.bankFilter as BankFilterMode;
      if (f) ctx.onSetBankFilter(f);
    });
  });

  // Re-anchor live Vault single-item tooltip across snapshot refreshes
  if (modalUiState.activeEquipTooltipOwner === 'bank' && modalUiState.activeEquipTooltipKey?.startsWith('bank-vault:')) {
    const openId = modalUiState.activeEquipTooltipKey.slice('bank-vault:'.length);
    const liveItem = bankItems.find((i) => i.id === openId);
    const anchor = liveItem ? container.querySelector<HTMLButtonElement>(`[data-bank-vault-tile="${openId}"]`) : null;
    if (liveItem && anchor && (isSharedTab || selectedVaultWithdrawIds.size === 1)) {
      openBankVaultItemTooltip(liveItem, anchor);
    } else {
      dismissEquipTooltip('bank');
    }
  }
}

function getContractKindMeta(kind: string): { label: string; cls: string } {
  switch (kind) {
    case 'slay_monsters':
      return { label: 'PATROL', cls: 'is-combat' };
    case 'lair_sweep':
      return { label: 'LAIR RAID', cls: 'is-lair' };
    case 'gather_trophy':
      return { label: 'TROPHY', cls: 'is-trophy' };
    case 'deliver_items':
      return { label: 'DELIVERY', cls: 'is-delivery' };
    case 'gather_fish':
    case 'chop_tree':
    case 'mine_ore':
    case 'gather_herb':
    case 'gather_essence':
      return { label: 'HARVEST', cls: 'is-resource' };
    case 'farm_harvest':
      return { label: 'FARMING', cls: 'is-resource' };
    case 'ranch_collect':
      return { label: 'RANCHING', cls: 'is-resource' };
    case 'wayfare_lap':
      return { label: 'WAYFARING', cls: 'is-resource' };
    case 'cook_recipe':
    case 'smith_recipe':
    case 'fletch_recipe':
    case 'craft_recipe':
    case 'brew_elixir':
    case 'craft_rune':
      return { label: 'COMMISSION', cls: 'is-craft' };
    default:
      return { label: 'TASK', cls: 'is-combat' };
  }
}

function renderTownQuestBoard(container: HTMLElement, ctx: ModalContext): void {
  const { player, activeQuestBoardNpc, serverNow } = ctx;
  const boardId = activeQuestBoardNpc?.id ?? 'board_valenhold';
  const board = TOWN_QUEST_BOARDS[boardId] ?? TOWN_QUEST_BOARDS.board_valenhold;
  if (modalUiState.townBoardLastId !== board.id) {
    modalUiState.townBoardLastId = board.id;
    modalUiState.townBoardRegionFilter = 'all';
  }
  const state = ensureTownBoardState(player.townBoard, serverNow);
  const offerings = getTownBoardDailyOfferings(board.id, state.dateKey);
  const localRequests = getTownBoardLocalRequests(board.id);

  const openDailyCount = state.activeContracts.filter(
    (c) => !c.claimed && !(c.isLocalRequest || TOWN_BOARD_CONTRACT_BY_ID[c.templateId]?.isLocalRequest)
  ).length;
  const openLocalCount = state.activeContracts.filter(
    (c) => !c.claimed && Boolean(c.isLocalRequest || TOWN_BOARD_CONTRACT_BY_ID[c.templateId]?.isLocalRequest)
  ).length;

  const hasLocal = localRequests.length > 0;
  const hasDaily = offerings.length > 0;
  const activeTab: 'local' | 'daily' =
    hasLocal && hasDaily ? modalUiState.townBoardTab : hasLocal ? 'local' : 'daily';

  const chestTarget = TOWN_BOARD_DAILY_CHEST_TARGET;
  const chestReady = !state.dailyChestClaimed && state.completedToday >= chestTarget;
  const chestScaled = scaleTownBoardReward(
    { baseGold: TOWN_BOARD_DAILY_CHEST_REWARD.baseGold, baseXp: TOWN_BOARD_DAILY_CHEST_REWARD.baseXp },
    player.level
  );

  const trackedBoardCount = getTrackedQuestIds(player).length;
  const completedLocalHere = getCompletedLocalRequestCount(player, board.id).completed;

  // Build region filter chips when an Era Hub Board covers multiple regions (e.g. Valenhold covers all 6 Era 1 zones)
  const regionTabs: Array<{ tag: string; label: string; completed: number; total: number }> = [];
  const seenRegionTags = new Set<string>();
  for (const req of localRequests) {
    if (!req.regionTag || seenRegionTags.has(req.regionTag)) continue;
    seenRegionTags.add(req.regionTag);
    const counts = getCompletedLocalRequestCount(player, board.id, req.regionTag);
    regionTabs.push({
      tag: req.regionTag,
      label: req.regionLabel ?? req.regionTag,
      completed: counts.completed,
      total: counts.total
    });
  }
  const hasMultiRegions = regionTabs.length >= 2;
  const activeRegionFilter =
    hasMultiRegions &&
    modalUiState.townBoardRegionFilter !== 'all' &&
    seenRegionTags.has(modalUiState.townBoardRegionFilter)
      ? modalUiState.townBoardRegionFilter
      : 'all';

  const renderNoticeCard = (
    tpl: (typeof offerings)[number],
    opts: { isLocal: boolean }
  ): string => {
    const key = opts.isLocal
      ? makeTownBoardLocalRequestKey(board.id, tpl.id)
      : makeTownBoardContractKey(state.dateKey, board.id, tpl.id);
    const isClaimed = opts.isLocal
      ? (state.completedLocalIds ?? []).includes(key) || (state.completedLocalIds ?? []).includes(tpl.id)
      : state.claimedIds.includes(key);
    const active = state.activeContracts.find(
      (c) => !c.claimed && (c.id === key || (opts.isLocal && c.templateId === tpl.id && c.boardId === board.id))
    );
    const isReady = Boolean(active && isTownBoardContractReady(player, active));
    const isDelivery = Boolean(tpl.consumeItems && tpl.consumeItems.length > 0);

    // Show live effective progress (including bag count for Delivery requests)
    let progress = 0;
    if (isClaimed) {
      progress = tpl.target;
    } else if (active) {
      progress = getTownBoardContractEffectiveProgress(player, active);
    } else if (isDelivery && tpl.consumeItems?.length) {
      const first = tpl.consumeItems[0];
      progress = Math.min(tpl.target, getConsumableQuantity(player, first.templateId));
    }
    const pct = Math.min(100, Math.round((progress / Math.max(1, tpl.target)) * 100));
    const kindMeta = getContractKindMeta(tpl.kind);
    const scaled = scaleTownBoardReward(tpl, player.level);

    // Strictly XP + Gold (+ optional Skill XP) — zero item handouts on Task Boards
    const rewardPills: string[] = [
      `<span class="tqb-rpill is-gold">+${scaled.gold.toLocaleString()}g</span>`,
      `<span class="tqb-rpill">+${scaled.xp.toLocaleString()} XP</span>`
    ];
    if (tpl.bonusSkill && scaled.skillXp > 0) {
      const skName = tpl.bonusSkill.charAt(0).toUpperCase() + tpl.bonusSkill.slice(1);
      rewardPills.push(`<span class="tqb-rpill is-skill">+${scaled.skillXp} ${skName} XP</span>`);
    }

    let deliveryPillHtml = `<span class="tqb-mode-pill is-patrol">Patrol · Keep All Loot</span>`;
    if (isDelivery && tpl.consumeItems?.length) {
      const summary = tpl.consumeItems
        .map((req) => `${req.quantity}× ${ITEM_TEMPLATES[req.templateId]?.name ?? req.templateId}`)
        .join(', ');
      deliveryPillHtml = `<span class="tqb-mode-pill is-delivery">Delivery · Turns in ${esc(summary)}</span>`;
    }

    const signerText = tpl.requesterName
      ? `Posted by ${esc(tpl.requesterName)}${tpl.requesterRole ? ` (${esc(tpl.requesterRole)})` : ''}`
      : `Posted at ${esc(board.townName)}`;

    const activeTrackId = active ? makeBoardTrackId(active.id) : null;
    const activeTracked = Boolean(activeTrackId && isTrackedObjective(player, activeTrackId));
    const trackToggleHtml = activeTrackId
      ? `<button type="button" class="btn-secondary btn-xs btn-quest-pin${activeTracked ? ' is-pinned' : ''}" data-tqb-track="${esc(activeTrackId)}" title="${activeTracked ? 'Remove from HUD Task Tracker' : `Pin to HUD Task Tracker (${trackedBoardCount}/${MAX_TRACKED_QUESTS})`}">${pixelIconHtml('pin', 'px-icon-xs')} ${activeTracked ? 'Pinned' : 'Pin'}</button>`
      : '';

    const cap = opts.isLocal ? MAX_ACTIVE_LOCAL_BOARD_REQUESTS : MAX_ACTIVE_TOWN_BOARD_CONTRACTS;
    const currentOpen = opts.isLocal ? openLocalCount : openDailyCount;

    let actionHtml = '';
    if (isClaimed) {
      actionHtml = `<span class="tqb-rpill is-skill">Completed ✓</span>`;
    } else if (isReady) {
      actionHtml = `${trackToggleHtml}<button type="button" class="btn-primary btn-xs" data-tqb-claim="${esc(tpl.id)}">${isDelivery ? 'Deliver &amp; Claim!' : 'Turn In Reward!'}</button>`;
    } else if (active) {
      actionHtml = `${trackToggleHtml}<button type="button" class="btn-secondary btn-xs" data-tqb-abandon="${esc(active.id)}">Abandon</button>`;
    } else {
      const atCap = currentOpen >= cap;
      actionHtml = `<button type="button" class="btn-primary btn-xs" data-tqb-accept="${esc(tpl.id)}" ${atCap ? `disabled title="Active ${opts.isLocal ? 'Local Requests' : 'Daily Contracts'} full (${cap}/${cap})"` : ''}>${atCap ? `Full (${cap}/${cap})` : opts.isLocal ? 'Accept Request' : 'Accept Daily'}</button>`;
    }

    const progLabel =
      !active && !isClaimed && isDelivery && progress > 0
        ? `${progress} / ${tpl.target} in bag`
        : `${progress} / ${tpl.target}${tpl.trophyName ? ` ${esc(tpl.trophyName)}s` : ''}`;

    return `
      <div class="tqb-notice-card${isReady ? ' is-ready' : ''}${isClaimed ? ' is-claimed' : ''}">
        <div class="tqb-notice-top">
          <div class="tqb-notice-title-wrap">
            <span class="tqb-wax-tag ${kindMeta.cls}">${kindMeta.label}</span>
            <strong class="tqb-notice-title">${esc(tpl.title)}</strong>
            ${tpl.minLevel ? `<span class="tqb-level-pill">Lv.${tpl.minLevel}+</span>` : ''}
            ${opts.isLocal && hasMultiRegions && tpl.regionLabel ? `<span class="tqb-region-pill">${esc(tpl.regionLabel)}</span>` : ''}
          </div>
          <span class="tqb-area-pill">${pixelIconHtml('pin', 'px-icon-xs')} ${esc(tpl.areaHint)}</span>
        </div>
        <div class="tqb-signer-row">
          <span class="tqb-signer-name">${signerText}</span>
          ${deliveryPillHtml}
        </div>
        <div class="tqb-notice-desc">${esc(tpl.description)}</div>
        <div class="tqb-reward-pills">${rewardPills.join('')}</div>
        <div class="tqb-notice-foot">
          <div class="tqb-prog-wrap">
            <div class="tqb-prog-track">
              <div class="tqb-prog-fill${progress >= tpl.target ? ' is-done' : ''}" style="width:${pct}%;"></div>
            </div>
            <span class="tqb-prog-num">${progLabel}</span>
          </div>
          <div class="tqb-actions">${actionHtml}</div>
        </div>
      </div>`;
  };

  // Sort Local Requests: Turn-in Ready -> Active -> Available -> Completed
  const localRank = (tpl: (typeof localRequests)[number]): number => {
    const key = makeTownBoardLocalRequestKey(board.id, tpl.id);
    if ((state.completedLocalIds ?? []).includes(key) || (state.completedLocalIds ?? []).includes(tpl.id)) return 3;
    const active = state.activeContracts.find(
      (c) => !c.claimed && (c.id === key || (c.templateId === tpl.id && c.boardId === board.id))
    );
    if (active && isTownBoardContractReady(player, active)) return 0;
    if (active) return 1;
    return 2;
  };
  const sortedLocalRequests = [...localRequests].sort(
    (a, b) => localRank(a) - localRank(b) || (a.minLevel ?? 1) - (b.minLevel ?? 1)
  );
  const visibleLocalRequests =
    activeRegionFilter === 'all'
      ? sortedLocalRequests
      : sortedLocalRequests.filter((tpl) => tpl.regionTag === activeRegionFilter);

  const localCardsHtml = visibleLocalRequests.map((tpl) => renderNoticeCard(tpl, { isLocal: true })).join('');
  const dailyCardsHtml = offerings.map((tpl) => renderNoticeCard(tpl, { isLocal: false })).join('');

  const tabBarHtml =
    hasLocal && hasDaily
      ? `
        <div class="tqb-tab-bar" role="tablist" aria-label="Task Board Sections">
          <button type="button" role="tab" class="tqb-tab-btn${activeTab === 'local' ? ' is-active' : ''}" data-tqb-tab="local">
            ${pixelIconHtml('npc_quest_board', 'px-icon-xs')} Local Requests
            <span class="tqb-tab-pill">${completedLocalHere}/${localRequests.length}</span>
          </button>
          <button type="button" role="tab" class="tqb-tab-btn${activeTab === 'daily' ? ' is-active' : ''}" data-tqb-tab="daily">
            ${pixelIconHtml('scroll', 'px-icon-xs')} Daily Contracts
            <span class="tqb-tab-pill">${Math.min(state.completedToday, chestTarget)}/${chestTarget}</span>
          </button>
        </div>`
      : '';

  const regionChipsHtml = hasMultiRegions
    ? `
      <div class="tqb-region-bar" role="group" aria-label="Filter Local Requests by Region">
        <button type="button" class="tqb-region-chip${activeRegionFilter === 'all' ? ' is-active' : ''}" data-tqb-region="all">
          <span>All</span>
          <span class="tqb-region-count">${completedLocalHere}/${localRequests.length}</span>
        </button>
        ${regionTabs
          .map(
            (r) => `
          <button type="button" class="tqb-region-chip${activeRegionFilter === r.tag ? ' is-active' : ''}${r.completed >= r.total ? ' is-done' : ''}" data-tqb-region="${esc(r.tag)}">
            <span>${esc(r.label)}</span>
            <span class="tqb-region-count">${r.completed}/${r.total}</span>
          </button>`
          )
          .join('')}
      </div>`
    : '';

  const activeRegionMeta =
    activeRegionFilter === 'all' ? null : regionTabs.find((r) => r.tag === activeRegionFilter) ?? null;
  const diaryStripText =
    board.id === 'board_starfall_harbor'
      ? `<strong>${esc(board.townName)} Task Board (${completedLocalHere}/${localRequests.length} Done):</strong> <strong>Patrol</strong> orders track kills on your HUD &amp; keep loot • <strong>Delivery</strong> orders consume Bag supplies for XP, Gold &amp; skill XP • Turn in at the same board (mainland hubs also post Daily Contracts!).`
      : activeRegionMeta
        ? `<strong>${esc(activeRegionMeta.label)} Requests:</strong> ${activeRegionMeta.completed}/${activeRegionMeta.total} completed • Feeds the ${esc(activeRegionMeta.label)} Zone Diary • Pure XP &amp; Gold • Turn in at ${esc(board.townName)}.`
        : hasMultiRegions
          ? `<strong>${esc(board.townName)} Hub Requests:</strong> ${completedLocalHere}/${localRequests.length} completed across ${regionTabs.length} regions • Each region feeds its Zone Diary • Pure XP &amp; Gold.`
          : `<strong>${esc(board.townName)} Local Requests:</strong> ${completedLocalHere}/${localRequests.length} completed • Feeds your Zone Diary • Pure XP &amp; Gold • Return to this board to claim.`;

  const localSectionHtml = `
    <div class="tqb-diary-strip">
      <span>${diaryStripText}</span>
    </div>
    ${regionChipsHtml}
    <div class="tqb-section-head">
      <span class="tqb-section-title">${pixelIconHtml('npc_quest_board', 'px-icon-xs')} ${activeRegionMeta ? `${esc(activeRegionMeta.label)} Requests` : 'Local Town Requests'}</span>
      <span class="tqb-section-hint">One-time scaling work orders • Delivery orders consume requested items</span>
    </div>
    <div class="tqb-cork-grid">${localCardsHtml}</div>`;

  const dailySectionHtml = `
    <div class="tqb-chest-bar${chestReady ? ' is-ready' : ''}">
      <div class="tqb-chest-info">
        <div class="tqb-chest-head">
          ${pixelIconHtml('trophy', 'px-icon-sm')}
          <span>Daily Task Board Bonus (${Math.min(state.completedToday, chestTarget)}/${chestTarget} Claimed Today)</span>
        </div>
        <div class="tqb-chest-rewards">
          +${chestScaled.gold.toLocaleString()}g • +${chestScaled.xp.toLocaleString()} XP (Pure XP &amp; Gold)
        </div>
      </div>
      <button
        type="button"
        class="${chestReady ? 'btn-primary' : 'btn-secondary'} btn-xs"
        id="btn-tqb-claim-chest"
        ${chestReady ? '' : 'disabled'}
      >
        ${state.dailyChestClaimed ? 'Bonus Claimed ✓' : chestReady ? 'Claim 3/3 Bonus!' : `${Math.min(state.completedToday, chestTarget)}/${chestTarget} Done`}
      </button>
    </div>
    <div class="tqb-section-head">
      <span class="tqb-section-title">${pixelIconHtml('scroll', 'px-icon-xs')} Today’s Daily Contracts</span>
      <span class="tqb-section-hint">Rotates daily at 00:00 UTC • Return to this specific board for XP &amp; Gold</span>
    </div>
    <div class="tqb-cork-grid">${dailyCardsHtml}</div>`;

  container.innerHTML = `
    <div class="tqb-wrap">
      <div class="tqb-banner">
        <div class="tqb-banner-left">
          <div class="tqb-banner-icon">${pixelIconHtml('npc_quest_board', 'px-icon-md')}</div>
          <div>
            <div class="tqb-banner-title-row">
              <span class="tqb-banner-title">${esc(board.name)}</span>
              <span class="tqb-level-pill">${esc(board.levelBand)}</span>
            </div>
            <div class="tqb-banner-sub">${esc(board.subtitle)}</div>
          </div>
        </div>
        <div class="tqb-banner-stats">
          ${hasLocal ? `<span class="tqb-stat-chip">Local ${openLocalCount}/${MAX_ACTIVE_LOCAL_BOARD_REQUESTS}</span>` : ''}
          ${hasDaily ? `<span class="tqb-stat-chip">Daily ${openDailyCount}/${MAX_ACTIVE_TOWN_BOARD_CONTRACTS}</span>` : ''}
          <span class="tqb-stat-chip" title="Tracked tasks shown on your HUD">${pixelIconHtml('pin', 'px-icon-xs')} ${trackedBoardCount}/${MAX_TRACKED_QUESTS} HUD</span>
          ${hasDaily ? `<span class="tqb-stat-chip is-gold">${pixelIconHtml('node_fire', 'px-icon-xs')} ${state.streak}d Streak</span>` : ''}
        </div>
      </div>

      ${tabBarHtml}
      ${activeTab === 'local' ? localSectionHtml : dailySectionHtml}
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-tqb-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.townBoardTab = btn.dataset.tqbTab === 'daily' ? 'daily' : 'local';
      renderTownQuestBoard(container, ctx);
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-tqb-region]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.townBoardRegionFilter = btn.dataset.tqbRegion || 'all';
      renderTownQuestBoard(container, ctx);
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-tqb-accept]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'board_accept_contract', boardId: board.id, contractId: btn.dataset.tqbAccept! });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-tqb-claim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'board_claim_contract', boardId: board.id, contractId: btn.dataset.tqbClaim! });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-tqb-abandon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'board_abandon_contract', contractId: btn.dataset.tqbAbandon! });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-tqb-track]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'pin_quest', questId: btn.dataset.tqbTrack! });
    });
  });
  container.querySelector('#btn-tqb-claim-chest')?.addEventListener('click', () => {
    ctx.send({ type: 'board_claim_daily_chest' });
  });
}


