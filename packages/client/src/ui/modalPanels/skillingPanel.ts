import {
  BASIC_ATTACKS,
  canAllocateSkillNode,
  canStationCraftSmithingRecipe,
  checkItemEquipRequirements,
  checkQuestRequirements,
  CLASS_DEFS,
  CLOAK_DYE_OPTIONS,
  COLLECTION_LOG_CATEGORIES,
  COLLECTION_LOG_MILESTONES,
  computeEquipmentComparison,
  computeGuildBonuses,
  computePlayerStats,
  computeStationCraftDurationMs,
  COOKING_RECIPES,
  COOKING_STATION_TIERS,
  CORE_STAT_KEYS,
  CORE_STAT_META,
  CRAFTING_RECIPES,
  DAILY_BOUNTY_BONUS_REWARD,
  DAMAGE_SKIN_LIST,
  EMOTE_LIST,
  ensureDailyBountiesState,
  evaluateDiaryProgress,
  FARM_PLOT_CATALOG,
  FARM_SEED_DEFS,
  FIRST_JOB_UNLOCK_LEVEL,
  FISHING_SPOT_TIERS,
  FLETCHING_RECIPES,
  RANCH_ANIMAL_DEFS,
  RANCH_FEED_ITEMS,
  RANCH_PEN_CATALOG,
  WAYFARING_OBSTACLES,
  getCraftingRecipeDurationMs,
  getFletchingRecipeDurationMs,
  getHerbloreRecipeDurationMs,
  getRunecraftingRecipeDurationMs,
  getSkillMilestoneSummary,
  getSkillUnlockMeta,
  getSmithingCraftDiscipline,
  isSkillUnlocked,
  getSmithingRecipeDurationMs,
  getSmithingRecipeStationReq,
  getSmithingStationMeta,
  MAX_STATION_CRAFT_BATCH,
  getBagSellAllSummary,
  getBasicAttacksForClass,
  getBeginnerSpells,
  getBestAvailableTool,
  getBestiaryEntries,
  getBestiarySummary,
  getBestToolInInventory,
  getBranchMaxPoints,
  getBranchPointsSpent,
  getClaimableDailyBountyCount,
  getCollectionLogBonus,
  getCollectionLogSummary,
  getConsumableQuantity,
  getCookingBurnChance,
  hasBakersHearthMitts,
  getDefaultScrollSlots,
  getSkillEra,
  MAX_SKILL_LEVEL,
  FORGE_IMBUE_GOLD_COST,
  FORGE_REFORGE_GOLD_COST,
  getEffectiveItemStats,
  getEquipmentSalvageYield,
  getEquippedBasicAttack,
  getEquippedTitleDef,
  getEquippedTool,
  getFirstJobSpellsForClass,
  getSharedVaultTransferFee,
  MAX_SHARED_BANK_SIZE,
  RUNE_IMBUE_DEFS,
  SHARED_VAULT_TRANSFER_FEE_BY_RARITY,
  getItemRequiredJobTier,
  getJunkSellSummary,
  getNpcQuestMarker,
  getPartyXpBonusPct,
  getPartyXpPoolMultiplier,
  getPlayerCoreStats,
  getPlayerJobDisplayName,
  getPlayerJobTier,
  getPlayerMaxBankSlots,
  getPlayerQuestPoints,
  getQuestProgress,
  getQuestStatus,
  getQuestUnlockLabel,
  getConsumableQuickSlotRole,
  getQuickConsumableSlots,
  toggleQuickConsumableSlot,
  getRequiredQuestUnlockForTemplate,
  getSecondJobSpellsForClass,
  getSkillBranchesForTier,
  getSkillGuide,
  getSkillNodesForClass,
  getSkillRank,
  getSpellsForClass,
  getStageProgressCounts,
  getSubClassesForClass,
  getSubClassSpells,
  getTierMaxPoints,
  getTierPointsSpent,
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
  isSpellUnlockedForPlayer,
  ITEM_TEMPLATES,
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
  SLAYER_UNLOCK_LIST,
  SMITHING_RECIPES,
  SPELLS,
  SUBCLASS_DEFS,
  SUBCLASS_UNLOCK_LEVEL,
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
  type ScrollResult,
  type SkillGuideKey,
  type SlayerUnlockId,
  type SpellDef,
  type StatBlock,
  type SubClassId,
  type TradeSessionState,
  type UpgradeResult,
  type WorldBossStatus
} from '@lutik/shared';
import { equipmentMapToAppearance, getCharacterSprite } from '../../characterSprites';
import { getItemSpriteDataUrl } from '../../itemSprites';
import { getEmoteSpriteDataUrl, getMountSpriteDataUrl } from '../../mountSprites';
import { getPetSpriteDataUrl } from '../../petSprites';
import {
  getAbilityVisual,
  getAllBindableConsumables,
  getBasicAttackVisual,
  getPlayerActionBars,
  getPotionQuantity,
  getSkillNodeVisual,
  SVG_ICONS
} from '../abilityVisuals';
import { getNpcRoleIconKey, pixelIconHtml, type PixelIconKey } from '../pixelIcons';
import {
  chooseSmartCookingRecipeId,
  chooseSmartCraftingRecipeId,
  chooseSmartFletchingRecipeId,
  chooseSmartHerbloreRecipeId,
  chooseSmartRunecraftingRecipeId,
  chooseSmartSmithingFocus,
  classifyCraftingRecipe,
  classifyFletchingRecipe,
  classifyHerbloreRecipe,
  classifyRunecraftingRecipe,
  evaluateSmithingRecipes,
  getRecipeMaxCraftable,
  renderCompactRecipeRow,
  renderCompactStationBar,
  renderCraftInspector,
  SMITHING_TIER_TABS,
  sortEvaluatedSmithingRecipes,
  sortGenericRecipes,
  type CraftingCategoryFilter,
  type FletchingCategoryFilter,
  type HerbloreCategoryFilter,
  type RunecraftingCategoryFilter,
  type SmithingSlotFilter,
  type SmithingTierTab
} from '../craftingWorkbench';


import {
  bindBagSellButtons,
  bindEquipTooltipScrollDismiss,
  dismissEquipTooltip,
  drawPaperDoll,
  esc,
  formatStats,
  getGuildEmblemPixelIcon,
  getGuildGlyphPixelIcon,
  getItemClassBadgeMeta,
  getItemScrollBadge,
  getMiniEventPixelIcon,
  modalUiState,
  mountAnchoredTooltip,
  mountEquipTooltip,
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
  SHORT_SLOT_TAGS,
  SLOT_LABELS,
  type AbilitiesTabMode,
  type BankFilterMode,
  type BankVaultTabMode,
  type MarketTabMode,
  type ModalContext,
  type ModalId,
  type PetsTabMode,
  type QuestFilterMode,
  type SkillsTabMode
} from '../modalShared';

