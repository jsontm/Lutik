import {
  checkQuestRequirements,
  ensureDailyBountiesState,
  findActiveTownBoardContract,
  getQuestProgress,
  getStageProgressCounts,
  getStarfallUnifiedProgress,
  getTownBoardContractEffectiveProgress,
  getTrackedQuestIds,
  isQuestRetired,
  isTownBoardContractReady,
  ITEM_TEMPLATES,
  MAX_TRACKED_QUESTS,
  MONSTER_TEMPLATES,
  parseTrackedId,
  QUEST_DEFINITIONS,
  TOWN_BOARD_CONTRACT_BY_ID,
  TOWN_QUEST_BOARDS,
  type PlayerState,
  type TownBoardContractTemplate
} from '@lutik/shared';
import { pixelIconHtml, type PixelIconKey } from './pixelIcons';

export type TrackerCategory = 'slay' | 'drop' | 'gather' | 'craft' | 'slayer' | 'story' | 'quest';

export interface TrackedHudEntry {
  trackId: string;
  source: 'quest' | 'board' | 'bounty' | 'slayer';
  category: TrackerCategory;
  iconKey: PixelIconKey;
  badgeText: string;
  title: string;
  objectiveText: string;
  current: number | null;
  target: number | null;
  countText: string;
  progressPct: number;
  isReady: boolean;
  isPrimary: boolean;
  openTarget: {
    modal: 'quests' | 'slayer';
    questId?: string;
    questsTab?: 'quests' | 'bounties';
  };
}

function escHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safePixelIconHtml(key: PixelIconKey, extraClass = ''): string {
  if (typeof document === 'undefined') {
    return `<span class="px-icon ${extraClass}" data-px-icon="${key}"></span>`;
  }
  return pixelIconHtml(key, extraClass);
}

function pluralizeSimple(word: string): string {
  if (!word) return word;
  if (/(?:s|sh|ch|x|z)$/i.test(word)) return word;
  if (/f$/i.test(word) && !/ff$/i.test(word)) return `${word.slice(0, -1)}ves`;
  if (/[^aeiou]y$/i.test(word)) return `${word.slice(0, -1)}ies`;
  return `${word}s`;
}

function formatBoardMonsterTarget(tpl: TownBoardContractTemplate): string {
  const ids = tpl.monsterTemplateIds ?? [];
  if (ids.length === 0) return tpl.areaHint;
  const names = ids
    .map((id) => MONSTER_TEMPLATES[id]?.name)
    .filter((n): n is string => Boolean(n));
  if (names.length === 0) return tpl.areaHint;
  if (names.length === 1) return `Slay ${pluralizeSimple(names[0])}`;
  const parts0 = names[0].split(' ');
  const parts1 = names[1].split(' ');
  const last0 = parts0[parts0.length - 1];
  const last1 = parts1[parts1.length - 1];
  if (parts0.length >= 2 && parts1.length >= 2 && last0.toLowerCase() === last1.toLowerCase()) {
    return `Slay ${parts0.slice(0, -1).join(' ')} / ${parts1.slice(0, -1).join(' ')} ${pluralizeSimple(last0)}`;
  }
  return `Slay ${pluralizeSimple(names[0])}`;
}

function formatBoardItemTarget(tpl: TownBoardContractTemplate, verb: string): string {
  const ids = tpl.itemTemplateIds ?? [];
  const firstName = ids.length > 0 ? ITEM_TEMPLATES[ids[0]]?.name : null;
  if (!firstName) return tpl.areaHint;
  return `${verb} ${firstName}`;
}

