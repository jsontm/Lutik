import {
  BASIC_ATTACKS,
  canAllocateSkillNode,
  checkItemEquipRequirements,
  checkQuestRequirements,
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
  evaluateDiaryProgress,
  FIRST_JOB_UNLOCK_LEVEL,
  FISHING_SPOT_TIERS,
  getBagSellAllSummary,
  getAvailablePqMilestoneClaims,
  getBasicAttacksForClass,
  getBeginnerSpells,
  getBestiaryEntries,
  getBestiarySummary,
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
  GUILD_HALL_BRAZIER_COOLDOWN_MS,
  GUILD_HALL_UPGRADES,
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
  MAX_GUILD_BANK_SIZE,
  MAX_GUILD_MEMBERS,
  MAX_INVENTORY_SIZE,
  MAX_MARKET_LISTINGS_PER_PLAYER,
  MAX_PARTY_SIZE,
  MAX_RAID_PLAYERS,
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
  PLAYER_MAIL_POSTAGE_FEE,
  PLAYER_TITLES,
  PQ_LIST,
  PQ_SHOP_STOCK,
  QUEST_DEFINITIONS,
  QUEST_LIST,
  QUEST_UNLOCK_METADATA,
  RAID_LIST,
  RARITY_ORDER,
  RARITY_TABLE,
  isRaidWeeklyCoreClaimed,
  RIFT_MIN_LEVEL,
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
  THIRD_JOB_DEFS,
  TOOL_SKILL_MAP,
  TRIAL_MIN_LEVEL,
  TRIAL_MODIFIER_LIST,
  TRIAL_MOUNT_UNLOCK_WAVE,
  TRIAL_SHOP_STOCK,
  TRIAL_SKIN_UNLOCK_WAVE,
  WAYSTONE_WILD_TRAVEL_COST_GOLD,
  WOODCUTTING_TREE_TIERS,
  getParentOverworldZone,
  getZoneSubAreaName,
  isInteriorZone,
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
  type DuelRules,
  type EmoteId,
  type EquipSlot,
  type FriendStatusEntry,
  type GuildEmblem,
  type GuildHallUpgradeId,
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
  locateFriendOnWorldMap,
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
  LEFT_EQUIP_SLOTS,
  RIGHT_EQUIP_SLOTS,
  SHORT_SLOT_TAGS,
  SLOT_LABELS,
  SLOT_PLACEHOLDER_ICONS,
  type AbilitiesTabMode,
  type BankFilterMode,
  type BankVaultTabMode,
  type CombatLogEntry,
  type MarketTabMode,
  type ModalContext,
  type ModalId,
  type PetsTabMode,
  type QuestFilterMode,
  type SkillsTabMode
} from '../modalShared';

let partyModalTab: 'party' | 'raids' | 'lfg' = 'party';
type LfgActivityKey = 'pq' | 'rift' | 'trial' | 'world_boss' | 'open_world';
let lfgActivityFilter: 'all' | LfgActivityKey = 'all';

function parsePartyModalTab(raw: string | undefined): 'party' | 'raids' | 'lfg' {
  if (raw === 'raids') return 'raids';
  if (raw === 'lfg') return 'lfg';
  return 'party';
}

