import {
  BASIC_ATTACKS,
  BESTIARY_INTEL_THRESHOLDS,
  BESTIARY_MAX_KILLS,
  canAllocateSkillNode,
  checkItemEquipRequirements,
  checkQuestRequirements,
  CLASS_DEFS,
  CLOAK_DYE_OPTIONS,
  COLLECTION_LOG_CATEGORIES,
  COMBAT_AFFINITY_META,
  computeEquipmentComparison,
  computeGuildBonuses,
  computePlayerPowerLevel,
  computePlayerStats,
  COOKING_RECIPES,
  CORE_STAT_KEYS,
  CORE_STAT_META,
  DAILY_BOUNTY_BONUS_REWARD,
  DAMAGE_SKIN_LIST,
  EMOTE_LIST,
  ensureDailyBountiesState,
  evaluateDiaryProgress,
  FIRST_JOB_UNLOCK_LEVEL,
  FISHING_SPOT_TIERS,
  getBagSellAllSummary,
  getBasicAttacksForClass,
  getBeginnerSpells,
  getBestiaryEntries,
  getBestiarySummary,
  getPowerThreatAssessment,
  getBestToolInInventory,
  getBranchMaxPoints,
  getBranchPointsSpent,
  getClaimableDailyBountyCount,
  getCollectionLogSummary,
  getConsumableQuantity,
  getCookingBurnChance,
  getDefaultScrollSlots,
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
  getJobInstructorNpcId,
  getJunkSellSummary,
  getNextMainStoryQuest,
  getNpcQuestMarkerDetail,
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
  getTrackedQuestIds,
  getUnlockedTitleIds,
  getUpgradeTier,
  isTrackedObjective,
  MAX_TRACKED_QUESTS,
  SLAYER_TRACK_ID,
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
  LAIR_PARENT_ZONE,
  LEGENDARY_ASPECTS,
  MARKET_CATEGORY_META,
  MAX_ACTION_BARS,
  MAX_BANK_SIZE,
  MAX_GEAR_LOADOUTS,
  MAX_GUILD_MEMBERS,
  MAX_INVENTORY_SIZE,
  MAX_MARKET_BUY_ORDERS_PER_PLAYER,
  MAX_MARKET_LISTINGS_PER_PLAYER,
  MAX_PARTY_SIZE,
  MAX_RIFT_TIER,
  MAX_UPGRADE_LEVEL,
  MERCHANT_STOCK,
  MINING_ORE_TIERS,
  MONSTER_TEMPLATES,
  MOUNT_DEFS,
  MOUNT_LIST,
  ZONE_METADATA,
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
  getParentOverworldZone,
  getRegionForZoneId,
  getSubAreasForZone,
  getZoneSubAreaName,
  INTERIOR_BLUEPRINTS,
  INTERIOR_PARENT_ZONE,
  isInteriorZone,
  LAIR_BLUEPRINTS,
  OVERWORLD_BLUEPRINTS,
  DEFAULT_MAX_LIVE_ERA,
  getZoneEra,
  isRegionOpenInLiveEra,
  isZoneOpenInLiveEra,
  WORLD_MAP_CONTINENT_NAME,
  WORLD_MAP_EDGES,
  WORLD_MAP_REGION_MAP,
  WORLD_MAP_REGIONS,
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
  ZONE_CANVAS_H,
  ZONE_CANVAS_W,
  computeParchmentZoneLayout,
  drawParchmentZoneMapCanvas,
  getWorldMapPinGlyphSvg,
  preloadAtlasBackdropImages,
  prewarmParchmentZoneCanvas,
  renderContinentMapBackdrop,
  renderRegionalMapBackdrop,
  zoneTileToCanvasPct
} from '../worldMapArt';
import {
  BUTTON_EXIT_THRESHOLD,
  BUTTON_ZOOM_STEP,
  ENTER_ZONE_SCALE,
  EXIT_LAYER_SCALE,
  MAX_CONTINENT_PRE_SWAP_SCALE,
  MAX_REGION_PRE_SWAP_SCALE,
  MAX_ZONE_SCALE,
  MIN_ELASTIC_SCALE,
  MIN_REST_SCALE,
  PINCH_OVER_MAX_ELASTIC,
  accumulateWheelLimitPush,
  applyIncrementalPanStep,
  clampMapCamera,
  computeCameraTransform,
  computeCrossfadeFrame,
  computeFittedCanvasSize,
  createTouchGestureState,
  mapNormToStagePoint,
  pickRegionForContinentPoint,
  pickZoneForRegionPoint,
  reconcileTouchGestureState,
  resolveReleaseLayerStep,
  resolveSemanticZoomTransition,
  rubberBandScale,
  stagePointToMapNorm,
  unbandScale,
  zoomCameraAtAnchor,
  type AtlasLayerId,
  type TouchGestureState,
  type TouchPointSnapshot
} from '../worldMapZoom';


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