function resolveBoardContractVisual(tpl: TownBoardContractTemplate): {
  category: TrackerCategory;
  iconKey: PixelIconKey;
  objectiveText: string;
} {
  switch (tpl.kind) {
    case 'slay_monsters':
    case 'lair_sweep':
      return {
        category: 'slay',
        iconKey: 'sword_cross',
        objectiveText: formatBoardMonsterTarget(tpl)
      };
    case 'gather_trophy': {
      const trophyLabel = tpl.trophyName ? pluralizeSimple(tpl.trophyName) : 'Monster Trophies';
      return {
        category: 'drop',
        iconKey: 'trophy',
        objectiveText: `Collect ${trophyLabel}`
      };
    }
    case 'deliver_items': {
      const first = tpl.consumeItems?.[0];
      const itemName = first ? ITEM_TEMPLATES[first.templateId]?.name ?? first.templateId : 'Supplies';
      return {
        category: 'drop',
        iconKey: 'crate',
        objectiveText: `Deliver ${itemName}`
      };
    }
    case 'gather_fish':
      return {
        category: 'gather',
        iconKey: 'node_fish',
        objectiveText: formatBoardItemTarget(tpl, 'Catch')
      };
    case 'chop_tree':
      return {
        category: 'gather',
        iconKey: 'node_axe',
        objectiveText: formatBoardItemTarget(tpl, 'Chop')
      };
    case 'mine_ore':
      return {
        category: 'gather',
        iconKey: 'node_pickaxe',
        objectiveText: formatBoardItemTarget(tpl, 'Mine')
      };
    case 'gather_herb':
      return {
        category: 'gather',
        iconKey: 'node_herb',
        objectiveText: formatBoardItemTarget(tpl, 'Forage')
      };
    case 'gather_essence':
      return {
        category: 'gather',
        iconKey: 'node_rune',
        objectiveText: formatBoardItemTarget(tpl, 'Siphon')
      };
    case 'farm_harvest':
      return {
        category: 'gather',
        iconKey: 'node_herb',
        objectiveText: formatBoardItemTarget(tpl, 'Harvest')
      };
    case 'ranch_collect':
      return {
        category: 'gather',
        iconKey: 'trophy',
        objectiveText: formatBoardItemTarget(tpl, 'Collect')
      };
    case 'wayfare_lap':
      return {
        category: 'gather',
        iconKey: 'compass',
        objectiveText: 'Run Wayfaring Laps'
      };
    case 'cook_recipe':
      return {
        category: 'craft',
        iconKey: 'node_fire',
        objectiveText: formatBoardItemTarget(tpl, 'Cook')
      };
    case 'smith_recipe':
      return {
        category: 'craft',
        iconKey: 'node_anvil',
        objectiveText: formatBoardItemTarget(tpl, 'Smith')
      };
    case 'fletch_recipe':
      return {
        category: 'craft',
        iconKey: 'node_axe',
        objectiveText: formatBoardItemTarget(tpl, 'Fletch')
      };
    case 'craft_recipe':
      return {
        category: 'craft',
        iconKey: 'node_anvil',
        objectiveText: formatBoardItemTarget(tpl, 'Craft')
      };
    case 'brew_elixir':
      return {
        category: 'craft',
        iconKey: 'node_cauldron',
        objectiveText: formatBoardItemTarget(tpl, 'Brew')
      };
    case 'craft_rune':
      return {
        category: 'craft',
        iconKey: 'node_rune',
        objectiveText: formatBoardItemTarget(tpl, 'Craft')
      };
    default:
      return {
        category: 'quest',
        iconKey: 'scroll',
        objectiveText: tpl.areaHint
      };
  }
}

function resolveBountyObjectiveText(metric: string, fallbackDesc: string): string {
  switch (metric) {
    case 'slay_monsters':
      return 'Slay Any Monsters';
    case 'slay_frontier':
      return 'Slay Frontier Monsters';
    case 'trial_waves':
      return 'Clear Trial Arena Waves';
    case 'slayer_tasks':
      return 'Complete Slayer Task';
    case 'gather_resources':
      return 'Gather World Resources';
    case 'craft_items':
      return 'Cook / Craft Items';
    case 'mini_event_actions':
      return 'Active World Surge';
    case 'pq_or_boss':
      return 'Clear PQ / World Boss';
    default:
      return fallbackDesc;
  }
}