function formatRaidResetCountdown(nextResetMs: number, nowMs: number): string {
  const diffMs = Math.max(0, nextResetMs - nowMs);
  const totalMin = Math.ceil(diffMs / 60_000);
  const days = Math.floor(totalMin / (60 * 24));
  const hours = Math.floor((totalMin % (60 * 24)) / 60);
  const mins = totalMin % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${Math.max(1, mins)}m`;
}

const LFG_ACTIVITY_META: Array<{ id: LfgActivityKey; label: string }> = [
  { id: 'pq', label: 'Party Quests' },
  { id: 'rift', label: 'Arcane Rifts' },
  { id: 'trial', label: 'Endless Trial' },
  { id: 'world_boss', label: 'World Boss' },
  { id: 'open_world', label: 'Open World' }
];

export function renderPartyAndPq(container: HTMLElement, ctx: ModalContext): void {
  const {
    player,
    parties,
    raidLobbies,
    activeRaidLobby,
    raidWeekKey,
    raidNextResetMs,
    guild,
    serverNow,
    pendingPartyInvites,
    nearbyPlayers
  } = ctx;
  const myParty = parties.find((p) => p.id === player.partyId) ?? null;
  const isLeader = Boolean(myParty && myParty.leaderId === player.id);
  const lfgParties = parties
    .filter((p) => Boolean(p.lfg))
    .sort((a, b) => (b.lfg?.postedAt ?? 0) - (a.lfg?.postedAt ?? 0));

  const partyTabBarHtml = `
    <div class="talents-tabs" role="tablist">
      <button type="button" role="tab" class="talents-tab-btn${partyModalTab === 'party' ? ' active' : ''}" data-party-tab="party">
        Party &amp; Dungeons
      </button>
      <button type="button" role="tab" class="talents-tab-btn${partyModalTab === 'raids' ? ' active' : ''}" data-party-tab="raids">
        8P Raids (${raidLobbies.length})${activeRaidLobby ? ' •' : ''}
      </button>
      <button type="button" role="tab" class="talents-tab-btn${partyModalTab === 'lfg' ? ' active' : ''}" data-party-tab="lfg">
        Party Finder (${lfgParties.length})
      </button>
    </div>
  `;

  if (partyModalTab === 'raids') {
    const resetLabel = formatRaidResetCountdown(raidNextResetMs, serverNow);
    const activeLobbyHtml = activeRaidLobby
      ? (() => {
          const isRaidLeader = activeRaidLobby.leaderId === player.id;
          const myMember = activeRaidLobby.members.find((m) => m.playerId === player.id);
          const myReady = Boolean(myMember?.ready);
          const allReady = activeRaidLobby.members.length <= 1 || activeRaidLobby.members.every((m) => m.ready);
          const readyCount = activeRaidLobby.members.filter((m) => m.ready).length;
          const slotsHtml = Array.from({ length: activeRaidLobby.maxPlayers }, (_, idx) => {
            const m = activeRaidLobby.members[idx];
            if (!m) {
              return `
                <div class="social-row" style="opacity:0.55; border-style:dashed;">
                  <div class="item-stats-line">Slot ${idx + 1} — Open Raider Slot</div>
                  <span class="item-rarity-pill">Waiting</span>
                </div>`;
            }
            const subName = m.subClass ? SUBCLASS_DEFS[m.subClass]?.name : CLASS_DEFS[m.classId].name;
            const guildBadge = m.guildTag ? `[${esc(m.guildTag)}] ` : '';
            const partyBadge = m.partyId ? ' • In Party' : '';
            const kickBtn =
              isRaidLeader && m.playerId !== player.id
                ? `<button type="button" class="btn-danger btn-xs" data-raid-kick="${m.playerId}">Kick</button>`
                : '';
            return `
              <div class="social-row" style="border-color:${m.ready ? 'rgba(74,222,128,0.45)' : 'rgba(251,191,36,0.35)'};">
                <div>
                  <strong>${m.playerId === activeRaidLobby.leaderId ? '★ ' : ''}${guildBadge}${esc(m.name)}</strong>
                  <div class="item-stats-line">Lv.${m.level} ${esc(subName)}${partyBadge}</div>
                </div>
                <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap; justify-content:flex-end;">
                  <span class="item-rarity-pill" style="color:${m.weeklyCoreClaimed ? 'var(--ink-muted)' : '#fde047'};">
                    ${m.weeklyCoreClaimed ? 'Practice' : 'Core Ready'}
                  </span>
                  <span class="item-rarity-pill" style="color:${m.ready ? '#4ade80' : '#fbbf24'};">
                    ${m.ready ? '✓ Ready' : 'Not Ready'}
                  </span>
                  ${kickBtn}
                </div>
              </div>`;
          }).join('');

          return `
            <div class="pq-card is-featured-pq" style="border-color:rgba(253,224,71,0.55);">
              <div class="pq-card-head">
                <div>
                  <strong style="color:var(--gold-bright);">Active Raid Lobby: ${esc(activeRaidLobby.raidName)}</strong>
                  ${activeRaidLobby.note ? `<div class="item-stats-line">“${esc(activeRaidLobby.note)}”</div>` : ''}
                </div>
                <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
                  <span class="item-rarity-pill" style="color:${activeRaidLobby.guildOnly ? '#c084fc' : '#38bdf8'};">
                    ${activeRaidLobby.guildOnly ? `[${esc(activeRaidLobby.guildTag ?? 'Guild')}] Guild Only` : 'Cross-Party Open'}
                  </span>
                  <span class="item-rarity-pill" style="color:#4ade80;">
                    ${activeRaidLobby.members.length}/${activeRaidLobby.maxPlayers} Raiders • ${readyCount} Ready
                  </span>
                </div>
              </div>
              <div style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">${slotsHtml}</div>
              <div class="item-actions" style="margin-top:10px; gap:8px; flex-wrap:wrap;">
                <button type="button" class="${myReady ? 'btn-secondary' : 'btn-primary'}" style="min-height:40px; padding:0 14px;" id="btn-raid-toggle-ready" data-next-ready="${myReady ? '0' : '1'}">
                  ${myReady ? 'Mark Not Ready' : '✓ Mark Ready'}
                </button>
                ${
                  isRaidLeader
                    ? `<button type="button" class="btn-primary" style="min-height:40px; padding:0 16px;" id="btn-raid-launch" ${allReady ? '' : 'disabled'}>
                         ${allReady ? `Launch Raid (${activeRaidLobby.members.length}/${activeRaidLobby.maxPlayers})` : 'Waiting for All Raiders Ready'}
                       </button>`
                    : `<span class="item-rarity-pill">Waiting for ${esc(activeRaidLobby.leaderName)} to launch...</span>`
                }
                <button type="button" class="btn-danger btn-xs" style="min-height:40px; padding:0 12px;" id="btn-raid-leave">Leave Lobby</button>
              </div>
            </div>`;
        })()
      : (() => {
          const raidOptionsHtml = RAID_LIST.map(
            (r) => `<option value="${r.id}">${esc(r.name)} (Lv.${r.minLevel}+ • 1–${r.maxPlayers ?? MAX_RAID_PLAYERS}P)</option>`
          ).join('');
          const firstRaid = RAID_LIST[0];
          const canHostFirst = Boolean(firstRaid && player.level >= firstRaid.minLevel);
          return `
            <div class="pq-card" style="border-color:rgba(251,191,36,0.38);">
              <div class="pq-card-head">
                <strong style="color:var(--gold-bright);">Form an 8-Player Cross-Party or Guild Raid Lobby</strong>
                <span class="item-rarity-pill">Up to ${MAX_RAID_PLAYERS} Heroes</span>
              </div>
              <div class="item-stats-line">
                Recruit solo heroes, multiple 4-player parties, or your entire Guild into one synchronized 8-player Ready-Check roster!
              </div>
              <div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
                <select id="raid-create-select" class="input-field" style="min-height:38px;">${raidOptionsHtml}</select>
                <input id="raid-create-note" class="input-field" type="text" maxlength="80" placeholder="Optional lobby note (e.g. Fresh weekly clear, all classes welcome!)" />
                <div class="item-actions" style="margin:0; gap:8px; flex-wrap:wrap;">
                  <button type="button" class="btn-primary" style="min-height:40px; padding:0 14px;" id="btn-raid-create-public" ${canHostFirst ? '' : 'disabled'}>
                    ${canHostFirst ? 'Form Cross-Party Lobby (1–8P)' : `Requires Lv.${firstRaid?.minLevel ?? 55}`}
                  </button>
                  <button type="button" class="btn-secondary" style="min-height:40px; padding:0 14px;" id="btn-raid-create-guild" ${canHostFirst && guild ? '' : 'disabled'}>
                    ${guild ? `Form [${esc(guild.tag)}] Guild-Only Lobby` : 'Join a Guild for Guild-Only'}
                  </button>
                </div>
              </div>
            </div>`;
        })();

    const openLobbiesHtml =
      raidLobbies.length === 0
        ? `<div class="pq-card" style="color:var(--ink-muted); font-size:0.78rem;">No open 8-Player Raid Lobbies listed right now. Form a Cross-Party or Guild-Only Lobby above so heroes across all parties can 1-tap join!</div>`
        : raidLobbies
            .map((lobby) => {
              const isMine = activeRaidLobby?.id === lobby.id;
              const isFull = lobby.members.length >= lobby.maxPlayers;
              const tooLow = !isMine && player.level < lobby.minLevel;
              const readyCount = lobby.members.filter((m) => m.ready).length;
              const rosterPills = lobby.members
                .map((m) => {
                  const subName = m.subClass ? SUBCLASS_DEFS[m.subClass]?.name : CLASS_DEFS[m.classId].name;
                  return `<span class="item-rarity-pill" style="border-color:${m.ready ? 'rgba(74,222,128,0.4)' : 'rgba(255,255,255,0.14)'};">${m.playerId === lobby.leaderId ? '★ ' : ''}${m.guildTag ? `[${esc(m.guildTag)}] ` : ''}${esc(m.name)} Lv.${m.level} ${esc(subName)}</span>`;
                })
                .join('');
              return `
                <div class="pq-card" style="border-color:${isMine ? 'var(--gold-bright)' : 'rgba(255,215,130,0.22)'};">
                  <div class="pq-card-head">
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                      <strong>${esc(lobby.raidName)}</strong>
                      <span class="item-rarity-pill" style="color:${lobby.guildOnly ? '#c084fc' : '#38bdf8'};">
                        ${lobby.guildOnly ? `[${esc(lobby.guildTag ?? 'Guild')}] Guild Only` : 'Cross-Party'}
                      </span>
                    </div>
                    <span class="item-rarity-pill" style="color:${isFull ? '#f87171' : '#4ade80'};">
                      ${lobby.members.length}/${lobby.maxPlayers} • ${readyCount} Ready • Lv.${lobby.minLevel}+
                    </span>
                  </div>
                  ${lobby.note ? `<div class="item-stats-line" style="color:var(--ink-main);">“${esc(lobby.note)}”</div>` : ''}
                  <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:4px;">${rosterPills}</div>
                  <div class="item-actions" style="margin-top:8px;">
                    ${
                      isMine
                        ? `<span class="item-rarity-pill" style="color:var(--gold-bright);">Your Current Raid Lobby</span>`
                        : `<button type="button" class="btn-primary btn-xs" style="min-height:36px; padding:0 14px;" data-raid-join="${lobby.id}" ${isFull || tooLow ? 'disabled' : ''}>
                             ${isFull ? 'Lobby Full (8/8)' : tooLow ? `Requires Lv.${lobby.minLevel}+` : 'Join Raid Lobby'}
                           </button>`
                    }
                  </div>
                </div>`;
            })
            .join('');

    const raidCatalogHtml = RAID_LIST.map((raid) => {
      const clears = player.pqClearsById?.[raid.id] ?? 0;
      const weeklyClaimed = isRaidWeeklyCoreClaimed(player.raidWeeklyClears, raid.id, serverNow);
      const locked = player.level < raid.minLevel;
      const coreTpl = raid.raidMasterworkCoreTemplateId ? ITEM_TEMPLATES[raid.raidMasterworkCoreTemplateId] : undefined;
      const milestonesHtml = (raid.milestones ?? [])
        .map((m) => {
          const tpl = ITEM_TEMPLATES[m.templateId];
          const rarity: Rarity = tpl?.defaultRarity ?? 'epic';
          const r = RARITY_TABLE[rarity];
          const claimed = player.pqMilestoneClaims?.[m.id] ?? 0;
          const available = getAvailablePqMilestoneClaims(m, clears, claimed);
          const isRepeatable = Boolean(m.repeatableEvery && m.repeatableEvery > 0);
          const nextTarget =
            m.repeatableEvery && claimed > 0
              ? m.requiredClears + claimed * m.repeatableEvery
              : m.requiredClears;
          const pct = Math.min(100, Math.round((clears / Math.max(1, nextTarget)) * 100));
          const btnHtml =
            available > 0
              ? `<button type="button" class="btn-primary btn-xs pq-claim-btn" data-pq-claim-pq="${raid.id}" data-pq-claim-milestone="${m.id}">Claim${available > 1 ? ` (${available})` : ''}</button>`
              : claimed > 0 && !isRepeatable
                ? `<span class="pq-milestone-done">Claimed ✓</span>`
                : `<span class="pq-milestone-need">${clears}/${nextTarget} Clears</span>`;
          return `
            <div class="pq-milestone-row${available > 0 ? ' is-claimable' : ''}" style="border-color:${available > 0 ? r.color : 'rgba(255,255,255,0.08)'};">
              ${renderItemIconTile(m.templateId, rarity, { compact: true, viewerClassId: player.classId })}
              <div class="pq-milestone-info">
                <div class="pq-milestone-title-row">
                  <strong style="color:${r.color};">${esc(tpl?.name ?? m.title)}</strong>
                  <span class="pq-milestone-req">${m.requiredClears} Clears${isRepeatable ? ` (+${m.repeatableEvery})` : ''}</span>
                </div>
                <div class="pq-milestone-sub">${esc(m.note)}</div>
                <div class="pq-milestone-bar"><span style="width:${pct}%; background:${r.color};"></span></div>
              </div>
              <div class="pq-milestone-action">${btnHtml}</div>
            </div>`;
        })
        .join('');

      return `
        <div class="pq-card is-featured-pq">
          <div class="pq-card-head">
            <strong>${esc(raid.name)}</strong>
            <span class="pq-card-pills">
              <span class="item-rarity-pill" style="color:${weeklyClaimed ? 'var(--ink-muted)' : '#4ade80'}; border-color:${weeklyClaimed ? 'rgba(255,255,255,0.16)' : 'rgba(74,222,128,0.45)'};">
                ${weeklyClaimed ? 'Weekly Core Claimed • Practice Open' : 'Weekly Core Ready ✓'}
              </span>
              <span class="item-rarity-pill">${esc(raid.recommendedLevelRange ?? `Lv.${raid.minLevel}+`)} • ${raid.stages.length} Chambers</span>
            </span>
          </div>
          <div class="item-stats-line">${esc(raid.description)}</div>
          <div class="item-stats-line" style="color:var(--gold-bright);">
            Weekly Bonus (${esc(raidWeekKey)}): Guaranteed ${esc(coreTpl?.name ?? 'Raid Core')} + ${raid.weeklyBonusTokens ?? 8} Bonus Raid Tokens • Base Clear: +${raid.rewardXp.toLocaleString()} XP • +${raid.rewardGold.toLocaleString()}g • +${raid.rewardTokens} Tokens
          </div>
          ${
            milestonesHtml
              ? `<div class="pq-milestone-track">
                   <div class="pq-milestone-head">
                     <span>Raid Milestone Trophies</span>
                     <span class="pq-clears-pill">Your Raid Clears: <strong>${clears}</strong></span>
                   </div>
                   <div class="pq-milestone-list">${milestonesHtml}</div>
                 </div>`
              : ''
          }
          <div class="item-actions" style="margin-top:8px;">
            <button type="button" class="btn-secondary btn-xs" style="min-height:36px;" data-enter-pq="${raid.id}" ${locked ? 'disabled' : ''}>
              ${locked ? `Requires Lv.${raid.minLevel}` : 'Quick Enter Solo / Same-Zone Guild'}
            </button>
          </div>
        </div>`;
    }).join('');

    container.innerHTML = `
      ${partyTabBarHtml}
      <div class="pq-card" style="border-color:rgba(56,189,248,0.35);">
        <div class="pq-card-head">
          <strong style="color:#7dd3fc;">Weekly Raid Reset Schedule (${esc(raidWeekKey)})</strong>
          <span class="item-rarity-pill" style="color:#fde047;">Resets Mon 00:00 UTC • in ${esc(resetLabel)}</span>
        </div>
        <div class="item-stats-line">
          Your first clear of each Raid every ISO UTC week guarantees its Masterwork Raid Core + Bonus Tokens. You can keep re-running Raids all week for practice, base loot, guild contribution, and clear milestones!
        </div>
      </div>
      ${activeLobbyHtml}
      <div>
        <div class="quick-slots-head" style="margin-bottom:6px;">
          <h3 class="section-heading" style="margin:0;">Open Realm Raid Lobbies (${raidLobbies.length})</h3>
          <button type="button" class="btn-secondary btn-xs" id="btn-raid-refresh">Refresh</button>
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">${openLobbiesHtml}</div>
      </div>
      <div>
        <h3 class="section-heading">8-Player Multi-Party &amp; Guild Raids</h3>
        <div style="display:flex; flex-direction:column; gap:9px;">${raidCatalogHtml}</div>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-party-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        partyModalTab = parsePartyModalTab(btn.dataset.partyTab);
        if (partyModalTab === 'raids') ctx.send({ type: 'raid_list' });
        renderPartyAndPq(container, ctx);
      });
    });
    container.querySelector('#btn-raid-refresh')?.addEventListener('click', () => ctx.send({ type: 'raid_list' }));
    const createLobby = (guildOnly: boolean) => {
      const sel = container.querySelector<HTMLSelectElement>('#raid-create-select');
      const noteEl = container.querySelector<HTMLInputElement>('#raid-create-note');
      const pqId = sel?.value || RAID_LIST[0]?.id || 'ashen_citadel_raid';
      const note = noteEl?.value.trim() || undefined;
      ctx.send({ type: 'raid_create', pqId, guildOnly, note });
    };
    container.querySelector('#btn-raid-create-public')?.addEventListener('click', () => createLobby(false));
    container.querySelector('#btn-raid-create-guild')?.addEventListener('click', () => createLobby(true));
    container.querySelectorAll<HTMLButtonElement>('[data-raid-join]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.send({ type: 'raid_join', lobbyId: btn.dataset.raidJoin! }));
    });
    container.querySelector('#btn-raid-toggle-ready')?.addEventListener('click', (ev) => {
      const btn = ev.currentTarget as HTMLButtonElement;
      ctx.send({ type: 'raid_ready', ready: btn.dataset.nextReady === '1' });
    });
    container.querySelector('#btn-raid-leave')?.addEventListener('click', () => ctx.send({ type: 'raid_leave' }));
    container.querySelectorAll<HTMLButtonElement>('[data-raid-kick]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.send({ type: 'raid_kick', memberId: btn.dataset.raidKick! }));
    });
    container.querySelector('#btn-raid-launch')?.addEventListener('click', () => {
      ctx.send({ type: 'raid_launch' });
      ctx.onClose();
    });
    container.querySelectorAll<HTMLButtonElement>('[data-enter-pq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.send({ type: 'pq_enter', pqId: btn.dataset.enterPq! });
        ctx.onClose();
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-pq-claim-milestone]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pqId = btn.dataset.pqClaimPq;
        const milestoneId = btn.dataset.pqClaimMilestone;
        if (pqId && milestoneId) {
          ctx.send({ type: 'pq_claim_milestone', pqId, milestoneId });
        }
      });
    });
    return;
  }

  if (partyModalTab === 'lfg') {
    const canPost = !myParty || isLeader;
    const myLfg = myParty?.lfg ?? null;
    const filterPillsHtml = [
      `<button type="button" class="hs-cat-pill${lfgActivityFilter === 'all' ? ' active' : ''}" data-lfg-filter="all">All (${lfgParties.length})</button>`,
      ...LFG_ACTIVITY_META.map((a) => {
        const count = lfgParties.filter((p) => p.lfg?.activity === a.id).length;
        return `<button type="button" class="hs-cat-pill${lfgActivityFilter === a.id ? ' active' : ''}" data-lfg-filter="${a.id}">${esc(a.label)}${count > 0 ? ` (${count})` : ''}</button>`;
      })
    ].join('');

    const visibleListings =
      lfgActivityFilter === 'all'
        ? lfgParties
        : lfgParties.filter((p) => p.lfg?.activity === lfgActivityFilter);

    const listingsHtml =
      visibleListings.length === 0
        ? `<div class="pq-card" style="color:var(--ink-muted); font-size:0.78rem;">No open listings match this filter yet. Post your own group above so nearby and online heroes can 1-tap join!</div>`
        : visibleListings
            .map((p) => {
              const lfg = p.lfg!;
              const actLabel = LFG_ACTIVITY_META.find((a) => a.id === lfg.activity)?.label ?? lfg.activity;
              const isMine = myParty?.id === p.id;
              const isFull = p.members.length >= MAX_PARTY_SIZE;
              const tooLow = !isMine && player.level < lfg.minLevel;
              const membersPills = p.members
                .map((m) => {
                  const subName = m.subClass ? SUBCLASS_DEFS[m.subClass]?.name : CLASS_DEFS[m.classId].name;
                  return `<span class="item-rarity-pill">${m.id === p.leaderId ? '★ ' : ''}${esc(m.name)} Lv.${m.level} ${esc(subName)}</span>`;
                })
                .join('');
              return `
                <div class="pq-card" style="border-color:${isMine ? 'var(--gold-bright)' : 'rgba(255,215,130,0.22)'};">
                  <div class="pq-card-head">
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                      <span class="lfg-activity-pill is-${lfg.activity}">${esc(actLabel)}</span>
                      <strong>${esc(p.name)}</strong>
                    </div>
                    <span class="item-rarity-pill" style="color:${isFull ? '#f87171' : '#6ee787'};">${p.members.length}/${MAX_PARTY_SIZE} • Lv.${lfg.minLevel}+</span>
                  </div>
                  ${lfg.note ? `<div class="item-stats-line" style="color:var(--ink-main);">“${esc(lfg.note)}”</div>` : ''}
                  <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:4px;">${membersPills}</div>
                  <div class="item-actions" style="margin-top:8px;">
                    ${
                      isMine
                        ? isLeader
                          ? `<button type="button" class="btn-danger btn-xs" id="btn-lfg-unlist-inline">Remove Listing</button>`
                          : `<span class="item-rarity-pill" style="color:var(--gold-bright);">Your Current Party</span>`
                        : `<button type="button" class="btn-primary btn-xs" data-lfg-join="${p.id}" ${isFull || tooLow ? 'disabled' : ''}>
                             ${isFull ? 'Party Full' : tooLow ? `Requires Lv.${lfg.minLevel}+` : 'Join Group'}
                           </button>`
                    }
                  </div>
                </div>`;
            })
            .join('');

    container.innerHTML = `
      ${partyTabBarHtml}
      <div class="pq-card lfg-form-card">
        <div class="pq-card-head">
          <strong>${myLfg ? 'Manage Your Party Finder Listing' : 'Post a Group to Party Finder'}</strong>
          ${myLfg ? `<span class="item-rarity-pill" style="color:#6ee787;">Live</span>` : ''}
        </div>
        ${
          canPost
            ? `
          <form id="lfg-post-form" class="lfg-form-card">
            <div class="lfg-form-row">
              <select id="lfg-activity-select" class="lfg-select" aria-label="Activity">
                ${LFG_ACTIVITY_META.map(
                  (a) =>
                    `<option value="${a.id}"${(myLfg?.activity ?? 'pq') === a.id ? ' selected' : ''}>${esc(a.label)}</option>`
                ).join('')}
              </select>
              <input id="lfg-min-level" class="lfg-level-input" type="number" min="1" max="60" value="${myLfg?.minLevel ?? Math.max(1, player.level - 3)}" title="Minimum Level" placeholder="Min Lv" />
              <input id="lfg-note-input" class="lfg-note-input" type="text" maxlength="60" placeholder="Note (e.g. Fast Rift Tier 2, Need Tank)..." value="${esc(myLfg?.note ?? '')}" />
            </div>
            <div class="item-actions" style="margin:0;">
              <button type="submit" class="btn-primary btn-xs">${myLfg ? 'Update Listing' : 'Post to Party Finder'}</button>
              ${myLfg ? `<button type="button" class="btn-danger btn-xs" id="btn-lfg-unlist">Unlist</button>` : ''}
            </div>
          </form>`
            : `<div class="item-stats-line">Only the Party Leader can post or update your party’s listing.</div>`
        }
      </div>
      <div class="hs-cat-group">${filterPillsHtml}</div>
      <div style="display:flex; flex-direction:column; gap:8px;">${listingsHtml}</div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-party-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        partyModalTab = parsePartyModalTab(btn.dataset.partyTab);
        if (partyModalTab === 'raids') ctx.send({ type: 'raid_list' });
        renderPartyAndPq(container, ctx);
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-lfg-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lfgActivityFilter = (btn.dataset.lfgFilter as 'all' | LfgActivityKey) ?? 'all';
        renderPartyAndPq(container, ctx);
      });
    });
    container.querySelector<HTMLFormElement>('#lfg-post-form')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const actEl = container.querySelector<HTMLSelectElement>('#lfg-activity-select');
      const lvEl = container.querySelector<HTMLInputElement>('#lfg-min-level');
      const noteEl = container.querySelector<HTMLInputElement>('#lfg-note-input');
      const activity = (actEl?.value as LfgActivityKey) ?? 'pq';
      const minLevel = Math.max(1, Math.min(60, Math.floor(Number(lvEl?.value) || 1)));
      const note = noteEl?.value.trim() ?? '';
      ctx.send({ type: 'party_set_lfg', lfg: { activity, minLevel, note } });
    });
    const unlistHandler = () => ctx.send({ type: 'party_set_lfg', lfg: null });
    container.querySelector('#btn-lfg-unlist')?.addEventListener('click', unlistHandler);
    container.querySelector('#btn-lfg-unlist-inline')?.addEventListener('click', unlistHandler);
    container.querySelectorAll<HTMLButtonElement>('[data-lfg-join]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.send({ type: 'party_join', partyId: btn.dataset.lfgJoin! }));
    });
    return;
  }

  const currentSizeInZone = myParty
    ? myParty.members.filter((m) => m.zoneId === player.zoneId).length
    : 1;
  const activeBonusPct = getPartyXpBonusPct(currentSizeInZone);

  const xpScalePills = [1, 2, 3, 4]
    .map((n) => {
      const bonus = getPartyXpBonusPct(n);
      const mult = getPartyXpPoolMultiplier(n);
      const eachPct = Math.round((mult / n) * 100);
      const isCurrent = myParty ? currentSizeInZone === n : n === 1;
      return `
        <div class="party-xp-tier${isCurrent ? ' is-active' : ''}">
          <span class="party-xp-size">${n}/${MAX_PARTY_SIZE}</span>
          <strong class="party-xp-bonus">${bonus === 0 ? 'Base' : `+${bonus}% Pool`}</strong>
          <span class="party-xp-each">${eachPct}% each</span>
        </div>`;
    })
    .join('');

  const xpScaleCard = `
    <div class="party-xp-card">
      <div class="quick-slots-head" style="margin-bottom:6px;">
        <span style="font-size:0.78rem; font-weight:700; color:var(--gold-bright);">Cooperative Party XP Scaling (Max ${MAX_PARTY_SIZE})</span>
        <span class="item-rarity-pill" style="color:${activeBonusPct > 0 ? '#4ade80' : 'var(--ink-muted)'};">
          ${activeBonusPct > 0 ? `Active: +${activeBonusPct}% Pool` : 'Solo (100%)'}
        </span>
      </div>
      <div class="party-xp-grid">${xpScalePills}</div>
      <div class="item-stats-line" style="margin-top:6px;">
        XP splits across party allies in the same zone — bigger parties earn a bigger bonus pool and auto-share party buffs!
      </div>
    </div>`;

  const incomingInvitesHtml =
    pendingPartyInvites.length > 0
      ? `
        <div class="pq-card" style="border-color:#38bdf8;">
          <div class="pq-card-head">
            <strong style="color:#7dd3fc;">Incoming Party Invites (${pendingPartyInvites.length})</strong>
          </div>
          <div style="display:flex; flex-direction:column; gap:6px;">
            ${pendingPartyInvites
              .map(
                (inv) => `
                <div class="social-row">
                  <div>
                    <strong>${esc(inv.partyName)}</strong>
                    <div class="item-stats-line">Invited by ${esc(inv.inviterName)} (${inv.memberCount}/${MAX_PARTY_SIZE})</div>
                  </div>
                  <div class="item-actions" style="margin:0;">
                    <button type="button" class="btn-primary btn-xs" data-accept-party="${inv.partyId}">Accept</button>
                    <button type="button" class="btn-secondary btn-xs" data-decline-party="${inv.partyId}">Decline</button>
                  </div>
                </div>`
              )
              .join('')}
          </div>
        </div>`
      : '';

  const invitableNearby = nearbyPlayers.filter(
    (p) => p.id !== player.id && (!myParty || !myParty.members.some((m) => m.id === p.id))
  );
  const canInvite = !myParty || (isLeader && myParty.members.length < MAX_PARTY_SIZE);
  const inviteControlsHtml = canInvite
    ? `
      <form id="party-invite-form" class="social-inline-form">
        <input id="party-invite-input" type="text" maxlength="20" placeholder="Invite player by name..." autocomplete="off" />
        <button type="submit" class="btn-primary btn-xs">Invite</button>
      </form>
      ${
        invitableNearby.length > 0
          ? `<div class="nearby-quick-row">
              <span class="nearby-quick-label">Nearby:</span>
              ${invitableNearby
                .slice(0, 6)
                .map(
                  (p) =>
                    `<button type="button" class="btn-secondary btn-xs" data-quick-party-invite="${esc(p.name)}">+ ${esc(p.name)} (Lv.${p.level})</button>`
                )
                .join('')}
            </div>`
          : ''
      }`
    : '';

  const partySection = myParty
    ? `
      <div class="pq-card" style="border-color:var(--gold-bright);">
        <div class="pq-card-head">
          <strong>${esc(myParty.name)}</strong>
          <span class="item-rarity-pill" style="color:var(--gold-bright);">${myParty.members.length} / ${MAX_PARTY_SIZE}</span>
        </div>
        <div class="social-roster-list">
          ${myParty.members
            .map((m) => {
              const subName = m.subClass ? SUBCLASS_DEFS[m.subClass]?.name : null;
              const hpPct = Math.max(0, Math.min(100, Math.round((m.hp / Math.max(1, m.maxHp)) * 100)));
              const sameZone = m.zoneId === player.zoneId;
              return `
                <div class="social-roster-row">
                  <div class="social-roster-main">
                    <div class="social-roster-name">
                      <strong>${esc(m.name)}</strong>
                      ${m.id === myParty.leaderId ? '<span class="rank-pill rank-leader">★ Leader</span>' : ''}
                      <span class="item-rarity-pill">Lv.${m.level} ${esc(subName ?? CLASS_DEFS[m.classId].name)}</span>
                      <span class="zone-sync-pill${sameZone ? ' is-same' : ''}">${sameZone ? 'In Zone' : esc(m.zoneId)}</span>
                    </div>
                    <div class="skill-xp-track" style="height:6px; margin-top:4px;">
                      <div class="skill-xp-fill" style="width:${hpPct}%; background:#4ade80;"></div>
                    </div>
                  </div>
                  ${
                    isLeader && m.id !== player.id
                      ? `<div class="item-actions" style="margin:0;">
                          <button type="button" class="btn-secondary btn-xs" data-party-promote="${m.id}">Promote</button>
                          <button type="button" class="btn-danger btn-xs" data-party-kick="${m.id}">Kick</button>
                        </div>`
                      : ''
                  }
                </div>`;
            })
            .join('')}
        </div>
        ${inviteControlsHtml}
        <div class="item-actions" style="margin-top:8px;">
          ${
            isLeader && myParty.members.length >= 2
              ? `<button type="button" class="btn-primary btn-xs" id="btn-party-ready-check">✓ Ready Check</button>`
              : ''
          }
          <button type="button" class="btn-danger btn-xs" id="btn-party-leave">Leave Party</button>
        </div>
      </div>`
    : `
      <div class="pq-card">
        <div class="item-stats-line">Create a party (up to ${MAX_PARTY_SIZE} heroes) or invite an online hero directly to start earning scaling Party XP bonuses!</div>
        <div class="item-actions">
          <button type="button" class="btn-primary" style="height:36px; padding:0 14px; font-size:0.8rem;" id="btn-party-create">Create Party</button>
        </div>
        ${inviteControlsHtml}
        ${
          parties.length > 0
            ? `<div style="display:flex; flex-direction:column; gap:6px; margin-top:8px;">
                <div style="font-size:0.74rem; color:var(--ink-muted); font-weight:700;">Open Parties:</div>
                ${parties
                  .map(
                    (p) => `
                  <div class="social-row">
                    <span style="font-size:0.78rem;"><strong>${esc(p.name)}</strong> (${p.members.length}/${MAX_PARTY_SIZE})</span>
                    <button type="button" class="btn-secondary btn-xs" data-join-party="${p.id}" ${p.members.length >= MAX_PARTY_SIZE ? 'disabled' : ''}>${p.members.length >= MAX_PARTY_SIZE ? 'Full' : 'Join'}</button>
                  </div>`
                  )
                  .join('')}
              </div>`
            : `<div style="font-size:0.74rem; color:var(--ink-muted); margin-top:4px;">No open parties yet — create one, invite a friend, or enter a Party Quest solo!</div>`
        }
      </div>`;

  const isMultiPartyLeader = Boolean(myParty && isLeader && myParty.members.length >= 2);
  const highestRift = player.highestRiftTier ?? 0;
  const maxUnlockedTier = Math.min(MAX_RIFT_TIER, highestRift + 1);
  const riftLevelLocked = player.level < RIFT_MIN_LEVEL;
  const riftCards = RIFT_TIERS.map((cfg) => {
    const tierLocked = cfg.tier > maxUnlockedTier;
    const locked = riftLevelLocked || tierLocked;
    const cleared = cfg.tier <= highestRift;
    const minRarityMeta = RARITY_TABLE[cfg.minRewardRarity];
    return `
      <div class="pq-card rift-tier-card${locked ? ' is-locked' : cleared ? ' is-cleared' : ''}">
        <div class="pq-card-head">
          <strong>${esc(cfg.name)}</strong>
          <span class="item-rarity-pill" style="color:${cleared ? '#6ee787' : locked ? '#94a3b8' : '#f59e0b'}">
            ${cleared ? 'Cleared ✓' : riftLevelLocked ? `Requires Lv.${RIFT_MIN_LEVEL}` : tierLocked ? `Clear Tier ${cfg.tier - 1}` : `Rec. Lv.${cfg.recommendedLevel}`}
          </span>
        </div>
        <div class="item-stats-line">
          Multi-chamber dungeon • Fog-of-War Minimap • ${cfg.eliteAffixCount}-Affix Elites • Shrines • Gilded Goblin
        </div>
        <div class="item-stats-line" style="color:var(--gold-bright);">
          Clear Bounty: +${cfg.rewardXp} XP • +${cfg.rewardGold}g • +${cfg.rewardStones} Stones • Scroll • Guaranteed
          <span style="color:${minRarityMeta.color}; font-weight:700;">${minRarityMeta.label}+</span> Gear${cfg.minRewardRarity !== 'rare' ? ' (★ Aspect)' : ''}
        </div>
        <div class="item-actions">
          ${
            isMultiPartyLeader && !locked
              ? `<button type="button" class="btn-primary" style="height:36px; padding:0 14px; font-size:0.78rem;" data-rc-rift="${cfg.tier}" data-rc-label="${esc(cfg.name)}">✓ Ready Check &amp; Enter Tier ${cfg.tier}</button>
                 <button type="button" class="btn-secondary btn-xs" data-enter-rift="${cfg.tier}">Launch Now</button>`
              : `<button type="button" class="btn-primary" style="height:36px; padding:0 14px; font-size:0.78rem;" data-enter-rift="${cfg.tier}" ${locked ? 'disabled' : ''}>
                   ${riftLevelLocked ? `Requires Lv.${RIFT_MIN_LEVEL}` : tierLocked ? `Locked (Clear Tier ${cfg.tier - 1})` : myParty ? `Open Rift Tier ${cfg.tier} with Party` : `Enter Rift Tier ${cfg.tier}`}
                 </button>`
          }
        </div>
      </div>`;
  }).join('');

  const renderPqCardHtml = (pq: (typeof PQ_LIST)[number]): string => {
    const locked = player.level < pq.minLevel;
    const clears = player.pqClearsById?.[pq.id] ?? 0;
    const levelRangeText = pq.recommendedLevelRange ?? `Lv.${pq.minLevel}+`;
    const milestoneTrackHtml =
      pq.milestones && pq.milestones.length > 0
        ? `
          <div class="pq-milestone-track">
            <div class="pq-milestone-head">
              <span>Multi-Clear Exclusive Rewards</span>
              <span class="pq-clears-pill">Your Clears: <strong>${clears}</strong></span>
            </div>
            <div class="pq-milestone-list">
              ${pq.milestones
                .map((m) => {
                  const tpl = ITEM_TEMPLATES[m.templateId];
                  const rarity: Rarity = tpl?.defaultRarity ?? 'epic';
                  const r = RARITY_TABLE[rarity];
                  const claimed = player.pqMilestoneClaims?.[m.id] ?? 0;
                  const available = getAvailablePqMilestoneClaims(m, clears, claimed);
                  const isRepeatable = Boolean(m.repeatableEvery && m.repeatableEvery > 0);
                  const nextTarget =
                    m.repeatableEvery && claimed > 0
                      ? m.requiredClears + claimed * m.repeatableEvery
                      : m.requiredClears;
                  const pct = Math.min(100, Math.round((clears / Math.max(1, nextTarget)) * 100));
                  const statsText = tpl?.baseStats ? formatStats(tpl.baseStats) : '';
                  const btnHtml =
                    available > 0
                      ? `<button type="button" class="btn-primary btn-xs pq-claim-btn" data-pq-claim-pq="${pq.id}" data-pq-claim-milestone="${m.id}">Claim${available > 1 ? ` (${available})` : ''}</button>`
                      : claimed > 0 && !isRepeatable
                        ? `<span class="pq-milestone-done">Claimed ✓</span>`
                        : `<span class="pq-milestone-need">${clears}/${nextTarget} Clears</span>`;
                  return `
                    <div class="pq-milestone-row${available > 0 ? ' is-claimable' : ''}" style="border-color:${available > 0 ? r.color : 'rgba(255,255,255,0.08)'};">
                      ${renderItemIconTile(m.templateId, rarity, { compact: true, viewerClassId: player.classId })}
                      <div class="pq-milestone-info">
                        <div class="pq-milestone-title-row">
                          <strong style="color:${r.color};">${esc(tpl?.name ?? m.title)}</strong>
                          <span class="pq-milestone-req">${m.requiredClears} Clears${isRepeatable ? ` (+${m.repeatableEvery})` : ''}</span>
                        </div>
                        <div class="pq-milestone-sub">${esc(statsText || m.note)}</div>
                        <div class="pq-milestone-bar"><span style="width:${pct}%; background:${r.color};"></span></div>
                      </div>
                      <div class="pq-milestone-action">${btnHtml}</div>
                    </div>`;
                })
                .join('')}
            </div>
          </div>`
        : '';

    return `
      <div class="pq-card${pq.multiZone ? ' is-featured-pq' : ''}">
        <div class="pq-card-head">
          <strong>${esc(pq.name)}</strong>
          <span class="pq-card-pills">
            ${pq.multiZone ? `<span class="item-rarity-pill" style="color:#fde047; border-color:rgba(253,224,71,0.45);">${pq.stages.length} Connected Zones</span>` : ''}
            <span class="item-rarity-pill">${esc(levelRangeText)} • ${esc(pq.recommendedParty)}</span>
          </span>
        </div>
        <div class="item-stats-line">${esc(pq.description)}</div>
        <div class="item-stats-line" style="color:var(--gold-bright);">
          Rewards: +${pq.rewardXp} XP • +${pq.rewardGold}g • +${pq.rewardTokens} PQ Tokens • +${pq.rewardStones} Stones • Guaranteed ${RARITY_TABLE[pq.guaranteedMinRarity].label}+ Relic
        </div>
        ${milestoneTrackHtml}
        <div class="item-actions">
          ${
            pq.isRaid
              ? `<button type="button" class="btn-primary" style="height:38px; padding:0 14px; font-size:0.8rem;" data-open-raid-finder="${pq.id}">8P Raid Finder (${raidLobbies.length})</button>
                 <button type="button" class="btn-secondary btn-xs" data-enter-pq="${pq.id}" ${locked ? 'disabled' : ''}>${locked ? `Requires Lv.${pq.minLevel}` : 'Quick Launch'}</button>`
              : isMultiPartyLeader && !locked
                ? `<button type="button" class="btn-primary" style="height:38px; padding:0 14px; font-size:0.8rem;" data-rc-pq="${pq.id}" data-rc-label="${esc(pq.name)}">✓ Ready Check &amp; Launch PQ</button>
                   <button type="button" class="btn-secondary btn-xs" data-enter-pq="${pq.id}">Launch Now</button>`
                : `<button type="button" class="btn-primary" style="height:38px; padding:0 14px; font-size:0.8rem;" data-enter-pq="${pq.id}" ${locked ? 'disabled' : ''}>
                     ${locked ? `Requires Lv.${pq.minLevel}` : myParty ? 'Launch PQ with Party' : 'Enter Instanced PQ'}
                   </button>`
          }
        </div>
      </div>`;
  };

  const isEra1Hero = player.level < RIFT_MIN_LEVEL;
  const primaryPqList = isEra1Hero ? PQ_LIST.filter((pq) => pq.minLevel <= 20) : PQ_LIST;
  const laterPqList = isEra1Hero ? PQ_LIST.filter((pq) => pq.minLevel > 20) : [];
  const pqCards = primaryPqList.map(renderPqCardHtml).join('');
  const laterPqCardsHtml =
    laterPqList.length > 0
      ? `<details class="progressive-disclosure-block">
           <summary>Higher-Era Party Quests (Lv.28–120 • ${laterPqList.length} dungeons)</summary>
           <div style="display:flex; flex-direction:column; gap:9px; margin-top:8px;">${laterPqList.map(renderPqCardHtml).join('')}</div>
         </details>`
      : '';

  const ownedPqTokens = getConsumableQuantity(player, 'pq_token');
  const renderPqOfferHtml = (offer: (typeof PQ_SHOP_STOCK)[number]): string => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    if (!tpl) return '';
    const rarity: Rarity = tpl.defaultRarity ?? 'epic';
    const r = RARITY_TABLE[rarity];
    const canAfford = ownedPqTokens >= offer.tokenCost;
    const compareHtml =
      tpl.kind === 'equipment' && tpl.slot && tpl.baseStats
        ? renderEquipCompareHtml(player, tpl.baseStats, tpl.slot, false)
        : '';
    return `
      <div class="item-card item-card-with-sprite" style="border-color:${r.color}55;">
        ${renderItemIconTile(offer.templateId, rarity, { compact: true, viewerClassId: player.classId })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(tpl.name)}</span>
            <span class="item-card-pills">
              ${renderItemClassBadge(tpl, player)}
              <span class="item-rarity-pill" style="color:#38bdf8;">${offer.tokenCost} PQ Tokens</span>
            </span>
          </div>
          <div class="item-stats-line">${esc(offer.note)}</div>
          ${compareHtml}
          <div class="item-stats-line" style="color:var(--ink-muted);">${esc(tpl.description)}</div>
          <div class="item-actions">
            <button type="button" class="btn-primary btn-xs" data-pq-buy="${offer.templateId}" ${canAfford ? '' : 'disabled'}>
              ${canAfford ? `Redeem (${offer.tokenCost} Tokens)` : `Need ${offer.tokenCost} Tokens`}
            </button>
          </div>
        </div>
      </div>`;
  };
  const isHigherEraPqReward = (offer: (typeof PQ_SHOP_STOCK)[number]): boolean => {
    if (offer.templateId === 'subclass_respec_scroll') return true;
    const tpl = ITEM_TEMPLATES[offer.templateId];
    return Boolean(tpl && (tpl.minLevel ?? 1) > 20);
  };
  const primaryPqShop = isEra1Hero ? PQ_SHOP_STOCK.filter((o) => !isHigherEraPqReward(o)) : PQ_SHOP_STOCK;
  const laterPqShop = isEra1Hero ? PQ_SHOP_STOCK.filter((o) => isHigherEraPqReward(o)) : [];
  const pqShopHtml = primaryPqShop.map(renderPqOfferHtml).join('');
  const laterPqShopHtml =
    laterPqShop.length > 0
      ? `<details class="progressive-disclosure-block">
           <summary>Higher-Era PQ Rewards (Lv.30–124 • ${laterPqShop.length} items)</summary>
           <div class="shop-grid" style="margin-top:8px;">${laterPqShop.map(renderPqOfferHtml).join('')}</div>
         </details>`
      : '';

  const bestWave = player.bestTrialWave ?? 0;
  const arenaTokens = player.arenaTokens ?? 0;
  const trialLocked = player.level < TRIAL_MIN_LEVEL;
  const skinUnlocked = bestWave >= TRIAL_SKIN_UNLOCK_WAVE;
  const mountUnlocked = (player.ownedMounts ?? []).includes('arena_charger') || bestWave >= TRIAL_MOUNT_UNLOCK_WAVE;
  const trialModChips = TRIAL_MODIFIER_LIST.map(
    (m) =>
      `<span class="trial-mod-chip" style="border-color:${m.color}77; color:${m.color};" title="${esc(m.desc)}">${esc(m.name)}</span>`
  ).join('');

  const trialShopHtml = TRIAL_SHOP_STOCK.map((offer) => {
    const tpl = ITEM_TEMPLATES[offer.templateId];
    if (!tpl) return '';
    const rarity: Rarity = tpl.defaultRarity ?? 'rare';
    const r = RARITY_TABLE[rarity];
    const canAfford = arenaTokens >= offer.tokenCost;
    return `
      <div class="item-card item-card-with-sprite" style="border-color:${r.color}55;">
        ${renderItemIconTile(offer.templateId, rarity, { compact: true, viewerClassId: player.classId })}
        <div class="item-card-content">
          <div class="item-card-top">
            <span class="item-name" style="color:${r.color}">${esc(tpl.name)}</span>
            <span class="item-rarity-pill" style="color:#fda4af;">${offer.tokenCost} Arena Tokens</span>
          </div>
          <div class="item-stats-line">${esc(offer.note)}</div>
          <div class="item-actions">
            <button type="button" class="btn-primary btn-xs" data-trial-buy="${offer.templateId}" ${canAfford ? '' : 'disabled'}>
              ${canAfford ? `Redeem (${offer.tokenCost} Tokens)` : `Need ${offer.tokenCost} Tokens`}
            </button>
          </div>
        </div>
      </div>`;
  }).join('');

  const trialCardHtml = `
    <div class="pq-card trial-arena-card${trialLocked ? ' is-locked' : ''}">
      <div class="pq-card-head">
        <strong style="color:#fda4af;">${pixelIconHtml('sword_cross', 'px-icon-sm')} Endless Trial Arena (Lv.${TRIAL_MIN_LEVEL}+ Wave Challenge)</strong>
        <div style="display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
          <span class="item-rarity-pill" style="color:#fda4af;">Tokens: <strong>${arenaTokens}</strong></span>
          <span class="item-rarity-pill" style="color:#fde047;">Best Wave: <strong>${bestWave}</strong></span>
        </div>
      </div>
      <div class="item-stats-line">
        Battle escalating solo or party waves (Waves 1–25+) with rotating modifiers and a Boss Wave every 3rd round! Earn Arena Tokens every wave to redeem Mythic rewards below.
      </div>
      <div class="trial-milestones-row">
        <span class="trial-milestone-pill${skinUnlocked ? ' is-done' : ''}">
          ${skinUnlocked ? '✓' : pixelIconHtml('lock', 'px-icon-xs')} Wave ${TRIAL_SKIN_UNLOCK_WAVE}: ${pixelIconHtml('sword_cross', 'px-icon-xs')} Gladiator Damage Skin
        </span>
        <span class="trial-milestone-pill${mountUnlocked ? ' is-done' : ''}">
          ${mountUnlocked ? '✓' : pixelIconHtml('lock', 'px-icon-xs')} Wave ${TRIAL_MOUNT_UNLOCK_WAVE}: ${pixelIconHtml('horse', 'px-icon-xs')} Gilded Arena Charger
        </span>
      </div>
      <div class="trial-mod-list">${trialModChips}</div>
      <div class="item-actions" style="margin-top:8px;">
        ${
          isMultiPartyLeader && !trialLocked
            ? `<button type="button" class="btn-primary" style="height:34px; padding:0 14px; font-size:0.78rem;" id="btn-rc-trial">✓ Ready Check &amp; Enter Trial</button>
               <button type="button" class="btn-secondary btn-xs" id="btn-enter-trial">Launch Now</button>`
            : `<button type="button" class="btn-primary" style="height:34px; padding:0 14px; font-size:0.78rem;" id="btn-enter-trial" ${trialLocked ? 'disabled' : ''}>${trialLocked ? `Requires Lv.${TRIAL_MIN_LEVEL}` : `${pixelIconHtml('sword_cross', 'px-icon-xs')} Enter Endless Trial Arena`}</button>`
        }
        <button type="button" class="btn-secondary btn-xs" id="btn-trial-hiscores">${pixelIconHtml('trophy', 'px-icon-xs')} Trials Hiscores</button>
      </div>
    </div>`;

  const endgameChallengesHtml = `
    <div>
      <div class="quick-slots-head" style="margin-bottom:6px;">
        <h3 class="section-heading" style="margin:0;">Procedural Arcane Rifts (Lv.${RIFT_MIN_LEVEL}+ • Tiers 1–${MAX_RIFT_TIER})</h3>
        <span class="item-rarity-pill" style="color:#f59e0b;">Highest Cleared: Tier ${highestRift} / ${MAX_RIFT_TIER}</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:9px;">${riftCards}</div>
    </div>
    <div>
      <h3 class="section-heading">Endless Trial Arena (Lv.${TRIAL_MIN_LEVEL}+)</h3>
      ${trialCardHtml}
      <div class="quick-slots-head" style="margin:8px 0 6px;">
        <h3 class="section-heading" style="margin:0;">Arena Token Reward Shop</h3>
        <span class="item-rarity-pill" style="color:#fda4af;">Arena Tokens: <strong>${arenaTokens}</strong></span>
      </div>
      <div class="shop-grid">${trialShopHtml}</div>
    </div>`;

  container.innerHTML = `
    ${partyTabBarHtml}
    ${incomingInvitesHtml}
    <div>
      <h3 class="section-heading">Instanced Party Quests (Solo or 1–4 Players)</h3>
      <div style="display:flex; flex-direction:column; gap:9px;">${pqCards}</div>
      ${laterPqCardsHtml}
    </div>
    <div>
      <h3 class="section-heading">Your Party</h3>
      ${xpScaleCard}
      ${partySection}
    </div>
    <div>
      <div class="quick-slots-head" style="margin-bottom:6px;">
        <h3 class="section-heading" style="margin:0;">Lyra’s PQ Commendation Token Shop</h3>
        <span class="item-rarity-pill" style="color:#38bdf8;">Your PQ Tokens: <strong>${ownedPqTokens}</strong></span>
      </div>
      <div class="shop-grid">${pqShopHtml}</div>
      ${laterPqShopHtml}
    </div>
    ${
      isEra1Hero
        ? `<details class="progressive-disclosure-block">
             <summary>Endgame Challenges — Arcane Rifts (Lv.${RIFT_MIN_LEVEL}+) &amp; Endless Trial Arena (Lv.${TRIAL_MIN_LEVEL}+)</summary>
             <div style="display:flex; flex-direction:column; gap:12px; margin-top:8px;">${endgameChallengesHtml}</div>
           </details>`
        : endgameChallengesHtml
    }
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-party-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      partyModalTab = parsePartyModalTab(btn.dataset.partyTab);
      if (partyModalTab === 'raids') ctx.send({ type: 'raid_list' });
      renderPartyAndPq(container, ctx);
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-open-raid-finder]').forEach((btn) => {
    btn.addEventListener('click', () => {
      partyModalTab = 'raids';
      ctx.send({ type: 'raid_list' });
      renderPartyAndPq(container, ctx);
    });
  });

  container.querySelector('#btn-party-ready-check')?.addEventListener('click', () => {
    ctx.send({ type: 'party_ready_check_start', activity: { kind: 'general', label: 'Party Ready Check' } });
  });
  container.querySelector('#btn-rc-trial')?.addEventListener('click', () => {
    ctx.send({ type: 'party_ready_check_start', activity: { kind: 'trial', label: 'Endless Trial Arena' } });
    ctx.onClose();
  });
  container.querySelector('#btn-enter-trial')?.addEventListener('click', () => {
    ctx.send({ type: 'trial_enter' });
    ctx.onClose();
  });
  container.querySelector('#btn-trial-hiscores')?.addEventListener('click', () => {
    ctx.onSetSkillsTab('hiscores');
    ctx.onSelectHiscoresCategory('trials');
    ctx.onOpenModal?.('skills');
  });
  container.querySelectorAll<HTMLButtonElement>('[data-trial-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tplId = btn.dataset.trialBuy;
      if (tplId) ctx.send({ type: 'trial_buy_reward', templateId: tplId });
    });
  });

  container.querySelector('#btn-party-create')?.addEventListener('click', () => ctx.send({ type: 'party_create' }));
  container.querySelector('#btn-party-leave')?.addEventListener('click', () => ctx.send({ type: 'party_leave' }));
  container.querySelectorAll<HTMLButtonElement>('[data-join-party]').forEach((btn) => {
    btn.addEventListener('click', () => ctx.send({ type: 'party_join', partyId: btn.dataset.joinParty! }));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-accept-party]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'party_respond_invite', partyId: btn.dataset.acceptParty!, accept: true })
    );
  });
  container.querySelectorAll<HTMLButtonElement>('[data-decline-party]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'party_respond_invite', partyId: btn.dataset.declineParty!, accept: false })
    );
  });
  container.querySelector<HTMLFormElement>('#party-invite-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = container.querySelector<HTMLInputElement>('#party-invite-input');
    const name = input?.value.trim() ?? '';
    if (!name) return;
    ctx.send({ type: 'party_invite', targetName: name });
    if (input) input.value = '';
  });
  container.querySelectorAll<HTMLButtonElement>('[data-quick-party-invite]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'party_invite', targetName: btn.dataset.quickPartyInvite! })
    );
  });
  container.querySelectorAll<HTMLButtonElement>('[data-party-promote]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'party_promote', memberId: btn.dataset.partyPromote! })
    );
  });
  container.querySelectorAll<HTMLButtonElement>('[data-party-kick]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'party_kick', memberId: btn.dataset.partyKick! })
    );
  });
  container.querySelectorAll<HTMLButtonElement>('[data-rc-rift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier = Number(btn.dataset.rcRift || 1);
      const label = btn.dataset.rcLabel || `Rift Tier ${tier}`;
      ctx.send({ type: 'party_ready_check_start', activity: { kind: 'rift', tier, label } });
      ctx.onClose();
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-enter-rift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier = Number(btn.dataset.enterRift || 1);
      ctx.send({ type: 'rift_enter', tier });
      ctx.onClose();
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-rc-pq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pqId = btn.dataset.rcPq!;
      const label = btn.dataset.rcLabel || 'Party Quest';
      ctx.send({ type: 'party_ready_check_start', activity: { kind: 'pq', pqId, label } });
      ctx.onClose();
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-enter-pq]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'pq_enter', pqId: btn.dataset.enterPq! });
      ctx.onClose();
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-pq-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.send({ type: 'pq_buy_reward', templateId: btn.dataset.pqBuy! });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-pq-claim-milestone]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pqId = btn.dataset.pqClaimPq;
      const milestoneId = btn.dataset.pqClaimMilestone;
      if (pqId && milestoneId) {
        ctx.send({ type: 'pq_claim_milestone', pqId, milestoneId });
      }
    });
  });
}