export function renderCodex(container: HTMLElement, ctx: ModalContext): void {
  const summary = getBestiarySummary(ctx.player);
  const entries = getBestiaryEntries(ctx.player);
  const playerPower = computePlayerPowerLevel(ctx.player, ctx.serverNow);
  const tabBar = `
    <div class="talents-tabs" role="tablist" style="margin-bottom:5px;">
      <button type="button" class="talents-tab-btn${modalUiState.codexTab === 'bestiary' ? ' active' : ''}" data-codex-tab="bestiary">
        ${pixelIconHtml('scroll', 'px-icon-xs')} Bestiary (${summary.discoveredCount}/${summary.totalCount})
      </button>
      <button type="button" class="talents-tab-btn${modalUiState.codexTab === 'rates' ? ' active' : ''}" data-codex-tab="rates">
        ${pixelIconHtml('sparkle', 'px-icon-xs')} Rarity &amp; Rates
      </button>
    </div>
  `;

  if (modalUiState.codexTab === 'bestiary') {
    const zoneFilters = [
      { id: 'all', label: 'All' },
      { id: 'meadows', label: 'Meadows' },
      { id: 'briarwood_thicket', label: 'Briarwood' },
      { id: 'goblin_outpost', label: 'Goblin Camp' },
      { id: 'ironfang_timberlands', label: 'Timberlands' },
      { id: 'sunken_catacombs', label: 'Catacombs' },
      { id: 'bonechill_barrows', label: 'Barrows' },
      { id: 'ironfang_fortress', label: 'Fortress' },
      { id: 'ruins', label: 'Ruins' },
      { id: 'ashen_citadel', label: 'Citadel' },
      { id: 'sunscorched_dunes', label: 'Dunes' },
      { id: 'mirage_canyon', label: 'Mirage' },
      { id: 'frostpeak_summit', label: 'Frostpeak' },
      { id: 'glacier_ridge', label: 'Glacier' },
      { id: 'obsidian_caldera', label: 'Caldera' },
      { id: 'caldera_core', label: 'Core' },
      { id: 'pq', label: 'Dungeons' },
      { id: 'world_boss', label: 'World Boss' }
    ];
    const query = modalUiState.bestiarySearch.trim().toLowerCase();
    const filtered = entries.filter((e) => {
      if (modalUiState.bestiaryZoneFilter !== 'all' && e.primaryZoneTag !== modalUiState.bestiaryZoneFilter) {
        return false;
      }
      if (!query) return true;
      // Strict zero-leak search: 0-kill entries reveal zero data and never match search queries.
      if (!e.research.hasIdentity) return false;
      if (
        e.name.toLowerCase().includes(query) ||
        e.zoneLabel.toLowerCase().includes(query) ||
        e.combatRole.toLowerCase().includes(query)
      ) {
        return true;
      }
      if (e.research.hasWeaknesses) {
        const matchesAffinity = [
          ...e.weaknessProfile.weaknesses,
          ...e.weaknessProfile.resistances
        ].some((tag) => {
          const meta = COMBAT_AFFINITY_META[tag];
          return meta.label.toLowerCase().includes(query) || meta.shortLabel.toLowerCase().includes(query);
        });
        if (matchesAffinity) return true;
      }
      return e.drops.some((d) => d.itemRevealed && d.name.toLowerCase().includes(query));
    });

    const openBestiaryTooltip = (templateId: string, anchorEl: HTMLElement): void => {
      const entry = entries.find((e) => e.templateId === templateId);
      if (!entry) return;
      modalUiState.selectedBestiaryId = templateId;
      const iconUrl = ctx.getMonsterIconUrl(entry.sprite);
      const r = entry.research;

      let html = '';
      if (!r.hasIdentity) {
        html = `
          <div class="equip-tooltip-head" style="align-items:flex-start;">
            <div class="bestiary-detail-avatar" style="width:44px; height:44px; flex-shrink:0;">
              <img src="${iconUrl}" alt="Unknown creature" class="bestiary-detail-sprite is-mystery" draggable="false" />
            </div>
            <div class="equip-tooltip-title-col">
              <div class="equip-tooltip-title-row">
                <strong style="color:var(--ink-muted);">???</strong>
                <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
              </div>
              <div class="equip-tooltip-badges">
                <span class="lvl-tag bestiary-tag-locked">Lv.?</span>
                <span class="bestiary-style-pill bestiary-tag-locked">Unrecorded</span>
              </div>
            </div>
          </div>
          <div class="bestiary-mastery-row" style="font-size:0.66rem;">
            <span>Research: <strong style="color:var(--ink-muted);">0 / ${BESTIARY_MAX_KILLS}</strong> (0%)</span>
            <span style="color:var(--ink-muted);">No Data Recorded</span>
          </div>
          <div class="skill-xp-track bestiary-research-track" style="margin:2px 0 6px;">
            <div class="skill-xp-fill" style="width:0%; background:linear-gradient(90deg,#f59e0b,#fde047);"></div>
          </div>
          <div class="bestiary-locked-dossier">
            <div class="bestiary-locked-title">Field Research Milestones (0 → ${BESTIARY_MAX_KILLS} Kills)</div>
            <div class="bestiary-locked-row"><span>${BESTIARY_INTEL_THRESHOLDS.identity} kill</span><span>Appearance, Name, Level &amp; Zone</span></div>
            <div class="bestiary-locked-row"><span>${BESTIARY_INTEL_THRESHOLDS.powerLevel}–${BESTIARY_INTEL_THRESHOLDS.vitals} kills</span><span>Power Level, HP / ATK / DEF &amp; +3% Gold</span></div>
            <div class="bestiary-locked-row"><span>${BESTIARY_INTEL_THRESHOLDS.weaknesses} kills</span><span>Combat Weaknesses (+15%) &amp; Resistances</span></div>
            <div class="bestiary-locked-row"><span>${BESTIARY_INTEL_THRESHOLDS.dropsStart}–${BESTIARY_INTEL_THRESHOLDS.dropsFull} kills</span><span>Progressive Drop Table Discovery</span></div>
            <div class="bestiary-locked-row"><span>${BESTIARY_INTEL_THRESHOLDS.ratesStart}–${BESTIARY_MAX_KILLS} kills</span><span>Special Traits &amp; Exact Drop % Rates</span></div>
          </div>
          <div class="bestiary-locked-hint">Defeat this creature in the wild to begin recording Bestiary data.</div>`;
      } else {
        const stars = entry.bonus.tier > 0 ? '★'.repeat(entry.bonus.tier) + '☆'.repeat(4 - entry.bonus.tier) : '';
        const threat = getPowerThreatAssessment(entry.powerLevel, playerPower);
        const bonusSummary =
          entry.bonus.tier > 0
            ? `+${Math.round((entry.bonus.goldMult - 1) * 100)}% Gold${entry.bonus.dropMult > 1 ? ` • +${Math.round((entry.bonus.dropMult - 1) * 100)}% Drops` : ''}`
            : '10 kills → +3% Gold';

        const powerPillHtml = r.hasPowerLevel
          ? `<span class="bestiary-power-pill" style="border-color:${threat.color}66; color:${threat.color};" title="Monster Power Level ${entry.powerLevel} vs your Hero Power Level ${playerPower} (${threat.label})">PL ${entry.powerLevel} • ${threat.label}</span>`
          : `<span class="bestiary-power-pill bestiary-tag-locked" title="Defeat ${BESTIARY_INTEL_THRESHOLDS.powerLevel} to measure Power Level">PL ???</span>`;

        const vitalsLineHtml = r.hasVitals
          ? `<span>${pixelIconHtml('heart', 'px-icon-xs')} ${entry.maxHp} HP • ${pixelIconHtml('sword_cross', 'px-icon-xs')} ${entry.attack} ATK • ${pixelIconHtml('shield', 'px-icon-xs')} ${entry.defense} DEF</span>`
          : `<span class="bestiary-lock-inline">Combat Vitals (HP / ATK / DEF) unlock at ${BESTIARY_INTEL_THRESHOLDS.vitals} kills</span>`;

        const rewardsLineHtml = r.hasPowerLevel
          ? `<span>${pixelIconHtml('coin', 'px-icon-xs')} ${entry.goldMin}–${entry.goldMax}g • ${pixelIconHtml('sparkle', 'px-icon-xs')} ${entry.xpReward} XP • Your PL: ${playerPower}</span>`
          : `<span class="bestiary-lock-inline">Power Level &amp; XP/Gold rewards unlock at ${BESTIARY_INTEL_THRESHOLDS.powerLevel} kills</span>`;

        let weaknessHtml = '';
        if (r.hasWeaknesses) {
          const weakPills = entry.weaknessProfile.weaknesses
            .map((tag) => {
              const m = COMBAT_AFFINITY_META[tag];
              return `<span class="bestiary-affinity-pill" style="color:${m.color}; border-color:${m.color}55; background:${m.bg};">${esc(m.label)} +15%</span>`;
            })
            .join('');
          const resistPills = entry.weaknessProfile.resistances
            .map((tag) => {
              const m = COMBAT_AFFINITY_META[tag];
              return `<span class="bestiary-affinity-pill is-resist" style="border-color:${m.color}44;">${esc(m.shortLabel)} -10%</span>`;
            })
            .join('');
          const behaviorBlock = r.hasBehavior
            ? `<div class="bestiary-behavior-list">${entry.behaviorNotes.map((n) => `<div class="bestiary-behavior-line">• ${esc(n)}</div>`).join('')}</div>`
            : `<div class="bestiary-lock-inline" style="margin-top:3px;">Special attacks &amp; combat cadence unlock at ${BESTIARY_INTEL_THRESHOLDS.behavior} kills</div>`;
          weaknessHtml = `
            <div class="bestiary-intel-box">
              <div class="bestiary-affinity-row">
                <span class="bestiary-affinity-lbl">Weak:</span>
                <div class="bestiary-affinity-pills">${weakPills}</div>
                ${resistPills ? `<span class="bestiary-affinity-lbl" style="margin-left:4px;">Resist:</span><div class="bestiary-affinity-pills">${resistPills}</div>` : ''}
              </div>
              <div class="bestiary-tactic-tip">${esc(entry.weaknessProfile.tacticTip)}</div>
              ${behaviorBlock}
            </div>`;
        } else {
          weaknessHtml = `
            <div class="bestiary-intel-box is-locked">
              <span class="bestiary-lock-inline">Weaknesses, Resistances &amp; Tactics unlock at ${BESTIARY_INTEL_THRESHOLDS.weaknesses} kills (${BESTIARY_INTEL_THRESHOLDS.weaknesses - entry.kills} to go)</span>
            </div>`;
        }

        let dropsSectionHtml = '';
        if (!r.hasDropsStarted) {
          dropsSectionHtml = `
            <div class="bestiary-drops-wrap">
              <div class="item-stats-line" style="font-weight:700; color:var(--ink-muted); margin-bottom:3px;">Drop Table — Locked</div>
              <div class="bestiary-lock-inline">Defeat ${BESTIARY_INTEL_THRESHOLDS.dropsStart} to begin cataloging drops (${BESTIARY_INTEL_THRESHOLDS.dropsStart - entry.kills} to go). Exact % rates calibrate from ${BESTIARY_INTEL_THRESHOLDS.ratesStart} → ${BESTIARY_MAX_KILLS} kills.</div>
            </div>`;
        } else {
          const dropsTitle = r.isComplete
            ? `Drop Table (${entry.drops.length} entries • 100% Calibrated)`
            : `Drop Table (${r.revealedDropItems}/${entry.drops.length} items • ${r.revealedDropRates}/${entry.drops.length} exact %)`;
          const dropsHtml = entry.drops
            .map((d) => {
              if (!d.itemRevealed) {
                return `
                  <span class="codex-drop-pill is-locked-drop" title="Defeat more of this creature (up to ${BESTIARY_INTEL_THRESHOLDS.dropsFull} kills) to uncover remaining drops">
                    <span class="codex-drop-mystery-badge">?</span>
                    <span style="color:var(--ink-muted);">??? <strong>?%</strong></span>
                  </span>`;
              }
              const rColor = RARITY_TABLE[d.rarity].color;
              const itemIcon = getItemSpriteDataUrl(d.templateId);
              const clsMeta = getItemClassBadgeMeta(d.templateId);
              const rateText = d.rateRevealed
                ? `<strong style="color:${rColor}">${d.chancePct}%</strong>`
                : `<strong style="color:var(--ink-muted);" title="Reach ${BESTIARY_INTEL_THRESHOLDS.ratesStart}–${BESTIARY_MAX_KILLS} kills to calibrate exact drop %">?%</strong>`;
              const titleText = d.rateRevealed
                ? `${d.name} (${clsMeta.label}) — ${d.chancePct}% drop rate (${RARITY_TABLE[d.rarity].label}+)`
                : `${d.name} (${clsMeta.label}) — Drop rate calibrating (reach ${BESTIARY_MAX_KILLS} kills for all exact %)`;
              return `
                <span class="codex-drop-pill" style="border-color:${rColor}55;" title="${esc(titleText)}">
                  <img src="${itemIcon}" alt="" class="codex-drop-icon" draggable="false" />
                  <span>${esc(d.name)} ${rateText}${d.obtainedBefore ? ' ✓' : ''}</span>
                  ${renderItemClassBadge(d.templateId, ctx.player, { mini: true })}
                </span>`;
            })
            .join('');
          dropsSectionHtml = `
            <div class="bestiary-drops-wrap" style="margin-top:2px;">
              <div class="item-stats-line" style="font-weight:700; color:var(--gold-bright); margin-bottom:4px;">${dropsTitle}</div>
              <div class="codex-drop-list">${dropsHtml || '<span style="color:var(--ink-muted)">Gold coins only</span>'}</div>
            </div>`;
        }

        const nextNote = r.isComplete
          ? `<div class="bestiary-next-intel is-complete">✓ Complete Archive — All stats, weaknesses &amp; exact drop rates unlocked!</div>`
          : `<div class="bestiary-next-intel">Next Intel (${r.nextUnlockKills} kills): <strong>${esc(r.nextUnlockLabel ?? '')}</strong> <span>(${Math.max(1, (r.nextUnlockKills ?? 1) - entry.kills)} to go)</span></div>`;

        html = `
          <div class="equip-tooltip-head" style="align-items:flex-start;">
            <div class="bestiary-detail-avatar" style="width:44px; height:44px; flex-shrink:0;">
              <img src="${iconUrl}" alt="${esc(entry.name)}" class="bestiary-detail-sprite" draggable="false" />
            </div>
            <div class="equip-tooltip-title-col">
              <div class="equip-tooltip-title-row">
                <strong style="color:var(--gold-bright);">${esc(entry.name)}</strong>
                <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
              </div>
              <div class="equip-tooltip-badges">
                <span class="lvl-tag">Lv.${entry.level}</span>
                <span class="bestiary-style-pill">${esc(entry.combatStyle)}</span>
                ${powerPillHtml}
              </div>
            </div>
          </div>
          <div class="bestiary-mastery-row" style="font-size:0.65rem;">
            <span>Research: <strong style="color:var(--gold-bright);">${Math.min(entry.kills, BESTIARY_MAX_KILLS)}/${BESTIARY_MAX_KILLS}</strong> (${r.pct}%)${entry.kills > BESTIARY_MAX_KILLS ? ` • ${entry.kills} slain` : ''}${stars ? ` • <span style="color:#fde68a;">${stars}</span>` : ''}</span>
            <span style="color:#86efac;">${bonusSummary}</span>
          </div>
          <div class="skill-xp-track bestiary-research-track" style="margin:2px 0 3px;">
            <div class="skill-xp-fill" style="width:${r.pct}%; background:${r.isComplete ? 'linear-gradient(90deg,#fbbf24,#fef08a)' : 'linear-gradient(90deg,#f59e0b,#fde047)'};"></div>
            <span class="bestiary-track-tick" style="left:10%;"></span>
            <span class="bestiary-track-tick" style="left:25%;"></span>
            <span class="bestiary-track-tick" style="left:50%;"></span>
          </div>
          ${nextNote}
          <div class="equip-tooltip-stats bestiary-vitals-box">
            <div>${pixelIconHtml('pin', 'px-icon-xs')} ${esc(entry.zoneLabel)} • <span style="color:var(--ink-muted);">${esc(entry.combatRole)}</span></div>
            <div>${vitalsLineHtml}</div>
            <div>${rewardsLineHtml}</div>
          </div>
          ${weaknessHtml}
          ${dropsSectionHtml}`;
      }

      mountAnchoredTooltip({
        owner: 'codex',
        key: `bestiary:${templateId}`,
        anchorEl,
        html,
        borderColor: r.isComplete ? '#fbbf24' : '#e5b864',
        preferredSide: 'right',
        wide: true,
        ariaLabel: r.hasIdentity ? entry.name : 'Unrecorded Creature',
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('codex');
          });
        }
      });
    };

    const filterHtml = zoneFilters
      .map(
        (f) =>
          `<button type="button" class="bestiary-filter-chip${modalUiState.bestiaryZoneFilter === f.id ? ' active' : ''}" data-bestiary-zone="${f.id}">${f.label}</button>`
      )
      .join('');

    const cardsHtml =
      filtered.length === 0
        ? `<p style="color:var(--ink-muted); font-size:0.76rem; grid-column:1 / -1; margin:8px 0;">No researched creatures or revealed drops match "${esc(modalUiState.bestiarySearch)}".</p>`
        : filtered
            .map((e) => {
              const iconUrl = ctx.getMonsterIconUrl(e.sprite);
              const isSel = modalUiState.activeEquipTooltipOwner === 'codex' && modalUiState.selectedBestiaryId === e.templateId;
              const r = e.research;
              const isKnown = r.hasIdentity;
              const stars = e.bonus.tier > 0 ? '★'.repeat(e.bonus.tier) + '☆'.repeat(4 - e.bonus.tier) : '';
              const subText = !isKnown
                ? '0% • Unknown'
                : r.isComplete
                  ? '★★★★ 100%'
                  : stars
                    ? `${stars} ${r.pct}%`
                    : `${r.stageLabel} • ${r.pct}%`;
              const cardTitle = !isKnown
                ? 'Unrecorded creature — defeat in the wild to begin Bestiary research'
                : `${e.name} (Lv.${e.level}) • Research ${r.pct}% (${e.kills}/${BESTIARY_MAX_KILLS} kills)`;
              return `
                <button
                  type="button"
                  class="bestiary-icon-card${isSel ? ' is-selected' : ''}${isKnown ? '' : ' is-undiscovered'}${r.isComplete ? ' is-mastered' : ''}"
                  data-bestiary-id="${e.templateId}"
                  data-tt-anchor="1"
                  data-tt-owner="codex"
                  title="${esc(cardTitle)}"
                >
                  <img src="${iconUrl}" alt="${isKnown ? esc(e.name) : 'Unknown creature'}" class="bestiary-sprite-img" draggable="false" />
                  <span class="bestiary-card-lv${isKnown ? '' : ' is-unknown'}">${isKnown ? `Lv.${e.level}` : 'Lv.?'}</span>
                  <span class="bestiary-card-name${isKnown ? '' : ' is-unknown'}">${isKnown ? esc(e.name) : '???'}</span>
                  <span class="bestiary-card-stars${isKnown ? '' : ' is-unknown'}">${subText}</span>
                  <span class="bestiary-card-meter"><span class="bestiary-card-meter-fill${r.isComplete ? ' is-complete' : ''}" style="width:${r.pct}%;"></span></span>
                </button>`;
            })
            .join('');

    container.innerHTML = `
      ${tabBar}
      <div class="bestiary-summary-strip">
        <span>Discovered: <strong style="color:var(--gold-bright);">${summary.discoveredCount}/${summary.totalCount}</strong></span>
        <span>Complete (100): <strong style="color:#86efac;">${summary.masteredCount}</strong></span>
        <span>Archive: <strong style="color:#fde68a;">${summary.avgResearchPct}%</strong></span>
        <span>Slain: <strong>${summary.totalKills}</strong></span>
      </div>
      <div class="ge-toolbar" style="margin-bottom:4px;">
        <input id="bestiary-search-input" class="ge-search-input" type="search" placeholder="Search researched monsters, weaknesses, or drops..." value="${esc(modalUiState.bestiarySearch)}" />
      </div>
      <div class="bestiary-filter-row is-scroll-strip">${filterHtml}</div>
      <div class="compact-inspector-hint" style="margin:3px 0 5px; padding:3px 7px;">0 kills = no data • Hunt to 100 kills for Power, Weaknesses &amp; exact %.</div>
      <div class="bestiary-icon-grid">${cardsHtml}</div>
    `;

    bindEquipTooltipScrollDismiss(container, 'codex');

    const bestiarySearchEl = container.querySelector<HTMLInputElement>('#bestiary-search-input');
    bestiarySearchEl?.addEventListener('input', () => {
      modalUiState.bestiarySearch = bestiarySearchEl.value;
      dismissEquipTooltip('codex');
      renderCodex(container, ctx);
      const next = container.querySelector<HTMLInputElement>('#bestiary-search-input');
      if (next) {
        next.focus();
        next.setSelectionRange(next.value.length, next.value.length);
      }
    });

    container.querySelectorAll<HTMLButtonElement>('[data-codex-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dismissEquipTooltip('codex');
        modalUiState.codexTab = btn.dataset.codexTab as 'bestiary' | 'rates';
        renderCodex(container, ctx);
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-bestiary-zone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        dismissEquipTooltip('codex');
        modalUiState.bestiaryZoneFilter = btn.dataset.bestiaryZone ?? 'all';
        renderCodex(container, ctx);
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-bestiary-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.bestiaryId ?? '';
        if (!id) return;
        if (modalUiState.activeEquipTooltipOwner === 'codex' && modalUiState.activeEquipTooltipKey === `bestiary:${id}`) {
          dismissEquipTooltip('codex');
        } else {
          openBestiaryTooltip(id, btn);
        }
      });
    });

    if (modalUiState.activeEquipTooltipOwner === 'codex' && modalUiState.selectedBestiaryId) {
      const anchor = container.querySelector<HTMLButtonElement>(`[data-bestiary-id="${modalUiState.selectedBestiaryId}"]`);
      if (anchor) {
        openBestiaryTooltip(modalUiState.selectedBestiaryId, anchor);
      } else {
        dismissEquipTooltip('codex');
      }
    }
    return;
  }

  const rarityRows = RARITY_ORDER.map((id) => {
    const r = RARITY_TABLE[id];
    return `
      <tr>
        <td style="color:${r.color}; font-weight:700;">${r.label}</td>
        <td>${r.weight}%</td>
        <td>${Math.round(r.statMultiplier * 100)}%</td>
        <td>+${r.bonusAffixCount} random affixes</td>
      </tr>`;
  }).join('');

  const researchedDropEntries = entries.filter((e) => e.research.hasDropsStarted);
  const monsterRows = researchedDropEntries
    .map((e) => {
      const revealedPills = e.drops
        .filter((d) => d.itemRevealed)
        .map((d) => {
          const rColor = RARITY_TABLE[d.rarity].color;
          const iconUrl = getItemSpriteDataUrl(d.templateId);
          const rateLabel = d.rateRevealed
            ? `<strong style="color:${rColor}">${d.chancePct}%</strong>`
            : `<strong style="color:var(--ink-muted);">?%</strong>`;
          return `<span class="codex-drop-pill" style="border-color:${rColor}44;"><img src="${iconUrl}" alt="" class="codex-drop-icon" draggable="false" /><span>${esc(d.name)} ${rateLabel}${d.obtainedBefore ? ' ✓' : ''}</span>${renderItemClassBadge(d.templateId, ctx.player, { mini: true })}</span>`;
        });
      const hiddenCount = e.drops.length - revealedPills.length;
      if (hiddenCount > 0) {
        revealedPills.push(
          `<span class="codex-drop-pill is-locked-drop"><span class="codex-drop-mystery-badge">?</span><span style="color:var(--ink-muted);">+${hiddenCount} uncataloged</span></span>`
        );
      }
      return `
        <tr>
          <td>
            <strong>${esc(e.name)}</strong>${e.isBoss ? ` ${pixelIconHtml('crown', 'px-icon-xs')}` : ''}
            <br/>
            <span style="color:var(--ink-muted)">Lv.${e.level} • PL ${e.powerLevel} • Research ${e.research.pct}% (${Math.min(e.kills, BESTIARY_MAX_KILLS)}/${BESTIARY_MAX_KILLS})</span>
          </td>
          <td><div class="codex-drop-list">${revealedPills.join('')}</div></td>
        </tr>`;
    })
    .join('');

  const researchedArchiveHtml =
    researchedDropEntries.length === 0
      ? `<div class="bestiary-intel-box is-locked" style="margin-top:6px;">
           <div style="font-weight:700; color:var(--gold-bright); margin-bottom:2px;">No Creature Drop Archives Yet</div>
           <div class="bestiary-lock-inline">Defeat ${BESTIARY_INTEL_THRESHOLDS.dropsStart}+ of any creature to start recording its drops here. Exact % drop rates calibrate between ${BESTIARY_INTEL_THRESHOLDS.ratesStart} and ${BESTIARY_MAX_KILLS} kills!</div>
         </div>`
      : `<table class="codex-table">
           <thead><tr><th>Researched Creature</th><th>Cataloged Drops</th></tr></thead>
           <tbody>${monsterRows}</tbody>
         </table>`;

  container.innerHTML = `
    ${tabBar}
    <div>
      <h3 class="section-heading">Item Rarity Drop Weights</h3>
      <table class="codex-table">
        <thead><tr><th>Rarity</th><th>Base Weight</th><th>Stat Scale</th><th>Bonus Rolls</th></tr></thead>
        <tbody>${rarityRows}</tbody>
      </table>
    </div>
    <div>
      <h3 class="section-heading">Researched Monster Drop Archive (${researchedDropEntries.length}/${entries.length})</h3>
      ${researchedArchiveHtml}
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-codex-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.codexTab = btn.dataset.codexTab as 'bestiary' | 'rates';
      renderCodex(container, ctx);
    });
  });
}


export function renderMarket(container: HTMLElement, ctx: ModalContext): void {
  const { player, market, compactPhone, serverNow } = ctx;
  const listings = market?.listings ?? [];
  const myListings = market?.myListings ?? [];
  const buyOrders = market?.buyOrders ?? [];
  const myBuyOrders = market?.myBuyOrders ?? [];
  const mailbox = market?.mailbox ?? [];
  const recentSales = market?.recentSales ?? [];
  const priceStats = market?.priceStats ?? {};

  const formatExpiry = (expiresAt: number | undefined): string => {
    if (!expiresAt) return '72h';
    const remMs = Math.max(0, expiresAt - serverNow);
    const hrs = Math.ceil(remMs / 3_600_000);
    return hrs <= 1 ? '<1h left' : `${hrs}h left`;
  };

  const renderPriceGuidePill = (templateId: string): string => {
    const stat = priceStats[templateId];
    if (!stat) return '';
    return `<span class="item-rarity-pill" style="color:#93c5fd; border-color:rgba(147,197,253,0.4);" title="Rolling 60-sale median ${stat.medianUnitPrice.toLocaleString()}g, avg ${stat.avgUnitPrice.toLocaleString()}g (${stat.volume} sold)">Med ${stat.medianUnitPrice.toLocaleString()}g</span>`;
  };

  const subTabsHtml = `
    <div class="talents-tabs" role="tablist">
      <button type="button" class="talents-tab-btn${modalUiState.marketTab === 'browse' ? ' active' : ''}" data-ge-tab="browse" id="tab-ge-browse">
        Browse (${listings.length})
      </button>
      <button type="button" class="talents-tab-btn${modalUiState.marketTab === 'buy_orders' ? ' active' : ''}" data-ge-tab="buy_orders" id="tab-ge-buy-orders">
        Buy Orders (${buyOrders.length})
      </button>
      <button type="button" class="talents-tab-btn${modalUiState.marketTab === 'sell' ? ' active' : ''}" data-ge-tab="sell" id="tab-ge-sell">
        Sell (${myListings.length}/${MAX_MARKET_LISTINGS_PER_PLAYER})
      </button>
      <button type="button" class="talents-tab-btn${modalUiState.marketTab === 'mailbox' ? ' active' : ''}" data-ge-tab="mailbox" id="tab-ge-mailbox">
        Mailbox${mailbox.length > 0 ? ` <span class="tab-badge-gold">${mailbox.length}</span>` : ' (0)'}
      </button>
      <button type="button" class="talents-tab-btn${modalUiState.marketTab === 'recent' ? ' active' : ''}" data-ge-tab="recent" id="tab-ge-recent">
        Sales (${recentSales.length})
      </button>
    </div>
  `;

  let openGeListingTooltip: ((listingId: string, anchorEl: HTMLElement) => void) | null = null;

  const renderListingCards = (queryText: string): string => {
    const q = queryText.trim().toLowerCase();
    const filtered = listings
      .filter((l) => {
        if (modalUiState.marketCategoryFilter !== 'all' && l.category !== modalUiState.marketCategoryFilter) return false;
        if (modalUiState.marketClassOnly) {
          const tpl = ITEM_TEMPLATES[l.item.templateId];
          const reqCls = l.item.classRestriction ?? tpl?.classRestriction;
          if (reqCls && reqCls !== player.classId) return false;
        }
        if (q && !l.item.name.toLowerCase().includes(q) && !l.sellerName.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (modalUiState.marketSort === 'price_asc') return a.priceGold - b.priceGold;
        if (modalUiState.marketSort === 'price_desc') return b.priceGold - a.priceGold;
        return (b.listedAt ?? 0) - (a.listedAt ?? 0);
      });
    if (filtered.length === 0) {
      return `<p style="color:var(--ink-muted); font-size:0.78rem; margin:8px 0;">No active listings match this filter. List an item under Sell or post a Buy Order!</p>`;
    }
    return filtered
      .map((l) => {
        const item = l.item;
        const r = RARITY_TABLE[item.rarity];
        const upg = item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : '';
        const qty = item.quantity > 1 ? ` ×${item.quantity}` : '';
        const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : undefined;
        const isMine = l.sellerId === player.id;
        const canAfford = player.gold >= l.priceGold;
        const isSel = modalUiState.activeEquipTooltipOwner === 'market' && modalUiState.inspectedMarketListingId === l.id;
        const compareHtml =
          !compactPhone && item.kind === 'equipment' && item.slot
            ? renderEquipCompareHtml(player, eff, item.slot, true)
            : '';
        return `
          <div class="ge-listing-card${isSel ? ' is-selected' : ''}" style="border-color:${isSel ? '#ffe07d' : `${r.color}55`};">
            <button
              type="button"
              class="ge-listing-inspect-btn"
              data-ge-inspect="${l.id}"
              data-tt-anchor="1"
              data-tt-owner="market"
              title="Tap to inspect full item stats"
            >
              ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
            </button>
            <div class="ge-listing-info" data-ge-inspect="${l.id}" style="cursor:pointer;">
              <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                <strong style="color:${r.color}">${esc(item.name)}${upg}${qty}</strong>
                ${renderItemClassBadge(item, player)}
                ${renderPriceGuidePill(item.templateId)}
              </div>
              <span class="ge-listing-sub">${item.kind === 'equipment' ? formatStats(eff ?? {}) : esc(item.description)}</span>
              ${compareHtml}
              <span class="ge-listing-seller">Seller: <strong>${esc(l.sellerName)}</strong>${isMine ? ' (You)' : ''} • ${formatExpiry(l.expiresAt)}</span>
            </div>
            <div class="ge-listing-actions">
              <span class="ge-price-tag">${l.priceGold.toLocaleString()}g</span>
              ${
                isMine
                  ? `<button type="button" class="btn-secondary btn-xs" data-ge-cancel="${l.id}">Cancel</button>`
                  : `<button type="button" class="btn-primary btn-xs" data-ge-buy="${l.id}" data-ge-price="${l.priceGold}" ${canAfford ? '' : 'disabled'}>Buy</button>`
              }
            </div>
          </div>`;
      })
      .join('');
  };

  let bodyHtml = '';

  let openGeSellTooltip: ((item: ItemInstance, anchorEl: HTMLElement) => void) | null = null;

  if (modalUiState.marketTab === 'browse') {
    openGeListingTooltip = (listingId: string, anchorEl: HTMLElement): void => {
      const listing = listings.find((l) => l.id === listingId);
      if (!listing) return;
      modalUiState.inspectedMarketListingId = listing.id;
      const item = listing.item;
      const r = RARITY_TABLE[item.rarity];
      const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : undefined;
      const compareHtml =
        item.kind === 'equipment' && item.slot
          ? renderEquipCompareHtml(player, eff, item.slot, false)
          : '';
      const isMine = listing.sellerId === player.id;
      const canAfford = player.gold >= listing.priceGold;
      const html = `
        <div class="equip-tooltip-head">
          ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}${item.quantity > 1 ? ` ×${item.quantity}` : ''}</strong>
              <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              <span class="item-rarity-pill" style="color:${r.color};">${r.label}</span>
              ${renderItemClassBadge(item, player)}
              ${getItemScrollBadge(item)}
              ${renderPriceGuidePill(item.templateId)}
            </div>
          </div>
        </div>
        ${eff ? `<div class="equip-tooltip-stats">${formatStats(eff)}</div>` : `<div class="equip-tooltip-stats">${esc(item.description)}</div>`}
        ${renderLegendaryAspectCallout(item, false)}
        ${compareHtml}
        <div style="font-size:0.68rem; color:var(--ink-muted); margin-top:2px;">
          Seller: <strong>${esc(listing.sellerName)}</strong> • Price: <strong style="color:var(--gold-bright);">${listing.priceGold.toLocaleString()}g</strong> • ${formatExpiry(listing.expiresAt)}
        </div>
        <div class="equip-tooltip-actions">
          ${
            isMine
              ? `<button type="button" class="btn-secondary btn-xs" id="btn-ge-tt-cancel">Cancel Listing</button>`
              : `<button type="button" class="btn-primary btn-xs" id="btn-ge-tt-buy" data-ge-price="${listing.priceGold}" ${canAfford ? '' : 'disabled'}>Buy (${listing.priceGold.toLocaleString()}g)</button>`
          }
        </div>`;

      mountAnchoredTooltip({
        owner: 'market',
        key: `ge-browse:${listing.id}`,
        anchorEl,
        html,
        borderColor: r.color,
        preferredSide: 'right',
        wide: true,
        ariaLabel: item.name,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('market');
          });
          tooltipEl.querySelector<HTMLButtonElement>('#btn-ge-tt-cancel')?.addEventListener('click', () => {
            dismissEquipTooltip('market');
            ctx.send({ type: 'market_cancel', listingId: listing.id });
          });
          const buyBtn = tooltipEl.querySelector<HTMLButtonElement>('#btn-ge-tt-buy');
          buyBtn?.addEventListener('click', () => {
            if (listing.priceGold >= 250 && buyBtn.dataset.confirmed !== '1') {
              buyBtn.dataset.confirmed = '1';
              buyBtn.textContent = `Confirm ${listing.priceGold.toLocaleString()}g?`;
              buyBtn.classList.add('btn-danger');
              return;
            }
            dismissEquipTooltip('market');
            ctx.send({ type: 'market_buy', listingId: listing.id });
          });
        }
      });
    };

    const catPills = MARKET_CATEGORY_META.map(
      (c) =>
        `<button type="button" class="hs-cat-pill${modalUiState.marketCategoryFilter === c.id ? ' active' : ''}" data-ge-cat="${c.id}">${esc(c.label)}</button>`
    ).join('');

    const sortPills = [
      { id: 'newest', label: 'Newest' },
      { id: 'price_asc', label: 'Price ↑' },
      { id: 'price_desc', label: 'Price ↓' }
    ]
      .map(
        (s) =>
          `<button type="button" class="hs-cat-pill${modalUiState.marketSort === s.id ? ' active' : ''}" data-ge-sort="${s.id}">${s.label}</button>`
      )
      .join('');

    bodyHtml = `
      <div class="ge-toolbar">
        <input id="ge-search-input" class="ge-search-input" type="search" placeholder="Search item or seller..." value="${esc(modalUiState.marketSearchQuery)}" />
        <button type="button" class="btn-secondary btn-xs" id="btn-ge-refresh">Refresh</button>
      </div>
      <div class="hs-cat-group">${catPills}</div>
      <div class="ge-sort-row">
        <div class="ge-sort-pills">${sortPills}</div>
        <button type="button" class="hs-cat-pill${modalUiState.marketClassOnly ? ' active' : ''}" id="btn-ge-class-only" title="Hide gear restricted to other classes">My Class</button>
      </div>
      <div id="ge-listings-wrap" class="ge-list">${renderListingCards(modalUiState.marketSearchQuery)}</div>
    `;
  } else if (modalUiState.marketTab === 'buy_orders') {
    const allTemplates = Object.values(ITEM_TEMPLATES)
      .filter((t) => t.kind !== ('quest' as string))
      .sort((a, b) => a.name.localeCompare(b.name));
    const q = modalUiState.marketBuyOrderSearch.trim().toLowerCase();
    const filteredTemplates = q
      ? allTemplates.filter((t) => t.name.toLowerCase().includes(q) || t.id.toLowerCase().includes(q))
      : allTemplates;
    const selectedTpl =
      filteredTemplates.find((t) => t.id === modalUiState.marketBuyOrderTemplateId) ??
      filteredTemplates[0] ??
      allTemplates[0];
    if (selectedTpl && modalUiState.marketBuyOrderTemplateId !== selectedTpl.id) {
      modalUiState.marketBuyOrderTemplateId = selectedTpl.id;
    }
    const selStat = selectedTpl ? priceStats[selectedTpl.id] : undefined;
    const boQty = selectedTpl?.stackable ? Math.max(1, Math.min(99, modalUiState.marketBuyOrderQty)) : 1;
    const boUnit = Math.max(1, Math.floor(Number(modalUiState.marketBuyOrderPrice) || 1));
    const boTotal = boQty * boUnit;
    const canPostOrder =
      Boolean(selectedTpl) &&
      myBuyOrders.length < MAX_MARKET_BUY_ORDERS_PER_PLAYER &&
      player.gold >= boTotal;

    const myOrdersHtml =
      myBuyOrders.length === 0
        ? `<p style="color:var(--ink-muted); font-size:0.74rem; margin:4px 0;">No active Buy Orders (${MAX_MARKET_BUY_ORDERS_PER_PLAYER} slots free).</p>`
        : myBuyOrders
            .map((o) => {
              const r = RARITY_TABLE[o.rarity] ?? RARITY_TABLE.common;
              return `
                <div class="ge-listing-card" style="border-color:${r.color}55;">
                  ${renderItemIconTile(o.templateId, o.rarity, { quantity: o.quantity - o.filledQuantity, compact: true, viewerClassId: player.classId })}
                  <div class="ge-listing-info">
                    <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                      <strong style="color:${r.color}">${esc(o.itemName)}</strong>
                      <span class="item-rarity-pill">${o.filledQuantity}/${o.quantity} filled</span>
                    </div>
                    <span class="ge-listing-sub">Max <strong style="color:var(--gold-bright)">${o.maxUnitPrice.toLocaleString()}g</strong> ea • Escrow: ${o.escrowedGold.toLocaleString()}g • ${formatExpiry(o.expiresAt)}</span>
                  </div>
                  <button type="button" class="btn-secondary btn-xs" data-ge-cancel-order="${o.id}">Cancel</button>
                </div>`;
            })
            .join('');

    const realmOrdersHtml =
      buyOrders.length === 0
        ? `<p style="color:var(--ink-muted); font-size:0.74rem; margin:4px 0;">No standing Buy Orders yet. Post a bid above — matching listings auto-fill instantly!</p>`
        : buyOrders
            .slice(0, 20)
            .map((o) => {
              const r = RARITY_TABLE[o.rarity] ?? RARITY_TABLE.common;
              const rem = Math.max(1, o.quantity - o.filledQuantity);
              return `
                <div class="ge-sale-row">
                  <img src="${getItemSpriteDataUrl(o.templateId)}" alt="" class="cook-ing-icon" style="width:22px; height:22px;" draggable="false" />
                  <div style="flex:1; min-width:0;">
                    <strong style="color:${r.color}; font-size:0.76rem;">${esc(o.itemName)} ×${rem}</strong>
                    <div style="font-size:0.65rem; color:var(--ink-muted);">Buyer: ${esc(o.buyerName)} • ${formatExpiry(o.expiresAt)}</div>
                  </div>
                  <span class="ge-price-tag">${o.maxUnitPrice.toLocaleString()}g/ea</span>
                </div>`;
            })
            .join('');

    bodyHtml = `
      <div class="pq-card" style="margin-bottom:8px;">
        <div class="pq-card-head">
          <strong>Post Buy Order (72h Escrow)</strong>
          <span class="item-rarity-pill">${myBuyOrders.length}/${MAX_MARKET_BUY_ORDERS_PER_PLAYER}</span>
        </div>
        <div style="font-size:0.7rem; color:var(--ink-muted); margin-bottom:6px;">
          Matches cheaper Sell listings immediately and refunds any price savings! Unfilled bids auto-refund after 72h.
        </div>
        <div style="display:flex; flex-direction:column; gap:6px;">
          <input id="ge-bo-search" class="ge-search-input" type="search" placeholder="Filter item catalog..." value="${esc(modalUiState.marketBuyOrderSearch)}" />
          <select id="ge-bo-select" style="width:100%; padding:6px 8px; border-radius:6px; background:rgba(16,13,10,0.85); border:1px solid rgba(229,190,106,0.35); color:#f4ecdf; font-size:0.78rem;">
            ${filteredTemplates
              .slice(0, 120)
              .map(
                (t) =>
                  `<option value="${esc(t.id)}"${selectedTpl?.id === t.id ? ' selected' : ''}>${esc(t.name)}${priceStats[t.id] ? ` (Med ${priceStats[t.id].medianUnitPrice}g)` : ''}</option>`
              )
              .join('')}
          </select>
          <div class="ge-sell-controls">
            <label class="ge-field">
              <span>Qty${selectedTpl?.stackable ? ' (1-99)' : ' (1)'}</span>
              <input id="ge-bo-qty" type="number" min="1" max="${selectedTpl?.stackable ? 99 : 1}" value="${boQty}" ${selectedTpl?.stackable ? '' : 'disabled'} />
            </label>
            <label class="ge-field">
              <span>Max Gold / Unit</span>
              <input id="ge-bo-price" type="number" min="1" max="9999999" value="${esc(modalUiState.marketBuyOrderPrice)}" />
            </label>
          </div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap; font-size:0.7rem; color:var(--ink-muted);">
            <span id="ge-bo-escrow-preview">Escrow Total: <strong style="color:var(--gold-bright);">${boTotal.toLocaleString()}g</strong>${selStat ? ` • Recent Med: ${selStat.medianUnitPrice.toLocaleString()}g` : ''}</span>
            <button type="button" class="btn-primary btn-xs" id="btn-ge-post-buy-order" ${canPostOrder ? '' : 'disabled'}>Post Buy Order</button>
          </div>
        </div>
      </div>
      <div>
        <h3 class="section-heading">Your Buy Orders (${myBuyOrders.length}/${MAX_MARKET_BUY_ORDERS_PER_PLAYER})</h3>
        <div class="ge-list">${myOrdersHtml}</div>
      </div>
      <div>
        <h3 class="section-heading">Realm Open Bids (${buyOrders.length})</h3>
        <div class="ge-list">${realmOrdersHtml}</div>
      </div>
    `;
  } else if (modalUiState.marketTab === 'sell') {
    const unlockedBag = player.inventory.filter((it) => !it.locked);

    openGeSellTooltip = (item: ItemInstance, anchorEl: HTMLElement): void => {
      const stat = priceStats[item.templateId];
      if (modalUiState.selectedSellItemId !== item.id) {
        modalUiState.selectedSellItemId = item.id;
        const suggestedUnit = stat?.medianUnitPrice ?? Math.max(10, item.sellValue * 3);
        modalUiState.selectedSellUnitPrice = suggestedUnit;
        modalUiState.selectedSellPrice = String(suggestedUnit * Math.max(1, item.quantity));
        modalUiState.selectedSellQty = item.quantity;
      }
      const tpl = ITEM_TEMPLATES[item.templateId];
      const isStack = Boolean(tpl?.stackable && item.quantity > 1);
      const parsedPrice = Math.max(1, Math.floor(Number(modalUiState.selectedSellPrice) || 1));
      const { feeGold, sellerNetGold } = computeMarketSalePayout(parsedPrice);
      const r = RARITY_TABLE[item.rarity];
      const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : undefined;
      const compareHtml =
        item.kind === 'equipment' && item.slot
          ? renderEquipCompareHtml(player, eff, item.slot, true)
          : '';
      const topBid = buyOrders
        .filter((o) => o.templateId === item.templateId && o.buyerId !== player.id)
        .sort((a, b) => b.maxUnitPrice - a.maxUnitPrice)[0];
      const html = `
        <div class="equip-tooltip-head">
          ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
          <div class="equip-tooltip-title-col">
            <div class="equip-tooltip-title-row">
              <strong style="color:${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</strong>
              <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
            </div>
            <div class="equip-tooltip-badges">
              ${renderItemClassBadge(item, player)}
              <span class="item-rarity-pill">Vendor ${item.sellValue}g</span>
              ${stat ? `<span class="item-rarity-pill" style="color:#93c5fd;">Med ${stat.medianUnitPrice.toLocaleString()}g (${stat.volume} sold)</span>` : ''}
            </div>
          </div>
        </div>
        ${eff ? `<div class="equip-tooltip-stats">${formatStats(eff)}</div>` : ''}
        ${compareHtml}
        ${topBid ? `<div style="font-size:0.68rem; color:#86efac; margin-top:2px;">Top Buy Order: <strong>${topBid.maxUnitPrice.toLocaleString()}g/ea</strong> (×${topBid.quantity - topBid.filledQuantity}) — pricing ≤ that fills instantly!</div>` : ''}
        <div style="font-size:0.66rem; color:var(--ink-muted);">5% GE fee on sales ≥ 20g • Expires in 72h</div>
        <div class="ge-sell-controls" style="margin-top:2px;">
          ${
            isStack
              ? `<label class="ge-field"><span>Qty (1-${item.quantity})</span><input id="ge-sell-qty" type="number" min="1" max="${item.quantity}" value="${Math.min(item.quantity, Math.max(1, modalUiState.selectedSellQty))}" /></label>`
              : ''
          }
          <label class="ge-field">
            <span>Total Price (Gold)</span>
            <input id="ge-sell-price" type="number" min="1" max="9999999" value="${esc(modalUiState.selectedSellPrice)}" />
          </label>
        </div>
        <div id="ge-fee-preview" style="font-size:0.68rem; color:var(--ink-muted);">
          Estimated payout: <strong style="color:#6ee787;">+${sellerNetGold.toLocaleString()}g</strong>${feeGold > 0 ? ` (after ${feeGold.toLocaleString()}g 5% fee)` : ' (no fee under 20g)'}
        </div>
        <div class="equip-tooltip-actions">
          ${topBid ? `<button type="button" class="btn-secondary btn-xs" id="btn-ge-match-bid">Match Top Bid</button>` : ''}
          ${stat ? `<button type="button" class="btn-secondary btn-xs" id="btn-ge-match-median">Match Med</button>` : ''}
          <button type="button" class="btn-primary btn-xs" id="btn-ge-list-submit" ${myListings.length >= MAX_MARKET_LISTINGS_PER_PLAYER ? 'disabled' : ''}>
            List on Exchange
          </button>
        </div>`;

      mountAnchoredTooltip({
        owner: 'market',
        key: `ge-sell:${item.id}`,
        anchorEl,
        html,
        borderColor: r.color,
        preferredSide: 'right',
        wide: true,
        ariaLabel: `List ${item.name}`,
        bindEvents: (tooltipEl) => {
          tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
            dismissEquipTooltip('market');
          });
          const priceInput = tooltipEl.querySelector<HTMLInputElement>('#ge-sell-price');
          const qtyInput = tooltipEl.querySelector<HTMLInputElement>('#ge-sell-qty');
          const updateFeePreview = () => {
            const preview = tooltipEl.querySelector<HTMLElement>('#ge-fee-preview');
            if (preview) {
              const p = Math.max(1, Math.floor(Number(modalUiState.selectedSellPrice) || 1));
              const payout = computeMarketSalePayout(p);
              preview.innerHTML = `Estimated payout: <strong style="color:#6ee787;">+${payout.sellerNetGold.toLocaleString()}g</strong>${payout.feeGold > 0 ? ` (after ${payout.feeGold.toLocaleString()}g 5% fee)` : ' (no fee under 20g)'}`;
            }
          };
          priceInput?.addEventListener('input', () => {
            modalUiState.selectedSellPrice = priceInput.value;
            const curQty = qtyInput ? Math.max(1, Math.floor(Number(qtyInput.value) || 1)) : Math.max(1, item.quantity);
            const curTotal = Math.max(1, Math.floor(Number(priceInput.value) || 1));
            modalUiState.selectedSellUnitPrice = curTotal / curQty;
            updateFeePreview();
          });
          qtyInput?.addEventListener('input', () => {
            const nextQty = Math.min(item.quantity, Math.max(1, Math.floor(Number(qtyInput.value) || 1)));
            modalUiState.selectedSellQty = nextQty;
            if (priceInput && modalUiState.selectedSellUnitPrice > 0) {
              const rescaled = Math.max(1, Math.round(modalUiState.selectedSellUnitPrice * nextQty));
              modalUiState.selectedSellPrice = String(rescaled);
              priceInput.value = String(rescaled);
              updateFeePreview();
            }
          });
          tooltipEl.querySelector<HTMLButtonElement>('#btn-ge-match-bid')?.addEventListener('click', () => {
            if (!topBid || !priceInput) return;
            const qty = qtyInput ? Math.min(item.quantity, Math.max(1, Math.floor(Number(qtyInput.value) || 1))) : item.quantity;
            modalUiState.selectedSellUnitPrice = topBid.maxUnitPrice;
            const matched = Math.max(1, topBid.maxUnitPrice * qty);
            modalUiState.selectedSellPrice = String(matched);
            priceInput.value = String(matched);
            updateFeePreview();
          });
          tooltipEl.querySelector<HTMLButtonElement>('#btn-ge-match-median')?.addEventListener('click', () => {
            if (!stat || !priceInput) return;
            const qty = qtyInput ? Math.min(item.quantity, Math.max(1, Math.floor(Number(qtyInput.value) || 1))) : item.quantity;
            modalUiState.selectedSellUnitPrice = stat.medianUnitPrice;
            const matched = Math.max(1, stat.medianUnitPrice * qty);
            modalUiState.selectedSellPrice = String(matched);
            priceInput.value = String(matched);
            updateFeePreview();
          });
          tooltipEl.querySelector<HTMLButtonElement>('#btn-ge-list-submit')?.addEventListener('click', () => {
            const priceGold = Math.floor(Number(priceInput?.value ?? modalUiState.selectedSellPrice));
            const quantity = qtyInput ? Math.floor(Number(qtyInput.value)) : undefined;
            dismissEquipTooltip('market');
            ctx.send({ type: 'market_list_item', itemId: item.id, priceGold, quantity });
          });
        }
      });
    };

    const activeListingsHtml =
      myListings.length === 0
        ? `<p style="color:var(--ink-muted); font-size:0.74rem; margin:4px 0;">No active listings yet (${MAX_MARKET_LISTINGS_PER_PLAYER} slots free).</p>`
        : myListings
            .map((l) => {
              const r = RARITY_TABLE[l.item.rarity];
              const qty = l.item.quantity > 1 ? ` ×${l.item.quantity}` : '';
              const upg = l.item.upgradeLevel > 0 ? ` +${l.item.upgradeLevel}` : '';
              return `
                <div class="ge-listing-card" style="border-color:${r.color}55;">
                  ${renderItemIconTile(l.item.templateId, l.item.rarity, { upgradeLevel: l.item.upgradeLevel, quantity: l.item.quantity, compact: true, viewerClassId: player.classId })}
                  <div class="ge-listing-info">
                    <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
                      <strong style="color:${r.color}">${esc(l.item.name)}${upg}${qty}</strong>
                      ${renderItemClassBadge(l.item, player)}
                    </div>
                    <span class="ge-listing-sub">Listed for <strong style="color:var(--gold-bright)">${l.priceGold.toLocaleString()}g</strong> • ${formatExpiry(l.expiresAt)}</span>
                  </div>
                  <button type="button" class="btn-secondary btn-xs" data-ge-cancel="${l.id}">Cancel</button>
                </div>`;
            })
            .join('');

    const sellFormHtml =
      unlockedBag.length === 0
        ? `<p style="color:var(--ink-muted); font-size:0.78rem; margin:6px 0;">No unlocked items in your Backpack to list. Unlock items in Bag to trade them.</p>`
        : `
          <div class="compact-inspector-hint" style="margin-bottom:6px;">Tap any unlocked Backpack item below to see Price Guide &amp; list it.</div>
          <div class="compact-icon-grid" style="margin-bottom:8px;">
            ${unlockedBag
              .map((it) => {
                const ir = RARITY_TABLE[it.rarity];
                const clsMeta = getItemClassBadgeMeta(it);
                const isSel = modalUiState.activeEquipTooltipOwner === 'market' && modalUiState.selectedSellItemId === it.id;
                return `
                  <button
                    type="button"
                    class="compact-icon-tile${isSel ? ' is-selected' : ''}"
                    data-ge-pick="${it.id}"
                    data-tt-anchor="1"
                    data-tt-owner="market"
                    data-base-border-color="${ir.color}"
                    style="border-color:${isSel ? '#ffe07d' : ir.color};"
                    title="${esc(it.name)} • ${esc(clsMeta.label)}"
                  >
                    <img src="${getItemSpriteDataUrl(it.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                    ${it.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${it.upgradeLevel}</span>` : ''}
                    ${it.quantity > 1 ? `<span class="compact-tile-qty">×${it.quantity}</span>` : renderItemClassCornerPip(it, player.classId, 'is-br')}
                  </button>`;
              })
              .join('')}
          </div>`;

    bodyHtml = `
      <div>
        <h3 class="section-heading">List Item from Backpack</h3>
        ${sellFormHtml}
      </div>
      <div>
        <h3 class="section-heading">Your Active Listings (${myListings.length}/${MAX_MARKET_LISTINGS_PER_PLAYER})</h3>
        <div class="ge-list">${activeListingsHtml}</div>
      </div>
    `;
  } else if (modalUiState.marketTab === 'mailbox') {
    const mailRows =
      mailbox.length === 0
        ? `<p style="color:var(--ink-muted); font-size:0.78rem; margin:8px 0;">Your Grand Exchange Mailbox is empty. Gold from sales, filled Buy Orders &amp; 72h returns arrive here!</p>`
        : mailbox
            .map((m) => {
              const isGold = m.kind === 'sale_gold' || m.kind === 'buy_order_refund';
              const titleHtml =
                m.kind === 'sale_gold'
                  ? `${pixelIconHtml('coin', 'px-icon-xs')} +${(m.gold ?? 0).toLocaleString()}g Sale Payout`
                  : m.kind === 'buy_order_refund'
                    ? `${pixelIconHtml('coin', 'px-icon-xs')} +${(m.gold ?? 0).toLocaleString()}g Buy Order Refund`
                    : m.kind === 'buy_order_item'
                      ? `${pixelIconHtml('crate', 'px-icon-xs')} Bought: ${esc(m.item?.name ?? 'Item')}${(m.item?.quantity ?? 1) > 1 ? ` ×${m.item!.quantity}` : ''}`
                      : `${pixelIconHtml('crate', 'px-icon-xs')} Returned: ${esc(m.item?.name ?? 'Item')}`;
              return `
                <div class="ge-listing-card">
                  <div class="ge-listing-info">
                    <strong style="color:${isGold ? '#fde047' : '#7dd3fc'};">${titleHtml}</strong>
                    <span class="ge-listing-sub">${esc(m.summary)}</span>
                  </div>
                  <button type="button" class="btn-primary btn-xs" data-ge-claim="${m.id}">Claim</button>
                </div>`;
            })
            .join('');

    bodyHtml = `
      <div class="ge-toolbar" style="justify-content:space-between;">
        <span style="font-size:0.74rem; color:var(--ink-muted);">Sales &amp; Buy Orders complete even while offline!</span>
        <button type="button" class="btn-primary btn-xs" id="btn-ge-claim-all" ${mailbox.length === 0 ? 'disabled' : ''}>Claim All (${mailbox.length})</button>
      </div>
      <div class="ge-list">${mailRows}</div>
    `;
  } else {
    const salesRows =
      recentSales.length === 0
        ? `<p style="color:var(--ink-muted); font-size:0.78rem; margin:8px 0;">No completed Grand Exchange trades recorded yet.</p>`
        : recentSales
            .map((s) => {
              const r = RARITY_TABLE[s.rarity] ?? RARITY_TABLE.common;
              return `
                <div class="ge-sale-row">
                  <img src="${getItemSpriteDataUrl(s.templateId)}" alt="" class="cook-ing-icon" style="width:22px; height:22px;" draggable="false" />
                  <div style="flex:1; min-width:0;">
                    <strong style="color:${r.color}; font-size:0.78rem;">${esc(s.itemName)}${s.quantity > 1 ? ` ×${s.quantity}` : ''}</strong>
                    <div style="font-size:0.66rem; color:var(--ink-muted);">${esc(s.sellerName)} → ${esc(s.buyerName)}</div>
                  </div>
                  <span class="ge-price-tag">${s.priceGold.toLocaleString()}g</span>
                </div>`;
            })
            .join('');
    bodyHtml = `
      <div class="ge-toolbar" style="justify-content:space-between;">
        <span style="font-size:0.74rem; color:var(--ink-muted);">Recent completed Realm trades (powers Price Guide)</span>
        <button type="button" class="btn-secondary btn-xs" id="btn-ge-refresh">Refresh</button>
      </div>
      <div class="ge-list">${salesRows}</div>
    `;
  }

  container.innerHTML = `
    <div class="ge-gold-strip">
      <span>${pixelIconHtml('npc_exchange_clerk', 'px-icon-sm')} <strong>Clerk Aurelia's Grand Exchange</strong></span>
      <span style="color:var(--gold-bright); font-weight:700;">${pixelIconHtml('coin', 'px-icon-xs')} ${player.gold.toLocaleString()}g</span>
    </div>
    ${subTabsHtml}
    ${bodyHtml}
  `;

  bindEquipTooltipScrollDismiss(container, 'market');

  container.querySelectorAll<HTMLButtonElement>('[data-ge-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('market');
      modalUiState.marketTab = btn.dataset.geTab as MarketTabMode;
      renderMarket(container, ctx);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ge-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('market');
      modalUiState.marketCategoryFilter = (btn.dataset.geCat as MarketCategory | 'all') ?? 'all';
      renderMarket(container, ctx);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ge-sort]').forEach((btn) => {
    btn.addEventListener('click', () => {
      dismissEquipTooltip('market');
      modalUiState.marketSort = (btn.dataset.geSort as 'newest' | 'price_asc' | 'price_desc') ?? 'newest';
      renderMarket(container, ctx);
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-ge-class-only')?.addEventListener('click', () => {
    dismissEquipTooltip('market');
    modalUiState.marketClassOnly = !modalUiState.marketClassOnly;
    renderMarket(container, ctx);
  });

  const bindListingActions = (root: HTMLElement) => {
    root.querySelectorAll<HTMLButtonElement>('[data-ge-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const listingId = btn.dataset.geBuy;
        const price = Number(btn.dataset.gePrice ?? 0);
        if (!listingId) return;
        if (price >= 250 && btn.dataset.confirmed !== '1') {
          btn.dataset.confirmed = '1';
          btn.textContent = `Confirm ${price.toLocaleString()}g?`;
          btn.classList.add('btn-danger');
          return;
        }
        dismissEquipTooltip('market');
        ctx.send({ type: 'market_buy', listingId });
      });
    });
    root.querySelectorAll<HTMLButtonElement>('[data-ge-cancel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const listingId = btn.dataset.geCancel;
        if (listingId) {
          dismissEquipTooltip('market');
          ctx.send({ type: 'market_cancel', listingId });
        }
      });
    });
    root.querySelectorAll<HTMLElement>('[data-ge-inspect]').forEach((el) => {
      el.addEventListener('click', () => {
        const listingId = el.dataset.geInspect;
        if (!listingId || !openGeListingTooltip) return;
        const anchor = el.closest('.ge-listing-card')?.querySelector<HTMLElement>('button[data-ge-inspect]') ?? el;
        if (modalUiState.activeEquipTooltipOwner === 'market' && modalUiState.activeEquipTooltipKey === `ge-browse:${listingId}`) {
          dismissEquipTooltip('market');
        } else {
          openGeListingTooltip(listingId, anchor);
        }
      });
    });
  };
  bindListingActions(container);

  const searchInput = container.querySelector<HTMLInputElement>('#ge-search-input');
  searchInput?.addEventListener('input', () => {
    modalUiState.marketSearchQuery = searchInput.value;
    const wrap = container.querySelector<HTMLElement>('#ge-listings-wrap');
    if (wrap) {
      wrap.innerHTML = renderListingCards(modalUiState.marketSearchQuery);
      bindListingActions(wrap);
    }
  });

  // Buy Order tab bindings
  const boSearch = container.querySelector<HTMLInputElement>('#ge-bo-search');
  boSearch?.addEventListener('input', () => {
    modalUiState.marketBuyOrderSearch = boSearch.value;
    renderMarket(container, ctx);
    const nextSearch = container.querySelector<HTMLInputElement>('#ge-bo-search');
    if (nextSearch) {
      nextSearch.focus();
      nextSearch.setSelectionRange(nextSearch.value.length, nextSearch.value.length);
    }
  });
  const boSelect = container.querySelector<HTMLSelectElement>('#ge-bo-select');
  boSelect?.addEventListener('change', () => {
    modalUiState.marketBuyOrderTemplateId = boSelect.value;
    const stat = priceStats[boSelect.value];
    if (stat) modalUiState.marketBuyOrderPrice = String(stat.medianUnitPrice);
    renderMarket(container, ctx);
  });
  const updateBoPreview = () => {
    const qtyEl = container.querySelector<HTMLInputElement>('#ge-bo-qty');
    const priceEl = container.querySelector<HTMLInputElement>('#ge-bo-price');
    const prevEl = container.querySelector<HTMLElement>('#ge-bo-escrow-preview');
    const submitBtn = container.querySelector<HTMLButtonElement>('#btn-ge-post-buy-order');
    const qVal = Math.max(1, Math.min(99, Math.floor(Number(qtyEl?.value) || 1)));
    const pVal = Math.max(1, Math.floor(Number(priceEl?.value) || 1));
    modalUiState.marketBuyOrderQty = qVal;
    modalUiState.marketBuyOrderPrice = priceEl?.value ?? String(pVal);
    const total = qVal * pVal;
    const stat = priceStats[modalUiState.marketBuyOrderTemplateId];
    if (prevEl) {
      prevEl.innerHTML = `Escrow Total: <strong style="color:var(--gold-bright);">${total.toLocaleString()}g</strong>${stat ? ` • Recent Med: ${stat.medianUnitPrice.toLocaleString()}g` : ''}`;
    }
    if (submitBtn) {
      submitBtn.disabled = myBuyOrders.length >= MAX_MARKET_BUY_ORDERS_PER_PLAYER || player.gold < total;
    }
  };
  container.querySelector<HTMLInputElement>('#ge-bo-qty')?.addEventListener('input', updateBoPreview);
  container.querySelector<HTMLInputElement>('#ge-bo-price')?.addEventListener('input', updateBoPreview);
  container.querySelector<HTMLButtonElement>('#btn-ge-post-buy-order')?.addEventListener('click', () => {
    const tplId = boSelect?.value ?? modalUiState.marketBuyOrderTemplateId;
    const qty = Math.max(1, Math.floor(Number(container.querySelector<HTMLInputElement>('#ge-bo-qty')?.value) || 1));
    const maxUnitPrice = Math.max(1, Math.floor(Number(container.querySelector<HTMLInputElement>('#ge-bo-price')?.value) || 1));
    ctx.send({ type: 'market_place_buy_order', templateId: tplId, quantity: qty, maxUnitPrice });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-ge-cancel-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const orderId = btn.dataset.geCancelOrder;
      if (orderId) ctx.send({ type: 'market_cancel_buy_order', orderId });
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-ge-refresh')?.addEventListener('click', () => {
    ctx.send({ type: 'market_query' });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ge-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.gePick!;
      const picked = player.inventory.find((i) => i.id === id && !i.locked);
      if (!picked || !openGeSellTooltip) return;
      if (modalUiState.activeEquipTooltipOwner === 'market' && modalUiState.activeEquipTooltipKey === `ge-sell:${id}`) {
        dismissEquipTooltip('market');
      } else {
        openGeSellTooltip(picked, btn);
      }
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-ge-claim-all')?.addEventListener('click', () => {
    ctx.send({ type: 'market_claim' });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-ge-claim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mailboxId = btn.dataset.geClaim;
      if (mailboxId) ctx.send({ type: 'market_claim', mailboxId });
    });
  });

  // Preserve typing focus if user is currently editing price/qty inside the open sell tooltip
  if (modalUiState.marketTab === 'sell' && modalUiState.activeEquipTooltipOwner === 'market' && modalUiState.selectedSellItemId && openGeSellTooltip) {
    const typingInTooltip = Boolean(document.activeElement?.closest('#equip-stat-tooltip'));
    const liveItem = player.inventory.find((i) => i.id === modalUiState.selectedSellItemId && !i.locked);
    if (!liveItem) {
      dismissEquipTooltip('market');
    } else if (!typingInTooltip) {
      const anchor = container.querySelector<HTMLButtonElement>(`[data-ge-pick="${modalUiState.selectedSellItemId}"]`);
      if (anchor) {
        openGeSellTooltip(liveItem, anchor);
      } else {
        dismissEquipTooltip('market');
      }
    }
  } else if (modalUiState.marketTab === 'browse' && modalUiState.activeEquipTooltipOwner === 'market' && modalUiState.inspectedMarketListingId && openGeListingTooltip) {
    const anchor = container.querySelector<HTMLElement>(`button[data-ge-inspect="${modalUiState.inspectedMarketListingId}"]`);
    if (anchor) {
      openGeListingTooltip(modalUiState.inspectedMarketListingId, anchor);
    } else {
      dismissEquipTooltip('market');
    }
  }
}