export function buildTrackedHudEntries(player: PlayerState, nowMs = Date.now()): TrackedHudEntry[] {
  const ids = getTrackedQuestIds(player);
  const entries: TrackedHudEntry[] = [];

  for (const trackId of ids) {
    if (entries.length >= MAX_TRACKED_QUESTS) break;
    const parsed = parseTrackedId(trackId);

    if (parsed.kind === 'board') {
      const active = findActiveTownBoardContract(player, parsed.contractId, nowMs);
      if (!active) continue;
      const tpl = TOWN_BOARD_CONTRACT_BY_ID[active.templateId];
      if (!tpl) continue;
      const board = TOWN_QUEST_BOARDS[active.boardId];
      const visual = resolveBoardContractVisual(tpl);
      const target = Math.max(1, active.target);
      const current = Math.max(0, Math.min(target, getTownBoardContractEffectiveProgress(player, active)));
      const isReady = isTownBoardContractReady(player, active);
      const progressPct = Math.min(100, Math.round((current / target) * 100));
      const isLocal = Boolean(active.isLocalRequest || tpl.isLocalRequest);
      entries.push({
        trackId,
        source: 'board',
        category: visual.category,
        iconKey: visual.iconKey,
        badgeText: isLocal ? 'LOCAL' : 'DAILY',
        title: tpl.title,
        objectiveText: isReady ? `Turn in · ${board?.townName ?? 'Task Board'}` : visual.objectiveText,
        current,
        target,
        countText: isReady ? `${current}/${target} ✓` : `${current}/${target}`,
        progressPct,
        isReady,
        isPrimary: entries.length === 0,
        openTarget: { modal: 'quests', questsTab: 'bounties' }
      });
      continue;
    }

    if (parsed.kind === 'bounty') {
      const board = ensureDailyBountiesState(player.dailyBounties, nowMs);
      const task = board.tasks.find((t) => t.id === parsed.bountyId && !t.claimed);
      if (!task) continue;
      const current = Math.max(0, Math.min(task.target, task.progress));
      const target = Math.max(1, task.target);
      const isReady = current >= target;
      const progressPct = Math.min(100, Math.round((current / target) * 100));
      const category: TrackerCategory =
        task.category === 'combat' ? 'slay' : task.category === 'skilling' ? 'gather' : 'drop';
      const iconKey: PixelIconKey =
        task.category === 'combat' ? 'sword_cross' : task.category === 'skilling' ? 'node_pickaxe' : 'target';
      entries.push({
        trackId,
        source: 'bounty',
        category,
        iconKey,
        badgeText: 'BOUNTY',
        title: task.title,
        objectiveText: isReady ? 'Claim in Tasks' : resolveBountyObjectiveText(task.metric, task.description),
        current,
        target,
        countText: isReady ? `${current}/${target} ✓` : `${current}/${target}`,
        progressPct,
        isReady,
        isPrimary: entries.length === 0,
        openTarget: { modal: 'quests', questsTab: 'bounties' }
      });
      continue;
    }

    if (parsed.kind === 'slayer') {
      const task = player.slayerTask;
      if (!task || task.killed >= task.required) continue;
      const current = Math.max(0, task.killed);
      const target = Math.max(1, task.required);
      const progressPct = Math.min(100, Math.round((current / target) * 100));
      entries.push({
        trackId,
        source: 'slayer',
        category: 'slayer',
        iconKey: task.isBossTask ? 'crown' : 'npc_slayer_master',
        badgeText: task.isBossTask ? 'BOSS' : 'SLAYER',
        title: task.zoneName,
        objectiveText: `Slay ${pluralizeSimple(task.monsterName)}`,
        current,
        target,
        countText: `${current}/${target}`,
        progressPct,
        isReady: false,
        isPrimary: entries.length === 0,
        openTarget: { modal: 'slayer' }
      });
      continue;
    }

    // Standard Quest (Tutorial Awakening or optional pinned Quest Helper)
    const quest = QUEST_DEFINITIONS[parsed.questId];
    if (!quest || isQuestRetired(quest.id)) continue;
    const rec = getQuestProgress(player, quest.id);
    const showInProgress = rec.status === 'in_progress';
    const showNextStory = rec.status === 'not_started' && quest.storyLine === 'main';
    if (!showInProgress && !showNextStory) continue;

    const isTutorial = Boolean(quest.isTutorialQuest);
    const isMainStory = quest.storyLine === 'main';
    const sfUnified = isTutorial ? getStarfallUnifiedProgress(player) : null;
    const titleText = isTutorial
      ? sfUnified?.name ?? 'Starfall Awakening'
      : quest.name.replace(/^(?:Starfall\s+)?Ch\.\s*\d+(?:\.\d+)?:\s*/i, '');
    let objText = quest.shortSummary;
    let current: number | null = null;
    let target: number | null = null;
    let countText = '';
    let isReady = false;
    let progressPct = 0;
    let category: TrackerCategory = isMainStory ? 'story' : 'quest';
    let iconKey: PixelIconKey = isMainStory ? 'crown' : quest.isGrindHunt ? 'sword_cross' : 'scroll';

    if (showInProgress) {
      const activeStage = quest.stages[rec.stage];
      const counts = activeStage ? getStageProgressCounts(player, quest, rec.stage) : null;
      if (activeStage) {
        const obj = activeStage.objective;
        switch (obj.kind) {
          case 'kill_monster':
            objText = `Slay ${obj.targetName}`;
            category = 'slay';
            iconKey = 'sword_cross';
            break;
          case 'gather_fish':
            objText = `Catch ${obj.targetName}`;
            category = 'gather';
            iconKey = 'node_fish';
            break;
          case 'chop_tree':
            objText = `Chop ${obj.targetName}`;
            category = 'gather';
            iconKey = 'node_axe';
            break;
          case 'cook_recipe':
            objText = `Cook ${obj.targetName}`;
            category = 'craft';
            iconKey = 'node_fire';
            break;
          case 'mine_ore':
            objText = `Mine ${obj.targetName}`;
            category = 'gather';
            iconKey = 'node_pickaxe';
            break;
          case 'smith_recipe':
            objText =
              activeStage.id === 'forge_bronze_weapon'
                ? player.classId === 'ranger'
                  ? 'Fletch Cured Oak Shortbow'
                  : player.classId === 'wizard'
                    ? 'Craft Runed Oak Staff'
                    : 'Forge Bronze Shortsword'
                : `Smith ${obj.targetName}`;
            category = 'craft';
            iconKey = 'node_anvil';
            break;
          case 'gather_herb':
            objText = `Forage ${obj.targetName}`;
            category = 'gather';
            iconKey = 'node_herb';
            break;
          case 'brew_elixir':
            objText = `Brew ${obj.targetName}`;
            category = 'craft';
            iconKey = 'node_cauldron';
            break;
          case 'craft_rune':
            objText = `Craft ${obj.targetName}`;
            category = 'craft';
            iconKey = 'node_rune';
            break;
          case 'gather_essence':
            objText = `Siphon ${obj.targetName}`;
            category = 'gather';
            iconKey = 'node_rune';
            break;
          case 'board_accept':
            objText = (obj.count ?? 1) > 1 ? 'Accept both Harbor Tasks' : 'Accept a Harbor Task';
            category = 'quest';
            iconKey = 'npc_quest_board';
            break;
          case 'board_claim':
            objText = (obj.count ?? 1) > 1 ? 'Deliver & turn in Harbor Tasks' : 'Turn in Harbor Task';
            category = 'quest';
            iconKey = 'npc_quest_board';
            break;
          case 'sell_item_shop':
            objText = 'Sell salvage to Maren';
            category = 'quest';
            break;
          case 'buy_item_shop':
            objText = 'Buy a supply from Maren';
            category = 'quest';
            break;
          case 'equip_item':
            objText = `Equip ${obj.targetName}`;
            break;
          case 'attack_dummy':
            objText = 'Strike Practice Dummies';
            category = 'slay';
            iconKey = 'sword_cross';
            break;
          case 'use_move_ability':
            objText = 'Use Step Dodge';
            break;
          case 'hit_combat_ability':
            objText = 'Hit with Combat Ability';
            category = 'slay';
            iconKey = 'sword_cross';
            break;
          case 'spend_sp':
            objText = 'Spend 1 Ability Point';
            break;
          case 'spend_ap':
            objText = 'Spend Stat Points';
            break;
          case 'open_skill_guide':
            objText = 'View Skill Unlock Guide';
            break;
          case 'open_world_map':
            objText = 'Open World Map (M)';
            break;
          case 'open_pouch_tab':
            objText = 'Open Bag → Pouches';
            break;
          case 'open_tool_belt_tab':
            objText = 'Inspect Character → Belt';
            break;
          case 'open_quest_journal':
            objText = 'Open Quests (J) & inspect';
            break;
          case 'bind_quick_consumable':
            objText = `Bind ${obj.targetName} to Q/E`;
            break;
          case 'use_item':
            objText = `Drink ${obj.targetName}`;
            break;
          case 'upgrade_item':
            objText = 'Upgrade gear at Forge';
            category = 'craft';
            iconKey = 'node_anvil';
            break;
          case 'complete_pq':
            objText = `Clear ${obj.targetName}`;
            category = 'slay';
            iconKey = 'sword_cross';
            break;
          case 'visit_zone':
            objText = `Go to ${obj.zoneName}`;
            iconKey = 'compass';
            break;
          case 'deliver_item': {
            const itemName = ITEM_TEMPLATES[obj.itemTemplateId]?.name ?? 'Quest Items';
            category = 'drop';
            iconKey = 'trophy';
            if (counts && counts.current >= counts.target) {
              objText = activeStage.objectiveLabel
                .replace(/\s+(in|at|beside)\s+.+$/i, '')
                .replace(/^Deliver\s+\d+\s+.+?\s+to\s+/i, 'Turn in · ');
            } else {
              objText = `Collect ${itemName}`;
            }
            break;
          }
          case 'talk_npc':
          default:
            objText = activeStage.objectiveLabel.replace(/\s+(in|at|beside)\s+.+$/i, '');
            if (rec.stage === quest.stages.length - 1 && rec.stage > 0) {
              isReady = true;
              progressPct = 100;
            }
            break;
        }
      }
      if (counts) {
        current = counts.current;
        target = counts.target;
        isReady = counts.current >= counts.target;
        countText = isReady ? `${counts.current}/${counts.target} ✓` : `${counts.current}/${counts.target}`;
        progressPct = Math.min(100, Math.round((counts.current / Math.max(1, counts.target)) * 100));
      }
    } else {
      const reqCheck = checkQuestRequirements(player, quest);
      if (reqCheck.met) {
        objText = `Talk to ${quest.startNpcName}`;
      } else {
        const unmet = reqCheck.checks
          .filter((c) => !c.met)
          .map((c) => c.label)
          .join(', ');
        objText = `Requires ${unmet}`;
      }
    }

    entries.push({
      trackId,
      source: 'quest',
      category,
      iconKey,
      badgeText: isTutorial
        ? `${Math.min(sfUnified?.totalChapters ?? 6, (sfUnified?.completedChapters ?? 0) + 1)}/${sfUnified?.totalChapters ?? 6}`
        : 'QUEST',
      title: titleText,
      objectiveText: objText,
      current,
      target,
      countText,
      progressPct,
      isReady,
      isPrimary: entries.length === 0,
      openTarget: { modal: 'quests', questId: quest.id, questsTab: 'quests' }
    });
  }

  return entries;
}

