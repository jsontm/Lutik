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
  DAILY_BOUNTY_BONUS_REWARD,
  DAMAGE_SKIN_LIST,
  EMOTE_LIST,
  ensureDailyBountiesState,
  evaluateDiaryProgress,
  FIRST_JOB_UNLOCK_LEVEL,
  FISHING_SPOT_TIERS,
  getHerbloreRecipeDurationMs,
  getRunecraftingRecipeDurationMs,
  getSmithingCraftDiscipline,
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
  getQuickConsumableSlots,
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
        Skills (12)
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
      for (const r of COOKING_RECIPES) {
        if (r.outputTemplateId === entryId) sources.push(`Cooking Lv.${r.reqLevel}`);
      }
      for (const r of HERBLORE_RECIPES) {
        if (r.outputTemplateId === entryId) sources.push(`Herblore Lv.${r.reqLevel}`);
      }
      for (const r of RUNECRAFTING_RECIPES) {
        if (r.outputTemplateId === entryId) sources.push(`Runecrafting Lv.${r.reqLevel}`);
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
        subtitle: 'Smelt mined ores & forge Mithril weapons, armor, Warding Charms & Scrolls at Ironpeak Anvil',
        unlockNote: `${SMITHING_RECIPES.filter((r) => player.skills.smithing.level >= r.reqLevel).length} / ${SMITHING_RECIPES.length} recipes unlocked`
      },
      {
        key: 'herblore',
        name: 'Herblore',
        icon: 'elixir_scholar',
        color: '#4ade80',
        skill: player.skills.herblore ?? { level: 1, xp: 0, xpToNext: 100 },
        subtitle: 'Forage wild herbs across all biomes & brew timed Combat/XP Elixirs at Alchemy Cauldrons',
        unlockNote: `${HERBLORE_RECIPES.filter((r) => (player.skills.herblore?.level ?? 1) >= r.reqLevel).length} / ${HERBLORE_RECIPES.length} elixirs • ${Object.values(HERB_PATCH_TIERS)
          .map((h) => `${h.name.split(' ')[0]} Lv.${h.reqLevel}`)
          .join(', ')}`
      },
      {
        key: 'runecrafting',
        name: 'Runecrafting',
        icon: 'waystone_rune',
        color: '#a78bfa',
        skill: player.skills.runecrafting ?? { level: 1, xp: 0, xpToNext: 100 },
        subtitle: 'Harvest Rune Essence Monoliths & attune Waystone, Combat & Aegis Ward Runes at Runic Altars',
        unlockNote: `${RUNECRAFTING_RECIPES.filter((r) => (player.skills.runecrafting?.level ?? 1) >= r.reqLevel).length} / ${RUNECRAFTING_RECIPES.length} runes unlocked`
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
      }
    ];

    const combatCards: Array<{
      key: SkillGuideKey;
      name: string;
      icon: string;
      color: string;
      skill: { level: number; xp: number; xpToNext: number };
    }> = [
      { key: 'melee', name: 'Melee', icon: 'iron_runeblade', color: '#f5b041', skill: player.skills.melee },
      { key: 'magic', name: 'Magic', icon: 'apprentice_staff', color: '#63b3ed', skill: player.skills.magic },
      { key: 'distance', name: 'Distance', icon: 'ashwood_bow', color: '#6ee787', skill: player.skills.distance },
      { key: 'defense', name: 'Defense', icon: 'oak_buckler', color: '#cbd5e1', skill: player.skills.defense }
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
        shortName: c.name === 'Woodcutting' ? 'Woodcut' : c.name === 'Runecrafting' ? 'Runecraft' : c.name
      })),
      ...combatCards.map((c) => ({
        ...c,
        shortName: c.name
      }))
    ];

    const openSkillGuideTooltip = (skillKey: SkillGuideKey, anchorEl: HTMLElement): void => {
      const skillMeta = allSkills.find((s) => s.key === skillKey);
      if (!skillMeta) return;
      modalUiState.inspectedSkillKey = skillKey;
      const guide = getSkillGuide(skillKey);
      const curLv = skillMeta.skill.level;
      const pct = Math.min(100, Math.round((skillMeta.skill.xp / Math.max(1, skillMeta.skill.xpToNext)) * 100));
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
                <span class="skill-lvl-pill">Lv.${curLv} / ${MAX_SKILL_LEVEL} • ${curLv >= MAX_SKILL_LEVEL ? 'MAX' : `${skillMeta.skill.xp}/${skillMeta.skill.xpToNext} XP (${pct}%)`}</span>
                <span class="skill-lvl-pill" style="border-color:${getSkillEra(curLv).color}66; color:${getSkillEra(curLv).color};">Era ${getSkillEra(curLv).era} · ${getSkillEra(curLv).name}</span>
              </div>
            </div>
          </div>
          <div class="skill-xp-track" style="margin:2px 0 4px;">
            <div class="skill-xp-fill" style="width:${curLv >= MAX_SKILL_LEVEL ? 100 : pct}%; background:${guide.color};"></div>
          </div>
          <div class="skill-guide-summary">${esc(guide.summary)}</div>
          ${skillMeta.subtitle ? `<div class="skill-guide-status-line">${esc(skillMeta.subtitle)}</div>` : ''}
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
          const baseBorder = `${s.color}66`;
          const era = getSkillEra(s.skill.level);
          return `
            <button
              type="button"
              class="compact-skill-tile${isSel ? ' is-selected' : ''}"
              data-open-skill-guide="${s.key}"
              data-tt-anchor="1"
              data-tt-owner="skills"
              data-base-border-color="${baseBorder}"
              style="border-color:${isSel ? '#ffe07d' : baseBorder};"
              title="${esc(s.name)} Lv.${s.skill.level}/${MAX_SKILL_LEVEL} (Era ${era.era} ${era.name}) — Tap for unlocks"
            >
              <div class="compact-skill-top">
                <img src="${getItemSpriteDataUrl(s.icon)}" alt="" class="compact-skill-img" draggable="false" />
                <strong class="compact-skill-lvl" style="color:${s.color}">${s.skill.level}<span style="font-size:0.56rem; opacity:0.65;">/${MAX_SKILL_LEVEL}</span></strong>
              </div>
              <span class="compact-skill-name">${esc(s.shortName)}</span>
              <div class="compact-skill-bar">
                <div class="compact-skill-bar-fill" style="width:${pct}%; background:${s.color};"></div>
              </div>
            </button>`;
        })
        .join('');

      container.innerHTML = `
        ${tabBarHtml}
        <div class="compact-inspector-hint">Tap any skill tile (cap <strong>Lv.${MAX_SKILL_LEVEL}</strong> across 10 Regions) to open its unlock guide!</div>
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
        const era = getSkillEra(sk.level);
        return `
          <button
            type="button"
            class="skill-card skill-card-btn${isSelected ? ' is-selected' : ''}"
            data-open-skill-guide="${key}"
            data-tt-anchor="1"
            data-tt-owner="skills"
            style="${isSelected ? `border-color:${color};` : ''}"
          >
            <div class="item-icon-tile item-icon-tile-sm" style="border-color:${color}66;">
              <img src="${getItemSpriteDataUrl(iconTpl)}" alt="" class="item-sprite-img" draggable="false" />
            </div>
            <div class="skill-card-body">
              <div class="skill-card-head">
                <strong style="color:${color}">${esc(name)} <span style="font-size:0.68rem; color:${era.color}; font-weight:600;">· Era ${era.era}</span></strong>
                <div class="skill-card-head-right">
                  <span class="skill-lvl-pill">Lv.${sk.level}/${MAX_SKILL_LEVEL} • ${sk.level >= MAX_SKILL_LEVEL ? 'MAX' : `${sk.xp}/${sk.xpToNext} XP (${pct}%)`}</span>
                  <span class="skill-guide-open-pill">Unlocks ▸</span>
                </div>
              </div>
              <div class="skill-xp-track">
                <div class="skill-xp-fill" style="width:${pct}%; background:${color};"></div>
              </div>
              ${sub ? `<div class="item-stats-line">${esc(sub)}</div>` : ''}
              ${unlock ? `<div class="skill-unlock-note">${esc(unlock)}</div>` : ''}
            </div>
          </button>`;
      };

      container.innerHTML = `
        ${tabBarHtml}
        <div class="skills-guide-banner">
          <strong>Tip:</strong> Tap any skill below (e.g. <strong>Fishing</strong>, <strong>Woodcutting</strong>, <strong>Mining</strong>) to pop open its <strong>Level Unlock Guide</strong> right beside it!
        </div>
        <div>
          <h3 class="section-heading">Life Skills (Gathering, Cooking &amp; Smithing)</h3>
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