export function renderSlayer(container: HTMLElement, ctx: ModalContext): void {
  const { player, compactPhone, canAssignSlayerTask } = ctx;
  const slayerSkill = player.skills.slayer ?? { level: 1, xp: 0, xpToNext: 100 };
  const xpPct = Math.min(100, Math.round((slayerSkill.xp / Math.max(1, slayerSkill.xpToNext)) * 100));
  const pts = player.slayerPoints ?? 0;
  const streak = player.slayerStreak ?? 0;
  const completedTotal = player.slayerCompletedTotal ?? 0;
  const blocked = player.slayerBlockedMonsters ?? [];
  const unlocks = new Set(player.slayerUnlocks ?? []);
  const task = player.slayerTask ?? null;
  const equippedHelmId = player.equipment.helm?.templateId;
  const helmTierInfo =
    equippedHelmId === 'slayer_helm_obsidian'
      ? { name: 'Obsidian Slayer Helm', bonus: '+22% DMG & +14% CRIT' }
      : equippedHelmId === 'slayer_helm_imbued'
        ? { name: 'Imbued Slayer Warhelm', bonus: '+18% DMG & +12% CRIT' }
        : equippedHelmId === 'slayer_helm'
          ? { name: 'Black Slayer Helm', bonus: '+15% DMG & +10% CRIT' }
          : null;

  const vexPortrait = ctx.getNpcSpriteUrl('npc_slayer');
  const nextMilestone = streak % 10 === 9 ? 'Next task: 5× Streak Bonus!' : streak % 5 === 4 ? 'Next task: 3× Streak Bonus!' : `5th task = 3× • 10th task = 5× Pts`;

  let taskCardHtml = '';
  if (task) {
    const taskPct = Math.min(100, Math.round((task.killed / Math.max(1, task.required)) * 100));
    const remaining = Math.max(0, task.required - task.killed);
    const slayerTracked = isTrackedObjective(player, SLAYER_TRACK_ID);
    const trackedTotal = getTrackedQuestIds(player).length;
    taskCardHtml = `
      <div class="slayer-task-card is-active">
        <div class="slayer-task-head">
          <div>
            <span class="slayer-kicker">${task.isBossTask ? 'BOSS SLAYER CONTRACT • 2× PTS' : 'ACTIVE SLAYER CONTRACT'}${task.extended ? ' • EXTENDED' : ''}</span>
            <strong class="slayer-task-title">${pixelIconHtml(task.isBossTask ? 'crown' : 'npc_slayer_master', 'px-icon-sm')} Slay ${task.required} ${esc(task.monsterName)}</strong>
            <div class="slayer-task-zone">Hunting Ground: <strong>${esc(task.zoneName)}</strong> • ${remaining} remaining</div>
          </div>
          <span class="slayer-count-pill">${task.killed} / ${task.required}</span>
        </div>
        <div class="skill-xp-track" style="margin:6px 0;">
          <div class="skill-xp-fill" style="width:${taskPct}%; background: linear-gradient(90deg, #e11d48, #fb7185);"></div>
        </div>
        ${
          helmTierInfo
            ? `<div class="slayer-helm-active-note">${pixelIconHtml('sword_cross', 'px-icon-xs')} ${esc(helmTierInfo.name)} Active: <strong>${esc(helmTierInfo.bonus)}</strong> against ${esc(task.monsterName)}!</div>`
            : unlocks.has('slayer_helm') || unlocks.has('imbued_slayer_helm') || unlocks.has('obsidian_slayer_helm')
              ? `<div class="slayer-helm-hint-note">Tip: Equip your Slayer Helm for bonus damage &amp; crit on this task.</div>`
              : ''
        }
        <div class="item-actions" style="margin-top:6px;">
          <button
            type="button"
            class="btn-secondary btn-xs btn-quest-pin${slayerTracked ? ' is-pinned' : ''}"
            id="btn-slayer-track"
            title="${slayerTracked ? 'Remove Slayer Task from HUD Tracker' : `Track Slayer Task on HUD (${trackedTotal}/${MAX_TRACKED_QUESTS})`}"
          >
            ${pixelIconHtml('pin', 'px-icon-xs')} ${slayerTracked ? `Tracked ✓` : `Track (${trackedTotal}/${MAX_TRACKED_QUESTS})`}
          </button>
          <button
            type="button"
            class="btn-secondary btn-xs"
            id="btn-slayer-skip"
            ${!canAssignSlayerTask || pts < SLAYER_SKIP_COST ? 'disabled' : ''}
            title="${
              canAssignSlayerTask
                ? 'Reroll task without breaking your streak'
                : 'Talk to Vex the Slayer Master in Valenhold Haven to skip and receive a new task'
            }"
          >
            ${canAssignSlayerTask ? `Skip Task (${SLAYER_SKIP_COST} pts)` : 'Skip Task (Talk to Vex)'}
          </button>
          <button type="button" class="btn-danger btn-xs" id="btn-slayer-block" ${pts < SLAYER_BLOCK_COST || blocked.length >= SLAYER_MAX_BLOCKS ? 'disabled' : ''} title="Permanently block this monster from future assignments">
            Block Monster (${SLAYER_BLOCK_COST} pts)
          </button>
        </div>
      </div>`;
  } else {
    taskCardHtml = `
      <div class="slayer-task-card is-empty">
        <div class="slayer-task-head">
          <div>
            <span class="slayer-kicker">NO ACTIVE CONTRACT</span>
            <strong class="slayer-task-title">${canAssignSlayerTask ? 'Ready for your next hunt?' : 'Visit Vex the Slayer Master'}</strong>
            <div class="slayer-task-zone">${
              canAssignSlayerTask
                ? 'Vex assigns monsters scaled to your Hero &amp; Slayer level.'
                : 'Speak with Vex the Slayer Master in Valenhold Haven to start a new Slayer task.'
            }</div>
          </div>
          ${
            canAssignSlayerTask
              ? '<button type="button" class="btn-primary" id="btn-slayer-assign">Get Slayer Task</button>'
              : `<span class="slayer-npc-required-pill" title="Talk to Vex the Slayer Master in Valenhold Haven to get tasks">${pixelIconHtml('npc_slayer_master', 'px-icon-xs')} Talk to Vex in Valenhold</span>`
          }
        </div>
      </div>`;
  }

  const blockedHtml =
    blocked.length > 0
      ? `
        <div class="slayer-block-bar">
          <span class="section-heading" style="margin:0;">Blocked List (${blocked.length}/${SLAYER_MAX_BLOCKS})</span>
          <div class="slayer-block-chips">
            ${blocked
              .map((mid) => {
                const name = MONSTER_TEMPLATES[mid]?.name ?? mid;
                return `<button type="button" class="slayer-block-chip" data-slayer-unblock="${mid}" title="Click to unblock ${esc(name)}">${esc(name)} ✕</button>`;
              })
              .join('')}
          </div>
        </div>`
      : '';

  const unlocksHtml = SLAYER_UNLOCK_LIST.map((u) => {
    const owned = unlocks.has(u.id);
    return `
      <div class="slayer-unlock-card${owned ? ' is-owned' : ''}">
        <div class="slayer-unlock-top">
          <div>
            <strong>${esc(u.name)}</strong>
            <span class="slayer-unlock-badge">${esc(u.badge)}</span>
          </div>
          ${
            owned
              ? `<span class="diary-claimed-tag">Unlocked ✓</span>`
              : `<button type="button" class="btn-primary btn-xs" data-slayer-unlock="${u.id}" ${pts < u.cost ? 'disabled' : ''}>Unlock (${u.cost} pts)</button>`
          }
        </div>
        ${compactPhone ? '' : `<div class="item-stats-line">${esc(u.description)}</div>`}
      </div>`;
  }).join('');

  const rewardsHtml = SLAYER_SHOP_STOCK.map((offer) => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    if (!tpl) return '';
    const rarity: Rarity = tpl.defaultRarity ?? (offer.templateId === 'safe_charm' ? 'rare' : 'uncommon');
    const r = RARITY_TABLE[rarity];
    const reqLocked = Boolean(offer.requiresUnlock && !unlocks.has(offer.requiresUnlock));
    const canBuy = !reqLocked && pts >= offer.pointCost;
    const compareHtml =
      tpl.kind === 'equipment' && tpl.slot && tpl.baseStats
        ? renderEquipCompareHtml(player, tpl.baseStats, tpl.slot, compactPhone)
        : '';
    return `
      <div class="item-card item-card-with-sprite" style="border-color:${r.color}55;">
        ${renderItemIconTile(offer.templateId, rarity, { compact: true, viewerClassId: player.classId })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(tpl.name)}</span>
            <span class="item-card-pills">
              ${renderItemClassBadge(tpl, player)}
              <span class="item-rarity-pill" style="color:#fb7185;">${offer.pointCost} Pts</span>
            </span>
          </div>
          <div class="item-stats-line">${esc(offer.note)}</div>
          ${compareHtml}
          <div class="item-actions">
            <button type="button" class="btn-secondary btn-xs" data-slayer-buy="${offer.templateId}" ${canBuy ? '' : 'disabled'}>
              ${reqLocked ? `${pixelIconHtml('lock', 'px-icon-xs')} Unlock Mastery First` : `Redeem (${offer.pointCost} pts)`}
            </button>
          </div>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    <div class="slayer-hero-banner">
      ${vexPortrait ? `<img src="${vexPortrait}" alt="Vex" class="slayer-vex-portrait" draggable="false" />` : ''}
      <div class="slayer-hero-meta">
        <div class="slayer-hero-top">
          <strong>Slayer Lv.${slayerSkill.level}</strong>
          <span class="slayer-pts-pill">${pixelIconHtml('npc_slayer_master', 'px-icon-xs')} ${pts} Slayer Pts</span>
        </div>
        <div class="skill-xp-track" style="margin:3px 0;">
          <div class="skill-xp-fill" style="width:${xpPct}%; background: linear-gradient(90deg, #be123c, #fb7185);"></div>
        </div>
        <div class="slayer-stats-sub">
          <span>XP ${slayerSkill.xp}/${slayerSkill.xpToNext}</span>
          <span>•</span>
          <span>Streak: <strong>${streak}</strong></span>
          <span>•</span>
          <span>Done: <strong>${completedTotal}</strong></span>
        </div>
        ${compactPhone ? '' : `<div class="slayer-milestone-hint">${nextMilestone}</div>`}
      </div>
    </div>

    ${taskCardHtml}
    ${blockedHtml}

    <div>
      <h3 class="section-heading">Slayer Mastery Unlocks</h3>
      <div style="display:flex; flex-direction:column; gap:6px;">${unlocksHtml}</div>
    </div>

    <div>
      <h3 class="section-heading">Vex's Slayer Point Rewards</h3>
      <div style="display:flex; flex-direction:column; gap:7px;">${rewardsHtml}</div>
    </div>
  `;

  container.querySelector<HTMLButtonElement>('#btn-slayer-assign')?.addEventListener('click', () => {
    ctx.send({ type: 'slayer_assign_task' });
  });
  container.querySelector<HTMLButtonElement>('#btn-slayer-track')?.addEventListener('click', () => {
    ctx.send({ type: 'pin_quest', questId: SLAYER_TRACK_ID });
  });
  container.querySelector<HTMLButtonElement>('#btn-slayer-skip')?.addEventListener('click', () => {
    ctx.send({ type: 'slayer_skip_task' });
  });
  container.querySelector<HTMLButtonElement>('#btn-slayer-block')?.addEventListener('click', () => {
    ctx.send({ type: 'slayer_block_task' });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-slayer-unblock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mid = btn.dataset.slayerUnblock;
      if (mid) ctx.send({ type: 'slayer_unblock_monster', monsterTemplateId: mid });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-slayer-unlock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const uid = btn.dataset.slayerUnlock as SlayerUnlockId | undefined;
      if (uid) ctx.send({ type: 'slayer_buy_unlock', unlockId: uid });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-slayer-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tplId = btn.dataset.slayerBuy;
      if (tplId) ctx.send({ type: 'slayer_buy_reward', templateId: tplId });
    });
  });
}


const OVERWORLD_BLUEPRINT_ZONE_IDS = new Set(Object.keys(OVERWORLD_BLUEPRINTS));

interface WorldMapController {
  ctx: ModalContext;
  syncView: (animateLayerSwap?: boolean, swapDir?: 'in' | 'out') => void;
}

interface ScreenSpacePin {
  el: HTMLElement;
  mx: number;
  my: number;
  anchorY: string;
}

interface CameraAnimation {
  startAt: number;
  durationMs: number;
  fromScale: number;
  fromFx: number;
  fromFy: number;
  toScale: number;
  toFx: number;
  toFy: number;
}

interface LayerCrossfade {
  startAt: number;
  durationMs: number;
  direction: 'in' | 'out';
  outStartScale: number;
  outFx: number;
  outFy: number;
  inTargetScale: number;
  isLivePinch: boolean;
}

const worldMapControllers = new WeakMap<HTMLElement, WorldMapController>();