export function renderTrackedHudHtml(
  entries: TrackedHudEntry[],
  options: {
    collapsed: boolean;
    bumpedIds?: ReadonlySet<string>;
  }
): string {
  const { collapsed, bumpedIds } = options;
  const readyCount = entries.filter((e) => e.isReady).length;
  const multi = entries.length > 1;
  const hasOnlyTutorialQuest =
    entries.length === 1 && entries[0].source === 'quest' && entries[0].title === 'Starfall Awakening';
  const headerLabel = hasOnlyTutorialQuest ? 'Starfall' : 'Tasks';

  const headerHtml = `
    <div class="pq-header">
      <button
        type="button"
        class="pq-header-toggle"
        data-pq-toggle-collapse="1"
        aria-expanded="${collapsed ? 'false' : 'true'}"
        title="${collapsed ? 'Expand Task Tracker' : 'Collapse Task Tracker'}"
      >
        <span class="pq-header-left">
          ${safePixelIconHtml('scroll', 'px-icon-xs pq-header-icon')}
          <span class="pq-header-label">${headerLabel}</span>
          <span class="pq-slot-pill">${entries.length}/${MAX_TRACKED_QUESTS}</span>
          ${readyCount > 0 ? `<span class="pq-ready-pill">${readyCount} ✓</span>` : ''}
        </span>
        <span class="pq-chevron" aria-hidden="true">${collapsed ? '▸' : '▾'}</span>
      </button>
    </div>`;

  if (collapsed) {
    return headerHtml;
  }

  const rowsHtml = entries
    .map((entry) => {
      const bumped = bumpedIds?.has(entry.trackId) ? ' is-bumped' : '';
      const rowClasses = [
        'pq-row',
        `cat-${entry.category}`,
        entry.isReady ? 'is-ready' : '',
        entry.isPrimary && multi ? 'is-primary' : ''
      ]
        .filter(Boolean)
        .join(' ');
      const openKind = entry.openTarget.modal;
      const openQuest = entry.openTarget.questId ?? '';
      const openTab = entry.openTarget.questsTab ?? '';

      return `
        <div class="${rowClasses}" data-pq-track-id="${escHtml(entry.trackId)}">
          <button
            type="button"
            class="pq-row-main"
            data-pq-open-modal="${escHtml(openKind)}"
            data-pq-open-quest="${escHtml(openQuest)}"
            data-pq-open-tab="${escHtml(openTab)}"
            title="${escHtml(entry.title)} — ${escHtml(entry.objectiveText)}"
          >
            <span class="pq-row-icon" aria-hidden="true">${safePixelIconHtml(entry.iconKey, 'px-icon-xs')}</span>
            <span class="pq-row-body">
              <span class="pq-row-top">
                ${entry.badgeText ? `<span class="pq-badge cat-${entry.category}">${escHtml(entry.badgeText)}</span>` : ''}
                <strong class="pq-title">${escHtml(entry.title)}</strong>
              </span>
              <span class="pq-row-sub">
                <span class="pq-obj">${escHtml(entry.objectiveText)}</span>
                ${entry.countText ? `<span class="pq-count${entry.isReady ? ' is-done' : ''}${bumped}">${escHtml(entry.countText)}</span>` : ''}
              </span>
            </span>
          </button>
          <span class="pq-row-actions">
            ${
              multi && !entry.isPrimary
                ? `<button
                     type="button"
                     class="pq-action-btn pq-focus-btn"
                     data-pq-focus="${escHtml(entry.trackId)}"
                     aria-label="Focus compass on ${escHtml(entry.title)}"
                     title="Set as Compass Target"
                   >◎</button>`
                : ''
            }
            <button
              type="button"
              class="pq-action-btn pq-unpin-btn"
              data-pq-unpin="${escHtml(entry.trackId)}"
              aria-label="Untrack ${escHtml(entry.title)}"
              title="Untrack"
            >✕</button>
          </span>
          ${
            entry.target !== null || entry.isReady
              ? `<span class="pq-prog-track" aria-hidden="true"><span class="pq-prog-fill" style="width:${entry.progressPct}%;"></span></span>`
              : ''
          }
        </div>`;
    })
    .join('');

  return `${headerHtml}<div class="pq-list">${rowsHtml}</div>`;
}