export function renderCooking(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const cookSk = player.skills.cooking;
  const cookPct = Math.min(100, Math.round((cookSk.xp / Math.max(1, cookSk.xpToNext)) * 100));
  const [slotQ, slotE] = getQuickConsumableSlots(player);
  const hasMirrorlakeDiary = hasDiaryPerk(player, 'mirrorlake_fish_and_hearth');
  const isStarlightHearth = player.zoneId === 'starlight_cove';
  const stationTier = ctx.cookingStationTier ?? 2;
  const stationMeta = COOKING_STATION_TIERS[stationTier];

  const recipeCards = COOKING_RECIPES.map((rec) => {
    const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const levelUnlocked = cookSk.level >= rec.reqLevel;
    const stationMet = stationTier >= rec.reqStationTier;
    const unlocked = levelUnlocked && stationMet;
    const reqStationMeta = COOKING_STATION_TIERS[rec.reqStationTier];
    const burnChance = getCookingBurnChance(cookSk.level, rec.reqLevel, player.zoneId, hasMirrorlakeDiary, stationTier);
    const burnPct = Math.round(burnChance * 100);

    let maxCraft = 999;
    const ingChips = rec.ingredients
      .map((ing) => {
        const owned = getConsumableQuantity(player, ing.templateId);
        maxCraft = Math.min(maxCraft, Math.floor(owned / ing.quantity));
        const ok = owned >= ing.quantity;
        const ingName = ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId;
        return `
          <span class="cook-ing-chip${ok ? ' ok' : ' missing'}">
            <img src="${getItemSpriteDataUrl(ing.templateId)}" alt="" class="cook-ing-icon" draggable="false" />
            ${esc(ingName)} (${owned}/${ing.quantity})
          </span>`;
      })
      .join('');

    const ownedOut = getConsumableQuantity(player, rec.outputTemplateId);
    const canCook = unlocked && maxCraft >= 1;
    if (modalUiState.craftingOnlyCraftable && !canCook) return '';
    const isBoundQ = slotQ === rec.outputTemplateId;
    const isBoundE = slotE === rec.outputTemplateId;
    const effCookMs = computeStationCraftDurationMs(rec.cookDurationMs, cookSk.level, rec.reqLevel);
    const cookSec = (effCookMs / 1000).toFixed(1).replace(/\.0$/, '');
    const stationPill = `<span class="cook-burn-badge${stationMet ? ' safe' : ' risk'}" style="${stationMet ? '' : `border-color:${reqStationMeta.color}88; color:${reqStationMeta.color};`}">${stationMet ? `${reqStationMeta.shortName}+ ✓` : `Needs ${reqStationMeta.shortName}`}</span>`;
    const burnBadge = levelUnlocked
      ? burnPct === 0
        ? `<span class="cook-burn-badge safe">0% Burn ✓</span>`
        : `<span class="cook-burn-badge risk">${pixelIconHtml('node_fire', 'px-icon-xs')} ${burnPct}% Burn Risk</span>`
      : '';
    const stationHintHtml = !stationMet
      ? `<div class="item-stats-line" style="color:${reqStationMeta.color}; margin-top:2px;">Requires ${esc(reqStationMeta.locationHint)}</div>`
      : '';

    return `
      <div class="item-card item-card-with-sprite${unlocked ? '' : ' cook-locked'}" style="border-color:${r.color}55">
        ${renderItemIconTile(rec.outputTemplateId, rarity, { quantity: ownedOut > 0 ? ownedOut : undefined })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(outTpl?.name ?? rec.outputTemplateId)}</span>
            <span class="item-rarity-pill" style="color:${levelUnlocked ? '#ffb84d' : 'var(--ink-muted)'}">
              ${levelUnlocked ? `Cook Lv.${rec.reqLevel} • ${cookSec}s/ea • +${rec.xp} XP` : `Unlocks Cook Lv.${rec.reqLevel}`}
            </span>
          </div>
          <div class="item-stats-line">${esc(rec.summary)} ${stationPill} ${burnBadge}</div>
          ${stationHintHtml}
          <div class="cook-ing-row">${ingChips}</div>
          <div class="item-actions">
            <button type="button" class="btn-primary btn-xs" data-cook="${rec.id}:1" ${canCook ? '' : 'disabled'}>Cook 1</button>
            ${
              maxCraft >= 5
                ? `<button type="button" class="btn-secondary btn-xs" data-cook="${rec.id}:5" ${canCook ? '' : 'disabled'}>×5</button>`
                : ''
            }
            ${
              maxCraft > 1
                ? `<button type="button" class="btn-secondary btn-xs" data-cook="${rec.id}:${Math.min(MAX_STATION_CRAFT_BATCH, maxCraft)}" ${canCook ? '' : 'disabled'}>All (${Math.min(MAX_STATION_CRAFT_BATCH, maxCraft)})</button>`
                : ''
            }
            ${
              ownedOut > 0
                ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-cook-bind="0:${rec.outputTemplateId}">${isBoundQ ? 'Slot Q ✓' : 'Bind Q'}</button>
                   <button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundE ? ' is-bound' : ''}" data-cook-bind="1:${rec.outputTemplateId}">${isBoundE ? 'Slot E ✓' : 'Bind E'}</button>`
                : ''
            }
          </div>
        </div>
      </div>`;
  }).filter(Boolean);

  const recipeHtml =
    recipeCards.length > 0
      ? recipeCards.join('')
      : `<p style="color:var(--ink-muted); font-size:0.76rem; margin:6px 0;">No recipes are currently craftable at this ${esc(stationMeta.shortName)}. Visit a higher-tier kitchen or toggle off "Craftable Only".</p>`;

  const hearthBonusNote = isStarlightHearth
    ? '<span class="cook-burn-badge safe">✦ Starlight Master Kitchen (Tier 4): All Dishes &amp; 0% Burn Active!</span>'
    : hasMirrorlakeDiary
      ? `<span class="cook-burn-badge safe">✦ ${esc(stationMeta.shortName)} (Cooks Tier 1–${stationTier}) • -50% Burn</span>`
      : `<span class="cook-burn-badge safe" style="border-color:${stationMeta.color}88; color:${stationMeta.color};">✦ ${esc(stationMeta.shortName)} • Cooks Tier 1${stationTier > 1 ? `–${stationTier}` : ''} dishes</span>`;

  container.innerHTML = `
    <div class="cook-header-card">
      <div>
        <strong style="color:#ffbe6b;">${pixelIconHtml('node_fire', 'px-icon-sm')} ${esc(ctx.cookingCampfireName || stationMeta.name)}</strong>
        <div class="item-stats-line">${esc(stationMeta.description)} Higher-tier kitchens cook all lower-tier recipes!</div>
        <div style="margin-top:4px;">${hearthBonusNote}</div>
      </div>
      <div class="cook-lvl-box">
        <strong>Cooking Lv.${cookSk.level}</strong>
        <div class="skill-xp-track" style="width:120px;">
          <div class="skill-xp-fill" style="width:${cookPct}%; background:#ffb84d;"></div>
        </div>
        <span>${cookSk.xp}/${cookSk.xpToNext} XP</span>
      </div>
    </div>
    <div class="craft-filter-bar">
      <button type="button" class="hs-cat-pill${modalUiState.craftingOnlyCraftable ? ' active' : ''}" id="btn-craftable-only">Craftable Only</button>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px;">${recipeHtml}</div>
  `;

  container.querySelector<HTMLButtonElement>('#btn-craftable-only')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = !modalUiState.craftingOnlyCraftable;
    renderCooking(container, ctx);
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
      const next: [string, string] = [...getQuickConsumableSlots(player)] as [string, string];
      if (idx === 0 || idx === 1) {
        next[idx] = tplId;
        ctx.send({ type: 'set_quick_consumables', slots: next });
      }
    });
  });
}

export function renderSmithing(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const smithSk = player.skills.smithing;
  const smithPct = Math.min(100, Math.round((smithSk.xp / Math.max(1, smithSk.xpToNext)) * 100));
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

  const renderRecipeCard = (rec: (typeof SMITHING_RECIPES)[number]) => {
    const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const lvlUnlocked = smithSk.level >= rec.reqLevel;
    const stationCheck = canStationCraftSmithingRecipe(stationMeta, rec);
    const stationReq = getSmithingRecipeStationReq(rec);
    const unlocked = lvlUnlocked && stationCheck.ok;
    const effSmithMs = computeStationCraftDurationMs(getSmithingRecipeDurationMs(rec), smithSk.level, rec.reqLevel);
    const durSec = (effSmithMs / 1000).toFixed(1).replace(/\.0$/, '');
    const discipline = getSmithingCraftDiscipline(rec.outputTemplateId, rec.category);
    const discLabel = disciplineLabelMap[discipline] ?? 'Forge';

    let maxCraft = 999;
    const ingChips = rec.ingredients
      .map((ing) => {
        const owned = getConsumableQuantity(player, ing.templateId);
        maxCraft = Math.min(maxCraft, Math.floor(owned / ing.quantity));
        const ok = owned >= ing.quantity;
        const ingName = ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId;
        return `
          <span class="cook-ing-chip${ok ? ' ok' : ' missing'}">
            <img src="${getItemSpriteDataUrl(ing.templateId)}" alt="" class="cook-ing-icon" draggable="false" />
            ${esc(ingName)} (${owned}/${ing.quantity})
          </span>`;
      })
      .join('');

    const ownedOut = outTpl?.stackable
      ? getConsumableQuantity(player, rec.outputTemplateId)
      : player.inventory.filter((i) => i.templateId === rec.outputTemplateId).length;
    const canSmith = unlocked && maxCraft >= 1;
    if (modalUiState.craftingOnlyCraftable && !canSmith) return '';
    const verb = rec.category === 'smelt' ? 'Smelt' : 'Forge';
    const qtyLabel = rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : '';
    const batchCap = outTpl?.stackable ? MAX_STATION_CRAFT_BATCH : 5;

    return `
      <div class="item-card item-card-with-sprite${unlocked ? '' : ' cook-locked'}" style="border-color:${r.color}55">
        ${renderItemIconTile(rec.outputTemplateId, rarity, { quantity: ownedOut > 0 ? ownedOut : undefined, viewerClassId: player.classId })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(outTpl?.name ?? rec.outputTemplateId)}${qtyLabel}</span>
            <span class="item-card-pills">
              ${outTpl ? renderItemClassBadge(outTpl, player) : ''}
              <span class="item-rarity-pill" style="color:${stationCheck.ok ? '#86efac' : '#f59e0b'}">
                ${stationCheck.ok ? `${esc(discLabel)} • ${durSec}s/ea ✓` : `Needs ${esc(stationReq.badge)}`}
              </span>
              <span class="item-rarity-pill" style="color:${lvlUnlocked ? '#f472b6' : 'var(--ink-muted)'}">
                ${lvlUnlocked ? `Smith Lv.${rec.reqLevel} • +${rec.xp} XP` : `Unlocks Smith Lv.${rec.reqLevel}`}
              </span>
            </span>
          </div>
          <div class="item-stats-line">${esc(rec.summary)}</div>
          ${
            !stationCheck.ok
              ? `<div class="item-stats-line" style="color:#fbbf24;">✦ ${esc(stationCheck.reason ?? `Visit ${stationReq.hint}`)}</div>`
              : ''
          }
          <div class="cook-ing-row">${ingChips}</div>
          <div class="item-actions">
            <button type="button" class="btn-primary btn-xs" data-smith="${rec.id}:1" ${canSmith ? '' : 'disabled'}>${verb} 1</button>
            ${
              maxCraft >= 5 && batchCap >= 5
                ? `<button type="button" class="btn-secondary btn-xs" data-smith="${rec.id}:5" ${canSmith ? '' : 'disabled'}>×5</button>`
                : ''
            }
            ${
              maxCraft > 1 && Math.min(batchCap, maxCraft) !== 5
                ? `<button type="button" class="btn-secondary btn-xs" data-smith="${rec.id}:${Math.min(batchCap, maxCraft)}" ${canSmith ? '' : 'disabled'}>All (${Math.min(batchCap, maxCraft)})</button>`
                : ''
            }
          </div>
        </div>
      </div>`;
  };

  const smeltHtml = SMITHING_RECIPES.filter((r) => r.category === 'smelt').map(renderRecipeCard).filter(Boolean).join('');
  const forgeHtml = SMITHING_RECIPES.filter((r) => r.category === 'forge').map(renderRecipeCard).filter(Boolean).join('');

  container.innerHTML = `
    <div class="cook-header-card" style="border-color:${stationMeta.color}66;">
      <div>
        <strong style="color:${stationMeta.color};">${pixelIconHtml('node_anvil', 'px-icon-sm')} ${esc(ctx.smithingAnvilName || stationMeta.name)}</strong>
        <div class="item-stats-line">${esc(stationMeta.description)}</div>
        <div style="margin-top:4px; display:flex; flex-wrap:wrap; gap:6px;">
          <span class="cook-burn-badge safe" style="color:${stationMeta.color}; border-color:${stationMeta.color}66;">
            ✦ ${esc(stationMeta.shortName)}
          </span>
          ${
            hasIronpeakDiary
              ? `<span class="cook-burn-badge safe">✦ Ironpeak Diary Active: +20% Double Ingot Smelting Yield!</span>`
              : ''
          }
        </div>
      </div>
      <div class="cook-lvl-box">
        <strong>Smithing Lv.${smithSk.level}</strong>
        <div class="skill-xp-track" style="width:120px;">
          <div class="skill-xp-fill" style="width:${smithPct}%; background:#f472b6;"></div>
        </div>
        <span>${smithSk.xp}/${smithSk.xpToNext} XP</span>
      </div>
    </div>
    <div class="craft-filter-bar">
      <button type="button" class="hs-cat-pill${modalUiState.craftingOnlyCraftable ? ' active' : ''}" id="btn-craftable-only">Craftable Only</button>
    </div>
    ${
      !smeltHtml && !forgeHtml
        ? `<p style="color:var(--ink-muted); font-size:0.76rem; margin:6px 0;">No recipes are currently craftable at this station with your Backpack ores/bars. Toggle off "Craftable Only" to browse all recipes.</p>`
        : `
          ${smeltHtml ? `<div><h3 class="section-heading">Blast Smelting Furnace (Ore → Bars)</h3><div style="display:flex; flex-direction:column; gap:8px;">${smeltHtml}</div></div>` : ''}
          ${forgeHtml ? `<div><h3 class="section-heading">Anvil &amp; Armor Bench Forging (Bars → Weapons, Armor &amp; Tools)</h3><div style="display:flex; flex-direction:column; gap:8px;">${forgeHtml}</div></div>` : ''}
        `
    }
  `;

  container.querySelector<HTMLButtonElement>('#btn-craftable-only')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = !modalUiState.craftingOnlyCraftable;
    renderSmithing(container, ctx);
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
  const herbPct = Math.min(100, Math.round((herbSk.xp / Math.max(1, herbSk.xpToNext)) * 100));
  const [slotQ, slotE] = getQuickConsumableSlots(player);

  const cards = HERBLORE_RECIPES.map((rec) => {
    const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const unlocked = herbSk.level >= rec.reqLevel;

    let maxCraft = 999;
    const ingChips = rec.ingredients
      .map((ing) => {
        const owned = getConsumableQuantity(player, ing.templateId);
        maxCraft = Math.min(maxCraft, Math.floor(owned / ing.quantity));
        const ok = owned >= ing.quantity;
        const ingName = ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId;
        return `
          <span class="cook-ing-chip${ok ? ' ok' : ' missing'}">
            <img src="${getItemSpriteDataUrl(ing.templateId)}" alt="" class="cook-ing-icon" draggable="false" />
            ${esc(ingName)} (${owned}/${ing.quantity})
          </span>`;
      })
      .join('');

    const ownedOut = getConsumableQuantity(player, rec.outputTemplateId);
    const canBrew = unlocked && maxCraft >= 1;
    if (modalUiState.craftingOnlyCraftable && !canBrew) return '';
    const isBoundQ = slotQ === rec.outputTemplateId;
    const isBoundE = slotE === rec.outputTemplateId;
    const effBrewMs = computeStationCraftDurationMs(getHerbloreRecipeDurationMs(rec), herbSk.level, rec.reqLevel);
    const brewSec = (effBrewMs / 1000).toFixed(1).replace(/\.0$/, '');

    return `
      <div class="item-card item-card-with-sprite${unlocked ? '' : ' cook-locked'}" style="border-color:${r.color}55">
        ${renderItemIconTile(rec.outputTemplateId, rarity, { quantity: ownedOut > 0 ? ownedOut : undefined })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(outTpl?.name ?? rec.outputTemplateId)}</span>
            <span class="item-rarity-pill" style="color:${unlocked ? '#4ade80' : 'var(--ink-muted)'}">
              ${unlocked ? `Herblore Lv.${rec.reqLevel} • ${brewSec}s/ea • +${rec.xp} XP` : `Unlocks Herblore Lv.${rec.reqLevel}`}
            </span>
          </div>
          <div class="item-stats-line">${esc(rec.summary)}</div>
          <div class="cook-ing-row">${ingChips}</div>
          <div class="item-actions">
            <button type="button" class="btn-primary btn-xs" data-brew="${rec.id}:1" ${canBrew ? '' : 'disabled'}>Brew 1</button>
            ${
              maxCraft >= 5
                ? `<button type="button" class="btn-secondary btn-xs" data-brew="${rec.id}:5" ${canBrew ? '' : 'disabled'}>×5</button>`
                : ''
            }
            ${
              maxCraft > 1
                ? `<button type="button" class="btn-secondary btn-xs" data-brew="${rec.id}:${Math.min(MAX_STATION_CRAFT_BATCH, maxCraft)}" ${canBrew ? '' : 'disabled'}>All (${Math.min(MAX_STATION_CRAFT_BATCH, maxCraft)})</button>`
                : ''
            }
            ${
              ownedOut > 0 && outTpl?.kind === 'consumable'
                ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-craft-bind="0:${rec.outputTemplateId}">${isBoundQ ? 'Slot Q ✓' : 'Bind Q'}</button>
                   <button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundE ? ' is-bound' : ''}" data-craft-bind="1:${rec.outputTemplateId}">${isBoundE ? 'Slot E ✓' : 'Bind E'}</button>`
                : ''
            }
          </div>
        </div>
      </div>`;
  }).filter(Boolean);

  const cardsHtml =
    cards.length > 0
      ? cards.join('')
      : `<p style="color:var(--ink-muted); font-size:0.76rem; margin:6px 0;">No elixirs are currently brewable. Toggle off "Craftable Only" to view all formulas.</p>`;

  container.innerHTML = `
    <div class="cook-header-card" style="border-color:#4ade8066;">
      <div>
        <strong style="color:#4ade80;">${pixelIconHtml('node_cauldron', 'px-icon-sm')} ${esc(ctx.herbloreCauldronName || 'Alchemy Cauldron')}</strong>
        <div class="item-stats-line">Forage wild herbs across Valenhold, Meadows, Mirrorlake, Dunes &amp; Frostpeak to brew timed Combat &amp; +25% XP Elixirs!</div>
      </div>
      <div class="cook-lvl-box">
        <strong>Herblore Lv.${herbSk.level}</strong>
        <div class="skill-xp-track" style="width:120px;">
          <div class="skill-xp-fill" style="width:${herbPct}%; background:#4ade80;"></div>
        </div>
        <span>${herbSk.xp}/${herbSk.xpToNext} XP</span>
      </div>
    </div>
    <div class="craft-filter-bar">
      <button type="button" class="hs-cat-pill${modalUiState.craftingOnlyCraftable ? ' active' : ''}" id="btn-craftable-only">Craftable Only</button>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px;">${cardsHtml}</div>
  `;

  container.querySelector<HTMLButtonElement>('#btn-craftable-only')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = !modalUiState.craftingOnlyCraftable;
    renderHerblore(container, ctx);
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
      const next: [string, string] = [...getQuickConsumableSlots(player)] as [string, string];
      if (idx === 0 || idx === 1) {
        next[idx] = tplId;
        ctx.send({ type: 'set_quick_consumables', slots: next });
      }
    });
  });
}

export function renderRunecrafting(container: HTMLElement, ctx: ModalContext): void {
  const { player } = ctx;
  const rcSk = player.skills.runecrafting ?? { level: 1, xp: 0, xpToNext: 55 };
  const rcPct = Math.min(100, Math.round((rcSk.xp / Math.max(1, rcSk.xpToNext)) * 100));
  const [slotQ, slotE] = getQuickConsumableSlots(player);

  const cards = RUNECRAFTING_RECIPES.map((rec) => {
    const outTpl = ITEM_TEMPLATES[rec.outputTemplateId];
    const rarity: Rarity = outTpl?.defaultRarity ?? 'common';
    const r = RARITY_TABLE[rarity];
    const unlocked = rcSk.level >= rec.reqLevel;

    let maxCraft = 999;
    const ingChips = rec.ingredients
      .map((ing) => {
        const owned = getConsumableQuantity(player, ing.templateId);
        maxCraft = Math.min(maxCraft, Math.floor(owned / ing.quantity));
        const ok = owned >= ing.quantity;
        const ingName = ITEM_TEMPLATES[ing.templateId]?.name ?? ing.templateId;
        return `
          <span class="cook-ing-chip${ok ? ' ok' : ' missing'}">
            <img src="${getItemSpriteDataUrl(ing.templateId)}" alt="" class="cook-ing-icon" draggable="false" />
            ${esc(ingName)} (${owned}/${ing.quantity})
          </span>`;
      })
      .join('');

    const ownedOut = getConsumableQuantity(player, rec.outputTemplateId);
    const canCraft = unlocked && maxCraft >= 1;
    if (modalUiState.craftingOnlyCraftable && !canCraft) return '';
    const qtyLabel = rec.outputQuantity && rec.outputQuantity > 1 ? ` ×${rec.outputQuantity}` : '';
    const isBoundQ = slotQ === rec.outputTemplateId;
    const isBoundE = slotE === rec.outputTemplateId;
    const effRcMs = computeStationCraftDurationMs(getRunecraftingRecipeDurationMs(rec), rcSk.level, rec.reqLevel);
    const rcSec = (effRcMs / 1000).toFixed(1).replace(/\.0$/, '');

    return `
      <div class="item-card item-card-with-sprite${unlocked ? '' : ' cook-locked'}" style="border-color:${r.color}55">
        ${renderItemIconTile(rec.outputTemplateId, rarity, { quantity: ownedOut > 0 ? ownedOut : undefined })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(outTpl?.name ?? rec.outputTemplateId)}${qtyLabel}</span>
            <span class="item-rarity-pill" style="color:${unlocked ? '#c084fc' : 'var(--ink-muted)'}">
              ${unlocked ? `Runecraft Lv.${rec.reqLevel} • ${rcSec}s/ea • +${rec.xp} XP` : `Unlocks Runecraft Lv.${rec.reqLevel}`}
            </span>
          </div>
          <div class="item-stats-line">${esc(rec.summary)}</div>
          <div class="cook-ing-row">${ingChips}</div>
          <div class="item-actions">
            <button type="button" class="btn-primary btn-xs" data-craft-rune="${rec.id}:1" ${canCraft ? '' : 'disabled'}>Attune 1</button>
            ${
              maxCraft >= 5
                ? `<button type="button" class="btn-secondary btn-xs" data-craft-rune="${rec.id}:5" ${canCraft ? '' : 'disabled'}>×5</button>`
                : ''
            }
            ${
              maxCraft > 1
                ? `<button type="button" class="btn-secondary btn-xs" data-craft-rune="${rec.id}:${Math.min(MAX_STATION_CRAFT_BATCH, maxCraft)}" ${canCraft ? '' : 'disabled'}>All (${Math.min(MAX_STATION_CRAFT_BATCH, maxCraft)})</button>`
                : ''
            }
            ${
              ownedOut > 0 && outTpl?.kind === 'consumable'
                ? `<button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundQ ? ' is-bound' : ''}" data-craft-bind="0:${rec.outputTemplateId}">${isBoundQ ? 'Slot Q ✓' : 'Bind Q'}</button>
                   <button type="button" class="btn-secondary btn-xs btn-bind-slot${isBoundE ? ' is-bound' : ''}" data-craft-bind="1:${rec.outputTemplateId}">${isBoundE ? 'Slot E ✓' : 'Bind E'}</button>`
                : ''
            }
          </div>
        </div>
      </div>`;
  }).filter(Boolean);

  const cardsHtml =
    cards.length > 0
      ? cards.join('')
      : `<p style="color:var(--ink-muted); font-size:0.76rem; margin:6px 0;">No runes are currently craftable. Toggle off "Craftable Only" to browse all runes.</p>`;

  container.innerHTML = `
    <div class="cook-header-card" style="border-color:#a78bfa66;">
      <div>
        <strong style="color:#c4b5fd;">✦ ${esc(ctx.runecraftingAltarName || 'Runic Altar')}</strong>
        <div class="item-stats-line">Harvest Rune Essence Monoliths across Ironpeak, Ashen Ruins, Sunscorched Dunes, Frostpeak &amp; Caldera to attune Travel, Barrier &amp; Combat Runes!</div>
      </div>
      <div class="cook-lvl-box">
        <strong>Runecraft Lv.${rcSk.level}</strong>
        <div class="skill-xp-track" style="width:120px;">
          <div class="skill-xp-fill" style="width:${rcPct}%; background:#a78bfa;"></div>
        </div>
        <span>${rcSk.xp}/${rcSk.xpToNext} XP</span>
      </div>
    </div>
    <div class="craft-filter-bar">
      <button type="button" class="hs-cat-pill${modalUiState.craftingOnlyCraftable ? ' active' : ''}" id="btn-craftable-only">Craftable Only</button>
    </div>
    <div style="display:flex; flex-direction:column; gap:8px;">${cardsHtml}</div>
  `;

  container.querySelector<HTMLButtonElement>('#btn-craftable-only')?.addEventListener('click', () => {
    modalUiState.craftingOnlyCraftable = !modalUiState.craftingOnlyCraftable;
    renderRunecrafting(container, ctx);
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
      const next: [string, string] = [...getQuickConsumableSlots(player)] as [string, string];
      if (idx === 0 || idx === 1) {
        next[idx] = tplId;
        ctx.send({ type: 'set_quick_consumables', slots: next });
      }
    });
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
    renderShopSellTab(container, ctx, tabsHtml, bindVendorTabs, () => renderSkillingVendor(container, ctx));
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