export function renderWorldMap(container: HTMLElement, ctx: ModalContext): void {
  preloadAtlasBackdropImages();
  const existing = worldMapControllers.get(container);
  if (existing && container.querySelector('#wm-scroll-wrap')) {
    existing.ctx = ctx;
    existing.syncView(false);
    return;
  }

  // Mount persistent fullscreen shell ONCE per window lifecycle:
  // - #wm-outgoing: GPU snapshot of departing map tier during optical zoom cross-dissolve
  // - #wm-canvas: GPU-transformed map surface (parchment image / territory SVG / zone canvas)
  // - #wm-pin-layer: crisp 1:1 Retina screen-space markers positioned via translate3d (zero CSS var reflow!)
  container.innerHTML = `
    <div class="worldmap-viewport-stage" id="wm-scroll-wrap">
      <div class="worldmap-canvas worldmap-outgoing-canvas" id="wm-outgoing" aria-hidden="true" hidden></div>
      <div class="worldmap-canvas" id="wm-canvas" role="region" aria-label="World Map"></div>
      <div class="worldmap-pin-layer" id="wm-pin-layer"></div>

      <div class="wm-hud-top-left" id="wm-hud-top-left"></div>
      <div class="wm-hud-top-center" id="wm-hud-top-center"></div>

      <div class="wm-hud-top-right" role="toolbar" aria-label="Map Controls">
        <button
          type="button"
          class="wm-overlay-btn wm-close-btn"
          id="btn-wm-close"
          aria-label="Close World Map"
          title="Close Map (Esc / M)"
        >✕</button>
        <div class="wm-zoom-stack" role="group" aria-label="Map Zoom Controls">
          <button
            type="button"
            class="wm-overlay-btn wm-zoom-step-btn"
            id="btn-wm-zoom-in"
            aria-label="Zoom In"
            title="Zoom In"
          >+</button>
          <button
            type="button"
            class="wm-overlay-btn wm-zoom-step-btn"
            id="btn-wm-zoom-out"
            aria-label="Zoom Out"
            title="Zoom Out"
          >−</button>
        </div>
        <button
          type="button"
          class="wm-overlay-btn wm-locate-btn"
          id="btn-wm-locate"
          aria-label="Show my location"
          title="Show my location"
        >◎</button>
      </div>

      <div class="wm-gesture-hint" id="wm-gesture-hint" aria-live="polite" hidden></div>
      <div class="wm-hud-bottom-left" id="wm-hud-bottom-left"></div>
      <div class="wm-hud-bottom-plaque" id="wm-hud-bottom-plaque"></div>
    </div>
  `;

  const stageEl = container.querySelector<HTMLElement>('#wm-scroll-wrap')!;
  const outgoingCanvas = container.querySelector<HTMLElement>('#wm-outgoing')!;
  const mapCanvas = container.querySelector<HTMLElement>('#wm-canvas')!;
  const pinLayer = container.querySelector<HTMLElement>('#wm-pin-layer')!;
  const hudTopLeft = container.querySelector<HTMLElement>('#wm-hud-top-left')!;
  const hudTopCenter = container.querySelector<HTMLElement>('#wm-hud-top-center')!;
  const hudBottomLeft = container.querySelector<HTMLElement>('#wm-hud-bottom-left')!;
  const hudBottomPlaque = container.querySelector<HTMLElement>('#wm-hud-bottom-plaque')!;
  const closeBtn = container.querySelector<HTMLButtonElement>('#btn-wm-close')!;
  const zoomInBtn = container.querySelector<HTMLButtonElement>('#btn-wm-zoom-in')!;
  const zoomOutBtn = container.querySelector<HTMLButtonElement>('#btn-wm-zoom-out')!;
  const locateBtn = container.querySelector<HTMLButtonElement>('#btn-wm-locate')!;
  const gestureHintEl = container.querySelector<HTMLElement>('#wm-gesture-hint')!;

  let currentCtx = ctx;
  let camScale = Math.max(MIN_REST_SCALE, Math.min(MAX_ZONE_SCALE, modalUiState.worldMapZoom || 1));
  let camFx = Number.isFinite(modalUiState.worldMapFocusX) ? modalUiState.worldMapFocusX : 0.5;
  let camFy = Number.isFinite(modalUiState.worldMapFocusY) ? modalUiState.worldMapFocusY : 0.5;
  let baseW = 1312;
  let baseH = 720;
  let stageW = 1312;
  let stageH = 720;
  let stageRectLeft = 0;
  let stageRectTop = 0;

  let positionedPins: ScreenSpacePin[] = [];
  let cachedZoomedClass: boolean | null = null;
  let cachedDetailZoomClass: boolean | null = null;
  let cachedZoomInDisabled: boolean | null = null;
  let cachedZoomOutDisabled: boolean | null = null;

  // Unified RAF loop state (coalesces 120Hz touch/mouse moves + drives spring easing, inertia & optical crossfades)
  let pumpRafId = 0;
  let dirtyCamera = false;
  let dirtyElastic = false;
  let activeAnim: CameraAnimation | null = null;
  let activeCrossfade: LayerCrossfade | null = null;
  let glideActive = false;
  let glideVx = 0;
  let glideVy = 0;
  let glidePrevT = 0;
  let wheelSnapTimer = 0;
  let wheelLimitAccum = 0;
  let wheelLimitResetTimer = 0;
  let lastGestureHintKey = '';
  let prewarmTimer = 0;
  let lastViewKey = '';
  let lastSurfaceSig = '';
  let lastPinHtml = '';
  let lastRenderedZoneLayout: ReturnType<typeof computeParchmentZoneLayout> | null = null;
  let suppressClickUntil = 0;

  // Authoritative TouchList gesture state (zero ghost touches across finger lifts or DOM swaps!)
  let touchGesture: TouchGestureState = createTouchGestureState();
  let touchStartX = 0;
  let touchStartY = 0;
  let touchLastX = 0;
  let touchLastY = 0;
  let touchLastMoveTime = 0;
  let touchVelX = 0;
  let touchVelY = 0;
  let touchDragMoved = false;
  let touchWasMulti = false;
  let touchPinchHandoffAt = 0;
  let pinchStartDist = 0;
  let pinchStartScale = 1;
  let pinchMapX = 0.5;
  let pinchMapY = 0.5;
  let pendingPinchStep: 'in' | 'out' | null = null;
  let pendingPinchFocalX = 0.5;
  let pendingPinchFocalY = 0.5;
  let pendingPinchHoldX = 0;
  let pendingPinchHoldY = 0;
  let lastTouchTapTime = 0;
  let lastTouchTapX = 0;
  let lastTouchTapY = 0;

  // Isolated Mouse / Pen single-pointer drag state (never touches pinch logic!)
  let mouseDragPointerId: number | null = null;
  let mouseStartX = 0;
  let mouseStartY = 0;
  let mouseLastX = 0;
  let mouseLastY = 0;
  let mouseLastMoveTime = 0;
  let mouseVelX = 0;
  let mouseVelY = 0;
  let mouseDragMoved = false;

  const LAYER_SWAP_COOLDOWN_MS = 340;

  const isGestureActive = (): boolean => touchGesture.mode !== 'idle' || mouseDragPointerId !== null;
  const shouldSuppressClick = (): boolean => performance.now() < suppressClickUntil;

  const setInteracting = (active: boolean) => {
    modalUiState.worldMapInteracting = active;
  };

  const getActiveLayer = (): AtlasLayerId => modalUiState.worldMapLayer ?? 'continent';

  const getLayerMaxScale = (layer: AtlasLayerId): number => {
    if (layer === 'continent') return MAX_CONTINENT_PRE_SWAP_SCALE;
    if (layer === 'region') return MAX_REGION_PRE_SWAP_SCALE;
    return MAX_ZONE_SCALE;
  };

  const getLayerElasticMaxScale = (layer: AtlasLayerId): number =>
    getLayerMaxScale(layer) * (1 + PINCH_OVER_MAX_ELASTIC);

  const measureStage = (readRect = true) => {
    stageW = Math.max(1, stageEl.clientWidth || window.innerWidth || 1312);
    stageH = Math.max(1, stageEl.clientHeight || window.innerHeight || 720);
    if (readRect) {
      const rect = stageEl.getBoundingClientRect();
      stageRectLeft = rect.left;
      stageRectTop = rect.top;
    }
    const fitted = computeFittedCanvasSize(stageW, stageH);
    baseW = fitted.baseW;
    baseH = fitted.baseH;
    const wCss = `${baseW.toFixed(2)}px`;
    const hCss = `${baseH.toFixed(2)}px`;
    if (mapCanvas.style.width !== wCss) mapCanvas.style.width = wCss;
    if (mapCanvas.style.height !== hCss) mapCanvas.style.height = hCss;
    if (outgoingCanvas.style.width !== wCss) outgoingCanvas.style.width = wCss;
    if (outgoingCanvas.style.height !== hCss) outgoingCanvas.style.height = hCss;
  };

  const syncZoomButtonStates = (scale: number) => {
    const layer = getActiveLayer();
    const inDisabled = layer === 'zone' && scale >= MAX_ZONE_SCALE - 0.04;
    const outDisabled = layer === 'continent' && scale <= MIN_REST_SCALE + 0.02;
    if (cachedZoomInDisabled !== inDisabled) {
      cachedZoomInDisabled = inDisabled;
      zoomInBtn.disabled = inDisabled;
    }
    if (cachedZoomOutDisabled !== outDisabled) {
      cachedZoomOutDisabled = outDisabled;
      zoomOutBtn.disabled = outDisabled;
    }
  };

  const commitCameraToDom = (scale: number, fx: number, fy: number) => {
    const tf = computeCameraTransform(stageW, stageH, baseW, baseH, scale, fx, fy);
    mapCanvas.style.transform = `translate3d(${tf.tx.toFixed(2)}px, ${tf.ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

    for (let i = 0; i < positionedPins.length; i++) {
      const pin = positionedPins[i]!;
      const pt = mapNormToStagePoint(tf.tx, tf.ty, baseW, baseH, scale, pin.mx, pin.my);
      pin.el.style.transform = `translate3d(${pt.vx.toFixed(1)}px, ${pt.vy.toFixed(1)}px, 0) translate(-50%, ${pin.anchorY})`;
    }

    const zoomedNow = scale > 1.03 || tf.canPanX || tf.canPanY;
    if (cachedZoomedClass !== zoomedNow) {
      cachedZoomedClass = zoomedNow;
      stageEl.classList.toggle('is-zoomed', zoomedNow);
      mapCanvas.classList.toggle('is-zoomed', zoomedNow);
      pinLayer.classList.toggle('is-zoomed', zoomedNow);
    }
    const detailZoomNow = scale >= 1.28;
    if (cachedDetailZoomClass !== detailZoomNow) {
      cachedDetailZoomClass = detailZoomNow;
      pinLayer.classList.toggle('is-detail-zoom', detailZoomNow);
    }
    syncZoomButtonStates(scale);
  };

  const finishCrossfade = () => {
    activeCrossfade = null;
    outgoingCanvas.hidden = true;
    outgoingCanvas.innerHTML = '';
    outgoingCanvas.style.opacity = '';
    mapCanvas.style.opacity = '';
    pinLayer.style.opacity = '';
  };

  const stopMotion = (keepCrossfade = true) => {
    activeAnim = null;
    glideActive = false;
    glideVx = 0;
    glideVy = 0;
    if (!keepCrossfade && activeCrossfade) {
      finishCrossfade();
    }
    if (!isGestureActive() && !activeCrossfade) {
      setInteracting(false);
    }
  };

  const runPumpFrame = (now: number) => {
    pumpRafId = 0;
    if (!stageEl.isConnected) {
      setInteracting(false);
      return;
    }

    let keepRunning = false;

    // 1. Advance smooth camera animation (+ / − / double-tap / elastic spring-back)
    if (activeAnim) {
      const rawT = Math.min(1, Math.max(0, (now - activeAnim.startAt) / Math.max(1, activeAnim.durationMs)));
      const ease = 1 - Math.pow(1 - rawT, 3);
      camScale = activeAnim.fromScale + (activeAnim.toScale - activeAnim.fromScale) * ease;
      camFx = activeAnim.fromFx + (activeAnim.toFx - activeAnim.fromFx) * ease;
      camFy = activeAnim.fromFy + (activeAnim.toFy - activeAnim.fromFy) * ease;
      modalUiState.worldMapZoom = camScale;
      modalUiState.worldMapFocusX = camFx;
      modalUiState.worldMapFocusY = camFy;
      dirtyCamera = true;
      dirtyElastic = false;
      if (rawT >= 1) {
        activeAnim = null;
        if (!isGestureActive() && !glideActive && !activeCrossfade) {
          setInteracting(false);
        }
      } else {
        keepRunning = true;
      }
    }

    // 2. Advance silky iOS-style momentum inertia glide
    if (glideActive) {
      const dt = Math.min(32, Math.max(1, now - glidePrevT));
      glidePrevT = now;
      const decay = Math.pow(0.92, dt / 16);
      glideVx *= decay;
      glideVy *= decay;
      if (Math.hypot(glideVx, glideVy) < 0.018) {
        glideActive = false;
        if (!isGestureActive() && !activeCrossfade) {
          setInteracting(false);
        }
      } else {
        const prevFx = camFx;
        const prevFy = camFy;
        const clamped = clampMapCamera(
          stageW,
          stageH,
          baseW,
          baseH,
          camScale,
          camFx - (glideVx * dt) / Math.max(1, baseW * camScale),
          camFy - (glideVy * dt) / Math.max(1, baseH * camScale),
          { allowElastic: false, minScale: MIN_REST_SCALE, maxScale: getLayerMaxScale(getActiveLayer()) }
        );
        camFx = clamped.fx;
        camFy = clamped.fy;
        modalUiState.worldMapFocusX = camFx;
        modalUiState.worldMapFocusY = camFy;
        if (Math.abs(camFx - prevFx) < 1e-5) glideVx *= 0.35;
        if (Math.abs(camFy - prevFy) < 1e-5) glideVy *= 0.35;
        dirtyCamera = true;
        dirtyElastic = false;
        keepRunning = true;
      }
    }

    // 3. Advance dual-layer optical zoom cross-dissolve
    let renderScale = camScale;
    if (activeCrossfade) {
      const cf = activeCrossfade;
      const progress = Math.min(1, Math.max(0, (now - cf.startAt) / Math.max(1, cf.durationMs)));
      const frame = computeCrossfadeFrame({
        progress,
        direction: cf.direction,
        outgoingStartScale: cf.outStartScale,
        incomingTargetScale: cf.isLivePinch ? camScale : cf.inTargetScale,
        isLivePinch: cf.isLivePinch
      });

      const outTf = computeCameraTransform(stageW, stageH, baseW, baseH, frame.outgoingScale, cf.outFx, cf.outFy);
      outgoingCanvas.style.transform = `translate3d(${outTf.tx.toFixed(2)}px, ${outTf.ty.toFixed(2)}px, 0) scale(${frame.outgoingScale.toFixed(4)})`;
      outgoingCanvas.style.opacity = frame.outgoingOpacity.toFixed(3);

      renderScale = frame.incomingScale;
      mapCanvas.style.opacity = frame.incomingOpacity.toFixed(3);
      pinLayer.style.opacity = frame.pinOpacity.toFixed(3);
      dirtyCamera = true;

      if (progress >= 1) {
        finishCrossfade();
        renderScale = camScale;
        if (!isGestureActive() && !glideActive && !activeAnim) {
          setInteracting(false);
        }
      } else {
        keepRunning = true;
      }
    }

    // 4. Commit coalesced GPU transform + crisp screen-space pins ONCE per vsync!
    if (dirtyCamera) {
      dirtyCamera = false;
      const layer = getActiveLayer();
      const allowElastic = dirtyElastic;
      const clamped = clampMapCamera(stageW, stageH, baseW, baseH, camScale, camFx, camFy, {
        allowElastic,
        minScale: allowElastic ? MIN_ELASTIC_SCALE : MIN_REST_SCALE,
        maxScale: allowElastic ? getLayerElasticMaxScale(layer) : getLayerMaxScale(layer)
      });
      camScale = clamped.scale;
      camFx = clamped.fx;
      camFy = clamped.fy;
      modalUiState.worldMapZoom = camScale;
      modalUiState.worldMapFocusX = camFx;
      modalUiState.worldMapFocusY = camFy;
      const displayScale = activeCrossfade ? renderScale : camScale;
      commitCameraToDom(displayScale, camFx, camFy);
      updateGestureHint();
    }

    if (keepRunning) {
      pumpRafId = requestAnimationFrame(runPumpFrame);
    }
  };

  const scheduleCameraPump = (allowElastic = false) => {
    dirtyCamera = true;
    dirtyElastic = allowElastic;
    if (!pumpRafId) {
      pumpRafId = requestAnimationFrame(runPumpFrame);
    }
  };

  const applyCameraImmediate = (allowElastic = false) => {
    if (!stageEl.isConnected) return;
    if (stageW <= 1 || stageH <= 1) measureStage(true);
    const layer = getActiveLayer();
    const clamped = clampMapCamera(stageW, stageH, baseW, baseH, camScale, camFx, camFy, {
      allowElastic,
      minScale: allowElastic ? MIN_ELASTIC_SCALE : MIN_REST_SCALE,
      maxScale: getLayerMaxScale(layer)
    });
    camScale = clamped.scale;
    camFx = clamped.fx;
    camFy = clamped.fy;
    modalUiState.worldMapZoom = camScale;
    modalUiState.worldMapFocusX = camFx;
    modalUiState.worldMapFocusY = camFy;
    commitCameraToDom(camScale, camFx, camFy);
  };

  const animateCameraTo = (targetScale: number, targetFx: number, targetFy: number, durationMs = 240) => {
    const layer = getActiveLayer();
    const clamped = clampMapCamera(stageW, stageH, baseW, baseH, targetScale, targetFx, targetFy, {
      allowElastic: false,
      minScale: MIN_REST_SCALE,
      maxScale: getLayerMaxScale(layer)
    });
    glideActive = false;
    activeAnim = {
      startAt: performance.now(),
      durationMs,
      fromScale: camScale,
      fromFx: camFx,
      fromFy: camFy,
      toScale: clamped.scale,
      toFx: clamped.fx,
      toFy: clamped.fy
    };
    setInteracting(true);
    scheduleCameraPump(false);
  };

  const captureOutgoingSnapshot = (): { outStartScale: number; outFx: number; outFy: number } | null => {
    if (!mapCanvas.firstElementChild) return null;
    outgoingCanvas.innerHTML = '';
    const srcZoneCanvas = mapCanvas.querySelector<HTMLCanvasElement>('#wm-zone-canvas');
    if (srcZoneCanvas && srcZoneCanvas.width > 0 && srcZoneCanvas.height > 0) {
      const copy = document.createElement('canvas');
      copy.className = 'worldmap-zone-canvas';
      copy.width = srcZoneCanvas.width;
      copy.height = srcZoneCanvas.height;
      copy.getContext('2d')?.drawImage(srcZoneCanvas, 0, 0);
      outgoingCanvas.appendChild(copy);
    } else {
      const srcImg = mapCanvas.querySelector<HTMLImageElement>('.worldmap-parchment-img');
      if (!srcImg) return null;
      outgoingCanvas.appendChild(srcImg.cloneNode(true));
      const vig = mapCanvas.querySelector<HTMLElement>('.worldmap-parchment-vignette');
      if (vig) outgoingCanvas.appendChild(vig.cloneNode(true));
    }
    outgoingCanvas.hidden = false;
    return { outStartScale: camScale, outFx: camFx, outFy: camFy };
  };

  const isMappedInteriorZone = (zoneId: string | null | undefined): boolean => isInteriorZone(zoneId);

  const normalizeOverworldZoneId = (zoneId: string): string => getParentOverworldZone(zoneId);

  const resolveContextSnapshot = () => {
    const { player } = currentCtx;
    const isValenholdInterior = isMappedInteriorZone(player.zoneId);
    const effectiveMapZoneId = normalizeOverworldZoneId(player.zoneId);
    const currentRegion = getRegionForZoneId(effectiveMapZoneId);
    if (!modalUiState.worldMapLayer) {
      modalUiState.worldMapLayer = 'continent';
      modalUiState.worldMapRegionId = currentRegion.id;
      modalUiState.worldMapZoneViewId = WORLD_MAP_ZONE_MAP[effectiveMapZoneId] ? effectiveMapZoneId : 'valenhold';
    }
    const activeRegion =
      (modalUiState.worldMapRegionId && WORLD_MAP_REGION_MAP[modalUiState.worldMapRegionId]) || currentRegion;
    const activeZoneId =
      modalUiState.worldMapZoneViewId && OVERWORLD_BLUEPRINTS[modalUiState.worldMapZoneViewId]
        ? modalUiState.worldMapZoneViewId
        : activeRegion.zoneIds.find((id) => Boolean(OVERWORLD_BLUEPRINTS[id])) ?? 'valenhold';
    return {
      isValenholdInterior,
      effectiveMapZoneId,
      currentRegion,
      activeRegion,
      activeZoneId,
      activeLayer: modalUiState.worldMapLayer
    };
  };

  const resolveValenholdDoorCoords = (interiorZoneId: string): { x: number; y: number } => {
    const parentId = normalizeOverworldZoneId(interiorZoneId);
    const parentMap = OVERWORLD_BLUEPRINTS[parentId]?.map ?? OVERWORLD_BLUEPRINTS.valenhold?.map;
    const portal = parentMap?.portals.find((p) => p.targetZoneId === interiorZoneId);
    if (portal) return { x: portal.x, y: portal.y };
    return { x: parentMap?.spawnX ?? 22, y: parentMap?.spawnY ?? 17 };
  };

  const getDefaultZoomInFocus = (): { fx: number; fy: number } => {
    const { isValenholdInterior, effectiveMapZoneId, currentRegion, activeRegion, activeZoneId, activeLayer } =
      resolveContextSnapshot();
    if (activeLayer === 'continent') {
      const selReg = modalUiState.selectedWorldMapRegionId
        ? WORLD_MAP_REGION_MAP[modalUiState.selectedWorldMapRegionId]
        : null;
      const targetReg = selReg ?? currentRegion;
      return { fx: targetReg.continentX / 100, fy: targetReg.continentY / 100 };
    }
    if (activeLayer === 'region') {
      const selZone =
        modalUiState.selectedWorldMapZoneId && activeRegion.zoneIds.includes(modalUiState.selectedWorldMapZoneId)
          ? WORLD_MAP_ZONE_MAP[modalUiState.selectedWorldMapZoneId]
          : null;
      const curZone = activeRegion.zoneIds.includes(effectiveMapZoneId)
        ? WORLD_MAP_ZONE_MAP[effectiveMapZoneId]
        : WORLD_MAP_ZONE_MAP[activeZoneId];
      const targetZone = selZone ?? curZone;
      if (targetZone) {
        return { fx: targetZone.regionX / 100, fy: targetZone.regionY / 100 };
      }
    } else if (activeLayer === 'zone' && lastRenderedZoneLayout && effectiveMapZoneId === activeZoneId) {
      const selfPos = isValenholdInterior
        ? resolveValenholdDoorCoords(currentCtx.player.zoneId)
        : { x: currentCtx.player.x, y: currentCtx.player.y };
      const pct = zoneTileToCanvasPct(lastRenderedZoneLayout, selfPos.x, selfPos.y);
      return { fx: pct.leftPct / 100, fy: pct.topPct / 100 };
    }
    return { fx: 0.5, fy: 0.5 };
  };

  const navigateAtlas = (
    layer: AtlasLayerId,
    opts: {
      regionId?: string;
      zoneId?: string;
      subArea?: { zoneId: string; x: number; y: number; name: string } | null;
      scale?: number;
      fx?: number;
      fy?: number;
      swapDir?: 'in' | 'out';
      isLivePinch?: boolean;
    } = {}
  ): void => {
    dismissEquipTooltip('world_map');
    stopMotion(false);
    const outgoingSnap = opts.swapDir ? captureOutgoingSnapshot() : null;

    modalUiState.worldMapLayer = layer;
    modalUiState.selectedWorldMapRegionId = null;
    modalUiState.selectedWorldMapZoneId = null;
    modalUiState.pendingFocusWorldMapTooltip = false;
    pendingPinchStep = null;
    if (opts.regionId && WORLD_MAP_REGION_MAP[opts.regionId]) {
      modalUiState.worldMapRegionId = opts.regionId;
    }
    if (opts.zoneId && WORLD_MAP_ZONE_MAP[opts.zoneId]) {
      modalUiState.worldMapZoneViewId = opts.zoneId;
      modalUiState.worldMapRegionId = getRegionForZoneId(opts.zoneId).id;
    }
    if (opts.subArea !== undefined) {
      modalUiState.worldMapSubAreaHighlight = opts.subArea;
    } else if (layer !== 'zone') {
      modalUiState.worldMapSubAreaHighlight = null;
    }
    camScale = opts.scale ?? MIN_REST_SCALE;
    camFx = opts.fx ?? 0.5;
    camFy = opts.fy ?? 0.5;
    modalUiState.worldMapZoom = camScale;
    modalUiState.worldMapFocusX = camFx;
    modalUiState.worldMapFocusY = camFy;
    modalUiState.worldMapLastTransitionAt = performance.now();

    syncView(false);

    if (outgoingSnap && opts.swapDir) {
      const clampedTarget = clampMapCamera(stageW, stageH, baseW, baseH, camScale, camFx, camFy, {
        allowElastic: Boolean(opts.isLivePinch),
        minScale: opts.isLivePinch ? MIN_ELASTIC_SCALE : MIN_REST_SCALE,
        maxScale: getLayerMaxScale(layer)
      });
      camScale = clampedTarget.scale;
      camFx = clampedTarget.fx;
      camFy = clampedTarget.fy;
      activeCrossfade = {
        startAt: performance.now(),
        durationMs: opts.isLivePinch ? 220 : 320,
        direction: opts.swapDir,
        outStartScale: outgoingSnap.outStartScale,
        outFx: outgoingSnap.outFx,
        outFy: outgoingSnap.outFy,
        inTargetScale: camScale,
        isLivePinch: Boolean(opts.isLivePinch)
      };
      setInteracting(true);
      // Paint frame 0 of the cross-dissolve immediately so there is zero 1-frame pop
      const f0 = computeCrossfadeFrame({
        progress: 0,
        direction: activeCrossfade.direction,
        outgoingStartScale: activeCrossfade.outStartScale,
        incomingTargetScale: activeCrossfade.inTargetScale,
        isLivePinch: activeCrossfade.isLivePinch
      });
      const outTf0 = computeCameraTransform(stageW, stageH, baseW, baseH, f0.outgoingScale, outgoingSnap.outFx, outgoingSnap.outFy);
      outgoingCanvas.style.transform = `translate3d(${outTf0.tx.toFixed(2)}px, ${outTf0.ty.toFixed(2)}px, 0) scale(${f0.outgoingScale.toFixed(4)})`;
      outgoingCanvas.style.opacity = '1';
      mapCanvas.style.opacity = '0';
      pinLayer.style.opacity = '0';
      commitCameraToDom(f0.incomingScale, camFx, camFy);
      scheduleCameraPump(Boolean(opts.isLivePinch));
    }
  };

  const reanchorActivePinch = (midX: number, midY: number, dist: number) => {
    pinchStartDist = Math.max(18, dist);
    pinchStartScale = unbandScale(camScale, MIN_REST_SCALE, getLayerMaxScale(getActiveLayer()));
    const norm = stagePointToMapNorm(stageW, stageH, baseW, baseH, camScale, camFx, camFy, midX, midY);
    pinchMapX = norm.mx;
    pinchMapY = norm.my;
  };

  const trySemanticTransition = (
    candidateScale: number,
    focalMx: number,
    focalMy: number,
    trigger: 'continuous' | 'button_in' | 'button_out',
    pinchAnchor?: { midX: number; midY: number; dist: number },
    force = false
  ): boolean => {
    const now = performance.now();
    if (!force && trigger === 'continuous' && now - modalUiState.worldMapLastTransitionAt < LAYER_SWAP_COOLDOWN_MS) {
      return false;
    }
    const snap = resolveContextSnapshot();
    const tr = resolveSemanticZoomTransition({
      layer: snap.activeLayer,
      regionId: snap.activeRegion.id,
      zoneId: snap.activeZoneId,
      scale: candidateScale,
      focusX: focalMx,
      focusY: focalMy,
      trigger,
      selectedRegionId: modalUiState.selectedWorldMapRegionId,
      selectedZoneId: modalUiState.selectedWorldMapZoneId,
      currentZoneId: snap.effectiveMapZoneId,
      validZoneIds: OVERWORLD_BLUEPRINT_ZONE_IDS
    });
    if (!tr) return false;

    navigateAtlas(tr.nextLayer, {
      regionId: tr.nextRegionId,
      zoneId: tr.nextZoneId,
      scale: tr.nextScale,
      fx: tr.nextFocusX,
      fy: tr.nextFocusY,
      swapDir: tr.direction,
      isLivePinch: Boolean(pinchAnchor)
    });

    if (pinchAnchor) {
      reanchorActivePinch(pinchAnchor.midX, pinchAnchor.midY, pinchAnchor.dist);
    }
    return true;
  };

  // ── Predictable tier stepping: only on gesture release (or a sustained wheel push) past a zoom limit ──
  let hintFocalMx = 0.5;
  let hintFocalMy = 0.5;

  const stepLayerFromGesture = (step: 'in' | 'out', focalMx: number, focalMy: number): boolean =>
    trySemanticTransition(
      step === 'in' ? ENTER_ZONE_SCALE + 0.01 : EXIT_LAYER_SCALE - 0.01,
      focalMx,
      focalMy,
      'continuous',
      undefined,
      true
    );

  const describeLayerStep = (step: 'in' | 'out', focalMx: number, focalMy: number): string => {
    const snap = resolveContextSnapshot();
    if (step === 'out') {
      return snap.activeLayer === 'zone' ? snap.activeRegion.name : 'the World Map';
    }
    if (snap.activeLayer === 'continent') {
      return pickRegionForContinentPoint(focalMx, focalMy, snap.activeRegion.id).name;
    }
    return pickZoneForRegionPoint(snap.activeRegion, focalMx, focalMy, {
      validZoneIds: OVERWORLD_BLUEPRINT_ZONE_IDS
    }).name;
  };

  const updateGestureHint = () => {
    let key = '';
    let text = '';
    let armed = false;
    let dir: 'in' | 'out' | '' = '';
    const layer = getActiveLayer();
    const layerMax = getLayerMaxScale(layer);
    const pinching = touchGesture.mode === 'pinch';
    const hasPendingLift = pendingPinchStep !== null;
    if (!activeCrossfade && (pinching || hasPendingLift || wheelLimitAccum !== 0)) {
      let step: 'in' | 'out' | null = null;
      if (hasPendingLift) {
        step = pendingPinchStep;
        armed = true;
      } else if (pinching) {
        step = resolveReleaseLayerStep(layer, camScale, layerMax);
        armed = step !== null;
        if (!step) {
          if (camScale < MIN_REST_SCALE - 0.015 && layer !== 'continent') step = 'out';
          else if (camScale > layerMax + 0.015 && layer !== 'zone') step = 'in';
        }
      } else if (wheelLimitAccum > 0 && layer !== 'continent') {
        step = 'out';
      } else if (wheelLimitAccum < 0 && layer !== 'zone') {
        step = 'in';
      }
      if (step) {
        const fx = hasPendingLift ? pendingPinchFocalX : pinching ? pinchMapX : hintFocalMx;
        const fy = hasPendingLift ? pendingPinchFocalY : pinching ? pinchMapY : hintFocalMy;
        const name = describeLayerStep(step, fx, fy);
        const goal = step === 'in' ? `enter ${name}` : `go back to ${name}`;
        text = armed
          ? `Let go to ${goal}`
          : pinching
            ? `Keep zooming ${step} to ${goal}`
            : `Keep scrolling to ${goal}`;
        dir = step;
        key = `${step}:${armed ? 1 : 0}:${pinching || hasPendingLift ? 1 : 0}:${name}`;
      }
    }
    if (key === lastGestureHintKey) return;
    lastGestureHintKey = key;
    if (!key) {
      gestureHintEl.hidden = true;
      gestureHintEl.textContent = '';
      gestureHintEl.classList.remove('is-armed');
      return;
    }
    gestureHintEl.hidden = false;
    gestureHintEl.textContent = text;
    gestureHintEl.dataset.dir = dir;
    gestureHintEl.classList.toggle('is-armed', armed);
  };

  /**
   * Builds the docked bottom-center Zone Detail Plaque for Layer 2 (Region Map).
   * Anchored at the bottom edge so it never overlaps the top-left title pill or upper/middle pins.
   */
  const buildRegionZonePlaqueHtml = (zoneId: string): string => {
    const { player, parties, friends, serverNow, worldBoss, miniEvent, compactPhone } = currentCtx;
    const zone = WORLD_MAP_ZONE_MAP[zoneId];
    if (!zone) return '';
    const discovered = new Set(player.discoveredZones ?? ['valenhold']);
    discovered.add('valenhold');
    if (WORLD_MAP_ZONE_MAP[player.zoneId]) discovered.add(player.zoneId);
    const effectiveMapZoneId = normalizeOverworldZoneId(player.zoneId);
    const inInstance = !WORLD_MAP_ZONE_MAP[effectiveMapZoneId];
    const fastCdSec = Math.max(0, Math.ceil(((player.fastTravelReadyAt ?? 0) - serverNow) / 1000));

    const isDiscovered = discovered.has(zone.id);
    const isQuestLocked = Boolean(zone.requiresQuestUnlock && !hasQuestUnlock(player, zone.requiresQuestUnlock));
    const isCurrent = effectiveMapZoneId === zone.id;
    const travelCost = effectiveMapZoneId === 'valenhold' ? 0 : WAYSTONE_WILD_TRAVEL_COST_GOLD;
    const canTravel =
      !inInstance &&
      !isCurrent &&
      isDiscovered &&
      !isQuestLocked &&
      fastCdSec === 0 &&
      (travelCost === 0 || player.gold >= travelCost);

    let travelBtnHtml = esc(`Fast Travel (${travelCost === 0 ? 'Free' : `${travelCost}g`})`);
    if (inInstance) travelBtnHtml = 'Exit Dungeon';
    else if (isCurrent) travelBtnHtml = 'Current Zone';
    else if (isQuestLocked) travelBtnHtml = `${pixelIconHtml('lock', 'px-icon-xs')} Sealed`;
    else if (!isDiscovered) travelBtnHtml = 'Walk Here Once';
    else if (fastCdSec > 0) travelBtnHtml = `Waystone (${fastCdSec}s)`;

    const myParty = player.partyId ? parties.find((p) => p.id === player.partyId) ?? null : null;
    const selPartyNames: string[] = [];
    if (myParty) {
      for (const m of myParty.members) {
        if (m.id === player.id) continue;
        if (normalizeOverworldZoneId(m.zoneId) === zone.id) selPartyNames.push(m.name);
      }
    }
    const selFriends = friends.filter(
      (f) => f.online && f.zoneId && normalizeOverworldZoneId(f.zoneId) === zone.id
    );
    const slayerTaskZoneId =
      player.slayerTask && player.slayerTask.killed < player.slayerTask.required ? player.slayerTask.zoneId : null;

    const calloutParts: string[] = [];
    if (worldBoss && worldBoss.zoneId === zone.id) {
      if (worldBoss.state === 'active') {
        const remSec = Math.max(0, Math.ceil((worldBoss.expiresAt - serverNow) / 1000));
        const hpPct = Math.max(0, Math.min(100, Math.round((worldBoss.hp / Math.max(1, worldBoss.maxHp)) * 100)));
        calloutParts.push(
          `<span class="wm-zone-card-alert is-wb">${pixelIconHtml('crown', 'px-icon-xs')} <strong>${esc(worldBoss.bossName)}</strong> (${hpPct}% · ${Math.floor(remSec / 60)}m${remSec % 60}s)</span>`
        );
      } else if (worldBoss.state === 'upcoming') {
        const sec = Math.max(0, Math.ceil((worldBoss.startsAt - serverNow) / 1000));
        calloutParts.push(
          `<span class="wm-zone-card-alert is-wb">${pixelIconHtml('crown', 'px-icon-xs')} <strong>${esc(worldBoss.bossName)}</strong> in ${sec}s</span>`
        );
      }
    }
    if (miniEvent && miniEvent.state === 'active' && miniEvent.zoneId === zone.id) {
      const remSec = Math.max(0, Math.ceil((miniEvent.endsAt - serverNow) / 1000));
      calloutParts.push(
        `<span class="wm-zone-card-alert is-event" style="color:${miniEvent.accentColor};">${pixelIconHtml(getMiniEventPixelIcon(miniEvent.skill), 'px-icon-xs')} <strong>${esc(miniEvent.name)}</strong> +${miniEvent.bonusXpPct}% (${Math.floor(remSec / 60)}m${String(remSec % 60).padStart(2, '0')}s)</span>`
      );
    }
    if (slayerTaskZoneId === zone.id && player.slayerTask) {
      calloutParts.push(
        `<span class="wm-zone-card-alert is-slayer">${pixelIconHtml('npc_slayer_master', 'px-icon-xs')} Slayer: <strong>${esc(player.slayerTask.monsterName)} (${player.slayerTask.killed}/${player.slayerTask.required})</strong></span>`
      );
    }
    if (selFriends.length > 0) {
      calloutParts.push(
        `<span class="wm-zone-card-alert is-friend">Friends: <strong>${esc(selFriends.map((f) => f.name).join(', '))}</strong></span>`
      );
    }
    if (selPartyNames.length > 0) {
      calloutParts.push(
        `<span class="wm-zone-card-alert is-party">Party: <strong>${esc(selPartyNames.join(', '))}</strong></span>`
      );
    }

    const isWaypointed = currentCtx.activeWaypointZoneId === zone.id;
    const waypointBtnHtml =
      currentCtx.onSetWaypoint && !isCurrent
        ? `<button type="button" class="btn-secondary btn-xs" id="btn-set-waypoint">${isWaypointed ? '✕ Waypoint' : '✦ Waypoint'}</button>`
        : '';
    const hasZoneBlueprint = Boolean(OVERWORLD_BLUEPRINTS[zone.id]);
    const viewZoneMapBtnHtml = hasZoneBlueprint
      ? `<button type="button" class="btn-secondary btn-xs wm-drill-btn" id="btn-view-zone-map">${compactPhone ? 'Zone Map →' : 'Zoom to Zone →'}</button>`
      : '';

    const activityChips = !compactPhone && zone.activities.length > 0
      ? `<div class="wm-zone-card-acts">${zone.activities.slice(0, 4).map((a) => `<span class="worldmap-act-chip">${esc(a)}</span>`).join('')}</div>`
      : '';

    return `
      <div class="wm-zone-info-plaque" data-selected-zone="${zone.id}" style="--zone-accent:${zone.accentColor};" role="region" aria-label="${esc(zone.name)} details">
        <div class="wm-zone-card-head">
          <div class="wm-zone-card-title-group">
            <span class="wm-zone-card-swatch" aria-hidden="true"></span>
            <strong class="wm-zone-card-name">${esc(zone.name)}</strong>
            ${zone.era ? `<span class="wm-zone-card-pill is-era">Era ${zone.era}</span>` : ''}
            <span class="wm-zone-card-pill">${esc(zone.levelLabel)}</span>
            ${isCurrent ? '<span class="wm-zone-card-pill is-you">Here</span>' : ''}
            ${isWaypointed ? '<span class="wm-zone-card-pill is-wp">✦</span>' : ''}
          </div>
          <button type="button" class="wm-zone-card-close" id="btn-wm-close-zone-plaque" data-close-tt="1" aria-label="Close zone card">✕</button>
        </div>
        <div class="wm-zone-card-sub">${esc(zone.subtitle)}</div>
        ${activityChips}
        ${calloutParts.length > 0 ? `<div class="wm-zone-card-alerts">${calloutParts.join('')}</div>` : ''}
        <div class="wm-zone-card-actions">
          ${viewZoneMapBtnHtml}
          ${waypointBtnHtml}
          <button type="button" class="btn-primary btn-xs" id="btn-fast-travel" ${canTravel ? '' : 'disabled'}>
            ${travelBtnHtml}
          </button>
        </div>
      </div>`;
  };

  const formatNpcRoleLabel = (role: string): string =>
    role
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

  const openZonePoiTooltip = (
    key: string,
    title: string,
    badge: string,
    bodyHtml: string,
    borderColor: string,
    anchorEl: HTMLElement
  ): void => {
    if (modalUiState.activeEquipTooltipOwner === 'world_map' && modalUiState.activeEquipTooltipKey === key) {
      dismissEquipTooltip('world_map');
      return;
    }
    const html = `
      <div class="equip-tooltip-title-row">
        <strong style="color:${borderColor}; font-size:0.82rem;">${esc(title)}</strong>
        <button type="button" class="equip-tooltip-close" data-close-tt="1" aria-label="Close">✕</button>
      </div>
      <div class="equip-tooltip-badges">
        <span class="item-rarity-pill" style="color:${borderColor}; border-color:${borderColor}66;">${esc(badge)}</span>
      </div>
      <div class="equip-tooltip-stats">${bodyHtml}</div>`;
    mountAnchoredTooltip({
      owner: 'world_map',
      key,
      anchorEl,
      html,
      borderColor,
      preferredSide: 'right',
      ariaLabel: title,
      bindEvents: (tooltipEl) => {
        tooltipEl.querySelector<HTMLButtonElement>('[data-close-tt]')?.addEventListener('click', () => {
          dismissEquipTooltip('world_map');
        });
      }
    });
  };

  const syncView = (_animateLayerSwap = false, _swapDir?: 'in' | 'out'): void => {
    const { player, parties, friends, nearbyPlayers, serverNow, worldBoss, miniEvent, compactPhone } = currentCtx;
    const discovered = new Set(player.discoveredZones ?? ['valenhold']);
    discovered.add('valenhold');
    if (WORLD_MAP_ZONE_MAP[player.zoneId]) discovered.add(player.zoneId);

    const { isValenholdInterior, effectiveMapZoneId, currentRegion, activeRegion, activeZoneId, activeLayer } =
      resolveContextSnapshot();
    const inInstance = !WORLD_MAP_ZONE_MAP[effectiveMapZoneId];
    const activeZoneDef = WORLD_MAP_ZONE_MAP[activeZoneId] ?? WORLD_MAP_ZONE_MAP.valenhold;

    // Party grouping by overworld zone
    const myParty = player.partyId ? parties.find((p) => p.id === player.partyId) ?? null : null;
    const partyByZone = new Map<string, string[]>();
    const partyMemberIds = new Set<string>();
    if (myParty) {
      for (const m of myParty.members) {
        if (m.id === player.id) continue;
        partyMemberIds.add(m.id);
        const normZone = normalizeOverworldZoneId(m.zoneId);
        const list = partyByZone.get(normZone) ?? [];
        list.push(m.name);
        partyByZone.set(normZone, list);
      }
    }

    // Online friends indexed by overworld zone + located friend resolution
    const onlineFriends = friends.filter((f) => f.online);
    const friendsByZone = new Map<string, FriendStatusEntry[]>();
    for (const f of onlineFriends) {
      const normZ = f.zoneId ? normalizeOverworldZoneId(f.zoneId) : '';
      if (!normZ) continue;
      const arr = friendsByZone.get(normZ) ?? [];
      arr.push(f);
      friendsByZone.set(normZ, arr);
    }

    const locatedNameLower = modalUiState.locatedFriendName?.trim().toLowerCase() ?? null;
    const locatedFriend: FriendStatusEntry | null = locatedNameLower
      ? friends.find((f) => f.name.toLowerCase() === locatedNameLower) ?? null
      : null;
    const locatedNormZoneId =
      locatedFriend && locatedFriend.online && locatedFriend.zoneId
        ? normalizeOverworldZoneId(locatedFriend.zoneId)
        : null;
    const locatedIsOverworld = Boolean(locatedNormZoneId && WORLD_MAP_ZONE_MAP[locatedNormZoneId]);
    const locatedRegionId = locatedIsOverworld && locatedNormZoneId ? getRegionForZoneId(locatedNormZoneId).id : null;

    const resolveFriendTileCoords = (f: FriendStatusEntry): { x: number; y: number } | null => {
      if (!f.online || !f.zoneId) return null;
      if (isMappedInteriorZone(f.zoneId)) {
        return resolveValenholdDoorCoords(f.zoneId);
      }
      if (f.zoneId === player.zoneId && f.playerId) {
        const liveNearby = nearbyPlayers.find((p) => p.id === f.playerId);
        if (liveNearby) return { x: liveNearby.x, y: liveNearby.y };
      }
      if (typeof f.x === 'number' && typeof f.y === 'number') {
        return { x: f.x, y: f.y };
      }
      const bp = OVERWORLD_BLUEPRINTS[f.zoneId];
      return bp ? { x: bp.map.spawnX, y: bp.map.spawnY } : null;
    };

    const slayerTaskZoneId =
      player.slayerTask && player.slayerTask.killed < player.slayerTask.required ? player.slayerTask.zoneId : null;
    const wbZoneId = worldBoss && (worldBoss.state === 'active' || worldBoss.state === 'upcoming') ? worldBoss.zoneId : null;
    const miniEventZoneId = miniEvent && miniEvent.state === 'active' ? miniEvent.zoneId : null;

    const findOverworldZoneForNpc = (rawNpcId: string): string | null => {
      const npcId = rawNpcId === 'npc_job_instructor' ? getJobInstructorNpcId(player.classId) : rawNpcId;
      for (const [zId, meta] of Object.entries(ZONE_METADATA)) {
        if (meta.npcs.some((n) => n.id === npcId)) {
          return getParentOverworldZone(zId);
        }
      }
      return null;
    };
    const nextMainStory = getNextMainStoryQuest(player);
    let mainStoryZoneId: string | null = null;
    let mainStoryHint = '';
    if (nextMainStory) {
      const mRec = getQuestProgress(player, nextMainStory.id);
      if (mRec.status === 'not_started') {
        mainStoryZoneId =
          findOverworldZoneForNpc(nextMainStory.startNpcId) ?? getParentOverworldZone(nextMainStory.startZoneId);
        mainStoryHint = `${nextMainStory.name} — Speak to ${nextMainStory.startNpcName}`;
      } else if (mRec.status === 'in_progress') {
        const st = nextMainStory.stages[mRec.stage];
        const obj = st?.objective;
        if (obj) {
          mainStoryHint = `${nextMainStory.name} — ${st.objectiveLabel}`;
          if (obj.kind === 'talk_npc' || obj.kind === 'deliver_item') {
            mainStoryZoneId = findOverworldZoneForNpc(obj.npcId) ?? 'valenhold';
          } else if (obj.kind === 'upgrade_item' || obj.kind === 'complete_pq') {
            mainStoryZoneId = 'valenhold';
          } else if ('zoneId' in obj && obj.zoneId) {
            mainStoryZoneId = getParentOverworldZone(obj.zoneId);
          }
        }
      }
    }

    const getZoneQuestPriority = (
      zoneId: string
    ): 'main_turnin' | 'main_avail' | 'turnin' | 'hunt' | 'avail' | 'main_obj' | null => {
      const zoneMeta = ZONE_METADATA[zoneId];
      const npcsToCheck = [...(zoneMeta?.npcs ?? [])];
      for (const [mId, parentId] of Object.entries(INTERIOR_PARENT_ZONE)) {
        if (parentId === zoneId && ZONE_METADATA[mId]) {
          npcsToCheck.push(...ZONE_METADATA[mId].npcs);
        }
      }
      let hasMainTurnin = false;
      let hasMainAvail = false;
      let hasTurnin = false;
      let hasHunt = false;
      let hasAvail = false;
      for (const npc of npcsToCheck) {
        const mk = getNpcQuestMarkerDetail(player, npc.id);
        if (!mk) continue;
        if (mk.storyLine === 'main' && mk.kind === 'turnin') hasMainTurnin = true;
        else if (mk.storyLine === 'main' && mk.kind === 'available') hasMainAvail = true;
        else if (mk.kind === 'turnin') hasTurnin = true;
        else if (mk.kind === 'available' && mk.storyLine === 'hunt') hasHunt = true;
        else if (mk.kind === 'available') hasAvail = true;
      }
      if (hasMainTurnin) return 'main_turnin';
      if (hasMainAvail) return 'main_avail';
      if (hasTurnin) return 'turnin';
      if (hasHunt) return 'hunt';
      if (hasAvail) return 'avail';
      if (mainStoryZoneId === zoneId) return 'main_obj';
      return null;
    };

    const renderQuestBadge = (prio: ReturnType<typeof getZoneQuestPriority>): string => {
      switch (prio) {
        case 'main_turnin':
          return `<span class="wm-badge wm-badge-main" title="Main Story Turn-In Ready">★?</span>`;
        case 'main_avail':
          return `<span class="wm-badge wm-badge-main" title="Main Story Available">★!</span>`;
        case 'turnin':
          return `<span class="wm-badge wm-badge-turnin" title="Quest Turn-In Ready">?</span>`;
        case 'hunt':
          return `<span class="wm-badge wm-badge-hunt" title="Hunting Bounty Available">!</span>`;
        case 'avail':
          return `<span class="wm-badge wm-badge-quest" title="Quest Available">!</span>`;
        case 'main_obj':
          return `<span class="wm-badge wm-badge-main" title="${esc(mainStoryHint || 'Main Story Objective')}">★</span>`;
        default:
          return '';
      }
    };

    const homeCdSec = Math.max(0, Math.ceil(((player.homeTeleportReadyAt ?? 0) - serverNow) / 1000));
    const fastCdSec = Math.max(0, Math.ceil(((player.fastTravelReadyAt ?? 0) - serverNow) / 1000));
    const returnScrolls = player.inventory.find((i) => i.templateId === 'town_return_scroll');
    const returnScrollQty = getConsumableQuantity(player, 'town_return_scroll');

    // Sync camera fields if external caller updated them (e.g. locateFriendOnWorldMap / focusWorldMapZone)
    const nextViewKey = `${activeLayer}:${activeRegion.id}:${activeZoneId}`;
    const layerChanged = nextViewKey !== lastViewKey;
    if (layerChanged) {
      camScale = Math.max(MIN_REST_SCALE, Math.min(getLayerMaxScale(activeLayer), modalUiState.worldMapZoom || 1));
      camFx = Number.isFinite(modalUiState.worldMapFocusX) ? modalUiState.worldMapFocusX : 0.5;
      camFy = Number.isFinite(modalUiState.worldMapFocusY) ? modalUiState.worldMapFocusY : 0.5;
      lastViewKey = nextViewKey;
    }

    // ── Layer Canvas Content (Split into GPU surface #wm-canvas + 1:1 Retina screen-space #wm-pin-layer) ──
    const discoveredKey = Array.from(discovered).sort().join(',');
    let surfaceInnerHtml = '';
    let surfaceSig = '';
    let pinLayerHtml = '';
    let bottomPlaqueHtml = '';
    let layerAriaLabel = `Continent of ${WORLD_MAP_CONTINENT_NAME} World Map`;
    let zoneBlueprintToDraw: (typeof OVERWORLD_BLUEPRINTS)[string] | null = null;
    let zoneNpcQuestKinds: Record<string, 'main' | 'turnin' | 'available' | 'hunt' | null> = {};
    let zoneHighlightSub: { zoneId: string; x: number; y: number; name: string } | null = null;
    lastRenderedZoneLayout = null;

    const selectedContinentRegion =
      activeLayer === 'continent' && modalUiState.selectedWorldMapRegionId
        ? WORLD_MAP_REGION_MAP[modalUiState.selectedWorldMapRegionId] ?? null
        : null;

    const maxLiveEra = currentCtx.maxLiveEra ?? DEFAULT_MAX_LIVE_ERA;

    if (activeLayer === 'continent') {
      layerAriaLabel = `Continent of ${WORLD_MAP_CONTINENT_NAME} — 7 Regions`;
      const focusRegId = selectedContinentRegion?.id ?? currentRegion.id;
      surfaceSig = `continent:${discoveredKey}:${focusRegId}:${selectedContinentRegion?.id ?? ''}:${maxLiveEra}`;
      if (surfaceSig !== lastSurfaceSig) {
        surfaceInnerHtml = renderContinentMapBackdrop(discovered, focusRegId, selectedContinentRegion?.id ?? null);
      }

      pinLayerHtml = WORLD_MAP_REGIONS.map((reg) => {
        const regZones = reg.zoneIds.map((id) => WORLD_MAP_ZONE_MAP[id]).filter(Boolean);
        const isEraSealed = !isRegionOpenInLiveEra(reg, maxLiveEra);
        const isCurrentReg = currentRegion.id === reg.id;
        const isSelectedReg = selectedContinentRegion?.id === reg.id;
        const discCount = reg.zoneIds.filter((id) => discovered.has(id)).length;
        const hasAnyDiscovered = discCount > 0 && !isEraSealed;
        const partyCount = reg.zoneIds.reduce((sum, id) => sum + (partyByZone.get(id)?.length ?? 0), 0);
        const friendCount = reg.zoneIds.reduce((sum, id) => sum + (friendsByZone.get(id)?.length ?? 0), 0);
        const hasLocatedFriend = locatedRegionId === reg.id && Boolean(locatedFriend?.online);
        const hasWb = !isEraSealed && Boolean(wbZoneId && reg.zoneIds.includes(wbZoneId));
        const hasEvent = !isEraSealed && Boolean(miniEventZoneId && reg.zoneIds.includes(miniEventZoneId));
        const hasMainStory = !isEraSealed && Boolean(mainStoryZoneId && reg.zoneIds.includes(mainStoryZoneId));
        const hasWaypoint = Boolean(currentCtx.activeWaypointZoneId && reg.zoneIds.includes(currentCtx.activeWaypointZoneId));
        const hasSlayer = !isEraSealed && Boolean(slayerTaskZoneId && reg.zoneIds.includes(slayerTaskZoneId));

        const prioOrder = ['main_turnin', 'main_avail', 'turnin', 'hunt', 'avail', 'main_obj'] as const;
        let bestQuestPrio: ReturnType<typeof getZoneQuestPriority> = null;
        if (!isEraSealed) {
          for (const zId of reg.zoneIds) {
            const p = getZoneQuestPriority(zId);
            if (!p) continue;
            if (!bestQuestPrio || prioOrder.indexOf(p) < prioOrder.indexOf(bestQuestPrio)) {
              bestQuestPrio = p;
            }
          }
        }

        const badges = [
          hasLocatedFriend
            ? `<span class="wm-badge wm-badge-friend" title="Located Friend: ${esc(locatedFriend!.name)}">${esc(locatedFriend!.name)}</span>`
            : '',
          isCurrentReg ? `<span class="wm-badge wm-badge-you" title="You are in ${esc(reg.name)}">YOU</span>` : '',
          hasWaypoint ? `<span class="wm-badge wm-badge-waypoint" title="Active Waypoint">✦</span>` : '',
          hasWb ? `<span class="wm-badge wm-badge-wb" title="World Boss: ${esc(worldBoss!.bossName)}">${pixelIconHtml('crown', 'px-icon-xs')}</span>` : '',
          hasEvent
            ? `<span class="wm-badge wm-badge-event" title="World Event">${pixelIconHtml(getMiniEventPixelIcon(miniEvent!.skill), 'px-icon-xs')}</span>`
            : '',
          partyCount > 0 ? `<span class="wm-badge wm-badge-party" title="${partyCount} party allies">P×${partyCount}</span>` : '',
          !hasLocatedFriend && friendCount > 0
            ? `<span class="wm-badge wm-badge-friend" title="${friendCount} online friend(s)">F×${friendCount}</span>`
            : '',
          hasSlayer ? `<span class="wm-badge wm-badge-slayer" title="Slayer Task">${pixelIconHtml('npc_slayer_master', 'px-icon-xs')}</span>` : '',
          renderQuestBadge(bestQuestPrio)
        ]
          .filter(Boolean)
          .join('');

        const pinGlyphSvg = getWorldMapPinGlyphSvg(reg.id === 'heartland_valleys' ? 'town' : 'region', reg.id);
        const subMeta = isEraSealed
          ? `${reg.eraLabel} Expansion • Coming Soon`
          : `${reg.levelLabel} • ${regZones.length} ${regZones.length === 1 ? 'Map' : 'Maps'}`;

        return `
          <button
            type="button"
            class="worldmap-node wm-region-node${isCurrentReg ? ' is-current' : ''}${isSelectedReg ? ' is-selected' : ''}${hasMainStory ? ' is-main-story' : ''}${hasWb ? ' is-wb-zone' : ''}${hasLocatedFriend ? ' is-friend-located' : ''}${!hasAnyDiscovered ? ' is-undiscovered' : ''}"
            data-map-region="${reg.id}"
            data-pin-x="${reg.continentX}"
            data-pin-y="${reg.continentY}"
            data-pin-anchor="-44%"
            style="--zone-accent:${reg.accentColor};"
            title="${esc(reg.name)} — ${isEraSealed ? `Sealed until ${reg.eraLabel} Expansion` : `${esc(reg.subtitle)} (Pinch or double-tap to zoom in)`}"
          >
            ${badges ? `<span class="worldmap-node-badges">${badges}</span>` : ''}
            <span class="worldmap-pin-medallion">${pinGlyphSvg}</span>
            <span class="worldmap-ribbon wm-region-ribbon">
              <span class="worldmap-node-name">${isEraSealed ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : ''}${esc(reg.name)}</span>
              <span class="worldmap-region-sub">${esc(subMeta)}</span>
            </span>
          </button>`;
      }).join('');

      if (selectedContinentRegion) {
        const selMapCount = selectedContinentRegion.zoneIds.length;
        const selEraSealed = !isRegionOpenInLiveEra(selectedContinentRegion, maxLiveEra);
        const selMeta = selEraSealed
          ? `${selectedContinentRegion.eraLabel} Expansion • Frontier Gate Sealed`
          : compactPhone
            ? `${selectedContinentRegion.levelLabel} • ${selMapCount} ${selMapCount === 1 ? 'Map' : 'Maps'}`
            : `${selectedContinentRegion.eraLabel} • ${selectedContinentRegion.levelLabel} • ${selMapCount} ${selMapCount === 1 ? 'Map' : 'Maps'}`;
        bottomPlaqueHtml = `
          <div class="wm-region-plaque" style="--region-accent:${selectedContinentRegion.accentColor};">
            <div class="wm-region-plaque-info">
              <span class="wm-region-plaque-swatch" aria-hidden="true"></span>
              <div class="wm-region-plaque-text">
                <span class="wm-region-plaque-title">${selEraSealed ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : ''}${esc(selectedContinentRegion.name)}</span>
                <span class="wm-region-plaque-meta">${esc(selMeta)}</span>
              </div>
            </div>
            <div class="wm-region-plaque-actions">
              <button type="button" class="wm-region-enter-btn" id="btn-wm-enter-region" data-enter-region="${selectedContinentRegion.id}">
                ${selEraSealed ? 'Preview ▸' : 'Zoom In ▸'}
              </button>
              <button type="button" class="wm-region-close-btn" id="btn-wm-deselect-region" aria-label="Clear highlight" title="Clear highlight">✕</button>
            </div>
          </div>`;
      }
    } else if (activeLayer === 'region') {
      layerAriaLabel = `${activeRegion.name} Territory Map`;
      const regionZones = activeRegion.zoneIds.map((id) => WORLD_MAP_ZONE_MAP[id]).filter(Boolean);
      surfaceSig = `region:${activeRegion.id}:${discoveredKey}:${maxLiveEra}`;
      if (surfaceSig !== lastSurfaceSig) {
        surfaceInnerHtml = renderRegionalMapBackdrop(activeRegion, discovered, null);
      }

      const selectedRegionZoneId =
        modalUiState.selectedWorldMapZoneId && activeRegion.zoneIds.includes(modalUiState.selectedWorldMapZoneId)
          ? modalUiState.selectedWorldMapZoneId
          : null;

      const zoneNodesHtml = regionZones
        .map((z) => {
          const isEraSealed = !isZoneOpenInLiveEra(z.id, maxLiveEra);
          const isCurrent = effectiveMapZoneId === z.id;
          const isSel = selectedRegionZoneId === z.id;
          const isDiscovered = discovered.has(z.id) && !isEraSealed;
          const isQuestLocked = isEraSealed || Boolean(z.requiresQuestUnlock && !hasQuestUnlock(player, z.requiresQuestUnlock));
          const partyNames = partyByZone.get(z.id) ?? [];
          const zoneFriends = friendsByZone.get(z.id) ?? [];
          const hasLocatedFriendHere = Boolean(locatedFriend?.online && locatedNormZoneId === z.id);
          const isSlayerZone = !isEraSealed && slayerTaskZoneId === z.id;
          const isWorldBossZone = !isEraSealed && wbZoneId === z.id;
          const isMiniEventZone = !isEraSealed && miniEventZoneId === z.id;
          const isWaypoint = currentCtx.activeWaypointZoneId === z.id;
          const isMainStoryZone = !isEraSealed && mainStoryZoneId === z.id;
          const questBadge = isEraSealed ? '' : renderQuestBadge(getZoneQuestPriority(z.id));

          const badges = [
            hasLocatedFriendHere
              ? `<span class="wm-badge wm-badge-friend" title="Located Friend: ${esc(locatedFriend!.name)}">${esc(locatedFriend!.name)}</span>`
              : '',
            isCurrent ? `<span class="wm-badge wm-badge-you" title="You are here">YOU</span>` : '',
            isWaypoint ? `<span class="wm-badge wm-badge-waypoint" title="Active Compass Waypoint">✦</span>` : '',
            isWorldBossZone
              ? `<span class="wm-badge wm-badge-wb" title="World Boss: ${esc(worldBoss!.bossName)}">${pixelIconHtml('crown', 'px-icon-xs')}</span>`
              : '',
            isMiniEventZone
              ? `<span class="wm-badge wm-badge-event" title="World Event: ${esc(miniEvent!.name)}">${pixelIconHtml(getMiniEventPixelIcon(miniEvent!.skill), 'px-icon-xs')}</span>`
              : '',
            partyNames.length > 0
              ? `<span class="wm-badge wm-badge-party" title="Party: ${esc(partyNames.join(', '))}">P×${partyNames.length}</span>`
              : '',
            !hasLocatedFriendHere && zoneFriends.length > 0
              ? `<span class="wm-badge wm-badge-friend" title="Friends: ${esc(zoneFriends.map((f) => f.name).join(', '))}">F×${zoneFriends.length}</span>`
              : '',
            isSlayerZone
              ? `<span class="wm-badge wm-badge-slayer" title="Active Slayer Task Zone">${pixelIconHtml('npc_slayer_master', 'px-icon-xs')}</span>`
              : '',
            questBadge
          ]
            .filter(Boolean)
            .join('');

          const pinGlyphSvg = getWorldMapPinGlyphSvg(z.kind, z.id);
          const lvlLabel = isEraSealed ? `Era ${getZoneEra(z.id)} Expansion` : z.levelLabel;

          return `
            <button
              type="button"
              class="worldmap-node wm-regional-zone-node wm-kind-${z.kind}${isSel ? ' is-selected' : ''}${isCurrent ? ' is-current' : ''}${isMainStoryZone ? ' is-main-story' : ''}${isWaypoint ? ' is-waypoint' : ''}${isWorldBossZone ? ' is-wb-zone' : ''}${isMiniEventZone ? ' is-event-zone' : ''}${hasLocatedFriendHere ? ' is-friend-located' : ''}${!isDiscovered || isQuestLocked ? ' is-undiscovered' : ''}"
              data-map-zone="${z.id}"
              data-tt-anchor="1"
              data-tt-owner="world_map"
              data-pin-x="${z.regionX}"
              data-pin-y="${z.regionY}"
              data-pin-anchor="-50%"
              style="--zone-accent:${z.accentColor};"
              title="${esc(z.name)} — ${esc(lvlLabel)} (Tap for actions, double-tap or pinch in for Zone Map)"
            >
              ${badges ? `<span class="worldmap-node-badges">${badges}</span>` : ''}
              <span class="worldmap-pin-medallion">${pinGlyphSvg}</span>
              <span class="worldmap-ribbon">
                <span class="worldmap-node-name">${isQuestLocked ? `${pixelIconHtml('lock', 'px-icon-xs')} ` : !isDiscovered ? '? ' : ''}${esc(z.shortName)}</span>
                <span class="worldmap-node-lvl wm-show-in-region">${esc(lvlLabel)}</span>
              </span>
            </button>`;
        })
        .join('');

      const borderExitsHtml = activeRegion.borderExits
        .map(
          (exit) => `
            <button
              type="button"
              class="wm-border-exit${exit.isSea ? ' is-sea' : ''}"
              data-exit-region="${exit.targetRegionId}"
              data-pin-x="${exit.x}"
              data-pin-y="${exit.y}"
              data-pin-anchor="-50%"
              title="Pan to ${esc(exit.label)}"
            >
              <span class="wm-border-exit-arrow">${esc(exit.arrow)}</span>
              <span>${esc(exit.label)}</span>
            </button>`
        )
        .join('');

      pinLayerHtml = `${borderExitsHtml}${zoneNodesHtml}`;
      if (selectedRegionZoneId) {
        bottomPlaqueHtml = buildRegionZonePlaqueHtml(selectedRegionZoneId);
      }
    } else {
      // ── Layer 3: High-Detail Hand-Inked Parchment Zone Map ──
      zoneBlueprintToDraw = OVERWORLD_BLUEPRINTS[activeZoneId] ?? OVERWORLD_BLUEPRINTS.valenhold;
      const zMap = zoneBlueprintToDraw.map;
      layerAriaLabel = `${zMap.name} Live Zone Map`;
      const zoneCanvasLayout = computeParchmentZoneLayout(zMap.width, zMap.height);
      lastRenderedZoneLayout = zoneCanvasLayout;

      zoneNpcQuestKinds = {};
      const npcQuestParts: string[] = [];
      for (const npc of zMap.npcs ?? []) {
        const mk = getNpcQuestMarkerDetail(player, npc.id);
        if (!mk) continue;
        const kind: 'main' | 'turnin' | 'available' | 'hunt' =
          mk.storyLine === 'main'
            ? 'main'
            : mk.kind === 'turnin'
              ? 'turnin'
              : mk.storyLine === 'hunt'
                ? 'hunt'
                : 'available';
        zoneNpcQuestKinds[npc.id] = kind;
        npcQuestParts.push(`${npc.id}:${kind}`);
      }
      zoneHighlightSub =
        modalUiState.worldMapSubAreaHighlight && modalUiState.worldMapSubAreaHighlight.zoneId === zMap.id
          ? modalUiState.worldMapSubAreaHighlight
          : null;
      const highlightKey = zoneHighlightSub
        ? `${zoneHighlightSub.name}:${zoneHighlightSub.x}:${zoneHighlightSub.y}`
        : '';
      surfaceSig = `zone:${zMap.id}:${highlightKey}:${npcQuestParts.join(',')}`;
      surfaceInnerHtml = `<canvas class="worldmap-zone-canvas" id="wm-zone-canvas" width="${ZONE_CANVAS_W}" height="${ZONE_CANVAS_H}"></canvas>`;

      const portalPinsHtml = zMap.portals
        .filter((p) => p.style !== 'door' && Boolean(OVERWORLD_BLUEPRINTS[p.targetZoneId]))
        .map((p) => {
          const pos = zoneTileToCanvasPct(zoneCanvasLayout, p.x, p.y);
          const targetZone = WORLD_MAP_ZONE_MAP[p.targetZoneId];
          const shortTarget = targetZone?.shortName ?? p.label.split('(')[0].trim();
          const arrow =
            p.edge === 'west' ? '←' : p.edge === 'east' ? '→' : p.edge === 'north' ? '↑' : p.edge === 'south' ? '↓' : '↗';
          return `
            <button
              type="button"
              class="wm-zone-portal-pin"
              data-zone-portal-target="${esc(p.targetZoneId)}"
              data-pin-x="${pos.leftPct.toFixed(3)}"
              data-pin-y="${pos.topPct.toFixed(3)}"
              data-pin-anchor="-50%"
              title="Inspect ${esc(targetZone?.name ?? shortTarget)} Zone Map"
            >
              <span class="wm-border-exit-arrow">${arrow}</span>
              <span>${esc(shortTarget)}</span>
            </button>`;
        })
        .join('');

      // Tappable enterable building doorways (e.g. Valenhold's 11 civic & class halls + indoor quest badges)
      const buildingPinsHtml = zMap.portals
        .filter((p) => p.style === 'door')
        .map((p) => {
          const pos = zoneTileToCanvasPct(zoneCanvasLayout, p.x, p.y - 0.55);
          const interiorNpcs = INTERIOR_BLUEPRINTS[p.targetZoneId]?.map.npcs ?? [];
          const prioOrder = ['main', 'turnin', 'hunt', 'available'] as const;
          let bestKind: (typeof prioOrder)[number] | null = null;
          for (const inNpc of interiorNpcs) {
            const mk = getNpcQuestMarkerDetail(player, inNpc.id);
            if (!mk) continue;
            const k: (typeof prioOrder)[number] =
              mk.storyLine === 'main'
                ? 'main'
                : mk.kind === 'turnin'
                  ? 'turnin'
                  : mk.storyLine === 'hunt'
                    ? 'hunt'
                    : 'available';
            if (!bestKind || prioOrder.indexOf(k) < prioOrder.indexOf(bestKind)) {
              bestKind = k;
            }
          }
          const qBadge =
            bestKind === 'main'
              ? '<span class="wm-badge wm-badge-main">★</span>'
              : bestKind === 'turnin'
                ? '<span class="wm-badge wm-badge-turnin">?</span>'
                : bestKind === 'hunt'
                  ? '<span class="wm-badge wm-badge-hunt">!</span>'
                  : bestKind === 'available'
                    ? '<span class="wm-badge wm-badge-quest">!</span>'
                    : '';
          const shortTitle = p.label
            .replace(/^Valenhold\s+/i, '')
            .replace(/\s*&.*$/, '');
          return `
            <button
              type="button"
              class="wm-zone-poi-pin is-building${bestKind ? ' has-quest' : ''}"
              data-zone-building-id="${esc(p.targetZoneId)}"
              data-zone-building-label="${esc(p.label)}"
              data-pin-x="${pos.leftPct.toFixed(3)}"
              data-pin-y="${pos.topPct.toFixed(3)}"
              data-pin-anchor="-50%"
              title="${esc(p.label)} (Tap to inspect interior)"
            >
              ${qBadge ? `<span class="wm-zone-poi-qbadge">${qBadge}</span>` : ''}
              <span class="wm-zone-poi-dot is-building-dot" aria-hidden="true"></span>
              <span class="wm-zone-poi-tag">${esc(shortTitle)}</span>
            </button>`;
        })
        .join('');

      // Tappable hidden monster lair & mini-dungeon entrances (7 handcrafted overworld lairs)
      const lairPinsHtml = zMap.portals
        .filter((p) => p.style === 'lair')
        .map((p) => {
          const pos = zoneTileToCanvasPct(zoneCanvasLayout, p.x, p.y - 0.35);
          const lairBp = LAIR_BLUEPRINTS[p.targetZoneId];
          const shortTitle = (lairBp?.map.name ?? p.label).replace(/\s*\([^)]*\)\s*$/, '').trim();
          return `
            <button
              type="button"
              class="wm-zone-poi-pin is-lair"
              data-zone-lair-id="${esc(p.targetZoneId)}"
              data-zone-lair-label="${esc(lairBp?.map.name ?? p.label)}"
              data-pin-x="${pos.leftPct.toFixed(3)}"
              data-pin-y="${pos.topPct.toFixed(3)}"
              data-pin-anchor="-50%"
              title="${esc(lairBp?.map.name ?? p.label)} (Tap to inspect lair)"
            >
              <span class="wm-zone-poi-dot is-lair-dot" aria-hidden="true"></span>
              <span class="wm-zone-poi-tag">${esc(shortTitle)}</span>
            </button>`;
        })
        .join('');

      // Tappable outdoor NPCs with crisp live quest markers & detail-zoom name tags
      const npcPinsHtml = (zMap.npcs ?? [])
        .map((npc) => {
          const pos = zoneTileToCanvasPct(zoneCanvasLayout, npc.x, npc.y);
          const qKind = zoneNpcQuestKinds[npc.id] ?? null;
          const qBadge =
            qKind === 'main'
              ? '<span class="wm-badge wm-badge-main">★</span>'
              : qKind === 'turnin'
                ? '<span class="wm-badge wm-badge-turnin">?</span>'
                : qKind === 'hunt'
                  ? '<span class="wm-badge wm-badge-hunt">!</span>'
                  : qKind === 'available'
                    ? '<span class="wm-badge wm-badge-quest">!</span>'
                    : '';
          const shortNpcName = npc.name.split('(')[0].split(' the ')[0].trim();
          return `
            <button
              type="button"
              class="wm-zone-poi-pin is-npc${qKind ? ' has-quest' : ''}"
              data-zone-npc-id="${esc(npc.id)}"
              data-pin-x="${pos.leftPct.toFixed(3)}"
              data-pin-y="${pos.topPct.toFixed(3)}"
              data-pin-anchor="-50%"
              title="${esc(npc.name)} (Tap for details)"
            >
              ${qBadge ? `<span class="wm-zone-poi-qbadge">${qBadge}</span>` : ''}
              <span class="wm-zone-poi-dot is-npc-dot" aria-hidden="true"></span>
              <span class="wm-zone-poi-tag">${esc(shortNpcName)}</span>
            </button>`;
        })
        .join('');

      let youPinHtml = '';
      let liveSelfSubArea: string | null = null;
      if (effectiveMapZoneId === zMap.id) {
        const selfPos = isValenholdInterior
          ? resolveValenholdDoorCoords(player.zoneId)
          : { x: player.x, y: player.y };
        liveSelfSubArea = isValenholdInterior
          ? ZONE_METADATA[player.zoneId]?.name ?? 'Inside Building'
          : getZoneSubAreaName(zMap.id, selfPos.x, selfPos.y);
        const pct = zoneTileToCanvasPct(zoneCanvasLayout, selfPos.x, selfPos.y);
        youPinHtml = `
          <div class="wm-live-pin is-you" data-pin-x="${pct.leftPct.toFixed(3)}" data-pin-y="${pct.topPct.toFixed(3)}" data-pin-anchor="-50%" title="You (${Math.round(selfPos.x)}, ${Math.round(selfPos.y)})${liveSelfSubArea ? ` • ${esc(liveSelfSubArea)}` : ''}">
            <span class="wm-live-pulse"></span>
            <span class="wm-live-dot"></span>
            <span class="wm-live-label">YOU</span>
          </div>`;
      }

      const renderedPinIds = new Set<string>([player.id]);
      const partyPinsHtml: string[] = [];
      if (effectiveMapZoneId === zMap.id) {
        for (const np of nearbyPlayers) {
          if (!partyMemberIds.has(np.id) || np.id === player.id) continue;
          if (locatedFriend?.playerId && locatedFriend.playerId === np.id) continue;
          renderedPinIds.add(np.id);
          const pct = zoneTileToCanvasPct(zoneCanvasLayout, np.x, np.y);
          partyPinsHtml.push(`
            <div class="wm-live-pin is-party" data-pin-x="${pct.leftPct.toFixed(3)}" data-pin-y="${pct.topPct.toFixed(3)}" data-pin-anchor="-50%" title="Party Ally: ${esc(np.name)} (${Math.round(np.x)}, ${Math.round(np.y)})">
              <span class="wm-live-dot"></span>
              <span class="wm-live-label">${esc(np.name)}</span>
            </div>`);
        }
      }

      const friendPinsHtml: string[] = [];
      const zoneOnlineFriends = friendsByZone.get(zMap.id) ?? [];
      for (const f of zoneOnlineFriends) {
        if (f.playerId && renderedPinIds.has(f.playerId)) continue;
        const coords = resolveFriendTileCoords(f);
        if (!coords) continue;
        const isTracked = Boolean(locatedNameLower && f.name.toLowerCase() === locatedNameLower);
        const pct = zoneTileToCanvasPct(zoneCanvasLayout, coords.x, coords.y);
        const sa = isMappedInteriorZone(f.zoneId)
          ? f.zoneName ?? (f.zoneId ? ZONE_METADATA[f.zoneId]?.name : undefined) ?? 'Interior'
          : getZoneSubAreaName(zMap.id, coords.x, coords.y);
        friendPinsHtml.push(`
          <div class="wm-live-pin ${isTracked ? 'is-friend-tracked' : 'is-friend'}" data-pin-x="${pct.leftPct.toFixed(3)}" data-pin-y="${pct.topPct.toFixed(3)}" data-pin-anchor="-50%" title="Friend: ${esc(f.name)}${sa ? ` • ${esc(sa)}` : ''} (${Math.round(coords.x)}, ${Math.round(coords.y)})">
            ${isTracked ? '<span class="wm-live-pulse"></span>' : ''}
            <span class="wm-live-dot"></span>
            <span class="wm-live-label">${esc(f.name)}</span>
          </div>`);
      }

      const isCurrentView = effectiveMapZoneId === zMap.id;
      const isDiscovered = discovered.has(zMap.id);
      const isQuestLocked = Boolean(
        activeZoneDef.requiresQuestUnlock && !hasQuestUnlock(player, activeZoneDef.requiresQuestUnlock)
      );
      const travelCost = effectiveMapZoneId === 'valenhold' ? 0 : WAYSTONE_WILD_TRAVEL_COST_GOLD;
      const canTravelHere =
        !inInstance &&
        !isCurrentView &&
        isDiscovered &&
        !isQuestLocked &&
        fastCdSec === 0 &&
        (travelCost === 0 || player.gold >= travelCost);
      const isWpHere = currentCtx.activeWaypointZoneId === zMap.id;

      bottomPlaqueHtml = isCurrentView
        ? `<div class="wm-zone-plaque">
             <span>${esc(liveSelfSubArea ?? activeZoneDef.shortName)}</span>
             <span class="wm-zone-coords">(${Math.round(player.x)}, ${Math.round(player.y)})</span>
           </div>`
        : `<div class="wm-zone-plaque is-actions">
             ${
               currentCtx.onSetWaypoint
                 ? `<button type="button" class="btn-secondary btn-xs" id="btn-zmap-waypoint">${isWpHere ? '✕ Waypoint' : '✦ Waypoint'}</button>`
                 : ''
             }
             <button type="button" class="btn-primary btn-xs" id="btn-zmap-travel" ${canTravelHere ? '' : 'disabled'}>
               ${
                 inInstance
                   ? 'In Dungeon'
                   : isQuestLocked
                     ? 'Quest Sealed'
                     : !isDiscovered
                       ? 'Undiscovered'
                       : fastCdSec > 0
                         ? `Waystone (${fastCdSec}s)`
                         : `Travel (${travelCost === 0 ? 'Free' : `${travelCost}g`})`
               }
             </button>
           </div>`;

      pinLayerHtml = `${buildingPinsHtml}${lairPinsHtml}${npcPinsHtml}${portalPinsHtml}${partyPinsHtml.join('')}${friendPinsHtml.join('')}${youPinHtml}`;
    }

    // ── Minimal Floating Top-Left Context Pill (pure label — NO world/territory switcher buttons) ──
    const titlePrimary =
      activeLayer === 'continent'
        ? WORLD_MAP_CONTINENT_NAME
        : activeLayer === 'region'
          ? activeRegion.name
          : activeZoneDef.name;
    const titleSub =
      activeLayer === 'continent'
        ? 'World Map'
        : activeLayer === 'region'
          ? activeRegion.levelLabel
          : activeZoneDef.levelLabel;
    const showTownRecallBtn = !inInstance && effectiveMapZoneId !== 'valenhold';
    const activeWpZone = currentCtx.activeWaypointZoneId ? WORLD_MAP_ZONE_MAP[currentCtx.activeWaypointZoneId] : null;

    const upTargetName = activeLayer === 'zone' ? activeRegion.name : 'World Map';
    const upShortLabel =
      activeLayer === 'zone' ? (compactPhone ? activeRegion.name.split(' ')[0] || 'Back' : activeRegion.name) : 'World';

    hudTopLeft.innerHTML = `
      ${
        activeLayer !== 'continent'
          ? `<button type="button" class="wm-floating-action-btn wm-layer-up-btn" id="btn-wm-layer-up" title="Back to ${esc(upTargetName)}" aria-label="Back to ${esc(upTargetName)}">‹ ${esc(upShortLabel)}</button>`
          : ''
      }
      <div class="wm-floating-title-pill" data-wm-layer="${activeLayer}">
        <span class="wm-floating-title-name">${esc(titlePrimary)}</span>
        <span class="wm-floating-title-meta">${esc(titleSub)}</span>
      </div>
      ${
        showTownRecallBtn
          ? `<button type="button" class="wm-floating-action-btn is-primary" id="btn-home-teleport" ${homeCdSec > 0 ? 'disabled' : ''} title="Teleport back to Valenhold Haven">
               ${homeCdSec > 0 ? `Recall (${homeCdSec}s)` : compactPhone ? 'Recall' : `${pixelIconHtml('sparkle', 'px-icon-xs')} Recall Town`}
             </button>`
          : ''
      }
      ${
        showTownRecallBtn && returnScrolls && returnScrollQty > 0 && !compactPhone
          ? `<button type="button" class="wm-floating-action-btn" id="btn-use-return-scroll" title="Use Town Return Scroll">${pixelIconHtml('scroll', 'px-icon-xs')} ×${returnScrollQty}</button>`
          : ''
      }
      ${
        activeWpZone
          ? `<button type="button" class="wm-floating-action-btn wm-wp-clear-btn" id="btn-clear-waypoint" title="Clear active compass waypoint">✦ ${esc(activeWpZone.shortName)} ✕</button>`
          : ''
      }
    `;

    // ── Located Friend Floating Banner (top-center, only when locating a friend) ──
    if (modalUiState.locatedFriendName) {
      if (locatedFriend && locatedFriend.online) {
        const fCoords = resolveFriendTileCoords(locatedFriend);
        const subArea =
          locatedIsOverworld && locatedNormZoneId && fCoords
            ? getZoneSubAreaName(locatedNormZoneId, fCoords.x, fCoords.y)
            : null;
        const isInterior = isInteriorZone(locatedFriend.zoneId);
        const parentZoneName = locatedNormZoneId
          ? WORLD_MAP_ZONE_MAP[locatedNormZoneId]?.name ?? 'Overworld'
          : 'Overworld';
        const locDetail = isInterior
          ? `${parentZoneName} • ${locatedFriend.zoneName ?? (locatedFriend.zoneId ? ZONE_METADATA[locatedFriend.zoneId]?.name : undefined) ?? 'Interior'}`
          : locatedIsOverworld
            ? `${locatedFriend.zoneName ?? WORLD_MAP_ZONE_MAP[locatedNormZoneId!]?.name ?? ''}${subArea ? ` — ${subArea}` : ''}`
            : `${locatedFriend.zoneName ?? 'Instance'} (Dungeon)`;
        const canJumpZone = Boolean(
          locatedIsOverworld && locatedNormZoneId && (activeLayer !== 'zone' || activeZoneId !== locatedNormZoneId)
        );
        const canFastTravelToFriend = Boolean(
          locatedIsOverworld &&
            locatedNormZoneId &&
            !inInstance &&
            effectiveMapZoneId !== locatedNormZoneId &&
            discovered.has(locatedNormZoneId) &&
            fastCdSec === 0
        );
        hudTopCenter.innerHTML = `
          <div class="wm-located-banner">
            <span class="wm-located-dot" aria-hidden="true"></span>
            <span class="wm-located-text">
              <strong>${esc(locatedFriend.name)}</strong>
              <span class="wm-located-sub">• ${esc(locDetail)}</span>
            </span>
            <div class="wm-located-actions">
              ${canJumpZone ? `<button type="button" class="btn-secondary btn-xs" id="btn-located-focus">Show Pin</button>` : ''}
              ${canFastTravelToFriend ? `<button type="button" class="btn-primary btn-xs" id="btn-located-travel">Travel</button>` : ''}
              <button type="button" class="btn-secondary btn-xs wm-located-clear" id="btn-located-clear" title="Clear friend pin">✕</button>
            </div>
          </div>`;
      } else {
        hudTopCenter.innerHTML = `
          <div class="wm-located-banner is-offline">
            <span class="wm-located-text">
              <strong>${esc(modalUiState.locatedFriendName)}</strong>
              <span class="wm-located-sub">• Offline</span>
            </span>
            <button type="button" class="btn-secondary btn-xs wm-located-clear" id="btn-located-clear" title="Dismiss">✕</button>
          </div>`;
      }
    } else {
      hudTopCenter.innerHTML = '';
    }

    // ── Bottom-Left Collapsible Map Key (collapsed by default so map art owns the viewport) ──
    const keyCollapsed =
      modalUiState.worldMapLegendCollapsed !== null ? modalUiState.worldMapLegendCollapsed : true;
    const keyItemsHtml =
      activeLayer === 'zone'
        ? `
          <span class="wm-key-item"><span class="wm-dot-swatch is-you"></span>You</span>
          <span class="wm-key-item"><span class="wm-dot-swatch is-building"></span>Building</span>
          <span class="wm-key-item"><span class="wm-dot-swatch is-lair"></span>Lair</span>
          <span class="wm-key-item"><span class="wm-dot-swatch is-npc"></span>NPC</span>
          <span class="wm-key-item"><span class="wm-dot-swatch is-fish"></span>Fish</span>
          <span class="wm-key-item"><span class="wm-dot-swatch is-node"></span>Skill</span>
          <span class="wm-key-item"><span class="wm-dot-swatch is-monsters"></span>Foes</span>
          <span class="wm-key-item"><span class="wm-dot-swatch is-party"></span>Party</span>
          <span class="wm-key-item"><span class="wm-dot-swatch is-friend"></span>Friend</span>
        `
        : `
          <span class="wm-key-item"><span class="wm-badge wm-badge-main">★</span>Story</span>
          <span class="wm-key-item"><span class="wm-badge wm-badge-turnin">?</span>Turn-In</span>
          <span class="wm-key-item"><span class="wm-badge wm-badge-quest">!</span>Quest</span>
          <span class="wm-key-item"><span class="wm-badge wm-badge-friend">F</span>Friend</span>
          <span class="wm-key-item"><span class="wm-badge wm-badge-waypoint">✦</span>Waypoint</span>
          <span class="wm-key-item"><span class="wm-badge wm-badge-you">YOU</span>Here</span>
        `;

    hudBottomLeft.innerHTML = `
      <aside class="wm-parchment-key wm-key-${activeLayer}${keyCollapsed ? ' is-collapsed' : ''}" aria-label="Map Legend">
        <button
          type="button"
          class="wm-key-toggle"
          id="btn-wm-key-toggle"
          aria-expanded="${keyCollapsed ? 'false' : 'true'}"
          title="${keyCollapsed ? 'Show Map Key' : 'Hide Map Key'}"
        >
          <span class="wm-key-title">${keyCollapsed ? 'Key' : 'Map Key'}</span>
          <span class="wm-key-caret" aria-hidden="true">${keyCollapsed ? '▴' : '✕'}</span>
        </button>
        ${
          keyCollapsed
            ? ''
            : `<div class="wm-key-grid">${keyItemsHtml}</div>${
                activeLayer !== 'zone'
                  ? `<div class="wm-key-footer">Waystones ${discovered.size}/${WORLD_MAP_ZONES.length}</div>`
                  : ''
              }`
        }
      </aside>
    `;

    hudBottomPlaque.innerHTML = bottomPlaqueHtml;

    // ── Mount Layer Surface ONLY when surface content actually changed (keeps GPU image resident!) ──
    mapCanvas.classList.remove('wm-layer-continent', 'wm-layer-region', 'wm-layer-zone');
    mapCanvas.classList.add(`wm-layer-${activeLayer}`);
    mapCanvas.setAttribute('aria-label', layerAriaLabel);
    pinLayer.classList.remove('wm-layer-continent', 'wm-layer-region', 'wm-layer-zone');
    pinLayer.classList.add(`wm-layer-${activeLayer}`);

    const surfaceChanged = surfaceSig !== lastSurfaceSig;
    if (surfaceChanged) {
      lastSurfaceSig = surfaceSig;
      mapCanvas.innerHTML = surfaceInnerHtml;
      if (activeLayer === 'zone' && zoneBlueprintToDraw) {
        const zoneCanvasEl = mapCanvas.querySelector<HTMLCanvasElement>('#wm-zone-canvas');
        if (zoneCanvasEl) {
          drawParchmentZoneMapCanvas(zoneCanvasEl, zoneBlueprintToDraw.map, {
            subAreas: getSubAreasForZone(zoneBlueprintToDraw.map.id),
            spawns: zoneBlueprintToDraw.spawns,
            highlightSubArea: zoneHighlightSub,
            npcQuestKinds: zoneNpcQuestKinds
          });
        }
      }
    }

    // ── Mount Crisp Screen-Space Pins ONLY when pin markup changed ──
    const pinsChanged = pinLayerHtml !== lastPinHtml;
    if (pinsChanged) {
      lastPinHtml = pinLayerHtml;
      pinLayer.innerHTML = pinLayerHtml;
      positionedPins = [];
      pinLayer.querySelectorAll<HTMLElement>('[data-pin-x][data-pin-y]').forEach((el) => {
        const mx = Number(el.dataset.pinX) / 100;
        const my = Number(el.dataset.pinY) / 100;
        if (Number.isFinite(mx) && Number.isFinite(my)) {
          positionedPins.push({
            el,
            mx,
            my,
            anchorY: el.dataset.pinAnchor || '-50%'
          });
        }
      });
    }

    // Lazily pre-bake the player's current zone map during idle time so zooming into Layer 3 never stalls
    if (activeLayer !== 'zone') {
      const prewarmTargetId = activeRegion.zoneIds.includes(effectiveMapZoneId) ? effectiveMapZoneId : activeZoneId;
      const prewarmBp = OVERWORLD_BLUEPRINTS[prewarmTargetId];
      if (prewarmBp) {
        if (prewarmTimer) window.clearTimeout(prewarmTimer);
        prewarmTimer = window.setTimeout(() => {
          prewarmTimer = 0;
          if (stageEl.isConnected && !modalUiState.worldMapInteracting) {
            prewarmParchmentZoneCanvas(prewarmBp.map);
          }
        }, 160);
      }
    }

    // Bind dynamic overlay listeners cleanly
    hudBottomLeft.querySelector<HTMLButtonElement>('#btn-wm-key-toggle')?.addEventListener('click', (e) => {
      e.stopPropagation();
      modalUiState.worldMapLegendCollapsed = !keyCollapsed;
      syncView(false);
    });

    hudTopLeft.querySelector<HTMLButtonElement>('#btn-wm-layer-up')?.addEventListener('click', (e) => {
      e.stopPropagation();
      stopMotion(true);
      measureStage(true);
      trySemanticTransition(MIN_REST_SCALE, camFx, camFy, 'button_out');
    });
    hudTopLeft.querySelector<HTMLButtonElement>('#btn-home-teleport')?.addEventListener('click', () => {
      dismissEquipTooltip('world_map');
      currentCtx.send({ type: 'home_teleport' });
    });
    hudTopLeft.querySelector<HTMLButtonElement>('#btn-clear-waypoint')?.addEventListener('click', () => {
      currentCtx.onSetWaypoint?.(null);
    });
    hudTopLeft.querySelector<HTMLButtonElement>('#btn-use-return-scroll')?.addEventListener('click', () => {
      if (returnScrolls) {
        dismissEquipTooltip('world_map');
        currentCtx.send({ type: 'use_item', itemId: returnScrolls.id });
      }
    });

    hudTopCenter.querySelector<HTMLButtonElement>('#btn-located-clear')?.addEventListener('click', () => {
      modalUiState.locatedFriendName = null;
      syncView(false);
    });
    hudTopCenter.querySelector<HTMLButtonElement>('#btn-located-focus')?.addEventListener('click', () => {
      if (locatedFriend?.online && locatedNormZoneId) {
        navigateAtlas('zone', { zoneId: locatedNormZoneId, subArea: null, swapDir: 'in' });
      }
    });
    hudTopCenter.querySelector<HTMLButtonElement>('#btn-located-travel')?.addEventListener('click', () => {
      if (locatedNormZoneId) {
        dismissEquipTooltip('world_map');
        currentCtx.send({ type: 'fast_travel', targetZoneId: locatedNormZoneId });
      }
    });

    // Layer 1 Continent territory border hover + 1st-click highlight + 2nd-click/double-click zoom in
    if (activeLayer === 'continent') {
      const enterRegionLayer = (regId: string) => {
        const reg = WORLD_MAP_REGION_MAP[regId];
        if (!reg) return;
        const snap = resolveContextSnapshot();
        const defaultZone = reg.zoneIds.includes(snap.effectiveMapZoneId) ? snap.effectiveMapZoneId : reg.zoneIds[0];
        navigateAtlas('region', { regionId: regId, zoneId: defaultZone, swapDir: 'in' });
      };

      const setHoveredRegion = (regId: string | null) => {
        const regionsSvg = mapCanvas.querySelector<SVGSVGElement>('.worldmap-regions-svg');
        const selRegId = modalUiState.selectedWorldMapRegionId;
        mapCanvas.querySelectorAll<SVGPolygonElement>('[data-region-poly]').forEach((poly) => {
          const isHov = Boolean(regId && poly.dataset.regionPoly === regId);
          poly.classList.toggle('is-hovered', isHov);
          if (isHov && regionsSvg) {
            regionsSvg.appendChild(poly);
          }
        });
        if (selRegId && regionsSvg && regId !== selRegId) {
          const selPoly = regionsSvg.querySelector<SVGPolygonElement>(`[data-region-poly="${selRegId}"]`);
          if (selPoly) {
            regionsSvg.appendChild(selPoly);
          }
        }
        pinLayer.querySelectorAll<HTMLButtonElement>('[data-map-region]').forEach((node) => {
          node.classList.toggle('is-poly-hovered', Boolean(regId && node.dataset.mapRegion === regId));
        });
      };

      const handleContinentRegionClick = (regId: string) => {
        if (shouldSuppressClick()) return;
        if (!WORLD_MAP_REGION_MAP[regId]) return;
        if (modalUiState.selectedWorldMapRegionId === regId) {
          enterRegionLayer(regId);
          return;
        }
        modalUiState.selectedWorldMapRegionId = regId;
        syncView(false);
      };

      if (surfaceChanged) {
        mapCanvas.querySelectorAll<SVGPolygonElement>('[data-region-poly]').forEach((poly) => {
          const regId = poly.dataset.regionPoly ?? 'heartland_valleys';
          poly.addEventListener('mouseenter', () => setHoveredRegion(regId));
          poly.addEventListener('mouseleave', () => setHoveredRegion(null));
          poly.addEventListener('click', () => handleContinentRegionClick(regId));
          poly.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            enterRegionLayer(regId);
          });
        });
      }

      if (pinsChanged) {
        pinLayer.querySelectorAll<HTMLButtonElement>('[data-map-region]').forEach((btn) => {
          const regId = btn.dataset.mapRegion ?? 'heartland_valleys';
          btn.addEventListener('mouseenter', () => setHoveredRegion(regId));
          btn.addEventListener('mouseleave', () => setHoveredRegion(null));
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            handleContinentRegionClick(regId);
          });
          btn.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            enterRegionLayer(regId);
          });
        });
      }

      hudBottomPlaque.querySelector<HTMLButtonElement>('#btn-wm-enter-region')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetRegId = (e.currentTarget as HTMLButtonElement).dataset.enterRegion;
        if (targetRegId) enterRegionLayer(targetRegId);
      });

      hudBottomPlaque.querySelector<HTMLButtonElement>('#btn-wm-deselect-region')?.addEventListener('click', (e) => {
        e.stopPropagation();
        modalUiState.selectedWorldMapRegionId = null;
        syncView(false);
      });
    }

    // Layer 2 Zone pin interactions + double-click to drill straight into Layer 3
    if (activeLayer === 'region') {
      if (pinsChanged) {
        pinLayer.querySelectorAll<HTMLButtonElement>('[data-map-zone]').forEach((btn) => {
          const zoneId = btn.dataset.mapZone ?? 'valenhold';
          btn.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            if (OVERWORLD_BLUEPRINTS[zoneId]) {
              navigateAtlas('zone', { zoneId, subArea: null, swapDir: 'in' });
            }
          });
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (shouldSuppressClick()) return;
            modalUiState.worldMapZoneViewId = zoneId;
            modalUiState.selectedWorldMapZoneId = modalUiState.selectedWorldMapZoneId === zoneId ? null : zoneId;
            modalUiState.pendingFocusWorldMapTooltip = false;
            syncView(false);
          });
        });

        pinLayer.querySelectorAll<HTMLButtonElement>('[data-exit-region]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (shouldSuppressClick()) return;
            const nextRegId = btn.dataset.exitRegion;
            const reg = nextRegId ? WORLD_MAP_REGION_MAP[nextRegId] : null;
            if (!reg) return;
            navigateAtlas('region', { regionId: reg.id, zoneId: reg.zoneIds[0], swapDir: 'in' });
          });
        });
      }

      if (modalUiState.pendingFocusWorldMapTooltip) {
        modalUiState.pendingFocusWorldMapTooltip = false;
      }

      const selZoneId =
        modalUiState.selectedWorldMapZoneId && activeRegion.zoneIds.includes(modalUiState.selectedWorldMapZoneId)
          ? modalUiState.selectedWorldMapZoneId
          : null;
      if (selZoneId) {
        hudBottomPlaque.querySelector<HTMLButtonElement>('#btn-wm-close-zone-plaque')?.addEventListener('click', (e) => {
          e.stopPropagation();
          modalUiState.selectedWorldMapZoneId = null;
          syncView(false);
        });
        hudBottomPlaque.querySelector<HTMLButtonElement>('#btn-view-zone-map')?.addEventListener('click', (e) => {
          e.stopPropagation();
          navigateAtlas('zone', { zoneId: selZoneId, subArea: null, swapDir: 'in' });
        });
        hudBottomPlaque.querySelector<HTMLButtonElement>('#btn-set-waypoint')?.addEventListener('click', (e) => {
          e.stopPropagation();
          const isWp = currentCtx.activeWaypointZoneId === selZoneId;
          currentCtx.onSetWaypoint?.(isWp ? null : selZoneId);
        });
        hudBottomPlaque.querySelector<HTMLButtonElement>('#btn-fast-travel')?.addEventListener('click', (e) => {
          e.stopPropagation();
          modalUiState.selectedWorldMapZoneId = null;
          currentCtx.send({ type: 'fast_travel', targetZoneId: selZoneId });
        });
      }
    }

    // Layer 3 Portal road signposts, tappable Building Doorways, NPCs & plaque buttons
    if (activeLayer === 'zone') {
      if (pinsChanged) {
        pinLayer.querySelectorAll<HTMLButtonElement>('[data-zone-portal-target]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (shouldSuppressClick()) return;
            const targetId = btn.dataset.zonePortalTarget;
            if (targetId && OVERWORLD_BLUEPRINTS[targetId]) {
              navigateAtlas('zone', { zoneId: targetId, subArea: null, swapDir: 'in' });
            }
          });
        });

        pinLayer.querySelectorAll<HTMLButtonElement>('[data-zone-building-id]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (shouldSuppressClick()) return;
            const bId = btn.dataset.zoneBuildingId ?? '';
            const bLabel = btn.dataset.zoneBuildingLabel ?? 'Building';
            const interiorBp = INTERIOR_BLUEPRINTS[bId];
            const interiorNpcs = interiorBp?.map.npcs ?? [];
            const npcLines =
              interiorNpcs.length > 0
                ? interiorNpcs
                    .map((n) => {
                      const mk = getNpcQuestMarkerDetail(currentCtx.player, n.id);
                      const qTag = mk ? (mk.kind === 'turnin' ? ' <strong style="color:#6ee787;">[Turn-In]</strong>' : ' <strong style="color:#fde047;">[Quest]</strong>') : '';
                      return `<div>${pixelIconHtml(getNpcRoleIconKey(n.role), 'px-icon-xs')} <strong>${esc(n.name)}</strong> <span style="opacity:0.78;">— ${esc(formatNpcRoleLabel(n.role))}</span>${qTag}</div>`;
                    })
                    .join('')
                : `<div>${esc(interiorBp?.map.subtitle ?? 'Step through the front doorway to enter.')}</div>`;
            openZonePoiTooltip(
              `zone_building:${bId}`,
              bLabel,
              'Enterable Building',
              npcLines,
              '#fbbf24',
              btn
            );
          });
        });

        pinLayer.querySelectorAll<HTMLButtonElement>('[data-zone-lair-id]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (shouldSuppressClick()) return;
            const lId = btn.dataset.zoneLairId ?? '';
            const lLabel = btn.dataset.zoneLairLabel ?? 'Hidden Lair';
            const lairBp = LAIR_BLUEPRINTS[lId];
            const rosterCounts = new Map<string, number>();
            for (const sp of lairBp?.spawns ?? []) {
              rosterCounts.set(sp.templateId, (rosterCounts.get(sp.templateId) ?? 0) + 1);
            }
            const rosterLines = Array.from(rosterCounts.entries())
              .map(([templateId, count]) => {
                const m = MONSTER_TEMPLATES[templateId];
                if (!m) return '';
                const bossTag = m.isBoss ? ' <strong style="color:#f0abfc;">[Boss]</strong>' : '';
                return `<div>• <strong>${esc(m.name)}</strong> <span style="opacity:0.8;">Lv.${m.level} ×${count}</span>${bossTag}</div>`;
              })
              .filter(Boolean)
              .join('');
            const bodyHtml = `${
              lairBp?.map.subtitle
                ? `<div style="margin-bottom:4px;opacity:0.88;">${esc(lairBp.map.subtitle)}</div>`
                : ''
            }${rosterLines || '<div>Step into the entrance to explore this hidden lair.</div>'}`;
            openZonePoiTooltip(
              `zone_lair:${lId}`,
              lLabel,
              'Hidden Monster Lair',
              bodyHtml,
              '#c084fc',
              btn
            );
          });
        });

        pinLayer.querySelectorAll<HTMLButtonElement>('[data-zone-npc-id]').forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (shouldSuppressClick()) return;
            const npcId = btn.dataset.zoneNpcId ?? '';
            const snap = resolveContextSnapshot();
            const curBp = OVERWORLD_BLUEPRINTS[snap.activeZoneId];
            const npc = curBp?.map.npcs?.find((n) => n.id === npcId);
            if (!npc) return;
            const mk = getNpcQuestMarkerDetail(currentCtx.player, npc.id);
            const qNote = mk
              ? `<div style="margin-top:4px; color:${mk.kind === 'turnin' ? '#6ee787' : '#fde047'};"><strong>${mk.kind === 'turnin' ? '✓ Quest Turn-In Ready' : '! Quest Available'}</strong></div>`
              : '';
            const body = `<div>${pixelIconHtml(getNpcRoleIconKey(npc.role), 'px-icon-xs')} ${esc(npc.dialogue ?? 'Speak with this townsfolk in person.')}</div>${qNote}`;
            openZonePoiTooltip(
              `zone_npc:${npc.id}`,
              npc.name,
              formatNpcRoleLabel(npc.role),
              body,
              '#f59e0b',
              btn
            );
          });
        });
      }
      hudBottomPlaque.querySelector<HTMLButtonElement>('#btn-zmap-waypoint')?.addEventListener('click', () => {
        const isWpHere = currentCtx.activeWaypointZoneId === activeZoneId;
        currentCtx.onSetWaypoint?.(isWpHere ? null : activeZoneId);
      });
      hudBottomPlaque.querySelector<HTMLButtonElement>('#btn-zmap-travel')?.addEventListener('click', () => {
        currentCtx.send({ type: 'fast_travel', targetZoneId: activeZoneId });
      });
    }

    measureStage(true);
    applyCameraImmediate(false);
  };

  // ── Persistent Overlay Controls: Close (✕), Zoom In (+), Zoom Out (−) ──
  const stopOverlayPointer = (e: Event) => e.stopPropagation();
  [closeBtn, zoomInBtn, zoomOutBtn, locateBtn].forEach((btn) => {
    btn.addEventListener('pointerdown', stopOverlayPointer);
    btn.addEventListener('touchstart', stopOverlayPointer, { passive: true });
  });

  // Forward-declared teardown for window/document listeners & detached mid-pinch touch targets
  let teardownWindowListeners = () => {};
  let untrackAllTouchTargets = () => {};

  let locateFocusTimer = 0;

  const resetAllGestures = (snapOverscroll = false) => {
    untrackAllTouchTargets();
    touchGesture = createTouchGestureState();
    pinchStartDist = 0;
    pendingPinchStep = null;
    touchDragMoved = false;
    touchWasMulti = false;
    touchVelX = 0;
    touchVelY = 0;
    touchPinchHandoffAt = 0;
    mouseDragPointerId = null;
    mouseDragMoved = false;
    mouseVelX = 0;
    mouseVelY = 0;
    mapCanvas.classList.remove('is-dragging-pan');
    updateGestureHint();

    if (snapOverscroll && stageEl.isConnected) {
      const layer = getActiveLayer();
      const restClamped = clampMapCamera(stageW, stageH, baseW, baseH, camScale, camFx, camFy, {
        allowElastic: false,
        minScale: MIN_REST_SCALE,
        maxScale: getLayerMaxScale(layer)
      });
      const wasOverscrolled =
        Math.abs(restClamped.scale - camScale) > 0.005 ||
        Math.abs(restClamped.fx - camFx) > 0.002 ||
        Math.abs(restClamped.fy - camFy) > 0.002;
      if (wasOverscrolled) {
        animateCameraTo(restClamped.scale, restClamped.fx, restClamped.fy, 240);
        return;
      }
    }
    if (!activeCrossfade && !activeAnim && !glideActive) {
      setInteracting(false);
    }
  };

  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (wheelSnapTimer) {
      window.clearTimeout(wheelSnapTimer);
      wheelSnapTimer = 0;
    }
    if (wheelLimitResetTimer) {
      window.clearTimeout(wheelLimitResetTimer);
      wheelLimitResetTimer = 0;
    }
    if (locateFocusTimer) {
      window.clearTimeout(locateFocusTimer);
      locateFocusTimer = 0;
    }
    if (prewarmTimer) {
      window.clearTimeout(prewarmTimer);
      prewarmTimer = 0;
    }
    if (pumpRafId) {
      cancelAnimationFrame(pumpRafId);
      pumpRafId = 0;
    }
    teardownWindowListeners();
    resetAllGestures(false);
    stopMotion(false);
    dismissEquipTooltip('world_map');
    currentCtx.onClose();
  });

  // ◎ Show my location: jump to the player's own zone map and center on them
  locateBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (locateFocusTimer) {
      window.clearTimeout(locateFocusTimer);
      locateFocusTimer = 0;
    }
    stopMotion(true);
    dismissEquipTooltip('world_map');
    measureStage(true);
    const snap = resolveContextSnapshot();
    const myZoneId = snap.effectiveMapZoneId;
    const hasZoneMap = Boolean(WORLD_MAP_ZONE_MAP[myZoneId] && OVERWORLD_BLUEPRINTS[myZoneId]);
    const focusSelf = () => {
      locateFocusTimer = 0;
      if (!stageEl.isConnected || getActiveLayer() !== 'zone' || isGestureActive()) return;
      const f = getDefaultZoomInFocus();
      animateCameraTo(1.9, f.fx, f.fy, 280);
    };
    if (!hasZoneMap) {
      navigateAtlas('region', { regionId: snap.currentRegion.id, swapDir: 'in' });
      return;
    }
    if (snap.activeLayer === 'zone' && snap.activeZoneId === myZoneId) {
      focusSelf();
      return;
    }
    navigateAtlas('zone', { zoneId: myZoneId, subArea: null, swapDir: 'in' });
    locateFocusTimer = window.setTimeout(focusSelf, 340);
  });

  zoomInBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const baseScale = activeAnim ? activeAnim.toScale : camScale;
    let targetFx = activeAnim ? activeAnim.toFx : camFx;
    let targetFy = activeAnim ? activeAnim.toFy : camFy;
    stopMotion(true);
    dismissEquipTooltip('world_map');
    measureStage(true);
    if (baseScale <= 1.05) {
      const defFocus = getDefaultZoomInFocus();
      targetFx = defFocus.fx;
      targetFy = defFocus.fy;
    }
    const nextScale = baseScale * BUTTON_ZOOM_STEP;
    if (trySemanticTransition(nextScale, targetFx, targetFy, 'button_in')) {
      return;
    }
    animateCameraTo(Math.min(getLayerMaxScale(getActiveLayer()), nextScale), targetFx, targetFy, 210);
  });

  zoomOutBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const baseScale = activeAnim ? activeAnim.toScale : camScale;
    const baseFx = activeAnim ? activeAnim.toFx : camFx;
    const baseFy = activeAnim ? activeAnim.toFy : camFy;
    stopMotion(true);
    dismissEquipTooltip('world_map');
    measureStage(true);
    if (trySemanticTransition(baseScale, baseFx, baseFy, 'button_out')) {
      return;
    }
    const nextRaw = baseScale / BUTTON_ZOOM_STEP;
    const nextScale = nextRaw < 1.1 ? MIN_REST_SCALE : nextRaw;
    const nextFx = nextScale <= MIN_REST_SCALE + 0.01 ? 0.5 : baseFx;
    const nextFy = nextScale <= MIN_REST_SCALE + 0.01 ? 0.5 : baseFy;
    animateCameraTo(nextScale, nextFx, nextFy, 210);
  });

  // ── Persistent iPhone Photos–style Gestures (Authoritative TouchList + Isolated Mouse/Pen + Wheel + Double-Tap) ──
  const isHudOverlayTarget = (target: HTMLElement | null): boolean =>
    Boolean(
      target?.closest(
        '.wm-hud-top-left, .wm-hud-top-center, .wm-hud-top-right, .wm-hud-bottom-left, .wm-hud-bottom-plaque'
      )
    );

  // Guard iOS Safari proprietary pinch gestures so native page zoom never fights the map canvas
  const preventSafariGesture = (e: Event) => {
    e.preventDefault();
  };
  stageEl.addEventListener('gesturestart', preventSafariGesture, { passive: false });
  stageEl.addEventListener('gesturechange', preventSafariGesture, { passive: false });
  stageEl.addEventListener('gestureend', preventSafariGesture, { passive: false });

  const extractTouchSnapshots = (list: TouchList): TouchPointSnapshot[] => {
    const out: TouchPointSnapshot[] = [];
    for (let i = 0; i < list.length; i++) {
      const t = list.item(i);
      if (t) out.push({ id: t.identifier, x: t.clientX, y: t.clientY });
    }
    return out;
  };

  const reanchorTouchPan = (pt: TouchPointSnapshot, alreadyMoved: boolean) => {
    pinchStartDist = 0;
    touchStartX = pt.x;
    touchStartY = pt.y;
    touchLastX = pt.x;
    touchLastY = pt.y;
    touchLastMoveTime = performance.now();
    touchVelX = 0;
    touchVelY = 0;
    touchDragMoved = alreadyMoved;
  };

  const beginOrReanchorTouchPinch = (p0: TouchPointSnapshot, p1: TouchPointSnapshot) => {
    stopMotion(true);
    measureStage(true);
    pendingPinchStep = null;
    const midX = (p0.x + p1.x) / 2 - stageRectLeft;
    const midY = (p0.y + p1.y) / 2 - stageRectTop;
    const dist = Math.max(18, Math.hypot(p1.x - p0.x, p1.y - p0.y));
    reanchorActivePinch(midX, midY, dist);
    touchWasMulti = true;
    touchDragMoved = true;
    touchVelX = 0;
    touchVelY = 0;
    setInteracting(true);
    dismissEquipTooltip('world_map');
  };

  const settleAfterGestureRelease = (vx: number, vy: number, moved: boolean, wasMulti: boolean) => {
    const layer = getActiveLayer();
    const armedStep = pendingPinchStep;
    const armedFx = pendingPinchFocalX;
    const armedFy = pendingPinchFocalY;
    pendingPinchStep = null;
    if ((wasMulti || armedStep) && !activeCrossfade) {
      const step = armedStep ?? resolveReleaseLayerStep(layer, camScale, getLayerMaxScale(layer));
      const fx = armedStep ? armedFx : pinchMapX;
      const fy = armedStep ? armedFy : pinchMapY;
      if (step && stepLayerFromGesture(step, fx, fy)) {
        lastGestureHintKey = '__force__';
        updateGestureHint();
        return;
      }
    }
    updateGestureHint();
    const restClamped = clampMapCamera(stageW, stageH, baseW, baseH, camScale, camFx, camFy, {
      allowElastic: false,
      minScale: MIN_REST_SCALE,
      maxScale: getLayerMaxScale(layer)
    });
    const wasOverscrolled =
      Math.abs(restClamped.scale - camScale) > 0.005 ||
      Math.abs(restClamped.fx - camFx) > 0.002 ||
      Math.abs(restClamped.fy - camFy) > 0.002;
    const tf = computeCameraTransform(stageW, stageH, baseW, baseH, camScale, camFx, camFy);
    const shouldGlide =
      !wasMulti && !wasOverscrolled && moved && (tf.canPanX || tf.canPanY) && Math.hypot(vx, vy) > 0.12;

    if (wasOverscrolled) {
      // Spring smoothly back inside bounds (iPhone Photos rubber-band release)
      animateCameraTo(restClamped.scale, restClamped.fx, restClamped.fy, 260);
    } else if (shouldGlide) {
      glideVx = Math.max(-2.2, Math.min(2.2, vx));
      glideVy = Math.max(-2.2, Math.min(2.2, vy));
      glidePrevT = performance.now();
      glideActive = true;
      setInteracting(true);
      scheduleCameraPump(false);
    } else if (!activeCrossfade && !activeAnim) {
      setInteracting(false);
    }
  };

  const handleDoubleZoomAt = (vx: number, vy: number) => {
    stopMotion(true);
    dismissEquipTooltip('world_map');
    measureStage(true);
    const norm = stagePointToMapNorm(stageW, stageH, baseW, baseH, camScale, camFx, camFy, vx, vy);
    const layer = getActiveLayer();
    if (layer === 'continent') {
      if (camScale >= 2.2) {
        const targetReg = pickRegionForContinentPoint(norm.mx, norm.my, modalUiState.worldMapRegionId);
        const snap = resolveContextSnapshot();
        const defaultZone = targetReg.zoneIds.includes(snap.effectiveMapZoneId)
          ? snap.effectiveMapZoneId
          : targetReg.zoneIds[0];
        navigateAtlas('region', { regionId: targetReg.id, zoneId: defaultZone, swapDir: 'in' });
      } else {
        const zoomed = zoomCameraAtAnchor(stageW, stageH, baseW, baseH, norm.mx, norm.my, 2.35, vx, vy);
        animateCameraTo(zoomed.scale, zoomed.fx, zoomed.fy, 240);
      }
      return;
    }
    if (layer === 'region') {
      if (camScale >= 2.2) {
        const snap = resolveContextSnapshot();
        const targetZone = pickZoneForRegionPoint(snap.activeRegion, norm.mx, norm.my, {
          validZoneIds: OVERWORLD_BLUEPRINT_ZONE_IDS
        });
        navigateAtlas('zone', { zoneId: targetZone.id, subArea: null, swapDir: 'in' });
      } else {
        const zoomed = zoomCameraAtAnchor(stageW, stageH, baseW, baseH, norm.mx, norm.my, 2.35, vx, vy);
        animateCameraTo(zoomed.scale, zoomed.fx, zoomed.fy, 240);
      }
      return;
    }
    // Layer 3 (Zone): toggle cleanly between close-up inspection and fit
    if (camScale > 1.25) {
      animateCameraTo(MIN_REST_SCALE, 0.5, 0.5, 240);
    } else {
      const zoomed = zoomCameraAtAnchor(stageW, stageH, baseW, baseH, norm.mx, norm.my, 2.1, vx, vy);
      animateCameraTo(zoomed.scale, zoomed.fx, zoomed.fy, 240);
    }
  };

  // 1. OS-Authoritative TouchEvent Pipeline (0 -> idle, 1 -> pan NEVER pinch, 2+ -> pinch)
  // Also tracks child DOM nodes where touches began so if a live mid-pinch layer swap replaces
  // mapCanvas/pinLayer innerHTML, detached touch targets still forward touchmove/touchend cleanly!
  const trackedTouchTargets = new Set<Node>();

  const handleTouchMove = (e: TouchEvent) => {
    if (!stageEl.isConnected) {
      untrackAllTouchTargets();
      return;
    }
    const target = e.target as HTMLElement | null;
    if (touchGesture.mode === 'idle' && isHudOverlayTarget(target)) return;

    const prev = touchGesture;
    const snaps = extractTouchSnapshots(e.touches);
    touchGesture = reconcileTouchGestureState(prev, snaps);
    if (touchGesture.mode === 'idle') return;

    // Two-finger pinch-to-zoom + simultaneous midpoint pan (tier swaps happen cleanly on release)
    if (touchGesture.mode === 'pinch') {
      e.preventDefault();
      if (touchGesture.reanchored || pinchStartDist <= 0) {
        beginOrReanchorTouchPinch(snaps[0]!, snaps[1]!);
        return;
      }
      const p0 = snaps[0]!;
      const p1 = snaps[1]!;
      const dist = Math.max(18, Math.hypot(p1.x - p0.x, p1.y - p0.y));
      const midX = (p0.x + p1.x) / 2 - stageRectLeft;
      const midY = (p0.y + p1.y) / 2 - stageRectTop;
      const rawScale = pinchStartScale * (dist / pinchStartDist);
      // Zoom ONLY the current tier, with a soft rubber-band past either limit. Tier swaps happen on release.
      const bandedScale = rubberBandScale(rawScale, MIN_REST_SCALE, getLayerMaxScale(getActiveLayer()));

      const zoomed = zoomCameraAtAnchor(stageW, stageH, baseW, baseH, pinchMapX, pinchMapY, bandedScale, midX, midY);
      camScale = zoomed.scale;
      camFx = zoomed.fx;
      camFy = zoomed.fy;
      scheduleCameraPump(true);
      return;
    }

    // Single-finger pan (guaranteed snaps.length === 1; NEVER alters camScale!)
    const pt = snaps[0]!;
    if (touchGesture.reanchored) {
      touchPinchHandoffAt = prev.mode === 'pinch' ? performance.now() : 0;
      reanchorTouchPan(pt, prev.mode === 'pinch');
      e.preventDefault();
      return;
    }

    // During a staggered 2->1 lift while a release step is armed, absorb tiny jiggle (<16px)
    // so lifting both fingers naturally completes the tier step; larger drags cancel it to pan.
    if (pendingPinchStep !== null) {
      e.preventDefault();
      if (Math.hypot(pt.x - pendingPinchHoldX, pt.y - pendingPinchHoldY) <= 16) {
        touchLastX = pt.x;
        touchLastY = pt.y;
        touchLastMoveTime = performance.now();
        return;
      }
      pendingPinchStep = null;
      updateGestureHint();
    }

    const now = performance.now();
    if (touchPinchHandoffAt > 0 && now - touchPinchHandoffAt < 45) {
      touchLastX = pt.x;
      touchLastY = pt.y;
      touchLastMoveTime = now;
      e.preventDefault();
      return;
    }

    if (!touchDragMoved) {
      if (Math.hypot(pt.x - touchStartX, pt.y - touchStartY) <= 6) {
        return;
      }
      touchDragMoved = true;
      setInteracting(true);
      dismissEquipTooltip('world_map');
      mapCanvas.classList.add('is-dragging-pan');
      touchLastX = pt.x;
      touchLastY = pt.y;
      touchLastMoveTime = now;
    }

    e.preventDefault();
    const stepDx = pt.x - touchLastX;
    const stepDy = pt.y - touchLastY;
    const dt = Math.max(1, now - touchLastMoveTime);
    touchVelX = touchVelX * 0.35 + (stepDx / dt) * 0.65;
    touchVelY = touchVelY * 0.35 + (stepDy / dt) * 0.65;
    touchLastX = pt.x;
    touchLastY = pt.y;
    touchLastMoveTime = now;

    const stepped = applyIncrementalPanStep(stageW, stageH, baseW, baseH, camScale, camFx, camFy, stepDx, stepDy);
    camFx = stepped.fx;
    camFy = stepped.fy;
    scheduleCameraPump(true);
  };

  const handleTouchEndOrCancel = (e: TouchEvent) => {
    if (!stageEl.isConnected) {
      untrackAllTouchTargets();
      return;
    }
    const prev = touchGesture;
    if (prev.mode === 'idle' && e.touches.length === 0) {
      untrackAllTouchTargets();
      return;
    }

    const snaps = extractTouchSnapshots(e.touches);
    touchGesture = reconcileTouchGestureState(prev, snaps);

    // 3+ fingers -> 2 fingers: smoothly re-anchor pinch on the remaining pair
    if (touchGesture.mode === 'pinch') {
      if (touchGesture.reanchored) {
        beginOrReanchorTouchPinch(snaps[0]!, snaps[1]!);
      }
      return;
    }

    // 2 fingers -> 1 finger: cleanly exit pinch mode and preserve any armed release step across staggered lift
    if (touchGesture.mode === 'pan') {
      const remaining = snaps[0]!;
      if (prev.mode === 'pinch') {
        const layer = getActiveLayer();
        const armed = resolveReleaseLayerStep(layer, camScale, getLayerMaxScale(layer));
        if (armed) {
          pendingPinchStep = armed;
          pendingPinchFocalX = pinchMapX;
          pendingPinchFocalY = pinchMapY;
          pendingPinchHoldX = remaining.x;
          pendingPinchHoldY = remaining.y;
        }
      }
      touchPinchHandoffAt = prev.mode === 'pinch' ? performance.now() : 0;
      reanchorTouchPan(remaining, true);
      suppressClickUntil = performance.now() + 340;
      updateGestureHint();
      return;
    }

    // 0 fingers left: release completely and either spring back, glide, or check double-tap
    untrackAllTouchTargets();
    pinchStartDist = 0;
    touchPinchHandoffAt = 0;
    mapCanvas.classList.remove('is-dragging-pan');
    const wasMoved = touchDragMoved;
    const wasMulti = touchWasMulti || prev.mode === 'pinch';
    const vx = touchVelX;
    const vy = touchVelY;
    touchDragMoved = false;
    touchWasMulti = false;
    touchVelX = 0;
    touchVelY = 0;

    if (wasMoved || wasMulti) {
      suppressClickUntil = performance.now() + 340;
    }

    // Touch double-tap zoom on empty parchment
    if (e.type === 'touchend' && !wasMulti && !wasMoved) {
      const changed = e.changedTouches.item(0);
      const target = e.target as HTMLElement | null;
      const onInteractivePin = Boolean(
        target?.closest('.worldmap-node, .wm-border-exit, .wm-zone-portal-pin, .wm-zone-poi-pin') ||
          isHudOverlayTarget(target)
      );
      if (changed && !onInteractivePin) {
        const now = performance.now();
        if (
          now - lastTouchTapTime < 300 &&
          Math.hypot(changed.clientX - lastTouchTapX, changed.clientY - lastTouchTapY) < 28
        ) {
          lastTouchTapTime = 0;
          handleDoubleZoomAt(changed.clientX - stageRectLeft, changed.clientY - stageRectTop);
          return;
        }
        lastTouchTapTime = now;
        lastTouchTapX = changed.clientX;
        lastTouchTapY = changed.clientY;
      }
    }

    settleAfterGestureRelease(vx, vy, wasMoved, wasMulti);
  };

  const onDetachedTargetTouchMove = (e: Event) => {
    const node = e.currentTarget as Node | null;
    if (!node || node.isConnected) return;
    handleTouchMove(e as TouchEvent);
  };

  const onDetachedTargetTouchEnd = (e: Event) => {
    const node = e.currentTarget as Node | null;
    if (!node || node.isConnected) return;
    handleTouchEndOrCancel(e as TouchEvent);
  };

  const trackTouchTarget = (target: EventTarget | null) => {
    if (!target || target === stageEl || !(target instanceof Node)) return;
    if (trackedTouchTargets.has(target)) return;
    trackedTouchTargets.add(target);
    target.addEventListener('touchmove', onDetachedTargetTouchMove, { passive: false });
    target.addEventListener('touchend', onDetachedTargetTouchEnd);
    target.addEventListener('touchcancel', onDetachedTargetTouchEnd);
  };

  untrackAllTouchTargets = () => {
    for (const target of trackedTouchTargets) {
      target.removeEventListener('touchmove', onDetachedTargetTouchMove);
      target.removeEventListener('touchend', onDetachedTargetTouchEnd);
      target.removeEventListener('touchcancel', onDetachedTargetTouchEnd);
    }
    trackedTouchTargets.clear();
  };

  stageEl.addEventListener(
    'touchstart',
    (e) => {
      const target = e.target as HTMLElement | null;
      if (touchGesture.mode === 'idle' && isHudOverlayTarget(target)) return;

      for (let i = 0; i < e.changedTouches.length; i++) {
        trackTouchTarget(e.changedTouches.item(i)?.target ?? null);
      }

      stopMotion(true);
      measureStage(true);
      const prev = touchGesture;
      const snaps = extractTouchSnapshots(e.touches);
      touchGesture = reconcileTouchGestureState(prev, snaps);

      if (touchGesture.mode === 'pinch') {
        e.preventDefault();
        if (touchGesture.reanchored) {
          beginOrReanchorTouchPinch(snaps[0]!, snaps[1]!);
        }
        return;
      }

      if (touchGesture.mode === 'pan') {
        if (prev.mode === 'idle') {
          touchWasMulti = false;
        }
        touchPinchHandoffAt = 0;
        reanchorTouchPan(snaps[0]!, false);
      }
    },
    { passive: false }
  );

  stageEl.addEventListener('touchmove', handleTouchMove, { passive: false });
  stageEl.addEventListener('touchend', handleTouchEndOrCancel);
  stageEl.addEventListener('touchcancel', handleTouchEndOrCancel);

  // 2. Isolated Mouse / Pen Drag Pipeline (window-bound move/up so dragging outside stage never sticks)
  stageEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (isHudOverlayTarget(target)) return;

    stopMotion(true);
    measureStage(true);
    mouseDragPointerId = e.pointerId;
    mouseStartX = e.clientX;
    mouseStartY = e.clientY;
    mouseLastX = e.clientX;
    mouseLastY = e.clientY;
    mouseLastMoveTime = performance.now();
    mouseVelX = 0;
    mouseVelY = 0;
    mouseDragMoved = false;
  });

  const onWindowPointerEnd = (e: PointerEvent) => {
    if (!stageEl.isConnected) {
      teardownWindowListeners();
      return;
    }
    if (e.pointerType === 'touch' || mouseDragPointerId !== e.pointerId) return;

    const wasMoved = mouseDragMoved;
    const vx = mouseVelX;
    const vy = mouseVelY;
    mouseDragPointerId = null;
    mouseDragMoved = false;
    mouseVelX = 0;
    mouseVelY = 0;
    mapCanvas.classList.remove('is-dragging-pan');

    if (wasMoved) {
      suppressClickUntil = performance.now() + 260;
    }
    settleAfterGestureRelease(vx, vy, wasMoved, false);
  };

  const onWindowPointerMove = (e: PointerEvent) => {
    if (!stageEl.isConnected) {
      teardownWindowListeners();
      return;
    }
    if (e.pointerType === 'touch' || mouseDragPointerId !== e.pointerId) return;
    if (e.pointerType === 'mouse' && (e.buttons & 1) === 0) {
      onWindowPointerEnd(e);
      return;
    }

    const tf = computeCameraTransform(stageW, stageH, baseW, baseH, camScale, camFx, camFy);
    if (!tf.canPanX && !tf.canPanY) return;

    const now = performance.now();
    if (!mouseDragMoved) {
      if (Math.hypot(e.clientX - mouseStartX, e.clientY - mouseStartY) <= 6) {
        return;
      }
      mouseDragMoved = true;
      setInteracting(true);
      dismissEquipTooltip('world_map');
      mapCanvas.classList.add('is-dragging-pan');
      mouseLastX = e.clientX;
      mouseLastY = e.clientY;
      mouseLastMoveTime = now;
    }

    const stepDx = e.clientX - mouseLastX;
    const stepDy = e.clientY - mouseLastY;
    const dt = Math.max(1, now - mouseLastMoveTime);
    mouseVelX = mouseVelX * 0.35 + (stepDx / dt) * 0.65;
    mouseVelY = mouseVelY * 0.35 + (stepDy / dt) * 0.65;
    mouseLastX = e.clientX;
    mouseLastY = e.clientY;
    mouseLastMoveTime = now;

    const stepped = applyIncrementalPanStep(stageW, stageH, baseW, baseH, camScale, camFx, camFy, stepDx, stepDy);
    camFx = stepped.fx;
    camFy = stepped.fy;
    scheduleCameraPump(true);
  };

  const onWindowBlur = () => {
    if (!stageEl.isConnected) {
      teardownWindowListeners();
      return;
    }
    resetAllGestures(true);
  };

  const onVisibilityChange = () => {
    if (!stageEl.isConnected) {
      teardownWindowListeners();
      return;
    }
    if (document.hidden) {
      resetAllGestures(true);
    }
  };

  window.addEventListener('pointermove', onWindowPointerMove);
  window.addEventListener('pointerup', onWindowPointerEnd);
  window.addEventListener('pointercancel', onWindowPointerEnd);
  window.addEventListener('blur', onWindowBlur);
  document.addEventListener('visibilitychange', onVisibilityChange);

  teardownWindowListeners = () => {
    window.removeEventListener('pointermove', onWindowPointerMove);
    window.removeEventListener('pointerup', onWindowPointerEnd);
    window.removeEventListener('pointercancel', onWindowPointerEnd);
    window.removeEventListener('blur', onWindowBlur);
    document.removeEventListener('visibilitychange', onVisibilityChange);
  };

  // Smooth mouse wheel & trackpad pinch-to-zoom anchored directly under cursor + optical cross-dissolve
  stageEl.addEventListener(
    'wheel',
    (e) => {
      const target = e.target as HTMLElement | null;
      if (isHudOverlayTarget(target)) return;
      e.preventDefault();
      // Swallow trackpad inertia while a tier cross-dissolve is still playing
      if (activeCrossfade) return;
      stopMotion(true);
      dismissEquipTooltip('world_map');
      if (stageW <= 1 || stageH <= 1) measureStage(true);
      setInteracting(true);

      const deltaPx = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * stageH : e.deltaY;
      const vx = e.clientX - stageRectLeft;
      const vy = e.clientY - stageRectTop;
      const norm = stagePointToMapNorm(stageW, stageH, baseW, baseH, camScale, camFx, camFy, vx, vy);
      hintFocalMx = norm.mx;
      hintFocalMy = norm.my;
      const factor = Math.exp(-deltaPx * (e.ctrlKey ? 0.009 : 0.0024));
      const layer = getActiveLayer();
      const layerMax = getLayerMaxScale(layer);

      // Deliberate push against a zoom limit -> step one tier (never mid-zoom)
      const sinceSwap = performance.now() - modalUiState.worldMapLastTransitionAt;
      if (sinceSwap > 450) {
        const push = accumulateWheelLimitPush(
          wheelLimitAccum,
          deltaPx * (e.ctrlKey ? 3.75 : 1),
          layer !== 'continent' && camScale <= MIN_REST_SCALE + 0.005,
          layer !== 'zone' && camScale >= layerMax - 0.005
        );
        wheelLimitAccum = push.accum;
        if (wheelLimitResetTimer) window.clearTimeout(wheelLimitResetTimer);
        wheelLimitResetTimer = window.setTimeout(() => {
          wheelLimitResetTimer = 0;
          wheelLimitAccum = 0;
          updateGestureHint();
        }, 420);
        if (push.step && stepLayerFromGesture(push.step, norm.mx, norm.my)) {
          wheelLimitAccum = 0;
          updateGestureHint();
          return;
        }
      } else {
        wheelLimitAccum = 0;
      }

      const rawNext = Math.max(MIN_REST_SCALE, Math.min(layerMax, camScale * factor));
      const zoomed = zoomCameraAtAnchor(stageW, stageH, baseW, baseH, norm.mx, norm.my, rawNext, vx, vy);
      camScale = zoomed.scale;
      camFx = zoomed.fx;
      camFy = zoomed.fy;
      scheduleCameraPump(false);
      updateGestureHint();

      // Release the interaction lock once wheeling settles so live map data can refresh again
      if (wheelSnapTimer) window.clearTimeout(wheelSnapTimer);
      wheelSnapTimer = window.setTimeout(() => {
        wheelSnapTimer = 0;
        if (!stageEl.isConnected || isGestureActive()) return;
        if (!activeCrossfade && !activeAnim && !glideActive) {
          setInteracting(false);
        }
      }, 170);
    },
    { passive: false }
  );

  // Single-click / tap empty parchment to dismiss an open bottom region/zone card
  stageEl.addEventListener('click', (e) => {
    if (shouldSuppressClick()) return;
    const target = e.target as HTMLElement | null;
    if (
      isHudOverlayTarget(target) ||
      target?.closest('.worldmap-node, .wm-region-poly, .wm-border-exit, .wm-zone-portal-pin, .wm-zone-poi-pin')
    ) {
      return;
    }
    if (modalUiState.selectedWorldMapZoneId || modalUiState.selectedWorldMapRegionId) {
      modalUiState.selectedWorldMapZoneId = null;
      modalUiState.selectedWorldMapRegionId = null;
      syncView(false);
    }
  });

  // Double-click empty parchment to smoothly zoom in/out toward cursor
  stageEl.addEventListener('dblclick', (e) => {
    const target = e.target as HTMLElement | null;
    if (
      isHudOverlayTarget(target) ||
      target?.closest('.worldmap-node, .wm-region-poly, .wm-border-exit, .wm-zone-portal-pin, .wm-zone-poi-pin')
    ) {
      return;
    }
    measureStage(true);
    handleDoubleZoomAt(e.clientX - stageRectLeft, e.clientY - stageRectTop);
  });

  // Refit map canvas smoothly whenever viewport resizes or phone rotates portrait <-> landscape
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      if (!stageEl.isConnected) {
        ro.disconnect();
        teardownWindowListeners();
        return;
      }
      measureStage(true);
      applyCameraImmediate(false);
    });
    ro.observe(stageEl);
  }

  const controller: WorldMapController = {
    get ctx() {
      return currentCtx;
    },
    set ctx(next: ModalContext) {
      currentCtx = next;
    },
    syncView
  };
  worldMapControllers.set(container, controller);

  syncView(false);
  requestAnimationFrame(() => {
    if (!stageEl.isConnected) return;
    measureStage(true);
    applyCameraImmediate(false);
  });
}

export function renderPets(container: HTMLElement, ctx: ModalContext): void {
  const { player, petsTab } = ctx;
  const ownedPets = new Set(player.ownedPets ?? []);
  const ownedMounts = new Set(player.ownedMounts ?? []);
  const activePetId = player.activePetId ?? null;
  const activeMountId = player.activeMountId ?? null;
  const selectedMountId = player.selectedMountId ?? player.ownedMounts?.[0] ?? null;

  const tabsHtml = `
    <div class="ge-gold-strip" style="margin-bottom:6px;">
      <span>${pixelIconHtml('npc_pet_keeper', 'px-icon-sm')} <strong>Keeper Willow's Pet Sanctuary</strong> — Companions &amp; Royal Stables</span>
    </div>
    <div class="talents-tabs" role="tablist" aria-label="Pets and Mounts Tabs">
      <button type="button" role="tab" class="talents-tab-btn${petsTab === 'pets' ? ' active' : ''}" data-pets-tab="pets" id="tab-pets-list">
        Pets (${ownedPets.size}/${PET_LIST.length})
      </button>
      <button type="button" role="tab" class="talents-tab-btn${petsTab === 'mounts' ? ' active' : ''}" data-pets-tab="mounts" id="tab-mounts-list">
        Mounts (${ownedMounts.size}/${MOUNT_LIST.length})${activeMountId ? ' <span class="tab-badge tab-badge-gold">RIDING</span>' : ''}
      </button>
    </div>
  `;

  if (petsTab === 'mounts') {
    const activeMountDef = activeMountId ? MOUNT_DEFS[activeMountId] : null;
    const selMountDef = selectedMountId ? MOUNT_DEFS[selectedMountId] : null;
    const bannerMount = activeMountDef ?? selMountDef ?? MOUNT_DEFS.meadow_pony;
    const bannerOwned = Boolean(activeMountDef || selMountDef);

    const mountBannerHtml = activeMountDef
      ? `
        <div class="pet-active-banner" style="border-color:${activeMountDef.accentColor}99;">
          <div class="pet-portrait-box mount-portrait-box" style="border-color:${activeMountDef.accentColor};">
            <img src="${getMountSpriteDataUrl(activeMountDef.id)}" alt="${esc(activeMountDef.name)}" class="mount-portrait-img" draggable="false" />
          </div>
          <div style="flex:1; min-width:0;">
            <strong style="color:${activeMountDef.accentColor}; font-size:0.84rem;">★ Riding: ${esc(activeMountDef.name)} (+${Math.round(activeMountDef.speedBonus * 100)}% SPD)</strong>
            <div style="font-size:0.69rem; color:var(--ink-muted);">Ride or dismount anytime via <strong>☰ Menu → Mount</strong> or <strong>V</strong>! Combat is disabled while riding.</div>
          </div>
          <button type="button" class="btn-secondary btn-xs" id="btn-mount-dismount">Dismount</button>
        </div>`
      : bannerOwned && selMountDef
        ? `
          <div class="pet-active-banner" style="border-color:${selMountDef.accentColor}66;">
            <div class="pet-portrait-box mount-portrait-box" style="border-color:${selMountDef.accentColor};">
              <img src="${getMountSpriteDataUrl(selMountDef.id)}" alt="${esc(selMountDef.name)}" class="mount-portrait-img" draggable="false" />
            </div>
            <div style="flex:1; min-width:0;">
              <strong style="color:${selMountDef.accentColor}; font-size:0.84rem;">Ready Steed: ${esc(selMountDef.name)} (+${Math.round(selMountDef.speedBonus * 100)}% SPD)</strong>
              <div style="font-size:0.69rem; color:var(--ink-muted);">Summon anytime from <strong>☰ Menu → Mount</strong> or press <strong>V</strong>. Visit Keeper Willow here to adopt or swap steeds.</div>
            </div>
            <button type="button" class="btn-primary btn-xs" id="btn-mount-ride-selected">Mount (V)</button>
          </div>`
        : `
          <div class="pet-active-banner">
            <div class="pet-portrait-box mount-portrait-box">
              <img src="${getMountSpriteDataUrl(bannerMount.id)}" alt="Mount" class="mount-portrait-img" style="opacity:0.45;" draggable="false" />
            </div>
            <div style="flex:1; min-width:0;">
              <strong style="color:var(--gold-bright); font-size:0.84rem;">Collectible Realm Mounts</strong>
              <div style="font-size:0.69rem; color:var(--ink-muted);">Adopt a Valenhold Meadow Pony (250g) or earn rare mounts from Diaries, Slayer, Bosses &amp; Rifts! Boosts speed (+30%–50%), no attacking while mounted.</div>
            </div>
          </div>`;

    const mountCardsHtml = MOUNT_LIST.map((mount) => {
      const isOwned = ownedMounts.has(mount.id);
      const isRiding = activeMountId === mount.id;
      const isSelected = selectedMountId === mount.id;
      const r = RARITY_TABLE[mount.rarity];
      const spdPct = Math.round(mount.speedBonus * 100);

      let actionHtml = '';
      if (isRiding) {
        actionHtml = `<button type="button" class="btn-secondary btn-xs" data-mount-dismount="1">Dismount</button>`;
      } else if (isOwned) {
        actionHtml = `
          <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn-primary btn-xs" data-mount-ride="${mount.id}">Ride (+${spdPct}%)</button>
            ${isSelected ? '<span class="diary-claimed-tag">Default ✓</span>' : `<button type="button" class="btn-secondary btn-xs" data-mount-select="${mount.id}">Set Default</button>`}
          </div>`;
      } else if (mount.adoptCostGold) {
        actionHtml = `<button type="button" class="btn-primary btn-xs" data-mount-adopt="${mount.id}" ${player.gold < mount.adoptCostGold ? 'disabled' : ''}>Adopt (${mount.adoptCostGold}g)</button>`;
      } else {
        actionHtml = `<span style="font-size:0.64rem; color:var(--ink-muted);">${pixelIconHtml('lock', 'px-icon-xs')} ${esc(mount.sourceLabel)}</span>`;
      }

      return `
        <div class="pet-card mount-card${isRiding ? ' is-active' : ''}${isOwned ? '' : ' is-locked'}" style="border-color:${isRiding ? '#facc15' : isOwned ? `${mount.accentColor}77` : 'rgba(130, 114, 90, 0.36)'};">
          <div class="pet-portrait-box mount-portrait-box" style="width:48px; height:42px; border-color:${isOwned ? mount.accentColor : 'rgba(130,114,90,0.4)'};">
            <img src="${getMountSpriteDataUrl(mount.id)}" alt="${esc(mount.name)}" class="mount-portrait-img" draggable="false" />
          </div>
          <div class="pet-card-body">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:4px; flex-wrap:wrap;">
              <strong style="font-size:0.78rem; color:${isOwned ? mount.accentColor : 'var(--ink)'};">${esc(mount.name)}</strong>
              <div style="display:flex; gap:4px; align-items:center;">
                <span class="mount-speed-pill">+${spdPct}% SPD</span>
                <span class="item-rarity-pill" style="color:${r.color};">${r.label}</span>
              </div>
            </div>
            <div style="font-size:0.65rem; color:var(--ink-muted);">${esc(mount.tagline)}</div>
            <div style="margin-top:4px;">${actionHtml}</div>
          </div>
        </div>`;
    }).join('');

    container.innerHTML = `
      ${tabsHtml}
      ${mountBannerHtml}
      <div>
        <div class="bag-section-bar">
          <h3 class="section-heading" style="margin:0;">Royal Stable (${ownedMounts.size} / ${MOUNT_LIST.length})</h3>
          <span class="gold-pill">${player.gold}g</span>
        </div>
        <div class="pet-grid">${mountCardsHtml}</div>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-pets-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.petsTab as PetsTabMode;
        if (next) ctx.onSetPetsTab(next);
      });
    });
    container.querySelector<HTMLButtonElement>('#btn-mount-dismount')?.addEventListener('click', () => {
      ctx.send({ type: 'mount_toggle', mountId: null });
    });
    container.querySelector<HTMLButtonElement>('#btn-mount-ride-selected')?.addEventListener('click', () => {
      ctx.send({ type: 'mount_toggle' });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-mount-dismount]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.send({ type: 'mount_toggle', mountId: null }));
    });
    container.querySelectorAll<HTMLButtonElement>('[data-mount-ride]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = btn.dataset.mountRide as MountId | undefined;
        if (mid) ctx.send({ type: 'mount_toggle', mountId: mid });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-mount-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = btn.dataset.mountSelect as MountId | undefined;
        if (mid) ctx.send({ type: 'mount_select', mountId: mid });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-mount-adopt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mid = btn.dataset.mountAdopt as MountId | undefined;
        if (mid) ctx.send({ type: 'mount_adopt', mountId: mid });
      });
    });
    return;
  }

  const activeDef = activePetId ? PET_DEFS[activePetId] : null;
  const autoLoot = player.petAutoLoot !== false;
  const feedThreshold = player.petAutoFeedThreshold ?? 35;
  const [qSlotTplId] = getQuickConsumableSlots(player);
  const qSlotName = ITEM_TEMPLATES[qSlotTplId]?.name ?? qSlotTplId;

  const activeBannerHtml = activeDef
    ? `
      <div class="pet-active-banner" style="border-color:${activeDef.accentColor}88;">
        <div class="pet-portrait-box" style="border-color:${activeDef.accentColor};">
          <img src="${getPetSpriteDataUrl(activeDef.id)}" alt="${esc(activeDef.name)}" class="pet-portrait-img" draggable="false" />
        </div>
        <div style="flex:1; min-width:0;">
          <strong style="color:${activeDef.accentColor}; font-size:0.86rem;">★ Active Companion: ${esc(activeDef.name)}</strong>
          <div style="font-size:0.7rem; color:var(--ink-muted);">${esc(activeDef.tagline)}</div>
          <div style="margin-top:3px;"><span class="pet-perk-pill">${pixelIconHtml('sparkle', 'px-icon-xs')} ${esc(activeDef.perk.summary)}</span></div>
        </div>
        <button type="button" class="btn-secondary btn-xs" id="btn-pet-dismiss">Dismiss</button>
      </div>`
    : `
      <div class="pet-active-banner">
        <div class="pet-portrait-box">
          <img src="${getPetSpriteDataUrl('valen_pup')}" alt="Pet" class="pet-portrait-img" style="opacity:0.45;" draggable="false" />
        </div>
        <div style="flex:1; min-width:0;">
          <strong style="color:var(--gold-bright); font-size:0.84rem;">No Active Follower Pet</strong>
          <div style="font-size:0.7rem; color:var(--ink-muted);">Adopt a Valenhold Sanctuary dog or cat below, or hunt rare trophy pets for Auto-Loot, Auto-Feed &amp; passive perks!</div>
        </div>
      </div>`;

  const feedBtns = PET_FEED_THRESHOLDS.map(
    (pct) =>
      `<button type="button" class="settings-preset-btn${feedThreshold === pct ? ' active' : ''}" data-pet-feed="${pct}">${pct === 0 ? 'Off' : `≤ ${pct}% HP`}</button>`
  ).join('');

  const cardsHtml = PET_LIST.map((pet) => {
    const isOwned = ownedPets.has(pet.id);
    const isActive = activePetId === pet.id;
    const r = RARITY_TABLE[pet.rarity];
    let actionHtml = '';
    if (isActive) {
      actionHtml = `<span class="diary-claimed-tag">Following ✓</span>`;
    } else if (isOwned) {
      actionHtml = `<button type="button" class="btn-primary btn-xs" data-pet-summon="${pet.id}">Summon</button>`;
    } else if (pet.adoptCostGold) {
      actionHtml = `<button type="button" class="btn-primary btn-xs" data-pet-adopt="${pet.id}" ${player.gold < pet.adoptCostGold ? 'disabled' : ''}>Adopt (${pet.adoptCostGold}g)</button>`;
    } else {
      actionHtml = `<span style="font-size:0.64rem; color:var(--ink-muted);">${pixelIconHtml('lock', 'px-icon-xs')} ${esc(pet.sourceLabel)}</span>`;
    }

    const isLockedTrophy = !isOwned && !pet.adoptCostGold;
    return `
      <div class="pet-card${isActive ? ' is-active' : ''}${isLockedTrophy ? ' is-locked' : ''}" style="border-color:${isActive ? '#facc15' : isOwned ? `${pet.accentColor}77` : pet.adoptCostGold ? `${pet.accentColor}55` : 'rgba(130, 114, 90, 0.36)'};">
        <div class="pet-portrait-box" style="width:42px; height:42px; border-color:${isOwned || pet.adoptCostGold ? pet.accentColor : 'rgba(130,114,90,0.4)'};">
          <img src="${getPetSpriteDataUrl(pet.id)}" alt="${esc(pet.name)}" class="pet-portrait-img" style="width:32px; height:32px;" draggable="false" />
        </div>
        <div class="pet-card-body">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:4px;">
            <strong style="font-size:0.78rem; color:${isOwned || pet.adoptCostGold ? pet.accentColor : 'var(--ink)'};">${esc(pet.name)}</strong>
            <span class="item-rarity-pill" style="color:${r.color};">${r.label}</span>
          </div>
          <div style="font-size:0.65rem; color:var(--ink-muted);">${esc(pet.tagline)}</div>
          <div style="margin-top:3px;"><span class="pet-perk-pill">${pixelIconHtml('sparkle', 'px-icon-xs')} ${esc(pet.perk.summary)}</span></div>
          <div style="margin-top:4px;">${actionHtml}</div>
        </div>
      </div>`;
  }).join('');

  container.innerHTML = `
    ${tabsHtml}
    ${activeBannerHtml}

    <div class="pet-perks-card">
      <div class="settings-toggle-row" style="padding:0; border:none;">
        <div class="settings-toggle-info">
          <strong>Companion Auto-Loot</strong>
          <span class="settings-toggle-desc">Summoned pet automatically sweeps nearby coins &amp; loot within 3.2 tiles.</span>
        </div>
        <label class="settings-switch" aria-label="Toggle Pet Auto-Loot">
          <input id="toggle-pet-autoloot" type="checkbox" ${autoLoot ? 'checked' : ''} />
          <span class="settings-switch-slider"></span>
        </label>
      </div>
      <div class="pet-threshold-row">
        <div class="settings-toggle-info">
          <strong>Auto-Feed (Q Slot: ${esc(qSlotName)})</strong>
          <span class="settings-toggle-desc">Automatically feeds your Q-slot healing potion/food below HP%.</span>
        </div>
        <div class="settings-size-presets" style="margin:0;">${feedBtns}</div>
      </div>
    </div>

    <div>
      <div class="bag-section-bar">
        <h3 class="section-heading" style="margin:0;">Follower Menagerie (${ownedPets.size} / ${PET_LIST.length})</h3>
        <span class="gold-pill">${player.gold}g</span>
      </div>
      <div class="pet-grid">${cardsHtml}</div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-pets-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.petsTab as PetsTabMode;
      if (next) ctx.onSetPetsTab(next);
    });
  });
  container.querySelector<HTMLButtonElement>('#btn-pet-dismiss')?.addEventListener('click', () => {
    ctx.send({ type: 'pet_set_active', petId: null });
  });
  container.querySelector<HTMLInputElement>('#toggle-pet-autoloot')?.addEventListener('change', (ev) => {
    ctx.send({ type: 'pet_set_settings', autoLoot: (ev.currentTarget as HTMLInputElement).checked });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-pet-feed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'pet_set_settings', autoFeedThreshold: Number(btn.dataset.petFeed) });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-pet-adopt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.petAdopt as PetId | undefined;
      if (pid) ctx.send({ type: 'pet_adopt', petId: pid });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-pet-summon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.petSummon as PetId | undefined;
      if (pid) ctx.send({ type: 'pet_set_active', petId: pid });
    });
  });
}