export function renderSkills(container: HTMLElement, ctx: ModalContext): void {
  const { player, skillsTab } = ctx;
  const clogSummary = getCollectionLogSummary(player);
  const claimedCount = ZONE_DIARIES.filter((d) => player.claimedDiaries?.includes(d.id)).length;
  const readyDiariesCount = ZONE_DIARIES.filter((d) => {
    const p = evaluateDiaryProgress(player, d);
    return p.allDone && !p.claimed;
  }).length;

  const tabBarHtml = `
    <div class="talents-tabs" role="tablist">
      <button type="button" role="tab" class="talents-tab-btn${skillsTab === 'skills' ? ' active' : ''}" data-skills-tab="skills" id="tab-skills-main">
        Skills (15)
      </button>
      <button type="button" role="tab" class="talents-tab-btn${skillsTab === 'collection' ? ' active' : ''}" data-skills-tab="collection" id="tab-skills-collection">
        C-Log (${clogSummary.discovered}/${clogSummary.total})
      </button>
      <button type="button" role="tab" class="talents-tab-btn${skillsTab === 'diaries' ? ' active' : ''}" data-skills-tab="diaries" id="tab-skills-diaries">
        Diaries (${claimedCount}/${ZONE_DIARIES.length})${readyDiariesCount > 0 ? ` <span class="tab-badge-gold">${readyDiariesCount}!</span>` : ''}
      </button>
      <button type="button" role="tab" class="talents-tab-btn${skillsTab === 'hiscores' ? ' active' : ''}" data-skills-tab="hiscores" id="tab-skills-hiscores">
        ${pixelIconHtml('trophy', 'px-icon-xs')} Hiscores
      </button>
    </div>
  `;

  if (skillsTab === 'collection') {
    const log = player.collectionLog ?? {};
    const ownedPets = new Set(player.ownedPets ?? []);
    const ownedMounts = new Set(player.ownedMounts ?? []);
    const clogBonus = getCollectionLogBonus(player);

    const resolveClogEntry = (entryId: string) => {
      if (entryId.startsWith('pet:')) {
        const pid = entryId.slice(4) as PetId;
        const pDef = PET_DEFS[pid];
        const found = ownedPets.has(pid) || (log[entryId] ?? 0) > 0;
        const count = found ? Math.max(1, log[entryId] ?? 1) : 0;
        return {
          id: entryId,
          name: pDef?.name ?? pid,
          rarity: (pDef?.rarity ?? 'rare') as Rarity,
          spriteUrl: pDef ? getPetSpriteDataUrl(pDef.id) : getItemSpriteDataUrl('starlight_stone'),
          found,
          count,
          kindLabel: 'Follower Pet',
          statsLine: pDef ? `${pDef.tagline} • ${pDef.perk.summary}` : '',
          sources: pDef
            ? [pDef.adoptCostGold ? `Pet Sanctuary (${pDef.adoptCostGold}g)` : pDef.sourceLabel]
            : ['Pet Sanctuary']
        };
      }
      if (entryId.startsWith('mount:')) {
        const mid = entryId.slice(6) as MountId;
        const mDef = MOUNT_DEFS[mid];
        const found = ownedMounts.has(mid) || (log[entryId] ?? 0) > 0;
        const count = found ? Math.max(1, log[entryId] ?? 1) : 0;
        return {
          id: entryId,
          name: mDef?.name ?? mid,
          rarity: (mDef?.rarity ?? 'rare') as Rarity,
          spriteUrl: mDef ? getMountSpriteDataUrl(mDef.id) : getItemSpriteDataUrl('starlight_stone'),
          found,
          count,
          kindLabel: 'Mount',
          statsLine: mDef ? `+${Math.round(mDef.speedBonus * 100)}% Move Speed • ${mDef.tagline}` : '',
          sources: mDef
            ? [mDef.adoptCostGold ? `Royal Stables (${mDef.adoptCostGold}g)` : mDef.sourceLabel]
            : ['Royal Stables']
        };
      }
      const tpl = ITEM_TEMPLATES[entryId];
      const count = log[entryId] ?? 0;
      const found = count > 0;
      const sources: string[] = [];
      for (const m of Object.values(MONSTER_TEMPLATES)) {
        if (m.isTrainingDummy) continue;
        const drop = m.drops.find((d) => d.templateId === entryId);
        if (drop) {
          sources.push(`${m.name} (Lv.${m.level} • ${Math.round(drop.chance * 100)}%)`);
        }
      }
      for (const r of SMITHING_RECIPES) {
        if (r.outputTemplateId === entryId) sources.push(`Smithing Lv.${r.reqLevel}`);
      }
      for (const r of FLETCHING_RECIPES) {
        if (r.outputTemplateId === entryId) sources.push(`Fletching Lv.${r.reqLevel}`);
      }
      for (const r of CRAFTING_RECIPES) {
        if (r.outputTemplateId === entryId) sources.push(`Crafting Lv.${r.reqLevel}`);
      }
      for (const r of COOKING_RECIPES) {
        if (r.outputTemplateId === entryId) sources.push(`Cooking Lv.${r.reqLevel}`);
      }
      for (const r of HERBLORE_RECIPES) {
        if (r.outputTemplateId === entryId) sources.push(`Herblore Lv.${r.reqLevel}`);
      }
      for (const r of RUNECRAFTING_RECIPES) {
        if (r.outputTemplateId === entryId) sources.push(`Enchanting Lv.${r.reqLevel}`);
      }
      for (const f of Object.values(FISHING_SPOT_TIERS)) {
        if (f.catches.some((c) => c.templateId === entryId)) sources.push(`Fishing: ${f.name} (Lv.${f.reqLevel})`);
      }
      for (const t of Object.values(WOODCUTTING_TREE_TIERS)) {
        if (t.logTemplateId === entryId) sources.push(`Woodcutting: ${t.name} (Lv.${t.reqLevel})`);
      }
      for (const o of Object.values(MINING_ORE_TIERS)) {
        if (o.oreTemplateId === entryId) sources.push(`Mining: ${o.name} (Lv.${o.reqLevel})`);
      }
      for (const h of Object.values(HERB_PATCH_TIERS)) {
        if (h.herbTemplateId === entryId) sources.push(`Herblore: ${h.name} (Lv.${h.reqLevel})`);
      }
      const slayerOffer = SLAYER_SHOP_STOCK.find((s) => s.templateId === entryId);
      if (slayerOffer) sources.push(`Slayer Shop (${slayerOffer.pointCost} pts)`);
      const pqOffer = PQ_SHOP_STOCK.find((s) => s.templateId === entryId);
      if (pqOffer) sources.push(`Dungeon PQ Shop (${pqOffer.tokenCost} tokens)`);
      const diary = ZONE_DIARIES.find((d) => d.rewardCapeTemplateId === entryId);
      if (diary) sources.push(`${diary.name} Reward`);

      return {
        id: entryId,
        name: tpl?.name ?? entryId,
        rarity: (tpl?.defaultRarity ?? 'common') as Rarity,
        spriteUrl: getItemSpriteDataUrl(entryId),
        found,
        count,
        kindLabel: tpl?.kind === 'equipment' && tpl.slot ? SLOT_LABELS[tpl.slot] : tpl?.kind ?? 'Item',
        statsLine: tpl?.baseStats ? formatStats(tpl.baseStats) : tpl?.description ?? '',
        sources: sources.length > 0 ? sources.slice(0, 6) : ['Special drop, Rift chest, or Quest reward']
      };
    };

    const openClogTooltip = (entryId: string, anchorEl: HTMLElement): void => {
      const info = resolveClogEntry(entryId);
      modalUiState.inspectedCollectionEntryId = entryId;
      const r = RARITY_TABLE[info.rarity];
      const tpl = !entryId.startsWith('pet:') && !entryId.startsWith('mount:') ? ITEM_TEMPLATES[entryId] : undefined;
      const html = `
        <div class="equip-tooltip-head">
          <div class="clog-tt-icon" style="border-color:${r.color}88;">
            <img src="${info.spriteUrl}" alt="" draggable="false" />
          </div>
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${r.color};">${esc(info.name)}</strong>
              <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              <span class="item-rarity-pill" style="color:${r.color};">${r.label} ${esc(info.kindLabel)}</span>
              ${tpl ? renderItemClassBadge(tpl, player) : ''}
              <span class="item-rarity-pill" style="color:${info.found ? '#6ee787' : '#94a3b8'};">${info.found ? `Obtained ×${info.count}` : 'Undiscovered'}</span>
            </div>
          </div>
        </div>
        ${info.statsLine ? `<div class="equip-tooltip-stats">${esc(info.statsLine)}</div>` : ''}
        <div style="margin-top:4px;">
          <div style="font-size:0.65rem; font-weight:700; color:var(--gold-bright); margin-bottom:3px;">How to Obtain</div>
          <div class="clog-source-list">
            ${info.sources.map((s) => `<span class="clog-source-chip">${esc(s)}</span>`).join('')}
          </div>
        </div>`;

      mountAnchoredTooltip({
        owner: 'skills',
        key: `clog:${entryId}`,
        anchorEl,
        html,
        borderColor: r.color,
        preferredSide: 'right',
        wide: true,
        ariaLabel: info.name,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('skills');
          });
        }
      });
    };

    const q = modalUiState.collectionSearch.trim().toLowerCase();
    const filterMode = modalUiState.collectionFilter;

    const milestoneChipsHtml = COLLECTION_LOG_MILESTONES.map((m) => {
      const reached = clogBonus.pct >= m.pct;
      return `
        <span class="clog-milestone-chip${reached ? ' is-reached' : ''}" title="${esc(`${m.label}: +${Math.round(m.dropLuckBonus * 100)}% Drop Luck, +${Math.round(m.goldBonus * 100)}% Gold • Unlocks title "${m.titleReward}"`)}">
          ${reached ? '✓ ' : ''}${m.pct}% · +${Math.round(m.dropLuckBonus * 100)}% Luck / +${Math.round(m.goldBonus * 100)}% Gold
        </span>`;
    }).join('');

    const catHtml = COLLECTION_LOG_CATEGORIES.map((cat) => {
      const resolved = cat.templateIds.map((id) => resolveClogEntry(id));
      const catFound = resolved.filter((e) => e.found).length;
      const visible = resolved.filter((e) => {
        if (filterMode === 'found' && !e.found) return false;
        if (filterMode === 'missing' && e.found) return false;
        if (q && !e.name.toLowerCase().includes(q) && !cat.name.toLowerCase().includes(q)) return false;
        return true;
      });
      if (visible.length === 0) return '';
      const tiles = visible
        .map((e) => {
          const r = RARITY_TABLE[e.rarity];
          const isSel = modalUiState.activeEquipTooltipOwner === 'skills' && modalUiState.inspectedCollectionEntryId === e.id;
          return `
            <button
              type="button"
              class="clog-tile${e.found ? ' is-found' : ' is-missing'}${isSel ? ' is-selected' : ''}"
              data-clog-id="${esc(e.id)}"
              data-tt-anchor="1"
              data-tt-owner="skills"
              title="${esc(e.name)}${e.found ? ` (Obtained ×${e.count})` : ' (Undiscovered — tap for sources)'}"
              style="${isSel ? 'border-color:#ffe07d;' : e.found ? `border-color:${r.color}88;` : ''}"
            >
              <img src="${e.spriteUrl}" alt="${esc(e.name)}" class="clog-tile-img" draggable="false" />
              <span class="clog-tile-name">${esc(e.name)}</span>
              ${e.found ? `<span class="clog-tile-count" style="color:${r.color};">×${e.count}</span>` : `<span class="clog-tile-count">???</span>`}
            </button>`;
        })
        .join('');
      return `
        <div class="clog-category-card">
          <div class="quick-slots-head" style="margin-bottom:4px;">
            <strong style="color:var(--gold-bright); font-size:0.86rem;">${esc(cat.name)}</strong>
            <span class="item-rarity-pill" style="color:${catFound === cat.templateIds.length ? '#6ee787' : '#e2d7c5'};">${catFound} / ${cat.templateIds.length}</span>
          </div>
          <div class="item-stats-line" style="margin-bottom:8px;">${esc(cat.subtitle)}</div>
          <div class="clog-grid">${tiles}</div>
        </div>`;
    }).filter(Boolean).join('');

    container.innerHTML = `
      ${tabBarHtml}
      <div class="skills-guide-banner clog-milestone-banner">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; width:100%;">
          <div>
            <strong>Collection Log</strong>
            <span style="color:var(--ink-muted); font-size:0.7rem; margin-left:4px;">
              ${
                clogBonus.highestMilestone
                  ? `Active: ${esc(clogBonus.highestMilestone.label)} (+${Math.round(clogBonus.dropLuckBonus * 100)}% Luck, +${Math.round(clogBonus.goldBonus * 100)}% Gold)`
                  : 'Reach 25% to unlock permanent Drop Luck & Gold bonuses!'
              }
            </span>
          </div>
          <span class="item-rarity-pill" style="color:#ffd54f; font-weight:700;">${clogBonus.discovered} / ${clogBonus.total} (${clogBonus.pct}%)</span>
        </div>
        <div class="skill-xp-track" style="width:100%; margin:5px 0;">
          <div class="skill-xp-fill" style="width:${clogBonus.pct}%; background:linear-gradient(90deg,#f59e0b,#fde047);"></div>
        </div>
        <div class="clog-milestones-row">${milestoneChipsHtml}</div>
      </div>
      <div class="ge-toolbar" style="margin-bottom:8px;">
        <input id="collection-search-input" class="ge-search-input" type="search" placeholder="Search relics, pets, mounts..." value="${esc(modalUiState.collectionSearch)}" />
        <div class="clog-filter-pills">
          <button type="button" class="hs-cat-pill${filterMode === 'all' ? ' active' : ''}" data-clog-filter="all">All</button>
          <button type="button" class="hs-cat-pill${filterMode === 'found' ? ' active' : ''}" data-clog-filter="found">Found</button>
          <button type="button" class="hs-cat-pill${filterMode === 'missing' ? ' active' : ''}" data-clog-filter="missing">Missing</button>
        </div>
      </div>
      <div class="compact-inspector-hint">Tap any entry to inspect its stats &amp; where to obtain it.</div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        ${catHtml || '<p style="color:var(--ink-muted); font-size:0.76rem; margin:6px 0;">No Collection Log entries match this filter.</p>'}
      </div>
    `;

    bindEquipTooltipScrollDismiss(container, 'skills');

    const clogSearchEl = container.querySelector<HTMLInputElement>('#collection-search-input');
    clogSearchEl?.addEventListener('input', () => {
      modalUiState.collectionSearch = clogSearchEl.value;
      dismissEquipTooltip('skills');
      renderSkills(container, ctx);
      const next = container.querySelector<HTMLInputElement>('#collection-search-input');
      if (next) {
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
    });
    container.querySelectorAll<HTMLButtonElement>('[data-clog-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dismissEquipTooltip('skills');
        modalUiState.collectionFilter = (btn.dataset.clogFilter as 'all' | 'found' | 'missing') ?? 'all';
        renderSkills(container, ctx);
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-clog-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.clogId ?? '';
        if (!id) return;
        if (modalUiState.activeEquipTooltipOwner === 'skills' && modalUiState.activeEquipTooltipKey === `clog:${id}`) {
          dismissEquipTooltip('skills');
        } else {
          openClogTooltip(id, btn);
        }
      });
    });

    if (modalUiState.activeEquipTooltipOwner === 'skills' && modalUiState.inspectedCollectionEntryId) {
      const anchor = container.querySelector<HTMLButtonElement>(`[data-clog-id="${CSS.escape(modalUiState.inspectedCollectionEntryId)}"]`);
      if (anchor) {
        openClogTooltip(modalUiState.inspectedCollectionEntryId, anchor);
      } else {
        dismissEquipTooltip('skills');
      }
    }
  } else if (skillsTab === 'diaries') {
    const diaryCardsHtml = ZONE_DIARIES.map((diary) => {
      const prog = evaluateDiaryProgress(player, diary);
      const capeTpl = ITEM_TEMPLATES[diary.rewardCapeTemplateId];
      const tasksHtml = prog.tasks
        .map(
          (t) => `
          <div class="diary-task-row${t.done ? ' is-done' : ''}">
            <span class="diary-task-check">${t.done ? '✓' : '○'}</span>
            <span class="diary-task-label">${esc(t.label)}</span>
            <span class="diary-task-prog">${t.current}/${t.goal}</span>
          </div>`
        )
        .join('');
      const barPct = Math.round((prog.completedCount / Math.max(1, prog.totalTasks)) * 100);
      return `
        <div class="diary-card${prog.claimed ? ' is-claimed' : prog.allDone ? ' is-ready' : ''}" style="border-color:${diary.color}66;">
          <div class="diary-card-head">
            <div>
              <strong style="color:${diary.color}; font-size:0.9rem;">${esc(diary.name)}</strong>
              <div class="diary-perk-line">✦ Permanent Perk: <strong>${esc(diary.perkLabel)}</strong></div>
            </div>
            <span class="item-rarity-pill" style="color:${prog.claimed ? '#6ee787' : prog.allDone ? '#fde047' : diary.color};">
              ${prog.claimed ? 'Claimed ✓' : prog.allDone ? 'Ready to Claim!' : `${prog.completedCount} / ${prog.totalTasks}`}
            </span>
          </div>
          <div class="skill-xp-track" style="margin:4px 0 6px;">
            <div class="skill-xp-fill" style="width:${barPct}%; background:${diary.color};"></div>
          </div>
          <div class="diary-task-list">${tasksHtml}</div>
          <div class="diary-reward-footer">
            <div class="diary-cape-preview">
              <img src="${getItemSpriteDataUrl(diary.rewardCapeTemplateId)}" alt="" class="cook-ing-icon" style="width:24px; height:24px;" draggable="false" />
              <span>Reward: <strong>${esc(capeTpl?.name ?? diary.rewardCapeTemplateId)}</strong> + ${diary.rewardGold}g + ${diary.rewardXp} XP</span>
            </div>
            ${
              prog.claimed
                ? `<span class="diary-claimed-tag">Perk Active ✓</span>`
                : `<button type="button" class="btn-primary btn-xs" data-claim-diary="${diary.id}" ${prog.allDone ? '' : 'disabled'}>
                    ${prog.allDone ? 'Claim Diary Reward' : `Complete ${prog.totalTasks - prog.completedCount} More`}
                  </button>`
            }
          </div>
        </div>`;
    }).join('');

    container.innerHTML = `
      ${tabBarHtml}
      <div class="skills-guide-banner">
        <strong>Zone Achievement Diaries:</strong> Complete every regional task in a zone to unlock permanent account-wide perks and claim its exclusive <strong>Zone Diary Cape</strong>!
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;">${diaryCardsHtml}</div>
    `;
  } else if (skillsTab === 'hiscores') {
    const activeCat = ctx.hiscoresCategory;
    const catMeta = HISCORE_CATEGORIES.find((c) => c.id === activeCat) ?? HISCORE_CATEGORIES[0];
    const overviewCats = HISCORE_CATEGORIES.filter((c) => c.group === 'overview');
    const skillCats = HISCORE_CATEGORIES.filter((c) => c.group === 'skill');
    const snap = ctx.hiscores && ctx.hiscores.category === activeCat ? ctx.hiscores : null;

    const overviewPills = overviewCats
      .map(
        (c) =>
          `<button type="button" class="hs-cat-pill${activeCat === c.id ? ' active' : ''}" data-hs-cat="${c.id}" style="${activeCat === c.id ? `border-color:${c.accentColor}; color:${c.accentColor};` : ''}">${esc(c.shortLabel)}</button>`
      )
      .join('');
    const skillPills = skillCats
      .map(
        (c) =>
          `<button type="button" class="hs-cat-pill${activeCat === c.id ? ' active' : ''}" data-hs-cat="${c.id}" style="${activeCat === c.id ? `border-color:${c.accentColor}; color:${c.accentColor};` : ''}">${esc(c.shortLabel)}</button>`
      )
      .join('');

    const medalFor = (rank: number): string =>
      rank === 1 ? pixelIconHtml('medal_gold', 'px-icon-sm') : rank === 2 ? pixelIconHtml('medal_silver', 'px-icon-sm') : rank === 3 ? pixelIconHtml('medal_bronze', 'px-icon-sm') : `#${rank}`;

    let bodyHtml = `<div class="hs-loading">Loading Realm Hiscores for ${esc(catMeta.label)}...</div>`;
    if (snap) {
      const selfStrip = snap.selfEntry
        ? `
          <div class="hs-self-banner">
            <div>
              <span style="color:var(--ink-muted); font-size:0.7rem;">Your Rank (${esc(catMeta.shortLabel)}):</span>
              <strong style="color:var(--gold-bright); margin-left:4px;">${medalFor(snap.selfEntry.rank)} #${snap.selfEntry.rank}</strong>
              <span style="color:var(--ink-muted); font-size:0.72rem; margin-left:6px;">${esc(snap.selfEntry.detailText)}</span>
            </div>
            <span style="font-size:0.68rem; color:var(--ink-muted);">${snap.totalTracked} ranked</span>
          </div>`
        : `<div class="hs-self-banner"><span>${snap.totalTracked} tracked in ${esc(catMeta.label)}</span></div>`;

      const rowsHtml =
        snap.entries.length === 0
          ? `<p style="color:var(--ink-muted); font-size:0.78rem; margin:8px 0;">No entries ranked yet.</p>`
          : snap.entries
              .map((entry) => {
                const isSelf =
                  activeCat === 'guilds'
                    ? Boolean(player.guildId && entry.id === player.guildId)
                    : entry.id === player.id;
                const clsMeta = entry.classId ? CLASS_DEFS[entry.classId] : null;
                const clsColor =
                  entry.classId === 'knight' ? '#f5b041' : entry.classId === 'wizard' ? '#63b3ed' : '#6ee787';
                const tagHtml =
                  activeCat !== 'guilds' && entry.guildTag
                    ? `<span class="hs-guild-tag" style="color:${entry.guildColor ?? '#facc15'};">[${esc(entry.guildTag)}]</span> `
                    : '';
                return `
                  <div class="hs-row${isSelf ? ' is-self' : ''}${entry.rank <= 3 ? ` is-top-${entry.rank}` : ''}">
                    <span class="hs-rank">${medalFor(entry.rank)}</span>
                    <div class="hs-name-col">
                      <div class="hs-name-line">
                        <span class="hs-online-dot${entry.online ? ' is-online' : ''}" title="${entry.online ? 'Online' : 'Offline'}"></span>
                        ${tagHtml}<strong>${esc(entry.name)}</strong>
                        ${
                          clsMeta
                            ? `<span class="hs-class-chip" style="color:${entry.jobTier === 0 ? '#d6cbb5' : clsColor};">${esc(
                                getPlayerJobDisplayName({
                                  classId: entry.classId!,
                                  jobTier: entry.jobTier,
                                  subClass: entry.subClass ?? null
                                })
                              )}</span>`
                            : ''
                        }
                      </div>
                      <div class="hs-detail">${esc(entry.detailText)}</div>
                    </div>
                    <span class="hs-score" style="color:${catMeta.accentColor};">${entry.primaryValue.toLocaleString()}</span>
                  </div>`;
              })
              .join('');

      bodyHtml = `
        ${selfStrip}
        <div class="hs-list">${rowsHtml}</div>
      `;
    }

    container.innerHTML = `
      ${tabBarHtml}
      <div class="hs-header-bar">
        <div>
          <strong style="color:${catMeta.accentColor}; font-size:0.86rem;">${pixelIconHtml('trophy', 'px-icon-sm')} ${esc(catMeta.label)}</strong>
          <div style="font-size:0.68rem; color:var(--ink-muted);">Live rankings across all online &amp; saved Lutik heroes</div>
        </div>
        <button type="button" class="btn-secondary btn-xs" id="btn-hs-refresh">Refresh</button>
      </div>
      <div class="hs-cat-group">${overviewPills}</div>
      <div class="hs-cat-group hs-cat-skills">${skillPills}</div>
      ${bodyHtml}
    `;
  } else {
    const bestPole = getBestAvailableTool(player, 'fishing_pole', player.skills.fishing.level);
    const bestAxe = getBestAvailableTool(player, 'axe', player.skills.woodcutting.level);
    const bestPick = getBestAvailableTool(player, 'pickaxe', player.skills.mining.level);
    const bestShears = getBestAvailableTool(player, 'shears', player.skills.herblore?.level ?? 1);
    const formatToolStatus = (
      res: ReturnType<typeof getBestAvailableTool>,
      missingHint: string
    ): string => {
      if (!res) return missingHint;
      if (res.fromBelt) return `Tool Belt: ${res.item.name} (T${res.tier}) ✓ Auto-drawn`;
      if (res.fromBag) return `In Bag: ${res.item.name} (T${res.tier}) ✓ Auto-drawn`;
      return `Equipped: ${res.item.name} (T${res.tier}) ✓`;
    };

    const lifeCards: Array<{
      key: SkillGuideKey;
      name: string;
      icon: string;
      color: string;
      skill: { level: number; xp: number; xpToNext: number };
      subtitle: string;
      unlockNote: string;
    }> = [
      {
        key: 'fishing',
        name: 'Fishing',
        icon: bestPole?.item.templateId ?? 'wooden_fishing_pole',
        color: '#63d2ff',
        skill: player.skills.fishing,
        subtitle: formatToolStatus(bestPole, 'No Fishing Tool — Add one to your Tool Belt to fish'),
        unlockNote: Object.values(FISHING_SPOT_TIERS)
          .map((s) => `${s.name} (Lv.${s.reqLevel})`)
          .join(' • ')
      },
      {
        key: 'woodcutting',
        name: 'Woodcutting',
        icon: bestAxe?.item.templateId ?? 'iron_hatchet',
        color: '#9ae66e',
        skill: player.skills.woodcutting,
        subtitle: formatToolStatus(bestAxe, 'No Axe — Add one to your Tool Belt to chop timber'),
        unlockNote: Object.values(WOODCUTTING_TREE_TIERS)
          .map((t) => `${t.name} (Lv.${t.reqLevel})`)
          .join(' • ')
      },
      {
        key: 'cooking',
        name: 'Cooking',
        icon: 'starlight_salmon_stew',
        color: '#ffb84d',
        skill: player.skills.cooking,
        subtitle: 'Cook raw fish + timber logs at any Campfire Hearth (draws directly from Pouches + Bag!)',
        unlockNote: `${COOKING_RECIPES.filter((r) => player.skills.cooking.level >= r.reqLevel).length} / ${COOKING_RECIPES.length} recipes unlocked`
      },
      {
        key: 'mining',
        name: 'Mining',
        icon: bestPick?.item.templateId ?? 'bronze_pickaxe',
        color: '#fb923c',
        skill: player.skills.mining,
        subtitle: formatToolStatus(bestPick, 'No Pickaxe — Add one to your Tool Belt to mine in Ironpeak Quarry'),
        unlockNote: Object.values(MINING_ORE_TIERS)
          .map((o) => `${o.name} (Lv.${o.reqLevel})`)
          .join(' • ')
      },
      {
        key: 'smithing',
        name: 'Smithing',
        icon: 'mithril_bar',
        color: '#f472b6',
        skill: player.skills.smithing,
        subtitle: 'Smelt mined ores & forge Knight plate/blades, metal tools, Arrowheads & cross-class forged gear',
        unlockNote: `${SMITHING_RECIPES.filter((r) => player.skills.smithing.level >= r.reqLevel).length} / ${SMITHING_RECIPES.length} recipes unlocked`
      },
      {
        key: 'fletching',
        name: 'Fletching',
        icon: 'ashwood_bow',
        color: '#2dd4bf',
        skill: player.skills.fletching ?? { level: 1, xp: 0, xpToNext: 55 },
        subtitle: 'Carve bows, feathered Arrows, Quivers, Staff Blanks, Hardwood Shields & War-Grips at Fletching Benches',
        unlockNote: `${FLETCHING_RECIPES.filter((r) => (player.skills.fletching?.level ?? 1) >= r.reqLevel).length} / ${FLETCHING_RECIPES.length} recipes unlocked`
      },
      {
        key: 'crafting',
        name: 'Crafting',
        icon: 'ruby_vanguard_ring',
        color: '#fbbf24',
        skill: player.skills.crafting ?? { level: 1, xp: 0, xpToNext: 55 },
        subtitle: 'Cut raw Mining gems into Rings & Necklaces for all classes, plus Ranger leather & Wizard robes',
        unlockNote: `${CRAFTING_RECIPES.filter((r) => (player.skills.crafting?.level ?? 1) >= r.reqLevel).length} / ${CRAFTING_RECIPES.length} recipes unlocked`
      },
      {
        key: 'herblore',
        name: 'Herblore',
        icon: bestShears?.item.templateId ?? 'bronze_shears',
        color: '#4ade80',
        skill: player.skills.herblore ?? { level: 1, xp: 0, xpToNext: 100 },
        subtitle: formatToolStatus(
          bestShears,
          'No Herbalist Shears — Add Shears to your Tool Belt to forage wild herbs (Bram 30g / Forge)'
        ),
        unlockNote: `${HERBLORE_RECIPES.filter((r) => (player.skills.herblore?.level ?? 1) >= r.reqLevel).length} / ${HERBLORE_RECIPES.length} elixirs • ${Object.values(HERB_PATCH_TIERS)
          .map((h) => `${h.name.split(' ')[0]} Lv.${h.reqLevel}`)
          .join(', ')}`
      },
      {
        key: 'runecrafting',
        name: 'Enchanting',
        icon: 'waystone_rune',
        color: '#a78bfa',
        skill: player.skills.runecrafting ?? { level: 1, xp: 0, xpToNext: 100 },
        subtitle: 'Siphon Rune Essence & enchant Arcane Sigils, Wizard Staves, Grimoires, Scrolls & Ward Shields at Arcane Altars',
        unlockNote: `${RUNECRAFTING_RECIPES.filter((r) => (player.skills.runecrafting?.level ?? 1) >= r.reqLevel).length} / ${RUNECRAFTING_RECIPES.length} enchantments & sigils unlocked`
      },
      {
        key: 'slayer',
        name: 'Slayer',
        icon: 'slayer_helm',
        color: '#f43f5e',
        skill: player.skills.slayer ?? { level: 1, xp: 0, xpToNext: 100 },
        subtitle: player.slayerTask
          ? `Active Task: ${player.slayerTask.killed}/${player.slayerTask.required} ${player.slayerTask.monsterName} (${player.slayerTask.zoneName})`
          : `Speak to Vex the Slayer Master in Valenhold • ${player.slayerPoints ?? 0} Slayer Pts`,
        unlockNote: `Streak: ${player.slayerStreak ?? 0} • Completed: ${player.slayerCompletedTotal ?? 0} • Unlocks: ${player.slayerUnlocks?.length ?? 0}/${SLAYER_UNLOCK_LIST.length}`
      },
      {
        key: 'wayfaring',
        name: 'Wayfaring',
        icon: 'wayfarer_stride_boots',
        color: '#34d399',
        skill: player.skills.wayfaring ?? { level: 1, xp: 0, xpToNext: 55 },
        subtitle: 'Run the Valenhold 3-post Trail Circuit & leap regional shortcuts for Wayfarer Marks + Move Speed!',
        unlockNote: `${Object.values(WAYFARING_OBSTACLES).filter((o) => (player.skills.wayfaring?.level ?? 1) >= o.reqLevel).length} / ${Object.keys(WAYFARING_OBSTACLES).length} courses & shortcuts unlocked`
      },
      {
        key: 'farming',
        name: 'Farming',
        icon: 'golden_wheat',
        color: '#84cc16',
        skill: player.skills.farming ?? { level: 1, xp: 0, xpToNext: 55 },
        subtitle: (() => {
          const plots = player.farmPlots ?? {};
          const planted = Object.values(plots).length;
          const ready = Object.values(plots).filter((p) => ctx.serverNow >= p.readyAt).length;
          return planted > 0
            ? `${ready > 0 ? `★ ${ready} ready to harvest • ` : ''}${planted}/${Object.keys(FARM_PLOT_CATALOG).length} realm plots growing (even offline!)`
            : 'Plant seeds in Valenhold & regional Farm Plots (grows offline for Cooking, Herblore & Ranching!)';
        })(),
        unlockNote: `${Object.values(FARM_SEED_DEFS).filter((s) => (player.skills.farming?.level ?? 1) >= s.reqLevel).length} / ${Object.keys(FARM_SEED_DEFS).length} crop & herb seeds unlocked`
      },
      {
        key: 'ranching',
        name: 'Ranching',
        icon: 'ranch_egg',
        color: '#fb923c',
        skill: player.skills.ranching ?? { level: 1, xp: 0, xpToNext: 55 },
        subtitle: (() => {
          const pens = player.ranchPens ?? {};
          const adopted = Object.values(pens).length;
          const ready = Object.values(pens).filter((p) => ctx.serverNow >= p.nextProduceAt).length;
          return adopted > 0
            ? `${ready > 0 ? `★ ${ready} pasture ready • ` : ''}${adopted}/${Object.keys(RANCH_PEN_CATALOG).length} cozy pastures thriving!`
            : 'Adopt & feed happy livestock across 5 pastures for eggs, milk, wool, feathers & homestead provisions!';
        })(),
        unlockNote: `${Object.values(RANCH_ANIMAL_DEFS).filter((a) => (player.skills.ranching?.level ?? 1) >= a.reqLevel).length} / ${Object.keys(RANCH_ANIMAL_DEFS).length} pasture animals unlocked`
      }
    ];

    const combatIcon =
      player.classId === 'wizard'
        ? 'apprentice_staff'
        : player.classId === 'ranger'
          ? 'ashwood_bow'
          : 'iron_runeblade';
    const legacySk = player.skills as unknown as Record<string, { level: number; xp: number; xpToNext: number } | undefined>;
    const combatSkill =
      player.skills.combat ??
      (player.classId === 'wizard' ? legacySk.magic : player.classId === 'ranger' ? legacySk.distance : legacySk.melee) ??
      { level: 1, xp: 0, xpToNext: 55 };
    const defenseSkill = player.skills.defense ?? { level: 1, xp: 0, xpToNext: 55 };
    const combatCards: Array<{
      key: SkillGuideKey;
      name: string;
      icon: string;
      color: string;
      skill: { level: number; xp: number; xpToNext: number };
    }> = [
      { key: 'combat', name: 'Combat', icon: combatIcon, color: '#f5b041', skill: combatSkill },
      { key: 'defense', name: 'Defense', icon: 'oak_buckler', color: '#cbd5e1', skill: defenseSkill }
    ];

    const allSkills: Array<{
      key: SkillGuideKey;
      name: string;
      shortName: string;
      icon: string;
      color: string;
      skill: { level: number; xp: number; xpToNext: number };
      subtitle?: string;
      unlockNote?: string;
    }> = [
      ...lifeCards.map((c) => ({
        ...c,
        shortName: c.name === 'Woodcutting' ? 'Woodcut' : c.name === 'Enchanting' ? 'Enchant' : c.name
      })),
      ...combatCards.map((c) => ({
        ...c,
        shortName: c.name
      }))
    ];

    const formatMilestonePillHtml = (key: SkillGuideKey, level: number): string => {
      const m = getSkillMilestoneSummary(key, level);
      if (!m) return '';
      if (m.current) {
        const nextBit = m.next ? ` • Next Lv.${m.next.level}` : ' • MAX';
        return `<div class="skill-milestone-line" style="color:#fde68a; font-size:0.72rem; margin-top:2px;">✦ <strong>${esc(m.title)}:</strong> ${esc(m.current.label)}<span style="color:var(--ink-muted);">${nextBit}</span></div>`;
      }
      if (m.next) {
        return `<div class="skill-milestone-line" style="color:var(--ink-muted); font-size:0.71rem; margin-top:2px;">✧ <strong>${esc(m.title)}</strong> unlocks at Lv.${m.next.level} (${esc(m.next.label)})</div>`;
      }
      return '';
    };

    const openSkillGuideTooltip = (skillKey: SkillGuideKey, anchorEl: HTMLElement): void => {
      const skillMeta = allSkills.find((s) => s.key === skillKey);
      if (!skillMeta) return;
      modalUiState.inspectedSkillKey = skillKey;
      const guide = getSkillGuide(skillKey);
      const curLv = skillMeta.skill.level;
      const pct = Math.min(100, Math.round((skillMeta.skill.xp / Math.max(1, skillMeta.skill.xpToNext)) * 100));
      const skillUnlocked = isSkillUnlocked(player, skillKey);
      const lockMeta = !skillUnlocked ? getSkillUnlockMeta(skillKey) : null;
      const unlockInProgress = Boolean(lockMeta && player.quests?.[lockMeta.questId]?.status === 'in_progress');
      const validCat = guide.categories.some((c) => c.id === modalUiState.inspectedSkillGuideCategory)
        ? modalUiState.inspectedSkillGuideCategory
        : 'all';
      modalUiState.inspectedSkillGuideCategory = validCat;

      const filtered =
        validCat === 'all' ? guide.entries : guide.entries.filter((e) => e.category === validCat);
      const catLabelById = new Map(guide.categories.map((c) => [c.id, c.label]));
      const unlockedCount = filtered.filter((e) => curLv >= e.level).length;

      const catTabsHtml = guide.categories
        .map((c) => {
          const count = c.id === 'all' ? guide.entries.length : guide.entries.filter((e) => e.category === c.id).length;
          const isActive = validCat === c.id;
          return `
            <button
              type="button"
              role="tab"
              aria-selected="${isActive ? 'true' : 'false'}"
              class="skill-guide-cat-btn${isActive ? ' active' : ''}"
              data-skill-guide-cat="${esc(c.id)}"
              style="${isActive ? `border-color:${guide.color}; background:${guide.color}2b; color:#ffffff; box-shadow:0 0 0 1px ${guide.color}66, 0 2px 8px ${guide.color}30;` : ''}"
            >
              ${esc(c.label)} <span class="skill-guide-cat-count" style="${isActive ? `color:${guide.color};` : ''}">${count}</span>
            </button>`;
        })
        .join('');

      const rowsHtml = filtered
        .map((entry) => {
          const isUnlocked = curLv >= entry.level;
          const catTag = catLabelById.get(entry.category) ?? entry.category;
          return `
            <div class="skill-guide-row${isUnlocked ? ' is-unlocked' : ' is-locked'}">
              <div class="skill-guide-lvl-col">
                <span class="skill-guide-lvl-badge${isUnlocked ? ' is-unlocked' : ''}">Lv.${entry.level}</span>
              </div>
              <div class="skill-guide-icon-box" style="border-color:${isUnlocked ? `${guide.color}88` : 'rgba(148,163,184,0.28)'};">
                <img src="${getItemSpriteDataUrl(entry.iconTemplateId)}" alt="" class="item-sprite-img" draggable="false" />
              </div>
              <div class="skill-guide-entry-body">
                <div class="skill-guide-entry-head">
                  <strong>${esc(entry.name)}</strong>
                  <span class="skill-guide-type-chip">${esc(catTag)}</span>
                </div>
                <div class="skill-guide-entry-detail">${esc(entry.detail)}</div>
                ${entry.location ? `<div class="skill-guide-entry-loc">${pixelIconHtml('pin', 'px-icon-xs')} ${esc(entry.location)}</div>` : ''}
              </div>
              <div class="skill-guide-state">
                ${isUnlocked ? '<span class="skill-guide-check" title="Unlocked">✓</span>' : `<span class="skill-guide-lock" title="Requires Lv.${entry.level}">${pixelIconHtml('lock', 'px-icon-xs')}</span>`}
              </div>
            </div>`;
        })
        .join('');

      const unlockBannerHtml = lockMeta
        ? `
          <div class="skill-guide-unlock-banner${unlockInProgress ? ' is-in-progress' : ''}">
            <div class="skill-guide-unlock-title">
              ${unlockInProgress ? '⏳' : '🔒'} ${unlockInProgress ? `Unlock Quest In Progress — ${esc(lockMeta.displayName)}` : `How to Unlock ${esc(lockMeta.displayName)}`}
              <span class="skill-lvl-pill" style="margin-left:6px; font-size:0.68rem;">${esc(lockMeta.eraLabel)}</span>
            </div>
            <div class="skill-guide-unlock-body">
              Complete <strong>“${esc(lockMeta.questTitle)}”</strong> with <strong>${esc(lockMeta.npcName)}</strong> (${esc(lockMeta.locationLabel)}) — ${esc(lockMeta.summary)}
            </div>
          </div>`
        : '';

      const html = `
        <div class="skill-guide-tooltip-inner" id="skill-guide-panel" data-guide-skill="${esc(skillKey)}">
          <div class="equip-tooltip-head" style="align-items:flex-start;">
            <div class="item-icon-tile item-icon-tile-sm" style="border-color:${guide.color}99; flex-shrink:0;">
              <img src="${getItemSpriteDataUrl(skillMeta.icon)}" alt="" class="item-sprite-img" draggable="false" />
            </div>
            <div class="equip-tooltip-title-col">
              <div class="equip-tooltip-title-row">
                <strong style="color:${guide.color};">${esc(guide.name)} Skill Guide</strong>
                <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close Skill Guide">✕</button>
              </div>
              <div class="equip-tooltip-badges">
                ${
                  lockMeta
                    ? `<span class="skill-lock-badge${unlockInProgress ? ' is-in-progress' : ''}">${unlockInProgress ? '⏳ Unlocking...' : `🔒 Era ${lockMeta.unlockEra}${lockMeta.minLevel ? ` · Lv.${lockMeta.minLevel}+` : ''}`}</span>`
                    : `<span class="skill-lvl-pill">Lv.${curLv} / ${MAX_SKILL_LEVEL} • ${curLv >= MAX_SKILL_LEVEL ? 'MAX' : `${skillMeta.skill.xp}/${skillMeta.skill.xpToNext} XP (${pct}%)`}</span>`
                }
                <span class="skill-lvl-pill" style="border-color:${getSkillEra(curLv).color}66; color:${getSkillEra(curLv).color};">Era ${getSkillEra(curLv).era} · ${getSkillEra(curLv).name}</span>
              </div>
            </div>
          </div>
          <div class="skill-xp-track" style="margin:2px 0 4px;">
            <div class="skill-xp-fill" style="width:${curLv >= MAX_SKILL_LEVEL ? 100 : pct}%; background:${guide.color};"></div>
          </div>
          ${unlockBannerHtml}
          <div class="skill-guide-summary">${esc(guide.summary)}</div>
          ${formatMilestonePillHtml(skillKey, curLv)}
          ${skillMeta.subtitle && !lockMeta ? `<div class="skill-guide-status-line">${esc(skillMeta.subtitle)}</div>` : ''}
          <div class="skill-guide-cats" role="tablist" aria-label="${esc(guide.name)} Unlock Categories">
            ${catTabsHtml}
          </div>
          <div class="skill-guide-list">
            ${rowsHtml}
          </div>
          <div class="skill-guide-footer">
            <span>Unlocked <strong>${unlockedCount} / ${filtered.length}</strong> in ${esc(catLabelById.get(validCat) ?? 'All')}</span>
            <span>Cap Lv.${MAX_SKILL_LEVEL} • ${esc(getSkillEra(curLv).regionName)}</span>
          </div>
        </div>`;

      mountAnchoredTooltip({
        owner: 'skills',
        key: `skill:${skillKey}`,
        anchorEl,
        html,
        borderColor: guide.color,
        preferredSide: 'right',
        wide: true,
        ariaLabel: `${guide.name} Skill Guide`,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('skills');
          });
          tooltipEl.querySelectorAll<HTMLButtonElement>('[data-skill-guide-cat]').forEach((catBtn) => {
            catBtn.addEventListener('click', () => {
              const cat = catBtn.dataset.skillGuideCat;
              if (!cat) return;
              modalUiState.inspectedSkillGuideCategory = cat;
              openSkillGuideTooltip(skillKey, anchorEl);
            });
          });
        }
      });
    };

    if (ctx.compactPhone) {
      const tilesHtml = allSkills
        .map((s) => {
          const pct = s.skill.level >= MAX_SKILL_LEVEL ? 100 : Math.min(100, Math.round((s.skill.xp / Math.max(1, s.skill.xpToNext)) * 100));
          const isSel = modalUiState.activeEquipTooltipOwner === 'skills' && modalUiState.inspectedSkillKey === s.key;
          const skillUnlocked = isSkillUnlocked(player, s.key);
          const lockMeta = !skillUnlocked ? getSkillUnlockMeta(s.key) : null;
          const unlockInProgress = Boolean(lockMeta && player.quests?.[lockMeta.questId]?.status === 'in_progress');
          const baseBorder = lockMeta ? 'rgba(148,163,184,0.34)' : `${s.color}66`;
          const era = getSkillEra(s.skill.level);
          const tileTitle = lockMeta
            ? `${s.name} (Locked · ${lockMeta.eraLabel}) — Complete "${lockMeta.questTitle}" (${lockMeta.npcName}) to unlock`
            : `${s.name} Lv.${s.skill.level}/${MAX_SKILL_LEVEL} (Era ${era.era} ${era.name}) — Tap for unlocks`;
          return `
            <button
              type="button"
              class="compact-skill-tile${isSel ? ' is-selected' : ''}${lockMeta ? ' is-skill-locked' : ''}${unlockInProgress ? ' is-skill-unlocking' : ''}"
              data-open-skill-guide="${s.key}"
              data-skill-locked="${lockMeta ? '1' : '0'}"
              data-tt-anchor="1"
              data-tt-owner="skills"
              data-base-border-color="${baseBorder}"
              style="border-color:${isSel ? '#ffe07d' : baseBorder};"
              title="${esc(tileTitle)}"
            >
              <div class="compact-skill-top">
                <img src="${getItemSpriteDataUrl(s.icon)}" alt="" class="compact-skill-img" draggable="false" />
                ${
                  lockMeta
                    ? `<strong class="compact-skill-lvl" style="color:${unlockInProgress ? '#fde68a' : '#94a3b8'}; font-size:0.74rem;">${unlockInProgress ? '⏳' : `E${lockMeta.unlockEra}🔒`}</strong>`
                    : `<strong class="compact-skill-lvl" style="color:${s.color}">${s.skill.level}<span style="font-size:0.56rem; opacity:0.65;">/${MAX_SKILL_LEVEL}</span></strong>`
                }
              </div>
              <span class="compact-skill-name">${esc(s.shortName)}</span>
              <div class="compact-skill-bar">
                <div class="compact-skill-bar-fill" style="width:${lockMeta ? 0 : pct}%; background:${s.color};"></div>
              </div>
            </button>`;
        })
        .join('');

      container.innerHTML = `
        ${tabBarHtml}
        <div class="compact-inspector-hint">Tap any skill tile (cap <strong>Lv.${MAX_SKILL_LEVEL}</strong> across 10 Regions) to inspect unlocks, quest requirements &amp; permanent milestone boosts!</div>
        <div class="compact-skill-grid">${tilesHtml}</div>
      `;
    } else {
      const renderSkillRow = (
        key: SkillGuideKey,
        name: string,
        iconTpl: string,
        color: string,
        sk: { level: number; xp: number; xpToNext: number },
        sub?: string,
        unlock?: string
      ) => {
        const pct = sk.level >= MAX_SKILL_LEVEL ? 100 : Math.min(100, Math.round((sk.xp / Math.max(1, sk.xpToNext)) * 100));
        const isSelected = modalUiState.activeEquipTooltipOwner === 'skills' && modalUiState.inspectedSkillKey === key;
        const skillUnlocked = isSkillUnlocked(player, key);
        const lockMeta = !skillUnlocked ? getSkillUnlockMeta(key) : null;
        const unlockInProgress = Boolean(lockMeta && player.quests?.[lockMeta.questId]?.status === 'in_progress');
        const era = getSkillEra(sk.level);
        return `
          <button
            type="button"
            class="skill-card skill-card-btn${isSelected ? ' is-selected' : ''}${lockMeta ? ' is-skill-locked' : ''}${unlockInProgress ? ' is-skill-unlocking' : ''}"
            data-open-skill-guide="${key}"
            data-skill-locked="${lockMeta ? '1' : '0'}"
            data-tt-anchor="1"
            data-tt-owner="skills"
            style="${isSelected ? `border-color:${color};` : ''}"
          >
            <div class="item-icon-tile item-icon-tile-sm" style="border-color:${lockMeta ? 'rgba(148,163,184,0.34)' : `${color}66`};">
              <img src="${getItemSpriteDataUrl(iconTpl)}" alt="" class="item-sprite-img" draggable="false" />
            </div>
            <div class="skill-card-body">
              <div class="skill-card-head">
                <strong style="color:${lockMeta ? '#cbd5e1' : color}">${esc(name)} ${lockMeta ? '' : `<span style="font-size:0.68rem; color:${era.color}; font-weight:600;">· Era ${era.era}</span>`}</strong>
                <div class="skill-card-head-right">
                  ${
                    lockMeta
                      ? `<span class="skill-lock-badge${unlockInProgress ? ' is-in-progress' : ''}">${unlockInProgress ? '⏳ Unlocking...' : `🔒 Era ${lockMeta.unlockEra}${lockMeta.minLevel ? ` · Lv.${lockMeta.minLevel}+` : ''}`}</span>
                         <span class="skill-guide-open-pill">How to Unlock ▸</span>`
                      : `<span class="skill-lvl-pill">Lv.${sk.level}/${MAX_SKILL_LEVEL} • ${sk.level >= MAX_SKILL_LEVEL ? 'MAX' : `${sk.xp}/${sk.xpToNext} XP (${pct}%)`}</span>
                         <span class="skill-guide-open-pill">Unlocks ▸</span>`
                  }
                </div>
              </div>
              <div class="skill-xp-track">
                <div class="skill-xp-fill" style="width:${lockMeta ? 0 : pct}%; background:${color};"></div>
              </div>
              ${
                lockMeta
                  ? `<div class="skill-lock-hint">${unlockInProgress ? 'In progress:' : 'Unlock via'} <strong>“${esc(lockMeta.questTitle)}”</strong> — ${esc(lockMeta.npcName)} (${esc(lockMeta.locationLabel)})</div>`
                  : ''
              }
              ${formatMilestonePillHtml(key, sk.level)}
              ${!lockMeta && sub ? `<div class="item-stats-line">${esc(sub)}</div>` : ''}
              ${!lockMeta && unlock ? `<div class="skill-unlock-note">${esc(unlock)}</div>` : ''}
            </div>
          </button>`;
      };

      container.innerHTML = `
        ${tabBarHtml}
        <div class="skills-guide-banner">
          <strong>Tip:</strong> Tap any skill below to inspect its <strong>Level Unlock Guide</strong>, <strong>Unlock Quest</strong>, and permanent <strong>Milestone Boosts</strong> (Lv.10–200)!
        </div>
        <div>
          <h3 class="section-heading">Life &amp; Artisan Skills (Gathering, Fletching, Crafting &amp; Enchanting)</h3>
          <div class="skills-list">
            ${lifeCards.map((c) => renderSkillRow(c.key, c.name, c.icon, c.color, c.skill, c.subtitle, c.unlockNote)).join('')}
          </div>
        </div>
        <div>
          <h3 class="section-heading">Combat Proficiencies</h3>
          <div class="skills-grid-2">
            ${combatCards.map((c) => renderSkillRow(c.key, c.name, c.icon, c.color, c.skill)).join('')}
          </div>
        </div>
      `;
    }

    bindEquipTooltipScrollDismiss(container, 'skills');

    container.querySelectorAll<HTMLButtonElement>('[data-open-skill-guide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.openSkillGuide as SkillGuideKey | undefined;
        if (!key) return;
        if (modalUiState.activeEquipTooltipOwner === 'skills' && modalUiState.activeEquipTooltipKey === `skill:${key}`) {
          dismissEquipTooltip('skills');
        } else {
          modalUiState.inspectedSkillGuideCategory = 'all';
          openSkillGuideTooltip(key, btn);
        }
      });
    });

    if (modalUiState.activeEquipTooltipOwner === 'skills' && modalUiState.inspectedSkillKey) {
      const anchor = container.querySelector<HTMLButtonElement>(`[data-open-skill-guide="${modalUiState.inspectedSkillKey}"]`);
      if (anchor) {
        openSkillGuideTooltip(modalUiState.inspectedSkillKey, anchor);
      } else {
        dismissEquipTooltip('skills');
      }
    }
  }

  container.querySelectorAll<HTMLButtonElement>('[data-skills-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('skills');
      const tab = btn.dataset.skillsTab as SkillsTabMode;
      ctx.onSetSkillsTab(tab);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-claim-diary]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'claim_diary', diaryId: btn.dataset.claimDiary! });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-hs-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.hsCat as HiscoreCategory;
      if (cat) ctx.onSelectHiscoresCategory(cat);
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-hs-refresh')?.addEventListener('click', () => {
    ctx.send({ type: 'hiscores_query', category: ctx.hiscoresCategory });
  });
}

function renderCraftIngredientChips(
  player: PlayerState,
  ingredients: ReadonlyArray<{ templateId: string; quantity: number }>
): string {
  return ingredients
    .map((ing) => {
      const owned = getConsumableQuantity(player, ing.templateId);
      const ok = owned >= ing.quantity;
      const ingName = ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId;
      return `
        <span class="cook-ing-chip${ok ? ' ok' : ' missing'}">
          <img src="${getItemSpriteDataUrl(ing.templateId)}" alt="" class="cook-ing-icon" draggable="false" />
          ${esc(ingName)} (${owned}/${ing.quantity})
        </span>`;
    })
    .join('');
}

export function renderCooking(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const cookSk = player.skills.cooking;
  const [slotQ] = getQuickConsumableSlots(player);
  const hasMirrorlakeDiary = hasDiaryPerk(player, 'mirrorlake_fish_and_hearth');
  const isStarlightHearth = player.zoneId === 'starlight_cove';
  const stationTier = ctx.cookingStationTier ?? 2;
  const stationMeta = COOKING_STATION_TIERS[stationTier];

  const prevListScroll = container.querySelector<HTMLElement>('.craft-bench-list')?.scrollTop ?? 0;

  if (modalUiState.cookingAutoFocusPending) {
    modalUiState.cookingSelectedRecipeId = chooseSmartCookingRecipeId(player, stationTier);
    modalUiState.cookingAutoFocusPending = false;
  }

  const sortedAll = sortGenericRecipes(
    COOKING_RECIPES,
    (rec) => cookSk.level >= rec.reqLevel && stationTier >= rec.reqStationTier,
    (rec) => getRecipeMaxCraftable(player, rec.ingredients),
    (rec) => rec.reqLevel
  );

  const readyCount = sortedAll.filter(
    (rec) =>
      cookSk.level >= rec.reqLevel &&
      stationTier >= rec.reqStationTier &&
      getRecipeMaxCraftable(player, rec.ingredients) >= 1
  ).length;

  const visible = modalUiState.craftingOnlyCraftable
    ? sortedAll.filter(
        (rec) =>
          cookSk.level >= rec.reqLevel &&
          stationTier >= rec.reqStationTier &&
          getRecipeMaxCraftable(player, rec.ingredients) >= 1
      )
    : sortedAll;

  let selectedRec = visible.find((r) => r.id === modalUiState.cookingSelectedRecipeId) ?? visible[0] ?? null;
  modalUiState.cookingSelectedRecipeId = selectedRec?.id ?? null;

  const bonusBadge = isStarlightHearth
    ? '0% Burn'
    : hasMirrorlakeDiary
      ? '-50% Burn'
      : undefined;

  const headerHtml = renderCompactStationBar({
    iconKey: 'node_fire',
    stationName: ctx.cookingCampfireName || stationMeta.name,
    stationColor: '#ffbe6b',
    tierBadge: `T${stationTier}`,
    tierTooltip: `${stationMeta.shortName} — ${stationMeta.description} Higher-tier kitchens cook all lower-tier recipes.`,
    bonusBadge,
    skillLabel: 'Cook',
    skillLevel: cookSk.level,
    skillXp: cookSk.xp,
    skillXpToNext: cookSk.xpToNext,
    xpBarColor: '#ffb84d'
  });

  const hasBakersMitts = hasBakersHearthMitts(player);
  const rowsHtml =
    visible.length > 0
      ? visible
          .map((rec) => {
            const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
            const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
            const levelUnlocked = cookSk.level >= rec.reqLevel;
            const stationMet = stationTier >= rec.reqStationTier;
            const maxCraft = getRecipeMaxCraftable(player, rec.ingredients);
            const burnPct = Math.round(
              getCookingBurnChance(cookSk.level, rec.reqLevel, player.zoneId, hasMirrorlakeDiary, stationTier, hasBakersMitts) * 100
            );
            return renderCompactRecipeRow({
              recipeId: rec.id,
              outputTemplateId: rec.outputTemplateId,
              name: outTpl?.name ?? rec.outputTemplateId,
              rarity,
              subLabel: `Lv.${rec.reqLevel} • ${burnPct === 0 ? '0% Burn' : `${burnPct}% Burn`}`,
              reqLevel: rec.reqLevel,
              levelUnlocked,
              stationOk: stationMet,
              stationShortBadge: `T${rec.reqStationTier}`,
              maxCraft,
              selected: selectedRec?.id === rec.id
            });
          })
          .join('')
      : `<div class="craft-empty-pane">
           <p>No dishes craftable right now with your fish &amp; wood.</p>
           <button type="button" class="btn-secondary btn-xs" id="btn-craft-reset-filters">Show All Dishes</button>
         </div>`;

  let inspectorHtml = `<div class="craft-empty-pane"><p>Select a dish on the left to view ingredients and cook.</p></div>`;
  if (selectedRec) {
    const outTpl = ITEM_TEMPLATES[selectedRec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const levelUnlocked = cookSk.level >= selectedRec.reqLevel;
    const stationMet = stationTier >= selectedRec.reqStationTier;
    const reqStationMeta = COOKING_STATION_TIERS[selectedRec.reqStationTier];
    const maxCraft = getRecipeMaxCraftable(player, selectedRec.ingredients);
    const ownedOut = getConsumableQuantity(player, selectedRec.outputTemplateId);
    const canCook = levelUnlocked && stationMet && maxCraft >= 1;
    const burnPct = Math.round(
      getCookingBurnChance(cookSk.level, selectedRec.reqLevel, player.zoneId, hasMirrorlakeDiary, stationTier, hasBakersMitts) * 100
    );
    const effCookMs = computeStationCraftDurationMs(selectedRec.cookDurationMs, cookSk.level, selectedRec.reqLevel);
    const cookSec = (effCookMs / 1000).toFixed(1).replace(/\.0$/, '');
    const isBoundQ = slotQ === selectedRec.outputTemplateId;
    const batchMax = Math.min(MAX_STATION_CRAFT_BATCH, maxCraft);

    const metaPillsHtml = `
      <span class="craft-meta-pill" style="color:${levelUnlocked ? '#ffb84d' : 'var(--ink-muted)'}">
        ${levelUnlocked ? `Lv.${selectedRec.reqLevel}` : `Req Lv.${selectedRec.reqLevel}`}
      </span>
      <span class="craft-meta-pill">${cookSec}s/ea • +${selectedRec.xp} XP</span>
      ${
        levelUnlocked
          ? `<span class="craft-meta-pill ${burnPct === 0 ? 'is-ok' : 'is-warn'}">${burnPct === 0 ? '0% Burn ✓' : `${burnPct}% Burn`}</span>`
          : ''
      }
      <span class="craft-meta-pill ${stationMet ? 'is-ok' : 'is-warn'}">${stationMet ? `T${selectedRec.reqStationTier}+ ✓` : `Needs T${selectedRec.reqStationTier}`}</span>
    `;

    const actionsHtml = `
      <div class="craft-action-row">
        <button type="button" class="btn-primary btn-xs" data-cook="${selectedRec.id}:1" ${canCook ? '' : 'disabled'}>Cook 1</button>
        ${
          maxCraft >= 5
            ? `<button type="button" class="btn-secondary btn-xs" data-cook="${selectedRec.id}:5" ${canCook ? '' : 'disabled'}>×5</button>`
            : ''
        }
        ${
          maxCraft > 1 && batchMax !== 5
            ? `<button type="button" class="btn-secondary btn-xs" data-cook="${selectedRec.id}:${batchMax}" ${canCook ? '' : 'disabled'}>All (${batchMax})</button>`
            : ''
        }
      </div>
      ${
        ownedOut > 0 || isBoundQ
          ? `<div class="craft-bind-row">
               <button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-cook-bind="0:${selectedRec.outputTemplateId}">${isBoundQ ? 'Unbind (Q)' : 'Bind Food (Q)'}</button>
             </div>`
          : ''
      }
    `;

    inspectorHtml = renderCraftInspector({
      outputTemplateId: selectedRec.outputTemplateId,
      name: outTpl?.name ?? selectedRec.outputTemplateId,
      rarity,
      ownedOut,
      metaPillsHtml,
      summary: selectedRec.summary,
      warningText: !stationMet ? `Requires ${reqStationMeta.shortName} (${reqStationMeta.locationHint})` : undefined,
      ingredientsHtml: renderCraftIngredientChips(player, selectedRec.ingredients),
      actionsHtml
    });
  }

  container.innerHTML = `
    <div class="craft-workbench">
      ${headerHtml}
      <div class="craft-subfilter-bar">
        <span class="craft-filter-hint">Dishes (${visible.length}/${COOKING_RECIPES.length})${readyCount > 0 ? ` • <strong style="color:#86efac;">${readyCount} Ready</strong>` : ''}</span>
        <div class="craft-subfilter-right">
          <button type="button" class="craft-chip${modalUiState.craftingOnlyCraftable ? ' active' : ''}" id="btn-craftable-only">Can Cook${readyCount > 0 ? ` (${readyCount})` : ''}</button>
        </div>
      </div>
      <div class="craft-bench-split">
        <div class="craft-bench-list">${rowsHtml}</div>
        <div class="craft-bench-inspector">${inspectorHtml}</div>
      </div>
    </div>
  `;

  const listEl = container.querySelector<HTMLElement>('.craft-bench-list');
  if (listEl) listEl.scrollTop = prevListScroll;

  container.querySelector<HTMLButtonElement>('#btn-craftable-only')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = !modalUiState.craftingOnlyCraftable;
    renderCooking(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-craft-reset-filters')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = false;
    renderCooking(container, ctx);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-select-recipe]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.cookingSelectedRecipeId = btn.dataset.selectRecipe ?? null;
      renderCooking(container, ctx);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-cook]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [recipeId, countStr] = btn.dataset.cook!.split(':');
      ctx.send({ type: 'cook_recipe', recipeId, count: Number(countStr) || 1 });
      ctx.onClose();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-cook-bind]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [slotStr, tplId] = btn.dataset.cookBind!.split(':');
      const idx = Number(slotStr);
      if (idx === 0 || idx === 1) {
        const next = toggleQuickConsumableSlot(getQuickConsumableSlots(player), idx, tplId);
        ctx.send({ type: 'set_quick_consumables', slots: next });
      }
    });
  });
}

export function renderSmithing(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const smithSk = player.skills.smithing;
  const hasIronpeakDiary = hasDiaryPerk(player, 'ironpeak_double_bars');
  const stationMeta = getSmithingStationMeta(
    ctx.smithingStationNodeId || null,
    ctx.smithingStationRole === 'smelter'
      ? 'smelter_t2'
      : ctx.smithingStationTier === 3
        ? 'foundry_t3'
        : 'anvil_t2'
  );
  const disciplineLabelMap: Record<string, string> = {
    smelt: 'Smelter',
    blade: 'Blade Forge',
    armor: 'Armor Craft',
    bow_staff: 'Craft Bench',
    utility: 'Temper & Stamp'
  };

  const prevListScroll = container.querySelector<HTMLElement>('.craft-bench-list')?.scrollTop ?? 0;
  const prevTierScroll = container.querySelector<HTMLElement>('.craft-tier-tabs')?.scrollLeft ?? 0;

  const evaluated = evaluateSmithingRecipes(player, stationMeta);
  const autoFocusedThisRender = modalUiState.smithingAutoFocusPending;
  if (modalUiState.smithingAutoFocusPending) {
    const focus = chooseSmartSmithingFocus(player, stationMeta, evaluated);
    modalUiState.smithingTierTab = focus.tier;
    modalUiState.smithingSelectedRecipeId = focus.recipeId;
    modalUiState.smithingSlotFilter = 'all';
    if (modalUiState.craftingOnlyCraftable && !evaluated.some((e) => e.canSmith)) {
      modalUiState.craftingOnlyCraftable = false;
    }
    modalUiState.smithingAutoFocusPending = false;
  }

  const activeTier: SmithingTierTab = modalUiState.smithingTierTab;
  const isGearTier = activeTier !== 'smelt' && activeTier !== 'upgrades';

  const readyCountByTier = new Map<SmithingTierTab, number>();
  const unlockedCountByTier = new Map<SmithingTierTab, number>();
  for (const e of evaluated) {
    if (e.canSmith) readyCountByTier.set(e.tier, (readyCountByTier.get(e.tier) ?? 0) + 1);
    if (e.unlocked) unlockedCountByTier.set(e.tier, (unlockedCountByTier.get(e.tier) ?? 0) + 1);
  }

  const tierRecipes = evaluated.filter((e) => e.tier === activeTier);
  const hasToolsInTier = tierRecipes.some((e) => e.slot === 'tool');
  const activeSlot: SmithingSlotFilter =
    !isGearTier || (modalUiState.smithingSlotFilter === 'tool' && !hasToolsInTier)
      ? 'all'
      : modalUiState.smithingSlotFilter;
  modalUiState.smithingSlotFilter = activeSlot;

  const filtered = sortEvaluatedSmithingRecipes(
    tierRecipes.filter((e) => {
      if (isGearTier && activeSlot !== 'all' && e.slot !== activeSlot) return false;
      if (isGearTier && modalUiState.smithingMyClassOnly && !e.classMatch) return false;
      if (modalUiState.craftingOnlyCraftable && !e.canSmith) return false;
      return true;
    })
  );

  const selectedEval =
    filtered.find((e) => e.rec.id === modalUiState.smithingSelectedRecipeId) ?? filtered[0] ?? null;
  modalUiState.smithingSelectedRecipeId = selectedEval?.rec.id ?? null;

  const tierNumber = stationMeta.tier;
  const headerHtml = renderCompactStationBar({
    iconKey: 'node_anvil',
    stationName: ctx.smithingAnvilName || stationMeta.name,
    stationColor: stationMeta.color,
    tierBadge: `T${tierNumber}`,
    tierTooltip: `${stationMeta.shortName} — ${stationMeta.description}`,
    bonusBadge: hasIronpeakDiary ? '+20% Bars' : undefined,
    skillLabel: 'Smith',
    skillLevel: smithSk.level,
    skillXp: smithSk.xp,
    skillXpToNext: smithSk.xpToNext,
    xpBarColor: '#f472b6'
  });

  const tierTabsHtml = SMITHING_TIER_TABS.map((tab) => {
    const readyCnt = readyCountByTier.get(tab.id) ?? 0;
    const unlCnt = unlockedCountByTier.get(tab.id) ?? 0;
    const isActive = tab.id === activeTier;
    const isFuture = unlCnt === 0 && readyCnt === 0;
    return `
      <button
        type="button"
        class="craft-tier-tab${isActive ? ' active' : ''}${readyCnt > 0 ? ' has-ready' : ''}${isFuture ? ' is-future' : ''}"
        data-smith-tier="${tab.id}"
        style="${isActive ? `border-color:${tab.accent}; color:${tab.accent};` : ''}"
        title="${esc(`${tab.label} recipes${readyCnt > 0 ? ` (${readyCnt} craftable now)` : ''}`)}"
      >
        <img src="${getItemSpriteDataUrl(tab.iconTemplateId)}" alt="" class="craft-tier-tab-icon" draggable="false" />
        <span>${esc(tab.shortLabel)}</span>
        ${readyCnt > 0 ? `<span class="craft-tier-count">${readyCnt}</span>` : ''}
      </button>
    `;
  }).join('');

  const slotLabelMap: Record<Exclude<SmithingSlotFilter, 'all'>, string> = {
    weapon: 'Weapon',
    armor: 'Armor',
    tool: 'Tool'
  };

  const activeTierReady = readyCountByTier.get(activeTier) ?? 0;
  const subFilterHtml = isGearTier
    ? `
      <div class="craft-subfilter-bar">
        <div class="craft-subfilter-left">
          <button type="button" class="craft-chip${activeSlot === 'all' ? ' active' : ''}" data-smith-slot="all">All</button>
          <button type="button" class="craft-chip${activeSlot === 'weapon' ? ' active' : ''}" data-smith-slot="weapon">Weapons</button>
          <button type="button" class="craft-chip${activeSlot === 'armor' ? ' active' : ''}" data-smith-slot="armor">Armor</button>
          ${
            hasToolsInTier
              ? `<button type="button" class="craft-chip${activeSlot === 'tool' ? ' active' : ''}" data-smith-slot="tool">Tools</button>`
              : ''
          }
        </div>
        <div class="craft-subfilter-right">
          <button type="button" class="craft-chip${modalUiState.smithingMyClassOnly ? ' active' : ''}" id="btn-smith-my-class">My Class</button>
          <button type="button" class="craft-chip${modalUiState.craftingOnlyCraftable ? ' active' : ''}" id="btn-craftable-only">Can Craft${activeTierReady > 0 ? ` (${activeTierReady})` : ''}</button>
        </div>
      </div>
    `
    : `
      <div class="craft-subfilter-bar">
        <span class="craft-filter-hint">${
          activeTier === 'smelt'
            ? 'Blast Furnace • Ore → Ingots'
            : 'Whetstones, Starlight Stones & Upgrade Scrolls'
        }</span>
        <div class="craft-subfilter-right">
          <button type="button" class="craft-chip${modalUiState.craftingOnlyCraftable ? ' active' : ''}" id="btn-craftable-only">Can Craft${activeTierReady > 0 ? ` (${activeTierReady})` : ''}</button>
        </div>
      </div>
    `;

  const rowsHtml =
    filtered.length > 0
      ? filtered
          .map((e) => {
            const { rec } = e;
            const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
            const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
            const stationReq = getSmithingRecipeStationReq(rec);
            const qtySuffix = rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : '';
            const subLabel =
              rec.category === 'smelt'
                ? `Lv.${rec.reqLevel} • Ore → Bar`
                : activeTier === 'upgrades'
                  ? `Lv.${rec.reqLevel} • Upgrade`
                  : `Lv.${rec.reqLevel} • ${slotLabelMap[e.slot]}`;
            return renderCompactRecipeRow({
              recipeId: rec.id,
              outputTemplateId: rec.outputTemplateId,
              name: outTpl?.name ?? rec.outputTemplateId,
              qtySuffix,
              rarity,
              subLabel,
              reqLevel: rec.reqLevel,
              levelUnlocked: e.lvlUnlocked,
              stationOk: e.stationOk,
              stationShortBadge: stationReq.badge.replace('Requires ', ''),
              maxCraft: e.maxCraft,
              selected: selectedEval?.rec.id === rec.id,
              viewerClassId: player.classId
            });
          })
          .join('')
      : `<div class="craft-empty-pane">
           <p>No ${esc(activeTier)} recipes match your active filters.</p>
           <button type="button" class="btn-secondary btn-xs" id="btn-craft-reset-filters">Reset Filters</button>
         </div>`;

  let inspectorHtml = `<div class="craft-empty-pane"><p>Select a recipe on the left to inspect materials and craft.</p></div>`;
  if (selectedEval) {
    const { rec } = selectedEval;
    const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const stationReq = getSmithingRecipeStationReq(rec);
    const effSmithMs = computeStationCraftDurationMs(getSmithingRecipeDurationMs(rec), smithSk.level, rec.reqLevel);
    const durSec = (effSmithMs / 1000).toFixed(1).replace(/\.0$/, '');
    const discipline = getSmithingCraftDiscipline(rec.outputTemplateId, rec.category);
    const discLabel = disciplineLabelMap[discipline] ?? 'Forge';
    const ownedOut = outTpl?.stackable
      ? getConsumableQuantity(player, rec.outputTemplateId)
      : player.inventory.filter((i) => i.templateId === rec.outputTemplateId).length;
    const verb = rec.category === 'smelt' ? 'Smelt' : 'Forge';
    const qtySuffix = rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : '';
    const batchCap = outTpl?.stackable ? MAX_STATION_CRAFT_BATCH : 5;
    const batchMax = Math.min(batchCap, selectedEval.maxCraft);

    const metaPillsHtml = `
      ${outTpl ? renderItemClassBadge(outTpl, player) : ''}
      <span class="craft-meta-pill" style="color:${selectedEval.lvlUnlocked ? '#f472b6' : 'var(--ink-muted)'}">
        ${selectedEval.lvlUnlocked ? `Lv.${rec.reqLevel}` : `Req Lv.${rec.reqLevel}`}
      </span>
      <span class="craft-meta-pill">${durSec}s/ea • +${rec.xp} XP</span>
      <span class="craft-meta-pill ${selectedEval.stationOk ? 'is-ok' : 'is-warn'}">
        ${selectedEval.stationOk ? `${esc(discLabel)} ✓` : `Needs ${esc(stationReq.badge)}`}
      </span>
    `;

    const actionsHtml = `
      <div class="craft-action-row">
        <button type="button" class="btn-primary btn-xs" data-smith="${rec.id}:1" ${selectedEval.canSmith ? '' : 'disabled'}>${verb} 1</button>
        ${
          selectedEval.maxCraft >= 5 && batchCap >= 5
            ? `<button type="button" class="btn-secondary btn-xs" data-smith="${rec.id}:5" ${selectedEval.canSmith ? '' : 'disabled'}>×5</button>`
            : ''
        }
        ${
          selectedEval.maxCraft > 1 && batchMax !== 5
            ? `<button type="button" class="btn-secondary btn-xs" data-smith="${rec.id}:${batchMax}" ${selectedEval.canSmith ? '' : 'disabled'}>All (${batchMax})</button>`
            : ''
        }
      </div>
    `;

    inspectorHtml = renderCraftInspector({
      outputTemplateId: rec.outputTemplateId,
      name: outTpl?.name ?? rec.outputTemplateId,
      qtySuffix,
      rarity,
      ownedOut,
      viewerClassId: player.classId,
      metaPillsHtml,
      summary: rec.summary,
      warningText: !selectedEval.stationOk
        ? selectedEval.stationReason ?? `Visit ${stationReq.hint}`
        : undefined,
      ingredientsHtml: renderCraftIngredientChips(player, rec.ingredients),
      actionsHtml
    });
  }

  container.innerHTML = `
    <div class="craft-workbench is-smithing">
      ${headerHtml}
      <div class="craft-tier-tabs" role="tablist" aria-label="Smithing Material Tiers">${tierTabsHtml}</div>
      ${subFilterHtml}
      <div class="craft-bench-split">
        <div class="craft-bench-list">${rowsHtml}</div>
        <div class="craft-bench-inspector">${inspectorHtml}</div>
      </div>
    </div>
  `;

  const listEl = container.querySelector<HTMLElement>('.craft-bench-list');
  const tierBarEl = container.querySelector<HTMLElement>('.craft-tier-tabs');
  if (listEl) listEl.scrollTop = autoFocusedThisRender ? 0 : prevListScroll;
  if (tierBarEl) {
    if (autoFocusedThisRender) {
      const activeTabEl = tierBarEl.querySelector<HTMLElement>('.craft-tier-tab.active');
      activeTabEl?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    } else {
      tierBarEl.scrollLeft = prevTierScroll;
    }
  }

  container.querySelectorAll<HTMLButtonElement>('[data-smith-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTier = btn.dataset.smithTier as SmithingTierTab;
      if (nextTier !== modalUiState.smithingTierTab) {
        modalUiState.smithingTierTab = nextTier;
        modalUiState.smithingSlotFilter = 'all';
        modalUiState.smithingSelectedRecipeId = null;
        if (listEl) listEl.scrollTop = 0;
        renderSmithing(container, ctx);
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-smith-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.smithingSlotFilter = (btn.dataset.smithSlot as SmithingSlotFilter) ?? 'all';
      if (listEl) listEl.scrollTop = 0;
      renderSmithing(container, ctx);
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-smith-my-class')?.addEventListener('click', () => {
    modalUiState.smithingMyClassOnly = !modalUiState.smithingMyClassOnly;
    renderSmithing(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-craftable-only')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = !modalUiState.craftingOnlyCraftable;
    renderSmithing(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-craft-reset-filters')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = false;
    modalUiState.smithingMyClassOnly = false;
    modalUiState.smithingSlotFilter = 'all';
    renderSmithing(container, ctx);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-select-recipe]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.smithingSelectedRecipeId = btn.dataset.selectRecipe ?? null;
      renderSmithing(container, ctx);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-smith]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [recipeId, countStr] = btn.dataset.smith!.split(':');
      ctx.send({ type: 'smith_recipe', recipeId, count: Number(countStr) || 1 });
      ctx.onClose();
    });
  });
}

export function renderHerblore(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const herbSk = player.skills.herblore ?? { level: 1, xp: 0, xpToNext: 55 };
  const [slotQ, slotE] = getQuickConsumableSlots(player);

  const prevListScroll = container.querySelector<HTMLElement>('.craft-bench-list')?.scrollTop ?? 0;

  if (modalUiState.herbloreAutoFocusPending) {
    modalUiState.herbloreSelectedRecipeId = chooseSmartHerbloreRecipeId(player);
    modalUiState.herbloreCategoryFilter = 'all';
    modalUiState.herbloreAutoFocusPending = false;
  }

  const sortedAll = sortGenericRecipes(
    HERBLORE_RECIPES,
    (rec) => herbSk.level >= rec.reqLevel,
    (rec) => getRecipeMaxCraftable(player, rec.ingredients),
    (rec) => rec.reqLevel
  );

  const activeCat: HerbloreCategoryFilter = modalUiState.herbloreCategoryFilter;
  const readyCount = sortedAll.filter(
    (rec) => herbSk.level >= rec.reqLevel && getRecipeMaxCraftable(player, rec.ingredients) >= 1
  ).length;

  const visible = sortedAll.filter((rec) => {
    if (activeCat !== 'all' && classifyHerbloreRecipe(rec) !== activeCat) return false;
    if (modalUiState.craftingOnlyCraftable) {
      if (herbSk.level < rec.reqLevel || getRecipeMaxCraftable(player, rec.ingredients) < 1) return false;
    }
    return true;
  });

  const selectedRec = visible.find((r) => r.id === modalUiState.herbloreSelectedRecipeId) ?? visible[0] ?? null;
  modalUiState.herbloreSelectedRecipeId = selectedRec?.id ?? null;

  const headerHtml = renderCompactStationBar({
    iconKey: 'node_cauldron',
    stationName: ctx.herbloreCauldronName || 'Alchemy Cauldron',
    stationColor: '#4ade80',
    tierTooltip: 'Forage wild herbs across Valenhold, Meadows, Mirrorlake, Dunes & Frostpeak to brew timed Elixirs.',
    skillLabel: 'Herblore',
    skillLevel: herbSk.level,
    skillXp: herbSk.xp,
    skillXpToNext: herbSk.xpToNext,
    xpBarColor: '#4ade80'
  });

  const catLabels: Record<Exclude<HerbloreCategoryFilter, 'all'>, string> = {
    combat: 'Combat',
    skilling: 'Skilling',
    recovery: 'Recovery'
  };

  const rowsHtml =
    visible.length > 0
      ? visible
          .map((rec) => {
            const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
            const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
            const cat = classifyHerbloreRecipe(rec);
            return renderCompactRecipeRow({
              recipeId: rec.id,
              outputTemplateId: rec.outputTemplateId,
              name: outTpl?.name ?? rec.outputTemplateId,
              rarity,
              subLabel: `Lv.${rec.reqLevel} • ${catLabels[cat]}`,
              reqLevel: rec.reqLevel,
              levelUnlocked: herbSk.level >= rec.reqLevel,
              stationOk: true,
              maxCraft: getRecipeMaxCraftable(player, rec.ingredients),
              selected: selectedRec?.id === rec.id
            });
          })
          .join('')
      : `<div class="craft-empty-pane">
           <p>No elixirs match your current filter.</p>
           <button type="button" class="btn-secondary btn-xs" id="btn-craft-reset-filters">Show All Formulas</button>
         </div>`;

  let inspectorHtml = `<div class="craft-empty-pane"><p>Select a formula on the left to inspect herbs and brew.</p></div>`;
  if (selectedRec) {
    const outTpl = ITEM_TEMPLATES[selectedRec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const unlocked = herbSk.level >= selectedRec.reqLevel;
    const maxCraft = getRecipeMaxCraftable(player, selectedRec.ingredients);
    const ownedOut = getConsumableQuantity(player, selectedRec.outputTemplateId);
    const canBrew = unlocked && maxCraft >= 1;
    const outRole = outTpl?.kind === 'consumable' ? getConsumableQuickSlotRole(selectedRec.outputTemplateId) : null;
    const isBoundQ = outRole === 'food_hp' && slotQ === selectedRec.outputTemplateId;
    const isBoundE = outRole === 'mp_potion' && slotE === selectedRec.outputTemplateId;
    const effBrewMs = computeStationCraftDurationMs(getHerbloreRecipeDurationMs(selectedRec), herbSk.level, selectedRec.reqLevel);
    const brewSec = (effBrewMs / 1000).toFixed(1).replace(/\.0$/, '');
    const batchMax = Math.min(MAX_STATION_CRAFT_BATCH, maxCraft);

    const metaPillsHtml = `
      <span class="craft-meta-pill" style="color:${unlocked ? '#4ade80' : 'var(--ink-muted)'}">
        ${unlocked ? `Lv.${selectedRec.reqLevel}` : `Req Lv.${selectedRec.reqLevel}`}
      </span>
      <span class="craft-meta-pill">${brewSec}s/ea • +${selectedRec.xp} XP</span>
      ${
        outRole === 'mp_potion'
          ? '<span class="craft-meta-pill" style="color:#93c5fd;">MP Quickslot (E)</span>'
          : outRole === 'food_hp'
            ? '<span class="craft-meta-pill" style="color:#fca5a5;">HP Quickslot (Q)</span>'
            : '<span class="craft-meta-pill" style="color:#86efac;">Drink from Bag</span>'
      }
    `;

    const bindRowHtml =
      outRole === 'mp_potion' && (ownedOut > 0 || isBoundE)
        ? `<div class="craft-bind-row">
             <button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundE ? ' is-bound' : ''}" data-craft-bind="1:${selectedRec.outputTemplateId}">${isBoundE ? 'Unbind (E)' : 'Bind MP (E)'}</button>
           </div>`
        : outRole === 'food_hp' && (ownedOut > 0 || isBoundQ)
          ? `<div class="craft-bind-row">
               <button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-craft-bind="0:${selectedRec.outputTemplateId}">${isBoundQ ? 'Unbind (Q)' : 'Bind Food/HP (Q)'}</button>
             </div>`
          : '';

    const actionsHtml = `
      <div class="craft-action-row">
        <button type="button" class="btn-primary btn-xs" data-brew="${selectedRec.id}:1" ${canBrew ? '' : 'disabled'}>Brew 1</button>
        ${
          maxCraft >= 5
            ? `<button type="button" class="btn-secondary btn-xs" data-brew="${selectedRec.id}:5" ${canBrew ? '' : 'disabled'}>×5</button>`
            : ''
        }
        ${
          maxCraft > 1 && batchMax !== 5
            ? `<button type="button" class="btn-secondary btn-xs" data-brew="${selectedRec.id}:${batchMax}" ${canBrew ? '' : 'disabled'}>All (${batchMax})</button>`
            : ''
        }
      </div>
      ${bindRowHtml}
    `;

    inspectorHtml = renderCraftInspector({
      outputTemplateId: selectedRec.outputTemplateId,
      name: outTpl?.name ?? selectedRec.outputTemplateId,
      rarity,
      ownedOut,
      metaPillsHtml,
      summary: selectedRec.summary,
      ingredientsHtml: renderCraftIngredientChips(player, selectedRec.ingredients),
      actionsHtml
    });
  }

  container.innerHTML = `
    <div class="craft-workbench">
      ${headerHtml}
      <div class="craft-subfilter-bar">
        <div class="craft-subfilter-left">
          <button type="button" class="craft-chip${activeCat === 'all' ? ' active' : ''}" data-herb-cat="all">All</button>
          <button type="button" class="craft-chip${activeCat === 'combat' ? ' active' : ''}" data-herb-cat="combat">Combat</button>
          <button type="button" class="craft-chip${activeCat === 'skilling' ? ' active' : ''}" data-herb-cat="skilling">Skilling</button>
          <button type="button" class="craft-chip${activeCat === 'recovery' ? ' active' : ''}" data-herb-cat="recovery">Recovery</button>
        </div>
        <div class="craft-subfilter-right">
          <button type="button" class="craft-chip${modalUiState.craftingOnlyCraftable ? ' active' : ''}" id="btn-craftable-only">Can Brew${readyCount > 0 ? ` (${readyCount})` : ''}</button>
        </div>
      </div>
      <div class="craft-bench-split">
        <div class="craft-bench-list">${rowsHtml}</div>
        <div class="craft-bench-inspector">${inspectorHtml}</div>
      </div>
    </div>
  `;

  const listEl = container.querySelector<HTMLElement>('.craft-bench-list');
  if (listEl) listEl.scrollTop = prevListScroll;

  container.querySelectorAll<HTMLButtonElement>('[data-herb-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.herbloreCategoryFilter = (btn.dataset.herbCat as HerbloreCategoryFilter) ?? 'all';
      if (listEl) listEl.scrollTop = 0;
      renderHerblore(container, ctx);
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-craftable-only')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = !modalUiState.craftingOnlyCraftable;
    renderHerblore(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-craft-reset-filters')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = false;
    modalUiState.herbloreCategoryFilter = 'all';
    renderHerblore(container, ctx);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-select-recipe]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.herbloreSelectedRecipeId = btn.dataset.selectRecipe ?? null;
      renderHerblore(container, ctx);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-brew]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [recipeId, countStr] = btn.dataset.brew!.split(':');
      ctx.send({ type: 'brew_elixir', recipeId, count: Number(countStr) || 1 });
      ctx.onClose();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-craft-bind]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [slotStr, tplId] = btn.dataset.craftBind!.split(':');
      const idx = Number(slotStr);
      if (idx === 0 || idx === 1) {
        const next = toggleQuickConsumableSlot(getQuickConsumableSlots(player), idx, tplId);
        ctx.send({ type: 'set_quick_consumables', slots: next });
      }
    });
  });
}

export function renderRunecrafting(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const rcSk = player.skills.runecrafting ?? { level: 1, xp: 0, xpToNext: 55 };

  const prevListScroll = container.querySelector<HTMLElement>('.craft-bench-list')?.scrollTop ?? 0;

  if (modalUiState.runecraftingAutoFocusPending) {
    modalUiState.runecraftingSelectedRecipeId = chooseSmartRunecraftingRecipeId(player);
    modalUiState.runecraftingAutoFocusPending = false;
  }

  const sortedAll = sortGenericRecipes(
    RUNECRAFTING_RECIPES,
    (rec) => rcSk.level >= rec.reqLevel,
    (rec) => getRecipeMaxCraftable(player, rec.ingredients),
    (rec) => rec.reqLevel
  );

  const readyCount = sortedAll.filter(
    (rec) => rcSk.level >= rec.reqLevel && getRecipeMaxCraftable(player, rec.ingredients) >= 1
  ).length;

  const catFilter = modalUiState.runecraftingCategoryFilter;
  const byCat =
    catFilter === 'all' ? sortedAll : sortedAll.filter((rec) => classifyRunecraftingRecipe(rec) === catFilter);

  const visible = modalUiState.craftingOnlyCraftable
    ? byCat.filter((rec) => rcSk.level >= rec.reqLevel && getRecipeMaxCraftable(player, rec.ingredients) >= 1)
    : byCat;

  const selectedRec = visible.find((r) => r.id === modalUiState.runecraftingSelectedRecipeId) ?? visible[0] ?? null;
  modalUiState.runecraftingSelectedRecipeId = selectedRec?.id ?? null;

  const headerHtml = renderCompactStationBar({
    iconKey: 'node_rune',
    stationName: ctx.runecraftingAltarName || 'Arcane Altar',
    stationColor: '#c4b5fd',
    tierTooltip: 'Siphon Rune Essence Monoliths across Ironpeak, Ruins, Dunes, Frostpeak & Caldera to enchant Arcane Sigils, Staves, Tomes & Wards.',
    skillLabel: 'Enchant',
    skillLevel: rcSk.level,
    skillXp: rcSk.xp,
    skillXpToNext: rcSk.xpToNext,
    xpBarColor: '#a78bfa'
  });

  const rcTabs: Array<{ id: RunecraftingCategoryFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'spell_runes', label: 'Arcane Sigils' },
    { id: 'staves', label: 'Staves & Tomes' },
    { id: 'wards', label: 'Wards & Scrolls' }
  ];
  const catChipsHtml = rcTabs
    .map((t) => {
      const count =
        t.id === 'all'
          ? sortedAll.length
          : sortedAll.filter((r) => classifyRunecraftingRecipe(r) === t.id).length;
      return `<button type="button" class="craft-chip${catFilter === t.id ? ' active' : ''}" data-rc-cat="${t.id}">${t.label} (${count})</button>`;
    })
    .join('');

  const rowsHtml =
    visible.length > 0
      ? visible
          .map((rec) => {
            const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
            const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
            const qtySuffix = rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : '';
            return renderCompactRecipeRow({
              recipeId: rec.id,
              outputTemplateId: rec.outputTemplateId,
              name: outTpl?.name ?? rec.outputTemplateId,
              qtySuffix,
              rarity,
              subLabel: `Lv.${rec.reqLevel} • +${rec.xp} XP`,
              reqLevel: rec.reqLevel,
              levelUnlocked: rcSk.level >= rec.reqLevel,
              stationOk: true,
              maxCraft: getRecipeMaxCraftable(player, rec.ingredients),
              selected: selectedRec?.id === rec.id,
              viewerClassId: player.classId
            });
          })
          .join('')
      : `<div class="craft-empty-pane">
           <p>No enchantments or sigils match this filter with your current materials.</p>
           <button type="button" class="btn-secondary btn-xs" id="btn-craft-reset-filters">Show All Enchantments</button>
         </div>`;

  let inspectorHtml = `<div class="craft-empty-pane"><p>Select a recipe on the left to inspect essence and enchant.</p></div>`;
  if (selectedRec) {
    const outTpl = ITEM_TEMPLATES[selectedRec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const unlocked = rcSk.level >= selectedRec.reqLevel;
    const maxCraft = getRecipeMaxCraftable(player, selectedRec.ingredients);
    const ownedOut = getConsumableQuantity(player, selectedRec.outputTemplateId);
    const canCraft = unlocked && maxCraft >= 1;
    const qtySuffix = selectedRec.outputQuantity && selectedRec.outputQuantity > 1 ? ` ×${selectedRec.outputQuantity}` : '';
    const effRcMs = computeStationCraftDurationMs(
      getRunecraftingRecipeDurationMs(selectedRec),
      rcSk.level,
      selectedRec.reqLevel
    );
    const rcSec = (effRcMs / 1000).toFixed(1).replace(/\.0$/, '');
    const batchMax = Math.min(MAX_STATION_CRAFT_BATCH, maxCraft);
    const statsText = outTpl?.kind === 'equipment' && outTpl.baseStats ? formatStats(outTpl.baseStats) : '';
    const roleTag = outTpl?.isSpellRune
      ? 'Arcane Sigil'
      : outTpl?.kind === 'equipment' && outTpl.slot
        ? SLOT_LABELS[outTpl.slot]
        : 'Use from Bag';
    const clsMeta = outTpl ? getItemClassBadgeMeta(outTpl) : null;

    const metaPillsHtml = `
      <span class="craft-meta-pill" style="color:${unlocked ? '#c084fc' : 'var(--ink-muted)'}">
        ${unlocked ? `Lv.${selectedRec.reqLevel}` : `Req Lv.${selectedRec.reqLevel}`}
      </span>
      <span class="craft-meta-pill">${rcSec}s/ea • +${selectedRec.xp} XP</span>
      <span class="craft-meta-pill" style="color:#c4b5fd;">${esc(roleTag)}</span>
      ${outTpl?.kind === 'equipment' ? renderItemClassBadge(outTpl, player) : ''}
    `;

    const actionsHtml = `
      <div class="craft-action-row">
        <button type="button" class="btn-primary btn-xs" data-craft-rune="${selectedRec.id}:1" ${canCraft ? '' : 'disabled'}>Enchant 1</button>
        ${
          maxCraft >= 5
            ? `<button type="button" class="btn-secondary btn-xs" data-craft-rune="${selectedRec.id}:5" ${canCraft ? '' : 'disabled'}>×5</button>`
            : ''
        }
        ${
          maxCraft > 1 && batchMax !== 5
            ? `<button type="button" class="btn-secondary btn-xs" data-craft-rune="${selectedRec.id}:${batchMax}" ${canCraft ? '' : 'disabled'}>All (${batchMax})</button>`
            : ''
        }
      </div>
    `;

    inspectorHtml = renderCraftInspector({
      outputTemplateId: selectedRec.outputTemplateId,
      name: outTpl?.name ?? selectedRec.outputTemplateId,
      qtySuffix,
      rarity,
      ownedOut,
      viewerClassId: player.classId,
      metaPillsHtml,
      summary: statsText ? `${statsText} — ${selectedRec.summary}` : selectedRec.summary,
      ingredientsHtml: renderCraftIngredientChips(player, selectedRec.ingredients),
      actionsHtml
    });
  }

  container.innerHTML = `
    <div class="craft-workbench">
      ${headerHtml}
      <div class="craft-subfilter-bar">
        <div class="craft-subfilter-left">${catChipsHtml}</div>
        <div class="craft-subfilter-right">
          <button type="button" class="craft-chip${modalUiState.craftingOnlyCraftable ? ' active' : ''}" id="btn-craftable-only">Can Enchant${readyCount > 0 ? ` (${readyCount})` : ''}</button>
        </div>
      </div>
      <div class="craft-bench-split">
        <div class="craft-bench-list">${rowsHtml}</div>
        <div class="craft-bench-inspector">${inspectorHtml}</div>
      </div>
    </div>
  `;

  const listEl = container.querySelector<HTMLElement>('.craft-bench-list');
  if (listEl) listEl.scrollTop = prevListScroll;

  container.querySelectorAll<HTMLButtonElement>('[data-rc-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.runecraftingCategoryFilter = (btn.dataset.rcCat as RunecraftingCategoryFilter) ?? 'all';
      renderRunecrafting(container, ctx);
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-craftable-only')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = !modalUiState.craftingOnlyCraftable;
    renderRunecrafting(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-craft-reset-filters')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = false;
    modalUiState.runecraftingCategoryFilter = 'all';
    renderRunecrafting(container, ctx);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-select-recipe]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.runecraftingSelectedRecipeId = btn.dataset.selectRecipe ?? null;
      renderRunecrafting(container, ctx);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-craft-rune]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [recipeId, countStr] = btn.dataset.craftRune!.split(':');
      ctx.send({ type: 'craft_rune', recipeId, count: Number(countStr) || 1 });
      ctx.onClose();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-craft-bind]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [slotStr, tplId] = btn.dataset.craftBind!.split(':');
      const idx = Number(slotStr);
      if (idx === 0 || idx === 1) {
        const next = toggleQuickConsumableSlot(getQuickConsumableSlots(player), idx, tplId);
        ctx.send({ type: 'set_quick_consumables', slots: next });
      }
    });
  });
}

export function renderFletching(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const flSk = player.skills.fletching ?? { level: 1, xp: 0, xpToNext: 55 };

  const prevListScroll = container.querySelector<HTMLElement>('.craft-bench-list')?.scrollTop ?? 0;

  if (modalUiState.fletchingAutoFocusPending) {
    modalUiState.fletchingSelectedRecipeId = chooseSmartFletchingRecipeId(player);
    modalUiState.fletchingAutoFocusPending = false;
  }

  const sortedAll = sortGenericRecipes(
    FLETCHING_RECIPES,
    (rec) => flSk.level >= rec.reqLevel,
    (rec) => getRecipeMaxCraftable(player, rec.ingredients),
    (rec) => rec.reqLevel
  );

  const readyCount = sortedAll.filter(
    (rec) => flSk.level >= rec.reqLevel && getRecipeMaxCraftable(player, rec.ingredients) >= 1
  ).length;

  const catFilter = modalUiState.fletchingCategoryFilter;
  const byCat =
    catFilter === 'all' ? sortedAll : sortedAll.filter((rec) => classifyFletchingRecipe(rec) === catFilter);

  const visible = modalUiState.craftingOnlyCraftable
    ? byCat.filter((rec) => flSk.level >= rec.reqLevel && getRecipeMaxCraftable(player, rec.ingredients) >= 1)
    : byCat;

  const selectedRec = visible.find((r) => r.id === modalUiState.fletchingSelectedRecipeId) ?? visible[0] ?? null;
  modalUiState.fletchingSelectedRecipeId = selectedRec?.id ?? null;

  const headerHtml = renderCompactStationBar({
    iconKey: 'node_fletch',
    stationName: ctx.fletchingBenchName || 'Fletching Bench',
    stationColor: '#5eead4',
    tierTooltip: 'Carve timber logs into Arrow Shafts, feathered Arrows, Bows, Quivers, Carved Staff Blanks, Hardwood Shields & War-Grips.',
    skillLabel: 'Fletching',
    skillLevel: flSk.level,
    skillXp: flSk.xp,
    skillXpToNext: flSk.xpToNext,
    xpBarColor: '#2dd4bf'
  });

  const tabs: Array<{ id: FletchingCategoryFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'arrows', label: 'Arrows' },
    { id: 'bows', label: 'Bows' },
    { id: 'quivers', label: 'Quivers' },
    { id: 'staves', label: 'Staves' },
    { id: 'gear', label: 'Shields & Tools' }
  ];
  const catChipsHtml = tabs
    .map((t) => {
      const count =
        t.id === 'all'
          ? sortedAll.length
          : sortedAll.filter((r) => classifyFletchingRecipe(r) === t.id).length;
      return `<button type="button" class="craft-chip${catFilter === t.id ? ' active' : ''}" data-fl-cat="${t.id}">${t.label} (${count})</button>`;
    })
    .join('');

  const rowsHtml =
    visible.length > 0
      ? visible
          .map((rec) => {
            const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
            const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
            const qtySuffix = rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : '';
            return renderCompactRecipeRow({
              recipeId: rec.id,
              outputTemplateId: rec.outputTemplateId,
              name: outTpl?.name ?? rec.outputTemplateId,
              qtySuffix,
              rarity,
              subLabel: `Lv.${rec.reqLevel} • +${rec.xp} XP`,
              reqLevel: rec.reqLevel,
              levelUnlocked: flSk.level >= rec.reqLevel,
              stationOk: true,
              maxCraft: getRecipeMaxCraftable(player, rec.ingredients),
              selected: selectedRec?.id === rec.id,
              viewerClassId: player.classId
            });
          })
          .join('')
      : `<div class="craft-empty-pane">
           <p>No fletching recipes match this filter with your current timber &amp; materials.</p>
           <button type="button" class="btn-secondary btn-xs" id="btn-craft-reset-filters">Show All Recipes</button>
         </div>`;

  let inspectorHtml = `<div class="craft-empty-pane"><p>Select a recipe on the left to inspect timber and fletch.</p></div>`;
  if (selectedRec) {
    const outTpl = ITEM_TEMPLATES[selectedRec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const unlocked = flSk.level >= selectedRec.reqLevel;
    const maxCraft = getRecipeMaxCraftable(player, selectedRec.ingredients);
    const ownedOut = getConsumableQuantity(player, selectedRec.outputTemplateId);
    const canCraft = unlocked && maxCraft >= 1;
    const qtySuffix = selectedRec.outputQuantity && selectedRec.outputQuantity > 1 ? ` ×${selectedRec.outputQuantity}` : '';
    const effMs = computeStationCraftDurationMs(
      getFletchingRecipeDurationMs(selectedRec),
      flSk.level,
      selectedRec.reqLevel
    );
    const sec = (effMs / 1000).toFixed(1).replace(/\.0$/, '');
    const batchMax = Math.min(MAX_STATION_CRAFT_BATCH, maxCraft);
    const statsText = outTpl?.kind === 'equipment' && outTpl.baseStats ? formatStats(outTpl.baseStats) : '';
    const slotTag = outTpl?.slot ? SLOT_LABELS[outTpl.slot] : outTpl?.kind === 'tool' ? 'Skilling Tool' : 'Component';
    const clsMeta = outTpl ? getItemClassBadgeMeta(outTpl) : null;

    const metaPillsHtml = `
      <span class="craft-meta-pill" style="color:${unlocked ? '#5eead4' : 'var(--ink-muted)'}">
        ${unlocked ? `Lv.${selectedRec.reqLevel}` : `Req Lv.${selectedRec.reqLevel}`}
      </span>
      <span class="craft-meta-pill">${sec}s/ea • +${selectedRec.xp} XP</span>
      <span class="craft-meta-pill" style="color:#5eead4;">${esc(slotTag)}</span>
      ${outTpl?.kind === 'equipment' ? renderItemClassBadge(outTpl, player) : ''}
    `;

    const actionsHtml = `
      <div class="craft-action-row">
        <button type="button" class="btn-primary btn-xs" data-fletch-rec="${selectedRec.id}:1" ${canCraft ? '' : 'disabled'}>Fletch 1</button>
        ${
          maxCraft >= 5
            ? `<button type="button" class="btn-secondary btn-xs" data-fletch-rec="${selectedRec.id}:5" ${canCraft ? '' : 'disabled'}>×5</button>`
            : ''
        }
        ${
          maxCraft > 1 && batchMax !== 5
            ? `<button type="button" class="btn-secondary btn-xs" data-fletch-rec="${selectedRec.id}:${batchMax}" ${canCraft ? '' : 'disabled'}>All (${batchMax})</button>`
            : ''
        }
      </div>
    `;

    inspectorHtml = renderCraftInspector({
      outputTemplateId: selectedRec.outputTemplateId,
      name: outTpl?.name ?? selectedRec.outputTemplateId,
      qtySuffix,
      rarity,
      ownedOut,
      viewerClassId: player.classId,
      metaPillsHtml,
      summary: statsText ? `${statsText} — ${selectedRec.summary}` : selectedRec.summary,
      ingredientsHtml: renderCraftIngredientChips(player, selectedRec.ingredients),
      actionsHtml
    });
  }

  container.innerHTML = `
    <div class="craft-workbench">
      ${headerHtml}
      <div class="craft-subfilter-bar">
        <div class="craft-subfilter-left">${catChipsHtml}</div>
        <div class="craft-subfilter-right">
          <button type="button" class="craft-chip${modalUiState.craftingOnlyCraftable ? ' active' : ''}" id="btn-craftable-only">Can Fletch${readyCount > 0 ? ` (${readyCount})` : ''}</button>
        </div>
      </div>
      <div class="craft-bench-split">
        <div class="craft-bench-list">${rowsHtml}</div>
        <div class="craft-bench-inspector">${inspectorHtml}</div>
      </div>
    </div>
  `;

  const listEl = container.querySelector<HTMLElement>('.craft-bench-list');
  if (listEl) listEl.scrollTop = prevListScroll;

  container.querySelectorAll<HTMLButtonElement>('[data-fl-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.fletchingCategoryFilter = (btn.dataset.flCat as FletchingCategoryFilter) ?? 'all';
      renderFletching(container, ctx);
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-craftable-only')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = !modalUiState.craftingOnlyCraftable;
    renderFletching(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-craft-reset-filters')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = false;
    modalUiState.fletchingCategoryFilter = 'all';
    renderFletching(container, ctx);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-select-recipe]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.fletchingSelectedRecipeId = btn.dataset.selectRecipe ?? null;
      renderFletching(container, ctx);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-fletch-rec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [recipeId, countStr] = btn.dataset.fletchRec!.split(':');
      ctx.send({ type: 'fletch_recipe', recipeId, count: Number(countStr) || 1 });
      ctx.onClose();
    });
  });
}

export function renderCrafting(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const crSk = player.skills.crafting ?? { level: 1, xp: 0, xpToNext: 55 };

  const prevListScroll = container.querySelector<HTMLElement>('.craft-bench-list')?.scrollTop ?? 0;

  if (modalUiState.craftingAutoFocusPending) {
    modalUiState.craftingSelectedRecipeId = chooseSmartCraftingRecipeId(player);
    modalUiState.craftingAutoFocusPending = false;
  }

  const sortedAll = sortGenericRecipes(
    CRAFTING_RECIPES,
    (rec) => crSk.level >= rec.reqLevel,
    (rec) => getRecipeMaxCraftable(player, rec.ingredients),
    (rec) => rec.reqLevel
  );

  const readyCount = sortedAll.filter(
    (rec) => crSk.level >= rec.reqLevel && getRecipeMaxCraftable(player, rec.ingredients) >= 1
  ).length;

  const catFilter = modalUiState.craftingCategoryFilter;
  const byCat =
    catFilter === 'all' ? sortedAll : sortedAll.filter((rec) => classifyCraftingRecipe(rec) === catFilter);

  const visible = modalUiState.craftingOnlyCraftable
    ? byCat.filter((rec) => crSk.level >= rec.reqLevel && getRecipeMaxCraftable(player, rec.ingredients) >= 1)
    : byCat;

  const selectedRec = visible.find((r) => r.id === modalUiState.craftingSelectedRecipeId) ?? visible[0] ?? null;
  modalUiState.craftingSelectedRecipeId = selectedRec?.id ?? null;

  const crMilestone = getSkillMilestoneSummary('crafting', crSk.level);
  const headerHtml = renderCompactStationBar({
    iconKey: 'node_craft',
    stationName: ctx.craftingBenchName || 'Jeweler & Crafting Bench',
    stationColor: '#fcd34d',
    bonusBadge: crMilestone?.current ? crMilestone.current.label : undefined,
    tierTooltip: 'Cut raw Mining gems into Rings & Necklaces usable by every class, plus stitch Ranger leather & weave Wizard robes.',
    skillLabel: 'Crafting',
    skillLevel: crSk.level,
    skillXp: crSk.xp,
    skillXpToNext: crSk.xpToNext,
    xpBarColor: '#fbbf24'
  });

  const tabs: Array<{ id: CraftingCategoryFilter; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'gems', label: 'Cut Gems' },
    { id: 'jewelry', label: 'Rings & Amulets' },
    { id: 'leather', label: 'Leather' },
    { id: 'robes', label: 'Robes & Cloaks' }
  ];
  const catChipsHtml = tabs
    .map((t) => {
      const count =
        t.id === 'all'
          ? sortedAll.length
          : sortedAll.filter((r) => classifyCraftingRecipe(r) === t.id).length;
      return `<button type="button" class="craft-chip${catFilter === t.id ? ' active' : ''}" data-cr-cat="${t.id}">${t.label} (${count})</button>`;
    })
    .join('');

  const rowsHtml =
    visible.length > 0
      ? visible
          .map((rec) => {
            const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
            const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
            const qtySuffix = rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : '';
            return renderCompactRecipeRow({
              recipeId: rec.id,
              outputTemplateId: rec.outputTemplateId,
              name: outTpl?.name ?? rec.outputTemplateId,
              qtySuffix,
              rarity,
              subLabel: `Lv.${rec.reqLevel} • +${rec.xp} XP`,
              reqLevel: rec.reqLevel,
              levelUnlocked: crSk.level >= rec.reqLevel,
              stationOk: true,
              maxCraft: getRecipeMaxCraftable(player, rec.ingredients),
              selected: selectedRec?.id === rec.id,
              viewerClassId: player.classId
            });
          })
          .join('')
      : `<div class="craft-empty-pane">
           <p>No crafting recipes match this filter with your current gems, hides, or bars.</p>
           <button type="button" class="btn-secondary btn-xs" id="btn-craft-reset-filters">Show All Recipes</button>
         </div>`;

  let inspectorHtml = `<div class="craft-empty-pane"><p>Select a gem, ring, necklace, leather, or robe on the left to inspect and craft.</p></div>`;
  if (selectedRec) {
    const outTpl = ITEM_TEMPLATES[selectedRec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const unlocked = crSk.level >= selectedRec.reqLevel;
    const maxCraft = getRecipeMaxCraftable(player, selectedRec.ingredients);
    const ownedOut = getConsumableQuantity(player, selectedRec.outputTemplateId);
    const canCraft = unlocked && maxCraft >= 1;
    const qtySuffix = selectedRec.outputQuantity && selectedRec.outputQuantity > 1 ? ` ×${selectedRec.outputQuantity}` : '';
    const effMs = computeStationCraftDurationMs(
      getCraftingRecipeDurationMs(selectedRec),
      crSk.level,
      selectedRec.reqLevel
    );
    const sec = (effMs / 1000).toFixed(1).replace(/\.0$/, '');
    const batchMax = Math.min(MAX_STATION_CRAFT_BATCH, maxCraft);
    const statsText = outTpl?.kind === 'equipment' && outTpl.baseStats ? formatStats(outTpl.baseStats) : '';
    const slotTag = outTpl?.slot ? SLOT_LABELS[outTpl.slot] : 'Cut Gem';
    const clsMeta = outTpl ? getItemClassBadgeMeta(outTpl) : null;

    const metaPillsHtml = `
      <span class="craft-meta-pill" style="color:${unlocked ? '#fcd34d' : 'var(--ink-muted)'}">
        ${unlocked ? `Lv.${selectedRec.reqLevel}` : `Req Lv.${selectedRec.reqLevel}`}
      </span>
      <span class="craft-meta-pill">${sec}s/ea • +${selectedRec.xp} XP</span>
      <span class="craft-meta-pill" style="color:#fcd34d;">${esc(slotTag)}</span>
      ${outTpl?.kind === 'equipment' ? renderItemClassBadge(outTpl, player) : ''}
    `;

    const actionsHtml = `
      <div class="craft-action-row">
        <button type="button" class="btn-primary btn-xs" data-craft-item-rec="${selectedRec.id}:1" ${canCraft ? '' : 'disabled'}>Craft 1</button>
        ${
          maxCraft >= 5
            ? `<button type="button" class="btn-secondary btn-xs" data-craft-item-rec="${selectedRec.id}:5" ${canCraft ? '' : 'disabled'}>×5</button>`
            : ''
        }
        ${
          maxCraft > 1 && batchMax !== 5
            ? `<button type="button" class="btn-secondary btn-xs" data-craft-item-rec="${selectedRec.id}:${batchMax}" ${canCraft ? '' : 'disabled'}>All (${batchMax})</button>`
            : ''
        }
      </div>
    `;

    inspectorHtml = renderCraftInspector({
      outputTemplateId: selectedRec.outputTemplateId,
      name: outTpl?.name ?? selectedRec.outputTemplateId,
      qtySuffix,
      rarity,
      ownedOut,
      viewerClassId: player.classId,
      metaPillsHtml,
      summary: statsText ? `${statsText} — ${selectedRec.summary}` : selectedRec.summary,
      ingredientsHtml: renderCraftIngredientChips(player, selectedRec.ingredients),
      actionsHtml
    });
  }

  container.innerHTML = `
    <div class="craft-workbench">
      ${headerHtml}
      <div class="craft-subfilter-bar">
        <div class="craft-subfilter-left">${catChipsHtml}</div>
        <div class="craft-subfilter-right">
          <button type="button" class="craft-chip${modalUiState.craftingOnlyCraftable ? ' active' : ''}" id="btn-craftable-only">Can Craft${readyCount > 0 ? ` (${readyCount})` : ''}</button>
        </div>
      </div>
      <div class="craft-bench-split">
        <div class="craft-bench-list">${rowsHtml}</div>
        <div class="craft-bench-inspector">${inspectorHtml}</div>
      </div>
    </div>
  `;

  const listEl = container.querySelector<HTMLElement>('.craft-bench-list');
  if (listEl) listEl.scrollTop = prevListScroll;

  container.querySelectorAll<HTMLButtonElement>('[data-cr-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.craftingCategoryFilter = (btn.dataset.crCat as CraftingCategoryFilter) ?? 'all';
      renderCrafting(container, ctx);
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-craftable-only')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = !modalUiState.craftingOnlyCraftable;
    renderCrafting(container, ctx);
  });

  container.querySelector<HTMLButtonElement>('#btn-craft-reset-filters')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = false;
    modalUiState.craftingCategoryFilter = 'all';
    renderCrafting(container, ctx);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-select-recipe]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.craftingSelectedRecipeId = btn.dataset.selectRecipe ?? null;
      renderCrafting(container, ctx);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-craft-item-rec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [recipeId, countStr] = btn.dataset.craftItemRec!.split(':');
      ctx.send({ type: 'craft_item_recipe', recipeId, count: Number(countStr) || 1 });
      ctx.onClose();
    });
  });
}

function formatShortTimer(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return mins > 0 ? `${mins}m ${String(secs).padStart(2, '0')}s` : `${secs}s`;
}

export function renderFarming(container: HTMLElement, ctx: ModalContext): void {
  const { player, serverNow } = ctx;
  const plotId = ctx.farmingPlotId || 'farm_valenhold_garden';
  const plotDef = FARM_PLOT_CATALOG[plotId];
  const plotName = ctx.farmingPlotName || plotDef?.name || 'Homestead Farm Plot';
  const farmSk = player.skills.farming ?? { level: 1, xp: 0, xpToNext: 55 };
  const farmPct = farmSk.xpToNext > 0 ? Math.min(100, Math.round((farmSk.xp / farmSk.xpToNext) * 100)) : 100;
  const milestone = getSkillMilestoneSummary('farming', farmSk.level);
  const plots = player.farmPlots ?? {};
  const activePlot = plots[plotId];

  const activeSeedDef = activePlot ? FARM_SEED_DEFS[activePlot.seedTemplateId] : undefined;
  const isReady = Boolean(activePlot && serverNow >= activePlot.readyAt);
  const remMs = activePlot ? Math.max(0, activePlot.readyAt - serverNow) : 0;
  const totalGrowMs = activeSeedDef?.growDurationMs ?? 60_000;
  const growPct = activePlot
    ? isReady
      ? 100
      : Math.max(4, Math.min(99, Math.round(((totalGrowMs - remMs) / Math.max(1, totalGrowMs)) * 100)))
    : 0;

  let currentPlotHtml = '';
  if (activePlot && activeSeedDef) {
    const outTpl = ITEM_TEMPLATES[activeSeedDef.outputTemplateId];
    currentPlotHtml = `
      <div class="wave2-active-card${isReady ? ' is-ready' : ''}">
        <div class="wave2-active-head">
          <img class="wave2-sprite-lg" src="${getItemSpriteDataUrl(activeSeedDef.outputTemplateId)}" alt="" />
          <div class="wave2-active-info">
            <div class="wave2-active-title">${esc(activeSeedDef.cropName)} ${isReady ? '<span class="wave2-badge-ready">READY!</span>' : activePlot.watered ? '<span class="wave2-badge-watered">Watered ✓</span>' : ''}</div>
            <div class="wave2-active-sub">${isReady ? `Yields ${activeSeedDef.minYield}–${activeSeedDef.maxYield}× ${esc(outTpl?.name ?? activeSeedDef.cropName)} (+${activeSeedDef.harvestXp} XP)` : `Growing offline • ${formatShortTimer(remMs)} left`}</div>
            <div class="wave2-progress-track"><span style="width:${growPct}%; background:${isReady ? '#facc15' : activeSeedDef.accentColor};"></span></div>
          </div>
        </div>
        <div class="wave2-active-actions">
          ${
            isReady
              ? `<button type="button" class="btn-primary wave2-cta-btn" data-farm-harvest="${esc(plotId)}">★ Harvest ${esc(activeSeedDef.cropName)}</button>`
              : `<button type="button" class="btn-secondary wave2-cta-btn" data-farm-water="${esc(plotId)}" ${activePlot.watered ? 'disabled' : ''}>${activePlot.watered ? 'Freshly Watered ✓' : 'Water Crop (-25% Time • +12 XP)'}</button>`
          }
        </div>
      </div>
    `;
  } else {
    const seedCardsHtml = Object.values(FARM_SEED_DEFS)
      .map((seed) => {
        const owned = getConsumableQuantity(player, seed.seedTemplateId);
        const unlocked = farmSk.level >= seed.reqLevel;
        const canPlant = unlocked && owned >= 1;
        const outName = ITEM_TEMPLATES[seed.outputTemplateId]?.name ?? seed.cropName;
        return `
          <div class="wave2-option-card${canPlant ? ' is-ready-opt' : !unlocked ? ' is-locked' : ''}">
            <div class="wave2-option-top">
              <img class="wave2-sprite-sm" src="${getItemSpriteDataUrl(seed.seedTemplateId)}" alt="" />
              <div class="wave2-option-meta">
                <div class="wave2-option-name">${esc(seed.cropName)}</div>
                <div class="wave2-option-sub">Lv.${seed.reqLevel} • ${Math.round(seed.growDurationMs / 1000)}s • ${seed.minYield}–${seed.maxYield}× ${esc(outName)}</div>
              </div>
              <span class="wave2-qty-pill${owned > 0 ? ' has-stock' : ''}">×${owned}</span>
            </div>
            <div class="wave2-option-foot">
              <span class="wave2-option-hint">${esc(seed.summary)}</span>
              <button type="button" class="${canPlant ? 'btn-primary' : 'btn-secondary'} btn-xs" data-farm-plant="${esc(seed.seedTemplateId)}" ${canPlant ? '' : 'disabled'}>
                ${!unlocked ? `Lv.${seed.reqLevel}` : owned < 1 ? 'No Seeds' : 'Plant'}
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    currentPlotHtml = `
      <div class="wave2-section-label">Choose a Seed to Plant (Grows Even Offline!)</div>
      <div class="wave2-options-grid">${seedCardsHtml}</div>
    `;
  }

  const realmStripHtml = Object.values(FARM_PLOT_CATALOG)
    .map((p) => {
      const st = plots[p.plotId];
      const sd = st ? FARM_SEED_DEFS[st.seedTemplateId] : undefined;
      const readyNow = Boolean(st && serverNow >= st.readyAt);
      const statusText = readyNow
        ? '★ Ready!'
        : st
          ? `${sd?.cropName ?? 'Crop'} (${formatShortTimer(st.readyAt - serverNow)})`
          : farmSk.level < p.reqLevel
            ? `Locked Lv.${p.reqLevel}`
            : 'Empty';
      return `
        <div class="wave2-realm-chip${p.plotId === plotId ? ' is-current' : ''}${readyNow ? ' is-ready' : ''}">
          <span class="wave2-realm-name">${esc(p.name.replace(' Plot', ''))}</span>
          <span class="wave2-realm-status">${esc(statusText)}</span>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="wave2-modal">
      <div class="wave2-header" style="border-color:rgba(132,204,22,0.45);">
        <div class="wave2-header-left">
          <div class="wave2-title">${pixelIconHtml('node_farm', 'px-icon-sm')} ${esc(plotName)}</div>
          <div class="wave2-sub">Farming <strong>Lv.${farmSk.level}</strong> (${farmSk.xp}/${farmSk.xpToNext} XP) • ${milestone?.current ? `✦ ${esc(milestone.current.label)}` : 'Buy seeds from Merchant / Skilling Outfitter or find them foraging Herbs & Trees!'}</div>
          <div class="wave2-xp-bar"><span style="width:${farmPct}%; background:#84cc16;"></span></div>
        </div>
      </div>
      ${currentPlotHtml}
      <div class="wave2-section-label">All 6 Realm Farm Plots</div>
      <div class="wave2-realm-strip">${realmStripHtml}</div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-farm-plant]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const seedTemplateId = btn.dataset.farmPlant;
      if (seedTemplateId) {
        ctx.send({ type: 'farm_plant', plotId, seedTemplateId });
      }
    });
  });

  container.querySelector<HTMLButtonElement>('[data-farm-water]')?.addEventListener('click', () => {
    ctx.send({ type: 'farm_water', plotId });
  });

  container.querySelector<HTMLButtonElement>('[data-farm-harvest]')?.addEventListener('click', () => {
    ctx.send({ type: 'farm_harvest', plotId });
  });
}

export function renderRanching(container: HTMLElement, ctx: ModalContext): void {
  const { player, serverNow } = ctx;
  const penId = ctx.ranchPenId || 'ranch_valenhold_west';
  const penDef = RANCH_PEN_CATALOG[penId];
  const penName = ctx.ranchPenName || penDef?.name || 'Homestead Ranch Pasture';
  const ranchSk = player.skills.ranching ?? { level: 1, xp: 0, xpToNext: 55 };
  const ranchPct = ranchSk.xpToNext > 0 ? Math.min(100, Math.round((ranchSk.xp / ranchSk.xpToNext) * 100)) : 100;
  const milestone = getSkillMilestoneSummary('ranching', ranchSk.level);
  const pens = player.ranchPens ?? {};
  const activePen = pens[penId];
  const activeAnimal = activePen ? RANCH_ANIMAL_DEFS[activePen.animalId] : undefined;
  const isReady = Boolean(activePen && serverNow >= activePen.nextProduceAt);
  const remMs = activePen ? Math.max(0, activePen.nextProduceAt - serverNow) : 0;
  const cycleMs = activeAnimal?.cycleMs ?? 60_000;
  const prodPct = activePen
    ? isReady
      ? 100
      : Math.max(4, Math.min(99, Math.round(((cycleMs - remMs) / Math.max(1, cycleMs)) * 100)))
    : 0;
  const alreadyFedThisCycle = Boolean(
    activePen && activeAnimal && activePen.fedAt && activePen.fedAt >= activePen.nextProduceAt - activeAnimal.cycleMs
  );
  const availableFeed = RANCH_FEED_ITEMS.map((id) => ({
    id,
    name: ITEM_TEMPLATES[id]?.name ?? id,
    qty: getConsumableQuantity(player, id)
  }));
  const bestFeed = availableFeed.find((f) => f.qty >= 1);

  let currentPenHtml = '';
  if (activePen && activeAnimal) {
    const produceChips = activeAnimal.produce
      .map(
        (p) =>
          `<span class="wave2-produce-chip"><img src="${getItemSpriteDataUrl(p.templateId)}" alt="" /> ${p.minQty}–${p.maxQty}× ${esc(ITEM_TEMPLATES[p.templateId]?.name ?? p.templateId)}</span>`
      )
      .join('');
    currentPenHtml = `
      <div class="wave2-active-card${isReady ? ' is-ready' : ''}">
        <div class="wave2-active-head">
          <img class="wave2-sprite-lg" src="${getItemSpriteDataUrl(activeAnimal.produce[0]?.templateId ?? 'ranch_egg')}" alt="" />
          <div class="wave2-active-info">
            <div class="wave2-active-title">
              ${esc(activeAnimal.name)}
              <span class="wave2-badge-happy">♥ Happy ×${activePen.happyStreak ?? 1}</span>
              ${isReady ? '<span class="wave2-badge-ready">PRODUCE READY!</span>' : ''}
            </div>
            <div class="wave2-active-sub">${isReady ? `Fresh homestead produce ready to collect (+${activeAnimal.collectXp} XP)!` : `Grazing happily offline • ${formatShortTimer(remMs)} until next harvest`}</div>
            <div class="wave2-progress-track"><span style="width:${prodPct}%; background:${isReady ? '#facc15' : activeAnimal.accentColor};"></span></div>
            <div class="wave2-produce-row">${produceChips}</div>
          </div>
        </div>
        <div class="wave2-active-actions">
          ${
            isReady
              ? `<button type="button" class="btn-primary wave2-cta-btn" data-ranch-collect="${esc(penId)}">★ Collect Produce</button>`
              : `<button type="button" class="btn-secondary wave2-cta-btn" data-ranch-feed="${esc(penId)}" ${alreadyFedThisCycle || !bestFeed ? 'disabled' : ''}>
                   ${alreadyFedThisCycle ? 'Fed & Contented ✓' : bestFeed ? `Feed ${esc(bestFeed.name)} (×${bestFeed.qty}) • -30% Time` : 'Need Ranch Feed or Golden Wheat'}
                 </button>`
          }
        </div>
      </div>
    `;
  } else {
    currentPenHtml = `
      <div class="wave2-empty-banner">This sunlit pasture is open! Adopt friendly livestock below — your animals are never harmed and produce homestead goods even while you adventure offline.</div>
    `;
  }

  const animalCardsHtml = Object.values(RANCH_ANIMAL_DEFS)
    .map((animal) => {
      const unlocked = ranchSk.level >= animal.reqLevel;
      const isCurrent = activePen?.animalId === animal.id;
      const canAfford = player.gold >= animal.adoptCostGold;
      const canAdopt = unlocked && !isCurrent && canAfford;
      const produceSummary = animal.produce
        .map((p) => `${ITEM_TEMPLATES[p.templateId]?.name ?? p.templateId}`)
        .join(' + ');
      return `
        <div class="wave2-option-card${isCurrent ? ' is-active-opt' : canAdopt ? ' is-ready-opt' : !unlocked ? ' is-locked' : ''}">
          <div class="wave2-option-top">
            <img class="wave2-sprite-sm" src="${getItemSpriteDataUrl(animal.produce[0]?.templateId ?? 'ranch_egg')}" alt="" />
            <div class="wave2-option-meta">
              <div class="wave2-option-name">${esc(animal.name)}</div>
              <div class="wave2-option-sub">Lv.${animal.reqLevel} • ${Math.round(animal.cycleMs / 1000)}s • ${esc(produceSummary)}</div>
            </div>
            <span class="wave2-gold-pill">${animal.adoptCostGold}g</span>
          </div>
          <div class="wave2-option-foot">
            <span class="wave2-option-hint">${esc(animal.summary)}</span>
            <button type="button" class="${isCurrent ? 'btn-secondary' : canAdopt ? 'btn-primary' : 'btn-secondary'} btn-xs" data-ranch-adopt="${esc(animal.id)}" ${canAdopt ? '' : 'disabled'}>
              ${isCurrent ? 'In Pen ✓' : !unlocked ? `Lv.${animal.reqLevel}` : !canAfford ? `${animal.adoptCostGold}g` : activePen ? 'Swap' : 'Adopt'}
            </button>
          </div>
        </div>
      `;
    })
    .join('');

  const realmStripHtml = Object.values(RANCH_PEN_CATALOG)
    .map((p) => {
      const st = pens[p.penId];
      const an = st ? RANCH_ANIMAL_DEFS[st.animalId] : undefined;
      const readyNow = Boolean(st && serverNow >= st.nextProduceAt);
      const statusText = readyNow
        ? '★ Collect!'
        : st
          ? `${an?.name.split(' ')[0] ?? 'Herd'} (${formatShortTimer(st.nextProduceAt - serverNow)})`
          : ranchSk.level < p.reqLevel
            ? `Locked Lv.${p.reqLevel}`
            : 'Open';
      return `
        <div class="wave2-realm-chip${p.penId === penId ? ' is-current' : ''}${readyNow ? ' is-ready' : ''}">
          <span class="wave2-realm-name">${esc(p.name.replace(' Pen', '').replace(' Pasture', ''))}</span>
          <span class="wave2-realm-status">${esc(statusText)}</span>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="wave2-modal">
      <div class="wave2-header" style="border-color:rgba(251,146,60,0.45);">
        <div class="wave2-header-left">
          <div class="wave2-title">${pixelIconHtml('node_ranch', 'px-icon-sm')} ${esc(penName)}</div>
          <div class="wave2-sub">Ranching <strong>Lv.${ranchSk.level}</strong> (${ranchSk.xp}/${ranchSk.xpToNext} XP) • Gold: <strong>${player.gold}g</strong> • ${milestone?.current ? `✦ ${esc(milestone.current.label)}` : '100% cozy non-violent homestead care!'}</div>
          <div class="wave2-xp-bar"><span style="width:${ranchPct}%; background:#fb923c;"></span></div>
        </div>
      </div>
      ${currentPenHtml}
      <div class="wave2-section-label">Adopt Pasture Livestock (All 7 Cozy Homestead Breeds)</div>
      <div class="wave2-options-grid">${animalCardsHtml}</div>
      <div class="wave2-section-label">All 5 Realm Pastures</div>
      <div class="wave2-realm-strip">${realmStripHtml}</div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-ranch-adopt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const animalId = btn.dataset.ranchAdopt;
      if (animalId) {
        ctx.send({ type: 'ranch_adopt', penId, animalId });
      }
    });
  });

  container.querySelector<HTMLButtonElement>('[data-ranch-feed]')?.addEventListener('click', () => {
    ctx.send({ type: 'ranch_feed', penId, feedTemplateId: bestFeed?.id });
  });

  container.querySelector<HTMLButtonElement>('[data-ranch-collect]')?.addEventListener('click', () => {
    ctx.send({ type: 'ranch_collect', penId });
  });
}