export function renderGuild(container: HTMLElement, ctx: ModalContext): void {
  const { player, guild, guildDirectory, pendingGuildInvites, nearbyPlayers, serverNow } = ctx;

  if (!guild) {
    const invitesHtml =
      pendingGuildInvites.length > 0
        ? `
          <div class="pq-card" style="border-color:#f59e0b;">
            <div class="pq-card-head">
              <strong style="color:var(--gold-bright);">Pending Guild Invites (${pendingGuildInvites.length})</strong>
            </div>
            <div style="display:flex; flex-direction:column; gap:6px;">
              ${pendingGuildInvites
                .map(
                  (inv) => `
                  <div class="social-row">
                    <div>
                      <strong style="color:${esc(inv.guildColor)};">[${esc(inv.guildTag)}] ${esc(inv.guildName)}</strong>
                      <div class="item-stats-line">Invited by ${esc(inv.inviterName)}</div>
                    </div>
                    <div class="item-actions" style="margin:0;">
                      <button type="button" class="btn-primary btn-xs" data-accept-guild="${inv.guildId}">Join Guild</button>
                      <button type="button" class="btn-secondary btn-xs" data-decline-guild="${inv.guildId}">Decline</button>
                    </div>
                  </div>`
                )
                .join('')}
            </div>
          </div>`
        : '';

    const emblemButtons = GUILD_EMBLEMS.map(
      (e) =>
        `<button type="button" class="guild-pick-btn${modalUiState.guildCreateEmblem === e.id ? ' active' : ''}" data-guild-emblem="${e.id}" title="${esc(e.label)}">${pixelIconHtml(getGuildEmblemPixelIcon(e.id), 'px-icon-sm')}</button>`
    ).join('');
    const colorButtons = GUILD_COLORS.map(
      (c) =>
        `<button type="button" class="guild-color-dot${modalUiState.guildCreateColor === c.hex ? ' active' : ''}" data-guild-color="${c.hex}" style="background:${c.hex};" title="${esc(c.label)}" aria-label="${esc(c.label)}"></button>`
    ).join('');

    const perksPreview = GUILD_PERKS.map(
      (pk) => `
        <div class="guild-perk-pill">
          <span class="guild-perk-lv">Lv.${pk.level}</span>
          <div>
            <strong>${esc(pk.name)}</strong>
            <span>${esc(pk.summary)}</span>
          </div>
        </div>`
    ).join('');

    const directoryHtml =
      guildDirectory.length > 0
        ? guildDirectory
            .map((g) => {
              const emb = pixelIconHtml(getGuildEmblemPixelIcon(g.emblem), 'px-icon-xs');
              return `
                <div class="social-row">
                  <div>
                    <strong style="color:${esc(g.color)};">${emb} [${esc(g.tag)}] ${esc(g.name)}</strong>
                    <div class="item-stats-line">Guild Lv.${g.level} • Leader: ${esc(g.leaderName)}</div>
                  </div>
                  <span class="item-rarity-pill">${g.memberCount}/${g.maxMembers}</span>
                </div>`;
            })
            .join('')
        : '<div style="font-size:0.76rem; color:var(--ink-muted);">No guilds founded on this realm yet — be the first to raise a banner!</div>';

    container.innerHTML = `
      ${invitesHtml}
      <div class="pq-card" style="border-color:var(--gold-bright);">
        <div class="pq-card-head">
          <strong>Found a New Guild</strong>
          <span class="gold-pill">${GUILD_CREATE_COST}g</span>
        </div>
        <div class="item-stats-line">
          Unite adventurers under a shared <strong>[TAG]</strong>, earn Guild Points (GP) from monsters, quests, PQs &amp; Rifts, unlock passive perks, and sound the <strong>Guild Rally Banner</strong>!
        </div>
        <form id="guild-create-form" class="guild-create-form">
          <div class="guild-form-row">
            <input id="guild-name-input" type="text" maxlength="22" placeholder="Guild Name (e.g. Dawnblades)" autocomplete="off" required />
            <input id="guild-tag-input" type="text" maxlength="5" placeholder="TAG" style="max-width:96px; text-transform:uppercase;" autocomplete="off" required />
          </div>
          <div class="guild-picker-row">
            <span class="nearby-quick-label">Emblem:</span>
            <div class="guild-pick-group">${emblemButtons}</div>
          </div>
          <div class="guild-picker-row">
            <span class="nearby-quick-label">Color:</span>
            <div class="guild-pick-group">${colorButtons}</div>
          </div>
          <div class="item-actions" style="margin-top:4px;">
            <button type="submit" class="btn-primary" id="btn-guild-create" style="height:38px; padding:0 16px;" ${player.gold < GUILD_CREATE_COST ? 'disabled' : ''}>
              ${player.gold < GUILD_CREATE_COST ? `Need ${GUILD_CREATE_COST}g (Have ${player.gold}g)` : `Found Guild (${GUILD_CREATE_COST}g)`}
            </button>
          </div>
        </form>
      </div>

      <div>
        <h3 class="section-heading">Guild Level Perks</h3>
        <div class="guild-perks-grid">${perksPreview}</div>
      </div>

      <div>
        <h3 class="section-heading">Realm Guild Directory (${guildDirectory.length})</h3>
        <div style="display:flex; flex-direction:column; gap:6px;">${directoryHtml}</div>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-accept-guild]').forEach((btn) => {
      btn.addEventListener('click', () =>
        ctx.send({ type: 'guild_respond_invite', guildId: btn.dataset.acceptGuild!, accept: true })
      );
    });
    container.querySelectorAll<HTMLButtonElement>('[data-decline-guild]').forEach((btn) => {
      btn.addEventListener('click', () =>
        ctx.send({ type: 'guild_respond_invite', guildId: btn.dataset.declineGuild!, accept: false })
      );
    });
    container.querySelectorAll<HTMLButtonElement>('[data-guild-emblem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalUiState.guildCreateEmblem = btn.dataset.guildEmblem as GuildEmblem;
        container.querySelectorAll('.guild-pick-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-guild-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalUiState.guildCreateColor = btn.dataset.guildColor!;
        container.querySelectorAll('.guild-color-dot').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
    container.querySelector<HTMLFormElement>('#guild-create-form')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const nameVal = container.querySelector<HTMLInputElement>('#guild-name-input')?.value.trim() ?? '';
      const tagVal = container.querySelector<HTMLInputElement>('#guild-tag-input')?.value.trim() ?? '';
      if (!nameVal || !tagVal) return;
      ctx.send({
        type: 'guild_create',
        name: nameVal,
        tag: tagVal,
        emblem: modalUiState.guildCreateEmblem,
        color: modalUiState.guildCreateColor
      });
    });
    return;
  }

  // Player IS in a Guild!
  const emb = pixelIconHtml(getGuildEmblemPixelIcon(guild.emblem), 'px-icon-sm');
  const myEntry = guild.members.find((m) => m.id === player.id);
  const myRank = myEntry?.rank ?? 'member';
  const isLeader = myRank === 'leader';
  const isOfficerOrLeader = myRank === 'leader' || myRank === 'officer';
  const xpPct = Math.max(0, Math.min(100, Math.round((guild.xp / Math.max(1, guild.xpToNext)) * 100)));
  const rallyWaitMs = guild.lastRallyAt ? Math.max(0, GUILD_RALLY_COOLDOWN_MS - (serverNow - guild.lastRallyAt)) : 0;
  const rallyReady = rallyWaitMs <= 0;
  const rallyPower = 10 + guild.level * 2;
  const bonuses = computeGuildBonuses(guild.level);

  const perksHtml = GUILD_PERKS.map((pk) => {
    const unlocked = guild.level >= pk.level;
    return `
      <div class="guild-perk-pill${unlocked ? ' is-unlocked' : ' is-locked'}" title="${esc(`${pk.name} (Guild Lv.${pk.level}): ${pk.summary}`)}">
        <span class="guild-perk-lv">${unlocked ? pixelIconHtml(getGuildGlyphPixelIcon(pk.icon), 'px-icon-xs') : `Lv.${pk.level}`}</span>
        <div>
          <strong>${esc(pk.name)}</strong>
          <span>${esc(pk.summary)}</span>
        </div>
      </div>`;
  }).join('');

  const bannerWaitMs = guild.bannerBuffReadyAt ? Math.max(0, guild.bannerBuffReadyAt - serverNow) : 0;
  const bannerReady = bonuses.unlocksBanner && isOfficerOrLeader && bannerWaitMs <= 0;
  const ms = guild.milestones ?? { monstersSlain: 0, resourcesGathered: 0, questsCompleted: 0, claimedIds: [] };
  const milestonesHtml = GUILD_MILESTONE_DEFS.map((def) => {
    const cur = ms[def.stat] ?? 0;
    const done = ms.claimedIds.includes(def.id) || cur >= def.goal;
    const pct = Math.min(100, Math.round((cur / Math.max(1, def.goal)) * 100));
    return `
      <div class="guild-milestone-row${done ? ' is-done' : ''}">
        <div class="guild-milestone-head">
          <span>${pixelIconHtml(getGuildGlyphPixelIcon(def.icon), 'px-icon-xs')} <strong>${esc(def.label)}</strong></span>
          <span style="color:${done ? '#86efac' : 'var(--gold-bright)'};">${done ? '✓ Claimed' : `${Math.min(cur, def.goal)}/${def.goal} (+${def.guildXpReward} GP)`}</span>
        </div>
        <div class="skill-xp-track" style="margin-top:3px;"><div class="skill-xp-fill" style="width:${pct}%; background:${done ? '#4ade80' : esc(guild.color)};"></div></div>
      </div>`;
  }).join('');

  const sortedMembers = [...guild.members].sort((a, b) => {
    const rankOrder = { leader: 0, officer: 1, member: 2 };
    if (rankOrder[a.rank] !== rankOrder[b.rank]) return rankOrder[a.rank] - rankOrder[b.rank];
    if (a.online !== b.online) return a.online ? -1 : 1;
    return b.contributionXp - a.contributionXp;
  });

  const memberRowsHtml = sortedMembers
    .map((m) => {
      const subName = m.subClass ? SUBCLASS_DEFS[m.subClass]?.name : null;
      const canKick = (isLeader && m.id !== player.id) || (myRank === 'officer' && m.rank === 'member');
      const rankLabel = m.rank === 'leader' ? '★ Leader' : m.rank === 'officer' ? '◆ Officer' : 'Member';
      return `
        <div class="social-roster-row">
          <div class="social-roster-main">
            <div class="social-roster-name">
              <span class="online-dot${m.online ? ' is-online' : ''}" title="${m.online ? 'Online' : 'Offline'}"></span>
              <strong>${esc(m.name)}</strong>
              <span class="rank-pill rank-${m.rank}">${rankLabel}</span>
              <span class="item-rarity-pill">Lv.${m.level} ${esc(subName ?? CLASS_DEFS[m.classId].name)}</span>
            </div>
            <div class="item-stats-line">
              ${m.online ? `Online in ${esc(m.zoneId ?? 'valenhold')}` : 'Offline'} • Contributed <strong>${m.contributionXp} GP</strong>
            </div>
          </div>
          <div class="item-actions" style="margin:0;">
            ${
              isLeader && m.id !== player.id
                ? `<button type="button" class="btn-secondary btn-xs" data-guild-rank="${m.id}:${m.rank === 'officer' ? 'member' : 'officer'}">${
                    m.rank === 'officer' ? 'Demote' : 'Officer'
                  }</button>`
                : ''
            }
            ${canKick ? `<button type="button" class="btn-danger btn-xs" data-guild-kick="${m.id}">Kick</button>` : ''}
          </div>
        </div>`;
    })
    .join('');

  const invitableNearby = nearbyPlayers.filter(
    (p) => p.id !== player.id && !p.guildTag && !guild.members.some((m) => m.id === p.id)
  );

  const inGuildHall = player.zoneId === `guild_hall_${guild.id}`;
  const brazierWaitMs = guild.lastBrazierAt
    ? Math.max(0, GUILD_HALL_BRAZIER_COOLDOWN_MS - (serverNow - guild.lastBrazierAt))
    : 0;
  const brazierReady = inGuildHall && brazierWaitMs <= 0;
  const guildBank = guild.bank ?? [];
  const treasuryGold = guild.treasuryGold ?? 0;
  const weeklyBounties = guild.weeklyBounties?.bounties ?? [];
  const claimableWeeklyCount = weeklyBounties.filter((b) => !b.claimed && b.progress >= b.target).length;
  const unlockedBag = player.inventory.filter((it) => !it.locked);

  const guildSubTabsHtml = `
    <div class="talents-tabs" role="tablist" style="margin:6px 0 8px;">
      <button type="button" class="talents-tab-btn${modalUiState.guildTab === 'overview' ? ' active' : ''}" data-guild-tab="overview">
        Overview
      </button>
      <button type="button" class="talents-tab-btn${modalUiState.guildTab === 'vault' ? ' active' : ''}" data-guild-tab="vault">
        Vault &amp; Hall (${guildBank.length}/${MAX_GUILD_BANK_SIZE})
      </button>
      <button type="button" class="talents-tab-btn${modalUiState.guildTab === 'bounties' ? ' active' : ''}" data-guild-tab="bounties">
        Bounties${claimableWeeklyCount > 0 ? ` <span class="tab-badge-gold">${claimableWeeklyCount}</span>` : ''}
      </button>
    </div>
  `;

  let guildTabBodyHtml = '';
  if (modalUiState.guildTab === 'vault') {
    const vaultItemsHtml =
      guildBank.length === 0
        ? `<div class="social-empty">Guild Vault is empty. Tap any unlocked item from your Bag below to donate it to [${esc(guild.tag)}]!</div>`
        : `<div class="compact-icon-grid">
            ${guildBank
              .map((it) => {
                const r = RARITY_TABLE[it.rarity] ?? RARITY_TABLE.common;
                return `
                  <button type="button" class="compact-icon-tile" data-guild-bank-withdraw="${it.id}" style="border-color:${r.color};" ${isOfficerOrLeader ? '' : 'disabled'} title="${esc(it.name)}${it.quantity > 1 ? ` ×${it.quantity}` : ''}${isOfficerOrLeader ? ' — Click to withdraw' : ' — Officers & Leader withdraw only'}">
                    <img src="${getItemSpriteDataUrl(it.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                    ${it.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${it.upgradeLevel}</span>` : ''}
                    ${it.quantity > 1 ? `<span class="compact-tile-qty">×${it.quantity}</span>` : ''}
                  </button>`;
              })
              .join('')}
          </div>`;

    const bagDonateHtml =
      unlockedBag.length === 0
        ? `<div style="font-size:0.74rem; color:var(--ink-muted);">No unlocked Bag items available to deposit.</div>`
        : `<div class="compact-icon-grid">
            ${unlockedBag
              .map((it) => {
                const r = RARITY_TABLE[it.rarity] ?? RARITY_TABLE.common;
                return `
                  <button type="button" class="compact-icon-tile" data-guild-bank-deposit="${it.id}" style="border-color:${r.color};" title="Deposit ${esc(it.name)}${it.quantity > 1 ? ` ×${it.quantity}` : ''} into Guild Vault">
                    <img src="${getItemSpriteDataUrl(it.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                    ${it.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${it.upgradeLevel}</span>` : ''}
                    ${it.quantity > 1 ? `<span class="compact-tile-qty">×${it.quantity}</span>` : ''}
                  </button>`;
              })
              .join('')}
          </div>`;

    guildTabBodyHtml = `
      <div class="pq-card" style="border-color:${esc(guild.color)}88;">
        <div class="pq-card-head">
          <strong>Private Guild Hall</strong>
          <span class="item-rarity-pill">${inGuildHall ? 'Inside Hall' : 'Instanced Sanctuary'}</span>
        </div>
        <div class="item-stats-line">
          Gather with guildmates around your Hearth Brazier, craft at the Hall Anvil &amp; Campfire, and test rotations on the Guild Sparring Dummy.
        </div>
        <div class="item-actions" style="margin-top:6px; flex-wrap:wrap;">
          ${
            inGuildHall
              ? `<button type="button" class="btn-primary btn-xs" id="btn-guild-brazier" ${brazierReady ? '' : 'disabled'}>
                   ${brazierReady ? `${pixelIconHtml('flame', 'px-icon-xs')} Light Hearth Brazier (+8% XP & +10 Stats)` : `Brazier Ready in ~${Math.ceil(brazierWaitMs / 60_000)}m`}
                 </button>
                 <button type="button" class="btn-secondary btn-xs" id="btn-guild-leave-hall">Return to Valenhold</button>`
              : `<button type="button" class="btn-primary btn-xs" id="btn-guild-enter-hall">${pixelIconHtml('door_enter', 'px-icon-xs')} Enter Guild Hall</button>`
          }
        </div>
      </div>

      <div class="pq-card">
        <div class="pq-card-head">
          <strong>Guild Treasury</strong>
          <span class="gold-pill">${pixelIconHtml('coin', 'px-icon-xs')} ${treasuryGold.toLocaleString()}g</span>
        </div>
        <div class="item-stats-line">Any member may donate gold; Officers &amp; Leader may withdraw treasury funds or construct Hall Upgrades.</div>
        <form id="guild-gold-form" class="social-inline-form" style="margin-top:6px;">
          <input id="guild-gold-input" type="number" min="1" max="10000000" placeholder="Gold amount..." />
          <button type="button" class="btn-primary btn-xs" id="btn-guild-gold-deposit">Deposit</button>
          ${isOfficerOrLeader ? `<button type="button" class="btn-secondary btn-xs" id="btn-guild-gold-withdraw">Withdraw</button>` : ''}
        </form>
      </div>

      <div>
        <h3 class="section-heading">Guild Hall Upgrades (${(guild.hallUpgrades ?? []).length}/${GUILD_HALL_UPGRADES.length})</h3>
        <div style="display:flex; flex-direction:column; gap:6px;">
          ${GUILD_HALL_UPGRADES.map((u) => {
            const built = (guild.hallUpgrades ?? []).includes(u.id);
            const lvlMet = guild.level >= u.minGuildLevel;
            const canBuild = !built && isOfficerOrLeader && lvlMet && treasuryGold >= u.costTreasuryGold;
            return `
              <div class="slayer-unlock-card${built ? ' is-owned' : ''}">
                <div class="slayer-unlock-top">
                  <div>
                    <strong>${esc(u.name)}</strong>
                    <span class="slayer-unlock-badge">Guild Lv.${u.minGuildLevel}+</span>
                  </div>
                  ${
                    built
                      ? `<span class="diary-claimed-tag">Built ✓</span>`
                      : `<button
                           type="button"
                           class="btn-primary btn-xs"
                           data-guild-hall-upgrade="${u.id}"
                           ${canBuild ? '' : 'disabled'}
                           title="${!isOfficerOrLeader ? 'Officers & Leader build Guild Hall upgrades' : !lvlMet ? `Requires Guild Lv.${u.minGuildLevel}` : `Build from Guild Treasury (${u.costTreasuryGold.toLocaleString()}g)`}"
                         >
                           Build (${u.costTreasuryGold.toLocaleString()}g)
                         </button>`
                  }
                </div>
                <div class="item-stats-line">${esc(u.summary)}</div>
              </div>`;
          }).join('')}
        </div>
      </div>

      <div>
        <h3 class="section-heading">Guild Vault (${guildBank.length}/${MAX_GUILD_BANK_SIZE}) ${isOfficerOrLeader ? '— Tap item to withdraw' : '— Officer+ withdraw'}</h3>
        ${vaultItemsHtml}
      </div>

      <div>
        <h3 class="section-heading">Deposit from Your Bag (Tap item to donate)</h3>
        ${bagDonateHtml}
      </div>
    `;
  } else if (modalUiState.guildTab === 'bounties') {
    const weeklyHtml =
      weeklyBounties.length === 0
        ? `<div class="social-empty">Weekly Guild Bounties refresh automatically!</div>`
        : weeklyBounties
            .map((b) => {
              const pct = Math.min(100, Math.round((b.progress / Math.max(1, b.target)) * 100));
              const canClaim = !b.claimed && b.progress >= b.target;
              return `
                <div class="guild-milestone-row${b.claimed ? ' is-done' : ''}">
                  <div class="guild-milestone-head">
                    <span><strong>${esc(b.title)}</strong> <span style="font-size:0.68rem; color:var(--ink-muted);">(${Math.min(b.progress, b.target)}/${b.target})</span></span>
                    <span style="display:flex; align-items:center; gap:6px;">
                      <span style="color:var(--gold-bright); font-size:0.7rem;">+${b.rewardGuildXp} GP • +${b.rewardTreasuryGold}g</span>
                      ${
                        b.claimed
                          ? `<span style="color:#86efac; font-size:0.7rem;">✓ Claimed</span>`
                          : `<button type="button" class="btn-primary btn-xs" data-guild-claim-weekly="${b.id}" ${canClaim ? '' : 'disabled'}>Claim</button>`
                      }
                    </span>
                  </div>
                  <div class="skill-xp-track" style="margin-top:4px;"><div class="skill-xp-fill" style="width:${pct}%; background:${b.claimed ? '#4ade80' : esc(guild.color)};"></div></div>
                </div>`;
            })
            .join('');

    guildTabBodyHtml = `
      <div>
        <h3 class="section-heading">Weekly Guild Bounties (${esc(guild.weeklyBounties?.weekKey ?? 'This Week')})</h3>
        <div class="guild-milestones-list">${weeklyHtml}</div>
      </div>
      <div>
        <h3 class="section-heading">Lifetime Cooperative Milestones</h3>
        <div class="guild-milestones-list">${milestonesHtml}</div>
      </div>
    `;
  } else {
    guildTabBodyHtml = `
      <div>
        <h3 class="section-heading">Guild Perks (Active: ${bonuses.activePerks.length}/${GUILD_PERKS.length})</h3>
        <div class="guild-perks-grid">${perksHtml}</div>
      </div>

      ${
        isOfficerOrLeader && guild.members.length < MAX_GUILD_MEMBERS
          ? `<div class="pq-card">
              <div class="pq-card-head"><strong>Recruit Members</strong></div>
              <form id="guild-invite-form" class="social-inline-form">
                <input id="guild-invite-input" type="text" maxlength="20" placeholder="Invite online player by name..." autocomplete="off" />
                <button type="submit" class="btn-primary btn-xs">Invite</button>
              </form>
              ${
                invitableNearby.length > 0
                  ? `<div class="nearby-quick-row">
                      <span class="nearby-quick-label">Nearby:</span>
                      ${invitableNearby
                        .slice(0, 6)
                        .map(
                          (p) =>
                            `<button type="button" class="btn-secondary btn-xs" data-quick-guild-invite="${esc(p.name)}">+ ${esc(p.name)}</button>`
                        )
                        .join('')}
                    </div>`
                  : ''
              }
            </div>`
          : ''
      }

      <div>
        <h3 class="section-heading">Guild Roster (${guild.members.length}/${MAX_GUILD_MEMBERS})</h3>
        <div class="social-roster-list">${memberRowsHtml}</div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="guild-hero-card" style="border-color:${esc(guild.color)}88;">
      <div class="guild-hero-top">
        <div class="guild-crest-badge" style="border-color:${esc(guild.color)}; color:${esc(guild.color)};">${emb}</div>
        <div class="guild-hero-meta">
          <div class="guild-hero-title">
            <span style="color:${esc(guild.color)}; font-weight:800;">[${esc(guild.tag)}]</span>
            <strong>${esc(guild.name)}</strong>
          </div>
          <div class="item-stats-line">
            Guild Lv.<strong style="color:var(--gold-bright);">${guild.level}</strong>/10 • ${guild.members.length}/${MAX_GUILD_MEMBERS} Members • Treasury <strong style="color:var(--gold-bright);">${treasuryGold.toLocaleString()}g</strong>
          </div>
          <div class="skill-xp-track" style="margin-top:5px;">
            <div class="skill-xp-fill" style="width:${xpPct}%; background:${esc(guild.color)};"></div>
          </div>
          <div class="item-stats-line" style="margin-top:2px;">Guild Points: ${guild.xp} / ${guild.xpToNext} GP</div>
        </div>
      </div>

      <div class="guild-motd-box">
        <div class="item-stats-line" style="color:var(--gold-bright); font-weight:700;">Message of the Day</div>
        <div style="font-size:0.8rem; color:#f4ecdf; margin-top:2px;">${esc(guild.motd)}</div>
        ${
          isOfficerOrLeader
            ? `<form id="guild-motd-form" class="social-inline-form" style="margin-top:6px;">
                <input id="guild-motd-input" type="text" maxlength="140" value="${esc(guild.motd)}" placeholder="Update guild announcement..." autocomplete="off" />
                <button type="submit" class="btn-secondary btn-xs">Save MOTD</button>
              </form>`
            : ''
        }
      </div>

      <div class="item-actions" style="margin-top:8px; flex-wrap:wrap;">
        <button type="button" class="btn-primary btn-xs" id="btn-guild-rally" ${rallyReady ? '' : 'disabled'}>
          ${rallyReady ? `${pixelIconHtml('flag', 'px-icon-xs')} Rally Banner (+${rallyPower} ATK/MAG)` : `Rally (${Math.ceil(rallyWaitMs / 1000)}s)`}
        </button>
        ${
          inGuildHall
            ? `<button type="button" class="btn-primary btn-xs" id="btn-guild-brazier-top" ${brazierReady ? '' : 'disabled'}>
                 ${brazierReady ? `${pixelIconHtml('flame', 'px-icon-xs')} Hearth Brazier` : `Brazier (${Math.ceil(brazierWaitMs / 60_000)}m)`}
               </button>
               <button type="button" class="btn-secondary btn-xs" id="btn-guild-leave-hall-top">Exit Hall</button>`
            : `<button type="button" class="btn-secondary btn-xs" id="btn-guild-enter-hall-top">${pixelIconHtml('door_enter', 'px-icon-xs')} Guild Hall</button>`
        }
        ${
          bonuses.unlocksBanner && isOfficerOrLeader
            ? `<button type="button" class="btn-primary btn-xs" id="btn-guild-sovereign-banner" ${bannerReady ? '' : 'disabled'} title="Grant +10% All XP & +10% Gold to all online guildmates for 10m">
                ${bannerReady ? `${pixelIconHtml('flag', 'px-icon-xs')} Sovereign Banner` : `Sovereign (${Math.ceil(bannerWaitMs / 60_000)}m)`}
              </button>`
            : ''
        }
        <button type="button" class="btn-secondary btn-xs" id="btn-open-guild-chat">Guild Chat</button>
        <button type="button" class="btn-danger btn-xs" id="btn-guild-leave">Leave Guild</button>
      </div>
    </div>

    ${guildSubTabsHtml}
    ${guildTabBodyHtml}
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-guild-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.guildTab = btn.dataset.guildTab as 'overview' | 'vault' | 'bounties';
      renderGuild(container, ctx);
    });
  });

  container.querySelector('#btn-guild-rally')?.addEventListener('click', () => ctx.send({ type: 'guild_rally' }));
  container.querySelector('#btn-guild-sovereign-banner')?.addEventListener('click', () => ctx.send({ type: 'guild_activate_banner' }));
  container.querySelector('#btn-guild-enter-hall')?.addEventListener('click', () => {
    ctx.send({ type: 'guild_enter_hall' });
    ctx.onClose();
  });
  container.querySelector('#btn-guild-enter-hall-top')?.addEventListener('click', () => {
    ctx.send({ type: 'guild_enter_hall' });
    ctx.onClose();
  });
  container.querySelector('#btn-guild-leave-hall')?.addEventListener('click', () => {
    ctx.send({ type: 'guild_leave_hall' });
    ctx.onClose();
  });
  container.querySelector('#btn-guild-leave-hall-top')?.addEventListener('click', () => {
    ctx.send({ type: 'guild_leave_hall' });
    ctx.onClose();
  });
  container.querySelector('#btn-guild-brazier')?.addEventListener('click', () => ctx.send({ type: 'guild_hall_brazier' }));
  container.querySelector('#btn-guild-brazier-top')?.addEventListener('click', () => ctx.send({ type: 'guild_hall_brazier' }));
  container.querySelector('#btn-open-guild-chat')?.addEventListener('click', () => ctx.onOpenModal?.('chat'));
  container.querySelector('#btn-guild-leave')?.addEventListener('click', () => ctx.send({ type: 'guild_leave' }));

  container.querySelector('#btn-guild-gold-deposit')?.addEventListener('click', () => {
    const amt = Math.floor(Number(container.querySelector<HTMLInputElement>('#guild-gold-input')?.value));
    if (amt > 0) ctx.send({ type: 'guild_gold_deposit', amount: amt });
  });
  container.querySelector('#btn-guild-gold-withdraw')?.addEventListener('click', () => {
    const amt = Math.floor(Number(container.querySelector<HTMLInputElement>('#guild-gold-input')?.value));
    if (amt > 0) ctx.send({ type: 'guild_gold_withdraw', amount: amt });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-guild-hall-upgrade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const upgradeId = btn.dataset.guildHallUpgrade as GuildHallUpgradeId | undefined;
      if (upgradeId) ctx.send({ type: 'guild_hall_upgrade', upgradeId });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-guild-bank-deposit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const itemId = btn.dataset.guildBankDeposit;
      if (itemId) ctx.send({ type: 'guild_bank_deposit', itemId });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-guild-bank-withdraw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const itemId = btn.dataset.guildBankWithdraw;
      if (itemId) ctx.send({ type: 'guild_bank_withdraw', itemId });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-guild-claim-weekly]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bountyId = btn.dataset.guildClaimWeekly;
      if (bountyId) ctx.send({ type: 'guild_claim_weekly_bounty', bountyId });
    });
  });

  container.querySelector<HTMLFormElement>('#guild-motd-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const val = container.querySelector<HTMLInputElement>('#guild-motd-input')?.value.trim() ?? '';
    if (val) ctx.send({ type: 'guild_set_motd', motd: val });
  });
  container.querySelector<HTMLFormElement>('#guild-invite-form')?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = container.querySelector<HTMLInputElement>('#guild-invite-input');
    const name = input?.value.trim() ?? '';
    if (!name) return;
    ctx.send({ type: 'guild_invite', targetName: name });
    if (input) input.value = '';
  });
  container.querySelectorAll<HTMLButtonElement>('[data-quick-guild-invite]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'guild_invite', targetName: btn.dataset.quickGuildInvite! })
    );
  });
  container.querySelectorAll<HTMLButtonElement>('[data-guild-rank]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [memberId, rank] = (btn.dataset.guildRank ?? '').split(':');
      if (memberId && (rank === 'officer' || rank === 'member')) {
        ctx.send({ type: 'guild_set_rank', memberId, rank });
      }
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-guild-kick]').forEach((btn) => {
    btn.addEventListener('click', () =>
      ctx.send({ type: 'guild_kick', memberId: btn.dataset.guildKick! })
    );
  });
}


export function renderChat(container: HTMLElement, ctx: ModalContext): void {
  const activeTab = modalUiState.chatModalTab;
  const subTabsHtml = `
    <div class="talents-tabs" role="tablist" style="margin-bottom:8px;">
      <button type="button" class="talents-tab-btn${activeTab === 'chat' ? ' active' : ''}" data-chat-modal-tab="chat" id="tab-chat-feed">
        Chat (${ctx.chatLog.length})
      </button>
      <button type="button" class="talents-tab-btn${activeTab === 'combat' ? ' active' : ''}" data-chat-modal-tab="combat" id="tab-chat-combat-log">
        ${pixelIconHtml('sword_cross', 'px-icon-xs')} Combat Log (${ctx.combatLog.length})
      </button>
    </div>
  `;

  if (activeTab === 'combat') {
    const filter = modalUiState.combatLogFilter;
    const filtered =
      filter === 'all' ? ctx.combatLog : ctx.combatLog.filter((entry) => entry.category === filter);
    const fmtTime = (ts: number): string => {
      const d = new Date(ts);
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      const ss = String(d.getSeconds()).padStart(2, '0');
      return `${hh}:${mm}:${ss}`;
    };
    const catBadge: Record<CombatLogEntry['category'], string> = {
      outgoing: 'OUT',
      incoming: 'IN',
      loot: 'LOOT',
      xp: 'XP'
    };
    const filterDefs: Array<{ id: typeof modalUiState.combatLogFilter; label: string }> = [
      { id: 'all', label: 'All' },
      { id: 'outgoing', label: 'Outgoing' },
      { id: 'incoming', label: 'Incoming' },
      { id: 'loot', label: 'Loot' },
      { id: 'xp', label: 'XP' }
    ];
    const rowsHtml =
      filtered.length === 0
        ? '<div style="color:var(--ink-muted); padding:8px 0;">No combat events logged yet. Attack monsters, loot drops, or train skills to populate your Combat Log!</div>'
        : filtered
            .slice(-80)
            .map(
              (entry) => `
                <div class="combat-log-row is-${entry.category}">
                  <span class="combat-log-time">${fmtTime(entry.timestamp)}</span>
                  <span class="combat-log-tag is-${entry.category}">${catBadge[entry.category]}</span>
                  <span class="combat-log-text" style="color:${entry.color}">${esc(entry.text)}</span>
                </div>`
            )
            .join('');

    container.innerHTML = `
      ${subTabsHtml}
      <div class="combat-log-toolbar">
        <div class="bag-rarity-pills" role="group" aria-label="Combat Log Filter">
          ${filterDefs
            .map(
              (f) =>
                `<button type="button" class="bag-rarity-pill${filter === f.id ? ' active' : ''}" data-combat-filter="${f.id}">${f.label}</button>`
            )
            .join('')}
        </div>
        <button type="button" class="btn-secondary btn-xs" id="btn-clear-combat-log" ${ctx.combatLog.length === 0 ? 'disabled' : ''}>Clear</button>
      </div>
      <div id="combat-log-box" class="chat-log combat-log-list">${rowsHtml}</div>
    `;

    const cbox = container.querySelector('#combat-log-box');
    if (cbox) cbox.scrollTop = cbox.scrollHeight;

    container.querySelectorAll<HTMLButtonElement>('[data-chat-modal-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalUiState.chatModalTab = btn.dataset.chatModalTab === 'combat' ? 'combat' : 'chat';
        renderChat(container, ctx);
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-combat-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.combatFilter as typeof modalUiState.combatLogFilter | undefined;
        if (!next) return;
        modalUiState.combatLogFilter = next;
        renderChat(container, ctx);
      });
    });
    container.querySelector<HTMLButtonElement>('#btn-clear-combat-log')?.addEventListener('click', () => {
      ctx.onClearCombatLog();
    });
    return;
  }

  const lines = ctx.chatLog
    .slice(-50)
    .map((m) => {
      const canonicalSender = (m.senderName ?? m.sender.replace(/^\[[^\]]+\]\s*/, '')).trim();
      const isSelf = Boolean(m.senderId && m.senderId === ctx.player.id) || canonicalSender.toLowerCase() === ctx.player.name.toLowerCase();
      const canModerate = m.channel !== 'system' && !isSelf && canonicalSender.length >= 2;
      const modActionsHtml = canModerate
        ? `<span class="chat-mod-actions"><button type="button" class="chat-mod-btn" data-chat-report-target="${esc(canonicalSender)}" data-chat-report-snippet="${esc(m.text.slice(0, 180))}" title="Report ${esc(canonicalSender)}">Report</button><button type="button" class="chat-mod-btn is-block" data-chat-block-target="${esc(canonicalSender)}" title="Block ${esc(canonicalSender)}">Block</button></span>`
        : '';

      const modBadgeHtml = m.senderIsModerator
        ? `<span class="mod-name-badge" title="Lutik Moderator">${pixelIconHtml('mod_badge', 'px-icon-xs')}</span>`
        : '';

      if (m.channel === 'whisper') {
        const isOutgoing = m.senderId === ctx.player.id;
        const otherName = isOutgoing ? (m.targetName ?? 'Hero') : canonicalSender;
        const label = isOutgoing ? `[To ${otherName}]` : `[From ${m.sender}]`;
        return `<div class="chat-line-row chat-line-whisper"><span class="chat-line-body"><button type="button" class="chat-whisper-reply-btn" data-reply-whisper="${esc(otherName)}" title="Reply with /w ${esc(otherName)}"><strong>${!isOutgoing ? modBadgeHtml : ''}${esc(label)}:</strong></button> ${replaceEmojisWithPixelIcons(esc(m.text))}</span>${modActionsHtml}</div>`;
      }
      const cls =
        m.channel === 'system'
          ? 'chat-line-system'
          : m.channel === 'party'
            ? 'chat-line-party'
            : m.channel === 'guild'
              ? 'chat-line-guild'
              : '';
      const prefix =
        m.channel === 'party'
          ? '[Party] '
          : m.channel === 'guild'
            ? '[Guild] '
            : m.channel === 'system'
              ? '[Realm] '
              : '';
      return `<div class="chat-line-row ${cls}"><span class="chat-line-body"><strong>${prefix}${modBadgeHtml}${esc(m.sender)}:</strong> ${replaceEmojisWithPixelIcons(esc(m.text))}</span>${modActionsHtml}</div>`;
    })
    .join('');

  const emoteTilesHtml = EMOTE_LIST.map((em) => {
    const f0 = getEmoteSpriteDataUrl(em.id, 0);
    const f1 = getEmoteSpriteDataUrl(em.id, 1);
    return `
      <button
        type="button"
        class="chat-emote-tile"
        style="--emote-accent:${em.accentColor};"
        data-chat-emote="${em.id}"
        title="${esc(em.label)} (${esc(em.slashAliases.join(', '))})"
      >
        <span class="chat-emote-frame">
          <img src="${f0}" data-frame-0="${f0}" data-frame-1="${f1}" alt="${esc(em.label)}" class="chat-emote-img" draggable="false" />
        </span>
        <span class="chat-emote-label">${esc(em.label)}</span>
        <span class="chat-emote-cmd">${esc(em.slashAliases[0])}</span>
      </button>`;
  }).join('');

  container.innerHTML = `
    ${subTabsHtml}
    <div id="chat-log-box" class="chat-log">${lines || '<div style="color:var(--ink-muted)">Welcome to Valenhold! Chat across the realm, tap a Pixel Emote below, or type <code>/w HeroName hi</code> to whisper.</div>'}</div>
    <div class="chat-emote-shelf" role="group" aria-label="Pixel Emotes">
      <div class="chat-emote-shelf-head">
        <span>Pixel Emotes</span>
        <span class="chat-emote-shelf-hint">Tap to display above your hero</span>
      </div>
      <div class="chat-emote-grid">${emoteTilesHtml}</div>
    </div>
    <form id="chat-send-form" class="chat-form">
      <select id="chat-channel">
        <option value="global">Global</option>
        ${ctx.player.partyId ? '<option value="party">Party</option>' : ''}
        ${ctx.player.guildId ? '<option value="guild">Guild</option>' : ''}
      </select>
      <input id="chat-input" type="text" maxlength="180" placeholder="Say something... or /wave, /w Name msg" autocomplete="off" />
      <button type="submit" class="btn-secondary">Send</button>
    </form>
  `;

  const box = container.querySelector('#chat-log-box');
  if (box) box.scrollTop = box.scrollHeight;

  container.querySelectorAll<HTMLButtonElement>('[data-chat-modal-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.chatModalTab = btn.dataset.chatModalTab === 'combat' ? 'combat' : 'chat';
      renderChat(container, ctx);
    });
  });

  const input = container.querySelector<HTMLInputElement>('#chat-input');
  if (input && ctx.chatPrefillText) {
    input.value = ctx.chatPrefillText;
    ctx.onClearChatPrefill();
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }

  container.querySelectorAll<HTMLButtonElement>('[data-chat-emote]').forEach((btn) => {
    const img = btn.querySelector<HTMLImageElement>('.chat-emote-img');
    btn.addEventListener('pointerenter', () => {
      if (img?.dataset.frame1) img.src = img.dataset.frame1;
    });
    btn.addEventListener('pointerleave', () => {
      if (img?.dataset.frame0) img.src = img.dataset.frame0;
    });
    btn.addEventListener('click', () => {
      const emoteId = btn.dataset.chatEmote as EmoteId | undefined;
      if (!emoteId) return;
      ctx.send({ type: 'emote', emoteId });
      btn.classList.remove('is-fired');
      void btn.offsetWidth;
      btn.classList.add('is-fired');
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-reply-whisper]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const who = btn.dataset.replyWhisper;
      if (!who || !input) return;
      const prefix = who.includes(' ') ? `/w "${who}" ` : `/w ${who} `;
      input.value = prefix;
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-chat-report-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.chatReportTarget;
      const snippet = btn.dataset.chatReportSnippet ?? '';
      if (target) ctx.onOpenReportModal?.(target, snippet);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-chat-block-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.chatBlockTarget;
      if (!target) return;
      if (ctx.onBlockPlayer) ctx.onBlockPlayer(target);
      else ctx.send({ type: 'player_block', targetName: target });
    });
  });

  const form = container.querySelector<HTMLFormElement>('#chat-send-form');
  form?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    if (!input) return;
    const chan = (container.querySelector<HTMLSelectElement>('#chat-channel')?.value ?? 'global') as
      | 'global'
      | 'party'
      | 'guild';
    const text = input.value.trim();
    if (!text) return;
    ctx.send({ type: 'chat', channel: chan, text });
    input.value = '';
  });
}

export function renderFriends(container: HTMLElement, ctx: ModalContext): void {
  const { player, friends, playerMail, nearbyPlayers, pendingTradeInvites, compactPhone } = ctx;
  const friendNameSet = new Set(friends.map((f) => f.name.toLowerCase()));
  const onlineCount = friends.filter((f) => f.online).length;
  const nearbyOthers = nearbyPlayers.filter((p) => p.id !== player.id);
  const blockedNames = player.blockedNames ?? [];
  const unreadMail = playerMail.filter((m) => !m.claimed).length || (player.unreadPlayerMailCount ?? 0);

  const subTabsHtml = `
    <div class="talents-tabs" role="tablist" style="margin-bottom:8px;">
      <button type="button" class="talents-tab-btn${modalUiState.friendsTab === 'friends' ? ' active' : ''}" data-social-tab="friends" id="tab-social-friends">
        Friends (${onlineCount}/${friends.length})
      </button>
      <button type="button" class="talents-tab-btn${modalUiState.friendsTab === 'mail' ? ' active' : ''}" data-social-tab="mail" id="tab-social-mail">
        Mail${unreadMail > 0 ? ` <span class="tab-badge-gold">${unreadMail}</span>` : ` (${playerMail.length})`}
      </button>
      <button type="button" class="talents-tab-btn${modalUiState.friendsTab === 'blocked' ? ' active' : ''}" data-social-tab="blocked" id="tab-social-blocked">
        Blocked (${blockedNames.length})
      </button>
    </div>
  `;

  if (modalUiState.friendsTab === 'mail') {
    const unlockedBag = player.inventory.filter((it) => !it.locked);
    const inboxHtml =
      playerMail.length === 0
        ? `<div class="social-empty">Your mailbox is empty. Send letters, gold, or gear to online or offline heroes below!</div>`
        : playerMail
            .map((m) => {
              const hasAttachment = (m.gold ?? 0) > 0 || Boolean(m.item);
              const attachBits: string[] = [];
              if (m.gold && m.gold > 0) attachBits.push(`<strong style="color:var(--gold-bright);">+${m.gold.toLocaleString()}g</strong>`);
              if (m.item) {
                const r = RARITY_TABLE[m.item.rarity] ?? RARITY_TABLE.common;
                attachBits.push(`<strong style="color:${r.color};">${esc(m.item.name)}${m.item.quantity > 1 ? ` ×${m.item.quantity}` : ''}</strong>`);
              }
              return `
                <div class="pq-card" style="padding:8px 10px; ${!m.claimed ? 'border-color:rgba(245,197,92,0.55);' : 'opacity:0.85;'}">
                  <div class="pq-card-head" style="margin-bottom:3px;">
                    <span><strong>${esc(m.subject)}</strong> <span style="font-size:0.7rem; color:var(--ink-muted);">from ${esc(m.senderName)}</span></span>
                    <span style="display:flex; gap:5px; align-items:center;">
                      ${
                        !m.claimed
                          ? `<button type="button" class="btn-primary btn-xs" data-mail-claim="${m.id}">${hasAttachment ? 'Claim' : 'Read'}</button>`
                          : `<span style="font-size:0.68rem; color:#86efac;">✓ Read</span>`
                      }
                      <button type="button" class="btn-secondary btn-xs" data-mail-delete="${m.id}" ${!m.claimed && hasAttachment ? 'disabled title="Claim attachment first"' : ''}>✕</button>
                    </span>
                  </div>
                  ${m.body ? `<div style="font-size:0.75rem; color:#f4ecdf; margin-bottom:4px;">${esc(m.body)}</div>` : ''}
                  ${attachBits.length > 0 ? `<div style="font-size:0.72rem; color:var(--ink-muted);">Attached: ${attachBits.join(' • ')}</div>` : ''}
                </div>`;
            })
            .join('');

    container.innerHTML = `
      <div class="friends-panel">
        ${subTabsHtml}
        <div class="friends-section">
          <div class="friends-section-head">
            <span class="friends-section-label">Inbox (${playerMail.length})</span>
            <button type="button" class="btn-secondary btn-xs" id="btn-mail-refresh">Refresh</button>
          </div>
          <div class="social-list">${inboxHtml}</div>
        </div>

        <div class="pq-card" style="margin-top:8px;">
          <div class="pq-card-head">
            <strong>Compose Mail (Offline Delivery)</strong>
            <span class="gold-pill">${PLAYER_MAIL_POSTAGE_FEE}g postage</span>
          </div>
          <form id="player-mail-form" style="display:flex; flex-direction:column; gap:6px; margin-top:6px;">
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <input id="mail-to-input" type="text" maxlength="18" placeholder="Recipient hero name..." value="${esc(modalUiState.mailComposeTo)}" style="flex:1; min-width:120px;" required />
              <input id="mail-subject-input" type="text" maxlength="48" placeholder="Subject..." style="flex:1; min-width:120px;" />
            </div>
            <textarea id="mail-body-input" rows="2" maxlength="240" placeholder="Write a message (delivered even if recipient is offline)..." style="width:100%; padding:6px 8px; border-radius:6px; background:rgba(16,13,10,0.85); border:1px solid rgba(229,190,106,0.3); color:#f4ecdf; font-size:0.76rem; resize:vertical;"></textarea>
            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
              <input id="mail-gold-input" type="number" min="0" max="1000000" placeholder="Attach Gold (0)" style="width:120px;" />
              <select id="mail-item-select" style="flex:1; min-width:140px; padding:5px 7px; border-radius:6px; background:rgba(16,13,10,0.85); border:1px solid rgba(229,190,106,0.3); color:#f4ecdf; font-size:0.74rem;">
                <option value="">No Item Attachment</option>
                ${unlockedBag
                  .map(
                    (it) =>
                      `<option value="${esc(it.id)}">${esc(it.name)}${it.upgradeLevel > 0 ? ` +${it.upgradeLevel}` : ''}${it.quantity > 1 ? ` ×${it.quantity}` : ''}</option>`
                  )
                  .join('')}
              </select>
              <button type="submit" class="btn-primary btn-xs" ${player.gold < PLAYER_MAIL_POSTAGE_FEE ? 'disabled' : ''}>Send Mail (${PLAYER_MAIL_POSTAGE_FEE}g)</button>
            </div>
          </form>
        </div>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-social-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalUiState.friendsTab = btn.dataset.socialTab as 'friends' | 'mail' | 'blocked';
        if (modalUiState.friendsTab === 'mail') ctx.send({ type: 'mail_query' });
        renderFriends(container, ctx);
      });
    });
    container.querySelector('#btn-mail-refresh')?.addEventListener('click', () => ctx.send({ type: 'mail_query' }));
    container.querySelectorAll<HTMLButtonElement>('[data-mail-claim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mailId = btn.dataset.mailClaim;
        if (mailId) ctx.send({ type: 'mail_claim', mailId });
      });
    });
    container.querySelectorAll<HTMLButtonElement>('[data-mail-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mailId = btn.dataset.mailDelete;
        if (mailId) ctx.send({ type: 'mail_delete', mailId });
      });
    });
    container.querySelector<HTMLFormElement>('#player-mail-form')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const to = container.querySelector<HTMLInputElement>('#mail-to-input')?.value.trim() ?? '';
      const subject = container.querySelector<HTMLInputElement>('#mail-subject-input')?.value.trim() ?? '';
      const body = container.querySelector<HTMLTextAreaElement>('#mail-body-input')?.value.trim() ?? '';
      const gold = Math.max(0, Math.floor(Number(container.querySelector<HTMLInputElement>('#mail-gold-input')?.value) || 0));
      const itemId = container.querySelector<HTMLSelectElement>('#mail-item-select')?.value || undefined;
      if (!to) return;
      modalUiState.mailComposeTo = '';
      ctx.send({ type: 'mail_send', recipientName: to, subject, body, gold, itemId });
    });
    return;
  }

  if (modalUiState.friendsTab === 'blocked') {
    const blockedRowsHtml =
      blockedNames.length === 0
        ? `<div class="social-empty">No heroes blocked. Blocked players cannot message, whisper, invite, duel, or mail you.</div>`
        : blockedNames
            .map(
              (name) => `
                <div class="social-row">
                  <div class="social-row-info">
                    <span class="social-dot is-offline"></span>
                    <strong>${esc(name)}</strong>
                  </div>
                  <button type="button" class="btn-secondary btn-xs" data-unblock-name="${esc(name)}">Unblock</button>
                </div>`
            )
            .join('');

    container.innerHTML = `
      <div class="friends-panel">
        ${subTabsHtml}
        <form id="player-block-form" class="friend-add-form">
          <input id="player-block-input" type="text" maxlength="18" placeholder="Block hero by name..." autocomplete="off" />
          <button type="submit" class="btn-danger btn-xs">Block</button>
        </form>
        <div class="friends-section">
          <div class="friends-section-head">
            <span class="friends-section-label">Blocked Heroes (${blockedNames.length}/50)</span>
          </div>
          <div class="social-list">${blockedRowsHtml}</div>
        </div>
      </div>
    `;

    container.querySelectorAll<HTMLButtonElement>('[data-social-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalUiState.friendsTab = btn.dataset.socialTab as 'friends' | 'mail' | 'blocked';
        if (modalUiState.friendsTab === 'mail') ctx.send({ type: 'mail_query' });
        renderFriends(container, ctx);
      });
    });
    container.querySelector<HTMLFormElement>('#player-block-form')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const input = container.querySelector<HTMLInputElement>('#player-block-input');
      const name = input?.value.trim() ?? '';
      if (!name) return;
      ctx.send({ type: 'player_block', targetName: name });
      if (input) input.value = '';
    });
    container.querySelectorAll<HTMLButtonElement>('[data-unblock-name]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const name = btn.dataset.unblockName;
        if (name) ctx.send({ type: 'player_unblock', targetName: name });
      });
    });
    return;
  }

  const pendingTradeHtml =
    pendingTradeInvites.length > 0
      ? `<div class="friends-trade-invites">
          <div class="friends-section-label">Incoming Trade Requests</div>
          ${pendingTradeInvites
            .map((inv) => {
              const cls = CLASS_DEFS[inv.fromClassId];
              return `
                <div class="social-row social-row-trade-invite">
                  <div class="social-row-info">
                    <span class="social-dot is-gold"></span>
                    <div>
                      <strong>${esc(inv.fromName)}</strong>
                      <span class="social-meta">Lv.${inv.fromLevel} ${esc(cls.name)} wants to trade</span>
                    </div>
                  </div>
                  <div class="social-row-actions">
                    <button type="button" class="btn-primary btn-xs" data-trade-accept="${esc(inv.fromPlayerId)}">Accept Trade</button>
                    <button type="button" class="btn-secondary btn-xs" data-trade-decline="${esc(inv.fromPlayerId)}">Decline</button>
                  </div>
                </div>`;
            })
            .join('')}
        </div>`
      : '';

  const nearbyHtml =
    nearbyOthers.length > 0
      ? nearbyOthers
          .map((p) => {
            const cls = CLASS_DEFS[p.classId];
            const sub = p.subClass ? SUBCLASS_DEFS[p.subClass] : null;
            const alreadyFriend = friendNameSet.has(p.name.toLowerCase());
            const tag = p.guildTag
              ? `<span class="social-guild-tag" style="color:${esc(p.guildColor ?? '#f5c85c')}">[${esc(p.guildTag)}]</span> `
              : '';
            return `
              <div class="social-row${compactPhone ? ' is-compact' : ''}">
                <div class="social-row-info">
                  <span class="social-dot is-online"></span>
                  <div>
                    <div class="social-name-line">${tag}<strong>${esc(p.name)}</strong> <span class="social-lvl">Lv.${p.level}</span></div>
                    <div class="social-meta">${esc(sub ? sub.name : cls.name)} • Same Zone</div>
                  </div>
                </div>
                <div class="social-row-actions">
                  <button type="button" class="btn-secondary btn-xs" data-social-inspect-id="${esc(p.id)}">Inspect</button>
                  <button type="button" class="btn-primary btn-xs" data-social-trade-id="${esc(p.id)}">Trade</button>
                  <button type="button" class="btn-secondary btn-xs" data-social-whisper="${esc(p.name)}">${compactPhone ? 'Msg' : 'Whisper'}</button>
                  ${
                    alreadyFriend
                      ? '<span class="social-friend-pill">✓ Friend</span>'
                      : `<button type="button" class="btn-secondary btn-xs" data-social-add-friend="${esc(p.name)}">+Friend</button>`
                  }
                  <button type="button" class="btn-secondary btn-xs" data-social-party="${esc(p.name)}">Party</button>
                </div>
              </div>`;
          })
          .join('')
      : `<div class="social-empty">No other heroes are standing in this zone right now. Tap any hero on the map anytime to Inspect, Trade, or Whisper!</div>`;

  const friendsHtml =
    friends.length > 0
      ? friends
          .map((f) => {
            const cls = f.classId ? CLASS_DEFS[f.classId] : null;
            const sub = f.subClass ? SUBCLASS_DEFS[f.subClass] : null;
            const sameZone = Boolean(f.online && f.zoneId && f.zoneId === player.zoneId);
            const tag = f.guildTag
              ? `<span class="social-guild-tag" style="color:${esc(f.guildColor ?? '#f5c85c')}">[${esc(f.guildTag)}]</span> `
              : '';
            const normFriendZone = f.zoneId ? getParentOverworldZone(f.zoneId) : '';
            const subArea =
              f.online && normFriendZone && !isInteriorZone(f.zoneId)
                ? getZoneSubAreaName(normFriendZone, f.x, f.y)
                : null;
            const meta = f.online
              ? `Lv.${f.level ?? 1} ${esc(sub ? sub.name : cls?.name ?? 'Hero')} • ${esc(f.zoneName ?? 'Valenhold')}${subArea ? ` (${esc(subArea)})` : ''}`
              : 'Offline';
            return `
              <div class="social-row${f.online ? ' is-online-row' : ' is-offline-row'}${compactPhone ? ' is-compact' : ''}">
                <div class="social-row-info">
                  <span class="social-dot ${f.online ? 'is-online' : 'is-offline'}"></span>
                  <div>
                    <div class="social-name-line">${tag}<strong>${esc(f.name)}</strong></div>
                    <div class="social-meta">${meta}</div>
                  </div>
                </div>
                <div class="social-row-actions">
                  ${
                    f.online
                      ? `
                        <button type="button" class="btn-primary btn-xs" data-social-locate-name="${esc(f.name)}" data-social-locate-zone="${esc(f.zoneId ?? '')}" title="Pinpoint ${esc(f.name)} on the World Map">Locate</button>
                        <button type="button" class="btn-secondary btn-xs" data-social-whisper="${esc(f.name)}">${compactPhone ? 'Msg' : 'Whisper'}</button>
                        <button type="button" class="btn-secondary btn-xs" data-social-inspect-name="${esc(f.name)}">Inspect</button>
                        ${sameZone ? `<button type="button" class="btn-primary btn-xs" data-social-trade-name="${esc(f.name)}">Trade</button>` : ''}
                        <button type="button" class="btn-secondary btn-xs" data-social-party="${esc(f.name)}">Party</button>
                      `
                      : ''
                  }
                  <button type="button" class="btn-secondary btn-xs" data-social-mail="${esc(f.name)}">Mail</button>
                  <button type="button" class="btn-danger btn-xs" data-social-remove-friend="${esc(f.name)}" title="Remove Friend">✕</button>
                </div>
              </div>`;
          })
          .join('')
      : `<div class="social-empty">Your Friends list is empty. Add a hero by name above to track when they're online, see their zone, whisper them, or send offline mail!</div>`;

  container.innerHTML = `
    <div class="friends-panel">
      ${subTabsHtml}
      ${pendingTradeHtml}

      <form id="friend-add-form" class="friend-add-form">
        <input id="friend-add-input" type="text" maxlength="18" placeholder="Add friend by hero name..." autocomplete="off" />
        <button type="submit" class="btn-primary btn-xs">+ Add Friend</button>
      </form>

      <div class="friends-section">
        <div class="friends-section-head">
          <span class="friends-section-label">Nearby Heroes (${nearbyOthers.length})</span>
          <span class="friends-tip">Tip: Tap any hero on the map!</span>
        </div>
        <div class="social-list">${nearbyHtml}</div>
      </div>

      <div class="friends-section">
        <div class="friends-section-head">
          <span class="friends-section-label">Friends Roster</span>
          <span class="friends-online-pill">${onlineCount} Online / ${friends.length}</span>
        </div>
        <div class="social-list">${friendsHtml}</div>
      </div>
    </div>
  `;

  container.querySelectorAll<HTMLButtonElement>('[data-social-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalUiState.friendsTab = btn.dataset.socialTab as 'friends' | 'mail' | 'blocked';
      if (modalUiState.friendsTab === 'mail') ctx.send({ type: 'mail_query' });
      renderFriends(container, ctx);
    });
  });

  const addForm = container.querySelector<HTMLFormElement>('#friend-add-form');
  addForm?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = container.querySelector<HTMLInputElement>('#friend-add-input');
    const name = input?.value.trim() ?? '';
    if (!name) return;
    ctx.send({ type: 'friend_add', targetName: name });
    if (input) input.value = '';
  });

  container.querySelectorAll<HTMLButtonElement>('[data-trade-accept]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fromPlayerId = btn.dataset.tradeAccept;
      if (fromPlayerId) ctx.send({ type: 'trade_respond', fromPlayerId, accept: true });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-trade-decline]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fromPlayerId = btn.dataset.tradeDecline;
      if (fromPlayerId) ctx.send({ type: 'trade_respond', fromPlayerId, accept: false });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-inspect-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.socialInspectId;
      if (targetId) ctx.send({ type: 'inspect_player', targetId });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-inspect-name]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialInspectName;
      if (targetName) ctx.send({ type: 'inspect_player', targetName });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-trade-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPlayerId = btn.dataset.socialTradeId;
      if (targetPlayerId) ctx.send({ type: 'trade_request', targetPlayerId });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-trade-name]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialTradeName;
      if (targetName) ctx.send({ type: 'trade_request', targetName });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-locate-name]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialLocateName;
      const targetZone = btn.dataset.socialLocateZone || null;
      if (!targetName) return;
      locateFriendOnWorldMap(targetName, targetZone);
      ctx.onOpenModal?.('world_map');
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-whisper]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialWhisper;
      if (targetName) ctx.onStartWhisper(targetName);
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-mail]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialMail;
      if (!targetName) return;
      modalUiState.mailComposeTo = targetName;
      modalUiState.friendsTab = 'mail';
      ctx.send({ type: 'mail_query' });
      renderFriends(container, ctx);
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-add-friend]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialAddFriend;
      if (targetName) ctx.send({ type: 'friend_add', targetName });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-remove-friend]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialRemoveFriend;
      if (targetName) ctx.send({ type: 'friend_remove', targetName });
    });
  });
  container.querySelectorAll<HTMLButtonElement>('[data-social-party]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetName = btn.dataset.socialParty;
      if (targetName) ctx.send({ type: 'party_invite', targetName });
    });
  });
}