let skillingVendorTab: 'stock' | 'sell' = 'stock';

export function renderSkillingVendor(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone } = ctx;
  const sellableCount = player.inventory.filter((it) => it.kind !== 'quest').length;
  const tabsHtml = `
    <div class="talents-tabs" style="margin-bottom:6px;">
      <button type="button" class="talents-tab-btn${skillingVendorTab === 'stock' ? ' active' : ''}" data-skilling-shop-tab="stock">Shop Stock</button>
      <button type="button" class="talents-tab-btn${skillingVendorTab === 'sell' ? ' active' : ''}" data-skilling-shop-tab="sell">Sell (${sellableCount})</button>
    </div>`;

  const bindVendorTabs = () => {
    container.querySelectorAll<HTMLButtonElement>('[data-skilling-shop-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next: 'stock' | 'sell' = btn.dataset.skillingShopTab === 'sell' ? 'sell' : 'stock';
        if (next !== skillingVendorTab) {
          skillingVendorTab = next;
          dismissEquipTooltip('skilling_vendor');
          renderSkillingVendor(container, ctx);
        }
      });
    });
  };

  if (skillingVendorTab === 'sell') {
    renderShopSellTab(
      container,
      ctx,
      'skilling_vendor',
      tabsHtml,
      bindVendorTabs,
      () => renderSkillingVendor(container, ctx)
    );
    return;
  }

  if (compactPhone) {
    renderCompactShopGrid(
      container,
      ctx,
      'skilling_vendor',
      SKILLING_VENDOR_STOCK,
      `${tabsHtml}<div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:4px; font-size:0.74rem; color:var(--ink-muted);">
        <span>Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></span>
        <span>Fish ${player.skills.fishing.level} • WC ${player.skills.woodcutting.level} • Mine ${player.skills.mining.level}</span>
      </div>`,
      () => renderSkillingVendor(container, ctx),
      true
    );
    bindVendorTabs();
    return;
  }

  const rows = SKILLING_VENDOR_STOCK.map((offer) => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    if (!tpl) return '';
    const rarity: Rarity = tpl.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const owned = player.inventory.some((i) => i.templateId === offer.templateId);
    const reqUnlock = getRequiredQuestUnlockForTemplate(offer.templateId);
    const isLocked = Boolean(reqUnlock && !hasQuestUnlock(player, reqUnlock));
    const lockMeta = reqUnlock ? QUEST_UNLOCK_METADATA[reqUnlock] : null;
    return `
      <div class="item-card item-card-with-sprite${isLocked ? ' shop-item-locked' : ''}" style="border-color:${r.color}44">
        ${renderItemIconTile(offer.templateId, rarity, { compact: true, viewerClassId: player.classId })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(tpl.name)}</span>
            <span class="item-card-pills">
              ${renderItemClassBadge(tpl, player)}
              <span class="gold-pill">${offer.price}g</span>
            </span>
          </div>
          <div class="item-stats-line">${esc(tpl.description)}</div>
          ${
            isLocked && lockMeta
              ? `<div class="quest-lock-note">${pixelIconHtml('lock', 'px-icon-xs')} Complete <strong>${esc(lockMeta.questName)}</strong> to unlock</div>`
              : ''
          }
          <div class="item-actions">
            <button type="button" class="btn-secondary" data-buy="${offer.templateId}" ${isLocked || player.gold < offer.price ? 'disabled' : ''}>
              ${
                isLocked
                  ? `${pixelIconHtml('lock', 'px-icon-xs')} Quest Locked`
                  : owned
                    ? `Owned • Buy Another (${offer.price}g)`
                    : `Buy (${offer.price}g)`
              }
            </button>
          </div>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    ${tabsHtml}
    <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px; font-size:0.8rem; color:var(--ink-muted);">
      <span>Your Gold: <strong style="color:var(--gold-bright)">${player.gold}g</strong></span>
      <span>Fishing Lv.${player.skills.fishing.level} • Woodcutting Lv.${player.skills.woodcutting.level} • Mining Lv.${player.skills.mining.level}</span>
    </div>
    <div class="shop-grid">${rows}</div>
  `;

  bindVendorTabs();
  container.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'buy_item', templateId: btn.dataset.buy! }));
  });
}

const QUEST_DIFF_LABEL: Record<string, string> = {
  novice: 'Novice',
  intermediate: 'Intermediate',
  experienced: 'Experienced',
  master: 'Master'
};