export function renderInspect(container: HTMLElement, ctx: ModalContext): void {
  const snap = ctx.inspectedPlayer;
  if (!snap) {
    container.innerHTML = `<div class="social-empty">Tap any hero on the map or inside the Friends roster to inspect their equipment, stats, and progression!</div>`;
    return;
  }

  const cls = CLASS_DEFS[snap.classId];
  const sub = snap.subClass ? SUBCLASS_DEFS[snap.subClass] : null;
  const third = snap.thirdJob ? THIRD_JOB_DEFS[snap.thirdJob] : null;
  const jobAccentColor = third ? third.color : sub ? sub.color : (snap.jobTier ?? 0) === 0 ? '#d6cbb5' : cls.accentColor;
  const isSelf = snap.id === ctx.player.id;
  const isFriend = ctx.friends.some((f) => f.name.toLowerCase() === snap.name.toLowerCase());
  const sameZone = snap.zoneId === ctx.player.zoneId;
  const petDef = snap.activePetId ? PET_DEFS[snap.activePetId] : null;
  const mountDef = snap.activeMountId ? MOUNT_DEFS[snap.activeMountId] : null;
  const allSlots: EquipSlot[] = [...LEFT_EQUIP_SLOTS, ...RIGHT_EQUIP_SLOTS];

  const petBadgeHtml = petDef
    ? `<span class="inspect-pet-pill">
         <img src="${getPetSpriteDataUrl(petDef.id)}" alt="" class="inspect-pet-sprite" draggable="false" />
         ${esc(petDef.name)}
       </span>`
    : '';

  const mountBadgeHtml = mountDef
    ? `<span class="inspect-pet-pill" style="border-color:${mountDef.accentColor}77; color:${mountDef.accentColor};">
         <img src="${getMountSpriteDataUrl(mountDef.id)}" alt="" class="inspect-pet-sprite" draggable="false" />
         ${esc(mountDef.name)} (+${Math.round(mountDef.speedBonus * 100)}%)
       </span>`
    : '';

  const guildBadgeHtml = snap.guildTag
    ? `<span class="inspect-guild-pill" style="border-color:${esc(snap.guildColor ?? '#f5c85c')}88; color:${esc(snap.guildColor ?? '#f5c85c')}">[${esc(snap.guildTag)}] ${esc(snap.guildName ?? '')}</span>`
    : '';

  const inValenholdDuelReady = ctx.player.zoneId === 'valenhold' && snap.zoneId === 'valenhold';
  const titleBadgeHtml = snap.titleLabel
    ? `<span class="inspect-guild-pill" style="border-color:rgba(250,204,21,0.55); color:#fde68a;">«${esc(snap.titleLabel)}»</span>`
    : '';
  const isBlocked = (ctx.player.blockedNames ?? []).some((n) => n.toLowerCase() === snap.name.toLowerCase());
  const actionsHtml = !isSelf
    ? `<div class="inspect-actions-bar">
         <button type="button" class="btn-primary btn-xs" id="btn-inspect-trade" ${sameZone ? '' : 'disabled title="Must be in the same zone to trade"'}>Trade</button>
         <button type="button" class="btn-secondary btn-xs" id="btn-inspect-duel" ${inValenholdDuelReady ? 'title="Challenge to a 1v1 Valenhold duel with selected rules"' : 'disabled title="Both heroes must be in Valenhold Haven to duel"'}>${pixelIconHtml('sword_cross', 'px-icon-xs')} Duel</button>
         <button type="button" class="btn-secondary btn-xs" id="btn-inspect-whisper">Whisper</button>
         <button type="button" class="btn-secondary btn-xs" id="btn-inspect-friend">${isFriend ? '✓ Friend' : '+ Friend'}</button>
         <button type="button" class="btn-secondary btn-xs" id="btn-inspect-party">Party Invite</button>
         <button type="button" class="btn-danger btn-xs" id="btn-inspect-block">${isBlocked ? 'Unblock' : 'Block'}</button>
       </div>
       ${
         inValenholdDuelReady
           ? `<div class="duel-rules-bar" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:5px; padding:5px 7px; border-radius:6px; background:rgba(16,13,10,0.55); border:1px solid rgba(229,190,106,0.22); font-size:0.68rem;">
                <span style="color:var(--gold-bright); font-weight:700;">Duel Rules:</span>
                <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="chk-duel-nopot" ${modalUiState.duelRuleNoPotions ? 'checked' : ''} /> No Potions</label>
                <label style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;"><input type="checkbox" id="chk-duel-eq" ${modalUiState.duelRuleEqualized ? 'checked' : ''} /> Equalized</label>
                <label style="display:inline-flex; align-items:center; gap:4px;">Wager: <input type="number" id="inp-duel-wager" min="0" max="500000" placeholder="0g" value="${esc(modalUiState.duelRuleWager)}" style="width:66px; padding:2px 5px; font-size:0.68rem;" /></label>
              </div>`
           : ''
       }`
    : '';

  let gearSectionHtml = '';
  if (ctx.compactPhone) {
    const gridHtml = allSlots
      .map((slot) => {
        const item = snap.equipment[slot];
        const selected = modalUiState.inspectedTargetEquipSlot === slot && modalUiState.activeEquipTooltipOwner === 'inspect';
        const rColor = item ? RARITY_TABLE[item.rarity].color : '#5a4a3a';
        const baseBorder = `${rColor}99`;
        return `
          <button type="button" class="compact-slot-tile${selected ? ' is-selected' : ''}${item ? '' : ' is-empty'}" data-inspect-target-slot="${slot}" data-base-border-color="${baseBorder}" style="border-color:${selected ? '#facc15' : baseBorder}">
            ${
              item
                ? renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, compact: true })
                : `<div class="item-icon-tile item-icon-tile-sm is-ghost"><img src="${getItemSpriteDataUrl(SLOT_PLACEHOLDER_ICONS[slot])}" alt="" class="item-sprite-img" draggable="false" /></div>`
            }
            <span class="compact-slot-tag">${SHORT_SLOT_TAGS[slot]}</span>
          </button>`;
      })
      .join('');

    gearSectionHtml = `
      <div class="friends-section-label">Worn Equipment <span class="friends-tip">(Tap slot to compare)</span></div>
      <div class="compact-equip-grid">${gridHtml}</div>
    `;
  } else {
    if (modalUiState.activeEquipTooltipOwner === 'inspect') {
      dismissEquipTooltip('inspect');
    }
    const cards = allSlots
      .map((slot) => {
        const item = snap.equipment[slot];
        if (!item) {
          return `
            <div class="inspect-gear-card is-empty">
              <div class="item-icon-tile item-icon-tile-sm is-ghost">
                <img src="${getItemSpriteDataUrl(SLOT_PLACEHOLDER_ICONS[slot])}" alt="" class="item-sprite-img" draggable="false" />
              </div>
              <div class="inspect-gear-meta">
                <div class="inspect-gear-slot">${SLOT_LABELS[slot]}</div>
                <div class="social-meta">Empty</div>
              </div>
            </div>`;
        }
        const eff = getEffectiveItemStats(item);
        const r = RARITY_TABLE[item.rarity];
        return `
          <div class="inspect-gear-card" style="border-color:${r.color}77">
            ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, compact: true })}
            <div class="inspect-gear-meta">
              <div class="inspect-gear-slot">${SLOT_LABELS[slot]}${item.scrollSuccesses ? ` • +${item.scrollSuccesses} Scroll` : ''}</div>
              <strong style="color:${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</strong>
              <div class="inspect-item-stats">${esc(formatStats(eff))}</div>
              ${!isSelf ? renderEquipCompareHtml(ctx.player, eff, slot, true) : ''}
            </div>
          </div>`;
      })
      .join('');

    gearSectionHtml = `
      <div class="friends-section-label">Worn Equipment ${!isSelf ? '<span class="friends-tip">(Compared vs your worn gear)</span>' : ''}</div>
      <div class="inspect-gear-grid">${cards}</div>
    `;
  }

  container.innerHTML = `
    <div class="inspect-panel">
      <div class="inspect-hero-header">
        <div class="inspect-doll-box">
          <canvas id="inspect-paperdoll-canvas" width="92" height="100"></canvas>
        </div>
        <div class="inspect-hero-identity">
          <div class="inspect-name-row">
            ${snap.isModerator ? `<span class="mod-name-badge" title="Lutik Moderator">${pixelIconHtml('mod_badge', 'px-icon-xs')}</span>` : ''}
            <strong>${esc(snap.name)}</strong>
            ${snap.isModerator ? '<span class="mod-pill" title="Lutik Moderator">MOD</span>' : ''}
            <span class="lvl-tag">Lv.${snap.level}</span>
            <span class="inspect-class-pill" style="border-color:${jobAccentColor}; color:${jobAccentColor}">
              ${third ? `${esc(third.crestGlyph)} ` : ''}${esc(getPlayerJobDisplayName(snap))}
            </span>
          </div>
          <div class="inspect-badges-row">
            <span class="inspect-zone-pill">${pixelIconHtml('pin', 'px-icon-xs')} ${esc(snap.zoneName)}</span>
            ${titleBadgeHtml}
            ${guildBadgeHtml}
            ${petBadgeHtml}
            ${mountBadgeHtml}
          </div>
          ${actionsHtml}
        </div>
      </div>

      <div class="inspect-stats-grid">
        <div class="inspect-stat"><span>HP</span><strong>${snap.maxHp}</strong></div>
        <div class="inspect-stat"><span>MP</span><strong>${snap.maxMp}</strong></div>
        <div class="inspect-stat"><span>ATK</span><strong>${snap.attack}</strong></div>
        <div class="inspect-stat"><span>MAG</span><strong>${snap.magic}</strong></div>
        <div class="inspect-stat"><span>DEF</span><strong>${snap.defense}</strong></div>
        <div class="inspect-stat"><span>CRIT</span><strong>${snap.critChance}%</strong></div>
        <div class="inspect-stat"><span>Quest Pts</span><strong>${snap.questPoints} QP</strong></div>
        <div class="inspect-stat"><span>Slayer</span><strong>Lv.${snap.slayerLevel}</strong></div>
        <div class="inspect-stat"><span>Best Rift</span><strong>${snap.highestRiftTier > 0 ? `T${snap.highestRiftTier}` : '—'}</strong></div>
        <div class="inspect-stat"><span>Duels</span><strong>${snap.duelWins ?? 0}W-${snap.duelLosses ?? 0}L</strong></div>
      </div>

      ${gearSectionHtml}
    </div>
  `;

  // Draw live pixel paper-doll of the inspected hero
  const canvas = container.querySelector<HTMLCanvasElement>('#inspect-paperdoll-canvas');
  if (canvas) {
    const c2d = canvas.getContext('2d');
    if (c2d) {
      const w = canvas.width;
      const h = canvas.height;
      c2d.clearRect(0, 0, w, h);
      const auraColor =
        snap.weaponUpgrade >= 8
          ? 'rgba(255, 213, 79, 0.34)'
          : snap.weaponUpgrade >= 5
            ? 'rgba(111, 214, 255, 0.28)'
            : 'rgba(229, 190, 106, 0.18)';
      const aura = c2d.createRadialGradient(w * 0.5, h * 0.5, 6, w * 0.5, h * 0.5, w * 0.46);
      aura.addColorStop(0, auraColor);
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      c2d.fillStyle = aura;
      c2d.fillRect(0, 0, w, h);
      c2d.fillStyle = 'rgba(0,0,0,0.44)';
      c2d.beginPath();
      c2d.ellipse(w * 0.5, h * 0.87, w * 0.32, h * 0.085, 0, 0, Math.PI * 2);
      c2d.fill();
      const appearance = snap.equipped ?? equipmentMapToAppearance(snap.equipment);
      const sprite = getCharacterSprite(snap.classId, 'idle', appearance, snap.cosmetics);
      const drawSize = Math.round(w * 0.78);
      c2d.imageSmoothingEnabled = false;
      c2d.drawImage(sprite, Math.round((w - drawSize) / 2), Math.round(h * 0.86 - drawSize + 4), drawSize, drawSize);
    }
  }

  const chkNoPot = container.querySelector<HTMLInputElement>('#chk-duel-nopot');
  chkNoPot?.addEventListener('change', () => {
    modalUiState.duelRuleNoPotions = chkNoPot.checked;
  });
  const chkEq = container.querySelector<HTMLInputElement>('#chk-duel-eq');
  chkEq?.addEventListener('change', () => {
    modalUiState.duelRuleEqualized = chkEq.checked;
  });
  const inpWager = container.querySelector<HTMLInputElement>('#inp-duel-wager');
  inpWager?.addEventListener('input', () => {
    modalUiState.duelRuleWager = inpWager.value;
  });

  container.querySelector<HTMLButtonElement>('#btn-inspect-trade')?.addEventListener('click', () => {
    dismissEquipTooltip('inspect');
    ctx.send({ type: 'trade_request', targetPlayerId: snap.id });
  });
  container.querySelector<HTMLButtonElement>('#btn-inspect-duel')?.addEventListener('click', () => {
    dismissEquipTooltip('inspect');
    const wagerGold = Math.max(0, Math.floor(Number(inpWager?.value ?? modalUiState.duelRuleWager) || 0));
    const rules: DuelRules | undefined =
      modalUiState.duelRuleNoPotions || modalUiState.duelRuleEqualized || wagerGold > 0
        ? {
            noPotions: modalUiState.duelRuleNoPotions,
            equalized: modalUiState.duelRuleEqualized,
            wagerGold
          }
        : undefined;
    ctx.send({ type: 'duel_request', targetPlayerId: snap.id, rules });
    ctx.onClose();
  });
  container.querySelector<HTMLButtonElement>('#btn-inspect-block')?.addEventListener('click', () => {
    if (isBlocked) {
      ctx.send({ type: 'player_unblock', targetName: snap.name });
    } else {
      ctx.send({ type: 'player_block', targetName: snap.name });
    }
  });
  container.querySelector<HTMLButtonElement>('#btn-inspect-whisper')?.addEventListener('click', () => {
    dismissEquipTooltip('inspect');
    ctx.onStartWhisper(snap.name);
  });
  container.querySelector<HTMLButtonElement>('#btn-inspect-friend')?.addEventListener('click', () => {
    if (isFriend) {
      ctx.send({ type: 'friend_remove', targetName: snap.name });
    } else {
      ctx.send({ type: 'friend_add', targetName: snap.name });
    }
  });
  container.querySelector<HTMLButtonElement>('#btn-inspect-party')?.addEventListener('click', () => {
    ctx.send({ type: 'party_invite', targetName: snap.name });
  });

  const openTargetSlotTooltip = (slot: EquipSlot, anchorEl: HTMLElement): void => {
    const selItem = snap.equipment[slot];
    const borderColor = selItem ? RARITY_TABLE[selItem.rarity].color : '#7a6852';
    const html = selItem
      ? (() => {
          const eff = getEffectiveItemStats(selItem);
          const r = RARITY_TABLE[selItem.rarity];
          return `
            <div class="equip-tip-top">
              <div class="equip-tip-icon" style="border-color:${r.color}99;">
                <img src="${getItemSpriteDataUrl(selItem.templateId)}" alt="" class="item-sprite-img" draggable="false" />
                ${renderItemClassCornerPip(selItem, ctx.player.classId)}
                ${selItem.upgradeLevel > 0 ? `<span class="compact-tile-upg">+${selItem.upgradeLevel}</span>` : ''}
              </div>
              <div class="equip-tip-meta">
                <div class="equip-tip-head">
                  <strong class="equip-tip-title" style="color:${r.color}">${esc(selItem.name)}${selItem.upgradeLevel > 0 ? ` +${selItem.upgradeLevel}` : ''}</strong>
                  <button type="button" class="compact-inspector-close" data-close-equip-inspect="1" aria-label="Close">✕</button>
                </div>
                <div class="equip-tip-sub">
                  <span class="item-rarity-pill" style="color:${r.color}">${r.label}</span>
                  ${renderItemClassBadge(selItem, ctx.player)}
                  <span class="equip-slot-tag">${SLOT_LABELS[slot]}</span>
                  ${selItem.scrollSuccesses ? `<span class="scroll-slot-pill">+${selItem.scrollSuccesses} Scroll</span>` : ''}
                </div>
              </div>
            </div>
            <div class="equip-tip-stats">${esc(formatStats(eff))}</div>
            ${!isSelf ? renderEquipCompareHtml(ctx.player, eff, slot, true) : ''}`;
        })()
      : `
        <div class="equip-tip-head">
          <strong class="equip-tip-title" style="color:var(--ink-muted)">${SLOT_LABELS[slot]} — Empty</strong>
          <button type="button" class="compact-inspector-close" data-close-equip-inspect="1" aria-label="Close">✕</button>
        </div>
        <div class="equip-tip-stats" style="color:var(--ink-muted)">No ${SLOT_LABELS[slot].toLowerCase()} equipped.</div>`;

    mountEquipTooltip('inspect', anchorEl, html, borderColor, 'vertical', (tipEl) => {
      tipEl.querySelector<HTMLButtonElement>('[data-close-equip-inspect]')?.addEventListener('click', () => {
        dismissEquipTooltip('inspect');
      });
    });
    bindEquipTooltipScrollDismiss(container, 'inspect');
  };

  container.querySelectorAll<HTMLButtonElement>('[data-inspect-target-slot]').forEach((btn) => {
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const slot = btn.dataset.inspectTargetSlot as EquipSlot | undefined;
      if (!slot) return;
      if (modalUiState.inspectedTargetEquipSlot === slot && modalUiState.activeEquipTooltipOwner === 'inspect') {
        dismissEquipTooltip('inspect');
        return;
      }
      container.querySelectorAll<HTMLButtonElement>('[data-inspect-target-slot]').forEach((other) => {
        const isThis = other === btn;
        other.classList.toggle('is-selected', isThis);
        other.style.borderColor = isThis ? '#facc15' : (other.dataset.baseBorderColor ?? '#5a4a3a99');
      });
      modalUiState.inspectedTargetEquipSlot = slot;
      openTargetSlotTooltip(slot, btn);
    });
  });

  if (ctx.compactPhone && modalUiState.inspectedTargetEquipSlot && modalUiState.activeEquipTooltipOwner === 'inspect') {
    const activeBtn = container.querySelector<HTMLButtonElement>(
      `[data-inspect-target-slot="${modalUiState.inspectedTargetEquipSlot}"]`
    );
    if (activeBtn) {
      openTargetSlotTooltip(modalUiState.inspectedTargetEquipSlot, activeBtn);
    } else {
      dismissEquipTooltip('inspect');
    }
  }
}

export function renderTrade(container: HTMLElement, ctx: ModalContext): void {
  const trade = ctx.activeTrade;
  if (!trade) {
    container.innerHTML = `<div class="social-empty">No active trade session right now. Tap a nearby hero or open Friends to send a Trade request!</div>`;
    return;
  }

  const { player, compactPhone } = ctx;
  const bothLocked = trade.self.locked && trade.partner.locked;
  const offeredIdSet = new Set(trade.self.items.map((it) => it.id));

  const statusPillHtml = bothLocked
    ? trade.self.confirmed
      ? `<div class="trade-banner is-ready">✓ You confirmed! Waiting for <strong>${esc(trade.partner.name)}</strong> to Final Confirm…</div>`
      : `<div class="trade-banner is-ready">${pixelIconHtml('lock', 'px-icon-xs')} Both offers locked! Verify items &amp; gold carefully, then tap <strong>Final Confirm Trade</strong>.</div>`
    : `<div class="trade-banner">Step 1: Add items or Gold below &amp; press <strong>Lock Offer</strong>. <span class="trade-safe-note">Any edit resets both locks.</span></div>`;

  const renderSideStatus = (locked: boolean, confirmed: boolean): string => {
    if (confirmed) return `<span class="trade-state-pill is-confirmed">✓ Confirmed</span>`;
    if (locked) return `<span class="trade-state-pill is-locked">${pixelIconHtml('lock', 'px-icon-xs')} Locked</span>`;
    return `<span class="trade-state-pill">Editing…</span>`;
  };

  const myOfferedHtml =
    trade.self.items.length > 0
      ? trade.self.items
          .map((item) => {
            const r = RARITY_TABLE[item.rarity];
            return `
              <div class="trade-offer-item" style="border-color:${r.color}77">
                ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
                <div class="trade-offer-item-meta">
                  <div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap;">
                    <strong style="color:${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</strong>
                    ${renderItemClassBadge(item, player, { mini: true })}
                  </div>
                  ${item.quantity > 1 ? `<span class="social-meta">Qty ×${item.quantity}</span>` : ''}
                </div>
                <button type="button" class="trade-remove-btn" data-trade-toggle-item="${esc(item.id)}" title="Remove from offer">✕</button>
              </div>`;
          })
          .join('')
      : `<div class="trade-empty-slot">No items offered yet</div>`;

  const partnerOfferedHtml =
    trade.partner.items.length > 0
      ? trade.partner.items
          .map((item) => {
            const r = RARITY_TABLE[item.rarity];
            const eff = item.kind === 'equipment' ? getEffectiveItemStats(item) : undefined;
            const compareHtml =
              item.kind === 'equipment' && item.slot
                ? renderEquipCompareHtml(player, eff, item.slot, true)
                : '';
            return `
              <div class="trade-offer-item is-partner-item" style="border-color:${r.color}88">
                ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
                <div class="trade-offer-item-meta">
                  <div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap;">
                    <strong style="color:${r.color}">${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''}</strong>
                    ${renderItemClassBadge(item, player, { mini: true })}
                  </div>
                  <div class="social-meta">${item.kind === 'equipment' && eff ? esc(formatStats(eff)) : item.quantity > 1 ? `Qty ×${item.quantity}` : esc(ITEM_TEMPLATES[item.templateId]?.description ?? '')}</div>
                  ${compareHtml}
                </div>
              </div>`;
          })
          .join('')
      : `<div class="trade-empty-slot">Partner has not added items yet</div>`;

  const bagPickerHtml =
    player.inventory.length > 0
      ? player.inventory
          .map((item) => {
            const inTrade = offeredIdSet.has(item.id);
            const isLockedItem = Boolean(item.locked);
            const r = RARITY_TABLE[item.rarity];
            const clsMeta = getItemClassBadgeMeta(item);
            return `
              <button
                type="button"
                class="trade-bag-tile${inTrade ? ' is-in-trade' : ''}${isLockedItem ? ' is-locked-item' : ''}"
                data-trade-toggle-item="${esc(item.id)}"
                ${isLockedItem ? 'disabled title="Item is locked in Bag — unlock it before trading"' : `title="${esc(item.name)}${item.upgradeLevel > 0 ? ` +${item.upgradeLevel}` : ''} • ${esc(clsMeta.label)}"`}
                style="border-color:${inTrade ? '#4ade80' : `${r.color}88`}"
              >
                ${renderItemIconTile(item.templateId, item.rarity, { upgradeLevel: item.upgradeLevel, quantity: item.quantity, compact: true, viewerClassId: player.classId })}
                ${inTrade ? '<span class="trade-tile-badge is-in">✓</span>' : ''}
                ${isLockedItem ? `<span class="trade-tile-badge is-lock">${pixelIconHtml('lock', 'px-icon-xs')}</span>` : ''}
              </button>`;
          })
          .join('')
      : `<div class="trade-empty-slot">Your backpack is empty.</div>`;

  container.innerHTML = `
    <div class="trade-panel${compactPhone ? ' is-compact' : ''}">
      ${statusPillHtml}

      <div class="trade-columns">
        <div class="trade-pane${trade.self.locked ? ' is-locked-pane' : ''}">
          <div class="trade-pane-head">
            <div>
              <strong>Your Offer</strong>
              <span class="social-meta">(${trade.self.items.length}/8)</span>
            </div>
            ${renderSideStatus(trade.self.locked, trade.self.confirmed)}
          </div>
          <div class="trade-gold-box">
            <form id="trade-gold-form" class="trade-gold-form">
              <label for="trade-gold-input" class="trade-gold-label">Gold:</label>
              <input id="trade-gold-input" type="number" min="0" max="${player.gold}" value="${trade.self.gold}" />
              <button type="submit" class="btn-secondary btn-xs">Set</button>
            </form>
            <div class="trade-gold-chips">
              <button type="button" class="trade-chip-btn" data-trade-gold-add="10">+10g</button>
              <button type="button" class="trade-chip-btn" data-trade-gold-add="50">+50g</button>
              <button type="button" class="trade-chip-btn" data-trade-gold-add="250">+250g</button>
              <button type="button" class="trade-chip-btn" data-trade-gold-set="0">0g</button>
              <span class="trade-gold-have">Bag: ${player.gold}g</span>
            </div>
          </div>
          <div class="trade-offer-list">${myOfferedHtml}</div>
        </div>

        <div class="trade-pane${trade.partner.locked ? ' is-locked-pane' : ''}">
          <div class="trade-pane-head">
            <div>
              <strong>${esc(trade.partner.name)}</strong>
              <span class="social-meta">Lv.${trade.partner.level} (${trade.partner.items.length}/8)</span>
            </div>
            ${renderSideStatus(trade.partner.locked, trade.partner.confirmed)}
          </div>
          <div class="trade-partner-gold">
            <span>Partner Gold:</span>
            <strong class="gold-pill">${trade.partner.gold}g</strong>
          </div>
          <div class="trade-offer-list">${partnerOfferedHtml}</div>
        </div>
      </div>

      <div class="trade-bag-section">
        <div class="friends-section-head">
          <span class="friends-section-label">Tap Backpack Items to Offer (${player.inventory.length}/${MAX_INVENTORY_SIZE})</span>
          <span class="friends-tip">${pixelIconHtml('lock', 'px-icon-xs')} Locked items stay protected</span>
        </div>
        <div class="trade-bag-grid">${bagPickerHtml}</div>
      </div>

      <div class="trade-footer-actions">
        <button type="button" id="btn-trade-cancel" class="btn-danger btn-xs">Cancel Trade</button>
        <button type="button" id="btn-trade-lock" class="btn-secondary">
          ${trade.self.locked ? `${pixelIconHtml('unlock', 'px-icon-xs')} Unlock Offer` : `${pixelIconHtml('lock', 'px-icon-xs')} Step 1: Lock Offer`}
        </button>
        <button type="button" id="btn-trade-confirm" class="btn-primary${bothLocked ? ' is-ready-confirm' : ''}" ${!bothLocked || trade.self.confirmed ? 'disabled' : ''}>
          ${trade.self.confirmed ? '✓ Confirmed (Waiting…)' : '✓ Step 2: Final Confirm'}
        </button>
      </div>
    </div>
  `;

  const goldForm = container.querySelector<HTMLFormElement>('#trade-gold-form');
  goldForm?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const input = container.querySelector<HTMLInputElement>('#trade-gold-input');
    const val = Math.max(0, Math.min(player.gold, Math.floor(Number(input?.value ?? 0) || 0)));
    ctx.send({ type: 'trade_set_gold', gold: val });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-trade-gold-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.tradeGoldAdd ?? 0);
      const next = Math.max(0, Math.min(player.gold, trade.self.gold + delta));
      ctx.send({ type: 'trade_set_gold', gold: next });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-trade-gold-set]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Math.max(0, Math.min(player.gold, Number(btn.dataset.tradeGoldSet ?? 0)));
      ctx.send({ type: 'trade_set_gold', gold: next });
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-trade-toggle-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const itemId = btn.dataset.tradeToggleItem;
      if (itemId) ctx.send({ type: 'trade_toggle_item', itemId });
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-trade-lock')?.addEventListener('click', () => {
    ctx.send({ type: 'trade_lock' });
  });
  container.querySelector<HTMLButtonElement>('#btn-trade-confirm')?.addEventListener('click', () => {
    ctx.send({ type: 'trade_confirm' });
  });
  container.querySelector<HTMLButtonElement>('#btn-trade-cancel')?.addEventListener('click', () => {
    ctx.send({ type: 'trade_cancel' });
  });
}

