import {
  getNextTutorialQuest,
  getQuestProgress,
  STARFALL_CHAPTER_BY_QUEST_ID,
  TUTORIAL_MENU_GUIDES,
  type PlayerState,
  type TutorialDockEntryId
} from '@lutik/shared';

export type CoachPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface MenuTourStepDef {
  selector: string;
  fallbackSelector?: string;
  title: string;
  body: string;
  preferredSide?: CoachPlacement;
}

export interface StarfallCoachTarget {
  /** Unique key used to avoid redundant DOM rebuilds when target & position are unchanged. */
  key: string;
  /** Live DOM element the pulsing arrow & pointing tooltip attach to. */
  element: HTMLElement;
  /** Short badge/heading shown at the top of the pointing tooltip. */
  title: string;
  /** Concise 1-2 line instruction explaining what to click or how this control works. */
  body: string;
  /** Optional short action tag displayed right beside the pulsing arrow (e.g., "Tap", "Equip"). */
  arrowTag?: string;
  /** Whether this is a mandatory quest-directed click (strong pulsing golden arrow) or an informational menu tour/hover tip. */
  mode: 'quest' | 'tour' | 'dock_hover';
  /** Preferred side for the pointing tooltip relative to `element`. */
  preferredSide?: CoachPlacement;
  /** Highlight `element` with pulsing golden outline/ring. */
  highlightTarget?: boolean;
  /** Optional owning panel (e.g., #menu-dock or .rpg-dlg-card) whose interior the tooltip should float outside of when space permits. */
  popoverAvoidEl?: HTMLElement | null;
  /** Optional explicit arrow placement override (e.g., arrow below dialogue button pointing up so NPC text stays 100% readable). */
  arrowSideOverride?: CoachPlacement;
  /** Optional tour pagination info when `mode === 'tour'`. */
  tourMeta?: {
    menuId: string;
    stepIndex: number;
    stepCount: number;
  };
}

/**
 * Contextual pointing-tooltip tours anchored directly to REAL controls inside each menu.
 * Replaces the old top-of-window lecture banners so 100% of every menu is immediately visible!
 */
export const STARFALL_MENU_TOURS: Record<string, MenuTourStepDef[]> = {
  inventory: [
    {
      selector: '.compact-icon-grid, .inventory-list, .item-list',
      fallbackSelector: '.rpg-window-body',
      title: 'Backpack (32 Slots)',
      body: 'Tap any item to inspect stats, equip gear, lock valuables, or bind potions/food to Q & E.',
      preferredSide: 'left'
    },
    {
      selector: '[data-bag-subtab="pouches"]',
      title: 'Resource Pouches',
      body: 'Fish, logs, ores, herbs & runes tuck away here automatically so skilling never clogs your bag.',
      preferredSide: 'left'
    },
    {
      selector: '.bag-toolbar-row',
      title: 'Sort, Filter & Search',
      body: 'Auto-Sort stacks, search by rarity, and visit town shops or the Grand Exchange whenever you want to sell loot.',
      preferredSide: 'left'
    }
  ],
  character: [
    {
      selector: '.paperdoll-stage, .paperdoll-layout, .paperdoll-layout-compact',
      fallbackSelector: '.rpg-window-body',
      title: 'Worn Gear & Hero Preview',
      body: 'Every weapon, armor piece & cape you equip boosts combat stats and updates your live hero.',
      preferredSide: 'left'
    },
    {
      selector: '[data-char-subtab="belt"]',
      title: 'Automatic Tool Belt',
      body: 'Fishing nets/poles, hatchets & pickaxes clip straight onto your Belt so your weapon stays in hand.',
      preferredSide: 'left'
    },
    {
      selector: '[data-char-subtab="style"]',
      title: 'Style & Titles',
      body: 'Equip unlocked Titles here and visit Mira the Royal Stylist in Valenhold for new looks.',
      preferredSide: 'left'
    }
  ],
  spells: [
    {
      selector: '#tab-abilities-bars',
      fallbackSelector: '.talents-tabs',
      title: 'Action Bars & Main Attack',
      body: 'Bind abilities to Slots 1–3 across radial bars and swap bars anytime in combat with Tab.',
      preferredSide: 'left'
    },
    {
      selector: '#tab-abilities-tree',
      title: 'Ability Tree',
      body: 'Spend Ability Points on permanent upgrades & skill mutators. Higher tiers unlock at Lv.10 & Lv.30.',
      preferredSide: 'left'
    }
  ],
  talents: [
    {
      selector: '.ap-stat-row, [data-alloc-ap]',
      fallbackSelector: '.rpg-window-body',
      title: 'Core Attributes (+5 / Level)',
      body: 'STR raises Melee ATK, DEX boosts Range & Crit, INT powers Magic & MP, and VIT adds HP & DEF.',
      preferredSide: 'left'
    },
    {
      selector: '.derived-combat-card, .derived-stats-grid',
      title: 'Derived Combat Stats',
      body: 'Check your total Attack, Magic, Defense, Crit Chance & Move Speed updating live here.',
      preferredSide: 'left'
    }
  ],
  skills: [
    {
      selector: '[data-open-skill-guide]',
      fallbackSelector: '.skills-grid-2',
      title: '12 Skills & Level Unlock Guides',
      body: 'Tap any skill card to see every tool, fish, ore, tree, and crafting recipe unlocked as you level.',
      preferredSide: 'left'
    }
  ],
  world_map: [
    {
      selector: '[data-region-poly="heartland_valleys"], [data-region-poly]',
      fallbackSelector: '.world-map-stage, .rpg-window-body',
      title: 'Parchment Atlas & Waystones',
      body: 'Click a region to zoom in on its towns & wild zones, track quests, and Waystone Fast Travel.',
      preferredSide: 'bottom'
    }
  ],
  quests: [
    {
      selector: '.quest-list-item, .rpg-window-body',
      title: 'Quest Journal & HUD Pin',
      body: 'Track Story & Side Quests, pin objectives to your HUD, and claim 3 rotating Daily Bounties.',
      preferredSide: 'left'
    }
  ],
  slayer: [
    {
      selector: '.rpg-window-body',
      title: 'Slayer Contracts & Shop',
      body: 'Accept monster assignments from Slayer Master Vex in Valenhold for Streak jackpots & Slayer Perks.',
      preferredSide: 'left'
    }
  ],
  party: [
    {
      selector: '.rpg-window-body',
      title: 'Parties, PQs & Rifts',
      body: 'Team up with up to 4 heroes for bonus XP, Party Quest dungeons, Procedural Rifts & Endless Trials.',
      preferredSide: 'left'
    }
  ],
  guild: [
    {
      selector: '.rpg-window-body',
      title: 'Guilds & Shared Perks',
      body: 'Join or found a Guild for Lv.1–10 +XP, +Gold, and extra Bank Vault slot perks.',
      preferredSide: 'left'
    }
  ],
  friends: [
    {
      selector: '.rpg-window-body',
      title: 'Friends, Inspect & Trading',
      body: 'See online friends, inspect builds, trade safely, or challenge heroes to friendly 1v1 duels in town.',
      preferredSide: 'left'
    }
  ],
  settings: [
    {
      selector: '.rpg-window-body',
      title: 'Audio, Minimap & Loot Filters',
      body: 'Tune Music/SFX, resize the Minimap, toggle Auto-Gold Pickup, and pick Desktop or Compact HUD.',
      preferredSide: 'left'
    }
  ]
};

export interface StarfallCoachContext {
  player: PlayerState;
  currentZoneId: string;
  isMenuDockOpen: boolean;
  hoveredDockEntry: TutorialDockEntryId | null;
  topOpenWindowId: string | null;
  topOpenWindowEl: HTMLElement | null;
  openWindowIds: Set<string>;
  getWindowEl: (id: string) => HTMLElement | null;
  dismissedMenuTours: Set<string>;
  menuTourSteps: Map<string, number>;
  isDialogueOpen: boolean;
  isCutsceneActive: boolean;
}

function isVisibleElement(el: Element | null | undefined): el is HTMLElement {
  if (!el || typeof el.getBoundingClientRect !== 'function') return false;
  if ('hidden' in el && (el as HTMLElement).hidden) return false;
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width >= 4 && rect.height >= 4;
}

function findFirstVisible(root: ParentNode, selectors: string[]): HTMLElement | null {
  for (const sel of selectors) {
    const matches = root.querySelectorAll(sel);
    for (const m of matches) {
      if (isVisibleElement(m)) return m;
    }
  }
  return null;
}

function getDockButtonForMenu(menuId: string): HTMLElement | null {
  const btn = document.querySelector<HTMLElement>(`#menu-dock .dock-btn[data-modal="${menuId}"]`);
  return isVisibleElement(btn) ? btn : null;
}

function getMenuToggleButton(): HTMLElement | null {
  const btn = document.getElementById('btn-menu-toggle');
  return isVisibleElement(btn) ? btn : null;
}

function makeOpenMenuTarget(
  stageKey: string,
  menuId: TutorialDockEntryId,
  isMenuDockOpen: boolean,
  actionDesc: string
): StarfallCoachTarget | null {
  const guide = TUTORIAL_MENU_GUIDES[menuId];
  const label = guide?.label ?? menuId;
  const hk = guide?.hotkey ? ` (${guide.hotkey})` : '';
  if (isMenuDockOpen) {
    const dockBtn = getDockButtonForMenu(menuId);
    if (dockBtn) {
      const dockPanel = document.getElementById('menu-dock');
      return {
        key: `quest:${stageKey}:dock:${menuId}`,
        element: dockBtn,
        title: `Open ${label}${hk}`,
        body: actionDesc,
        arrowTag: label,
        mode: 'quest',
        preferredSide: 'right',
        popoverAvoidEl: isVisibleElement(dockPanel) ? dockPanel : null,
        arrowSideOverride: 'bottom',
        highlightTarget: true
      };
    }
  }
  const toggleBtn = getMenuToggleButton();
  if (toggleBtn) {
    return {
      key: `quest:${stageKey}:toggle:${menuId}`,
      element: toggleBtn,
      title: `Open Menu → ${label}`,
      body: `Tap ☰ to open ${label}${hk} — ${actionDesc}`,
      arrowTag: 'Menu',
      mode: 'quest',
      preferredSide: 'bottom',
      highlightTarget: true
    };
  }
  return null;
}

function resolveBagEquipTarget(
  stageKey: string,
  templateIds: string[],
  itemDisplayName: string,
  ctx: StarfallCoachContext
): StarfallCoachTarget | null {
  const item = ctx.player.inventory.find((it) => templateIds.includes(it.templateId));
  if (!item) return null;

  // 1. If the item's inspect tooltip is already open with the Equip button, point straight at Equip!
  const equipBtn = document.querySelector<HTMLElement>(`.equip-stat-tooltip [data-equip="${item.id}"]`);
  if (isVisibleElement(equipBtn)) {
    return {
      key: `quest:${stageKey}:equip:${item.id}`,
      element: equipBtn,
      title: `Equip ${itemDisplayName}`,
      body: 'Tap Equip to put it on immediately — worn gear boosts your stats & appears in Character (C).',
      arrowTag: 'Equip',
      mode: 'quest',
      preferredSide: 'top',
      highlightTarget: true
    };
  }

  // 2. If Bag window is open, point directly at the item tile (or list-view Equip button) inside the real Bag!
  const bagWin = ctx.getWindowEl('inventory');
  if (bagWin && isVisibleElement(bagWin)) {
    const backpackTab = bagWin.querySelector<HTMLElement>('[data-bag-subtab="backpack"]');
    if (backpackTab && isVisibleElement(backpackTab) && !backpackTab.classList.contains('active')) {
      return {
        key: `quest:${stageKey}:bagtab`,
        element: backpackTab,
        title: 'Switch to Backpack',
        body: `Your ${itemDisplayName} is stored in the main Backpack tab.`,
        arrowTag: 'Backpack',
        mode: 'quest',
        preferredSide: 'top',
        highlightTarget: true
      };
    }
    const tileBtn = bagWin.querySelector<HTMLElement>(`[data-inspect-bag="${item.id}"]`);
    if (isVisibleElement(tileBtn)) {
      return {
        key: `quest:${stageKey}:tile:${item.id}`,
        element: tileBtn,
        title: `Tap ${item.name}`,
        body: 'Tap this item in your Bag to open its stat card and equip it.',
        arrowTag: 'Tap Item',
        mode: 'quest',
        preferredSide: 'left',
        highlightTarget: true
      };
    }
    const inlineEquipBtn = bagWin.querySelector<HTMLElement>(`[data-equip="${item.id}"]`);
    if (isVisibleElement(inlineEquipBtn)) {
      return {
        key: `quest:${stageKey}:inline_equip:${item.id}`,
        element: inlineEquipBtn,
        title: `Equip ${itemDisplayName}`,
        body: 'Tap Equip right here to put it on immediately.',
        arrowTag: 'Equip',
        mode: 'quest',
        preferredSide: 'left',
        highlightTarget: true
      };
    }
  }

  // 3. Otherwise point at Menu (☰) or Bag inside the Menu Dock!
  return makeOpenMenuTarget(
    stageKey,
    'inventory',
    ctx.isMenuDockOpen,
    `Open Bag to find and equip your ${itemDisplayName}.`
  );
}

/**
 * Resolves the single highest-priority Starfall pulsing arrow + pointing tooltip target
 * for the player's current screen state. Returns `null` when nothing should be displayed.
 */
export function resolveStarfallCoachTarget(ctx: StarfallCoachContext): StarfallCoachTarget | null {
  if (ctx.isCutsceneActive) return null;

  // Priority 1: Active NPC dialogue overlay — point cleanly at the primary quest accept / turn-in button,
  // while floating the tooltip cleanly ABOVE the dialogue card so zero story text is covered!
  if (ctx.isDialogueOpen) {
    const dlgOverlay = document.getElementById('rpg-dialogue-overlay');
    if (dlgOverlay && isVisibleElement(dlgOverlay)) {
      const choiceBtn = findFirstVisible(dlgOverlay, [
        '.rpg-dlg-choice-btn.tone-turnin:not([disabled])',
        '.rpg-dlg-choice-btn.tone-quest:not([disabled])',
        '.rpg-dlg-reply-btn.tone-turnin:not([disabled])',
        '.rpg-dlg-reply-btn.tone-quest:not([disabled])'
      ]);
      if (choiceBtn) {
        const dlgCard =
          findFirstVisible(dlgOverlay, ['.rpg-dlg-card', '#rpg-dlg-card', '.rpg-dlg-stage']) ?? dlgOverlay;
        return {
          key: `dialogue:${choiceBtn.textContent?.trim() ?? 'choice'}`,
          element: choiceBtn,
          title: 'Quest Conversation',
          body: 'Tap the highlighted dialogue option to continue your Starfall quest.',
          arrowTag: 'Tap',
          mode: 'quest',
          preferredSide: 'top',
          popoverAvoidEl: dlgCard,
          arrowSideOverride: 'left',
          highlightTarget: true
        };
      }
    }
    return null;
  }

  const nextQuest = getNextTutorialQuest(ctx.player);
  const rec = nextQuest ? getQuestProgress(ctx.player, nextQuest.id) : null;
  const meta = nextQuest ? STARFALL_CHAPTER_BY_QUEST_ID[nextQuest.id] : null;
  const activeStage = nextQuest && rec && rec.status === 'in_progress' ? nextQuest.stages[rec.stage] : null;
  const inQuestZone = Boolean(meta && ctx.currentZoneId === meta.zoneId);

  // Priority 2: Active Quest-Driven Menu & Crafting Actions
  if (activeStage && nextQuest) {
    const sid = activeStage.id;

    if (sid === 'equip_novice_cape') {
      const target = resolveBagEquipTarget(sid, ['starfall_novice_cape'], 'Starfall Novice Cape', ctx);
      if (target) return target;
    }

    if (sid === 'equip_bronze_weapon') {
      const target = resolveBagEquipTarget(
        sid,
        ['starfall_bronze_sword', 'starfall_oak_shortbow', 'starfall_bronze_staff'],
        'Bronze Weapon',
        ctx
      );
      if (target) return target;
    }

    if (sid === 'spend_ability_point') {
      const allocBtn = findFirstVisible(document, ['.equip-stat-tooltip [data-alloc-sp]:not([disabled])']);
      if (allocBtn) {
        return {
          key: `quest:${sid}:alloc`,
          element: allocBtn,
          title: 'Spend Ability Point',
          body: 'Tap to invest your Ability Point and permanently upgrade this skill!',
          arrowTag: 'Upgrade',
          mode: 'quest',
          preferredSide: 'top',
          highlightTarget: true
        };
      }
      const spellsWin = ctx.getWindowEl('spells');
      if (spellsWin && isVisibleElement(spellsWin)) {
        const treeTab = spellsWin.querySelector<HTMLElement>('#tab-abilities-tree');
        if (treeTab && isVisibleElement(treeTab) && !treeTab.classList.contains('active')) {
          return {
            key: `quest:${sid}:treetab`,
            element: treeTab,
            title: 'Open Ability Tree',
            body: 'Switch to the Ability Tree tab to spend Ability Points on permanent boosts & mutators.',
            arrowTag: 'Tree Tab',
            mode: 'quest',
            preferredSide: 'top',
            highlightTarget: true
          };
        }
        const nodeBtn = findFirstVisible(spellsWin, [
          '[data-tree-node]:not(.is-locked):not(.is-maxed):not([disabled])',
          '[data-tree-node]'
        ]);
        if (nodeBtn) {
          return {
            key: `quest:${sid}:node:${nodeBtn.dataset.treeNode ?? '0'}`,
            element: nodeBtn,
            title: 'Pick an Ability Node',
            body: 'Tap any lit Beginner node to preview its upgrade and spend your Ability Point.',
            arrowTag: 'Tap Node',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
      const openSpells = makeOpenMenuTarget(
        sid,
        'spells',
        ctx.isMenuDockOpen,
        'Customize Action Bars and spend Ability Points in your Ability Tree.'
      );
      if (openSpells) return openSpells;
    }

    if (sid === 'spend_stat_point') {
      const talentsWin = ctx.getWindowEl('talents');
      if (talentsWin && isVisibleElement(talentsWin)) {
        const preferredStat =
          ctx.player.classId === 'wizard' ? 'int' : ctx.player.classId === 'ranger' ? 'dex' : 'str';
        const allocBtn = findFirstVisible(talentsWin, [
          `[data-alloc-ap="${preferredStat}:1"]:not([disabled])`,
          '[data-alloc-ap]:not([disabled])'
        ]);
        if (allocBtn) {
          return {
            key: `quest:${sid}:stat:${allocBtn.dataset.allocAp ?? 'any'}`,
            element: allocBtn,
            title: 'Invest Stat Points',
            body: 'Tap +1 to raise your core stats — STR (Melee), DEX (Range/Crit), INT (Magic/MP), VIT (HP/DEF).',
            arrowTag: '+1 Stat',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
      const openStats = makeOpenMenuTarget(
        sid,
        'talents',
        ctx.isMenuDockOpen,
        'Spend your level-up Stat Points and inspect your live combat power.'
      );
      if (openStats) return openStats;
    }

    if (sid === 'inspect_skills_guide') {
      const skillsWin = ctx.getWindowEl('skills');
      if (skillsWin && isVisibleElement(skillsWin)) {
        const skillCard = findFirstVisible(skillsWin, [
          '[data-open-skill-guide="smithing"]',
          '[data-open-skill-guide="mining"]',
          '[data-open-skill-guide]'
        ]);
        if (skillCard) {
          return {
            key: `quest:${sid}:skillcard`,
            element: skillCard,
            title: 'Inspect a Level Unlock Guide',
            body: 'Tap any Skill card to preview every tool, ore, tree, and armor tier unlocked as you level.',
            arrowTag: 'Tap Skill',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
      const openSkills = makeOpenMenuTarget(
        sid,
        'skills',
        ctx.isMenuDockOpen,
        'Track all 12 Combat & Life Skills and open Level Unlock Guides.'
      );
      if (openSkills) return openSkills;
    }

    if (sid === 'chart_world_map') {
      const mapWin = ctx.getWindowEl('world_map');
      if (!mapWin || !isVisibleElement(mapWin)) {
        const openMap = makeOpenMenuTarget(
          sid,
          'world_map',
          ctx.isMenuDockOpen,
          'Chart your crossing across the Sapphire Strait to Valenhold Haven.'
        );
        if (openMap) return openMap;
      }
    }

    // Crafting modal quest arrows (Cooking, Smithing, Herblore, Runecrafting)
    if (sid === 'cook_hearth_meal') {
      const cookWin = ctx.getWindowEl('cooking');
      if (cookWin && isVisibleElement(cookWin)) {
        const cookBtn = findFirstVisible(cookWin, ['[data-cook^="grilled_perch:"]:not([disabled])', '[data-cook]:not([disabled])']);
        if (cookBtn) {
          return {
            key: `quest:${sid}:cook`,
            element: cookBtn,
            title: 'Grill Your Fresh Fish',
            body: 'Tap Cook to grill Perch into healing food you can bind to Q or E.',
            arrowTag: 'Cook',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
    }

    if (sid === 'smelt_bronze_bars') {
      const smithWin = ctx.getWindowEl('smithing');
      if (smithWin && isVisibleElement(smithWin)) {
        const smeltBtn = findFirstVisible(smithWin, ['[data-smith^="smelt_bronze_bar:"]:not([disabled])', '[data-smith]:not([disabled])']);
        if (smeltBtn) {
          return {
            key: `quest:${sid}:smelt`,
            element: smeltBtn,
            title: 'Smelt Bronze Bars',
            body: 'Tap Smelt to pour your Copper Ore into Bronze Bars for forging weapons.',
            arrowTag: 'Smelt',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
    }

    if (sid === 'forge_bronze_weapon') {
      const smithWin = ctx.getWindowEl('smithing');
      if (smithWin && isVisibleElement(smithWin)) {
        const forgeBtn = findFirstVisible(smithWin, [
          '[data-smith^="smith_starfall_bronze_sword:"]:not([disabled])',
          '[data-smith^="smith_starfall_oak_shortbow:"]:not([disabled])',
          '[data-smith^="smith_starfall_bronze_staff:"]:not([disabled])',
          '[data-smith]:not([disabled])'
        ]);
        if (forgeBtn) {
          return {
            key: `quest:${sid}:forge`,
            element: forgeBtn,
            title: 'Forge Your First Bronze Weapon',
            body: 'Tap Forge to craft a real Bronze weapon and leave the starter stick behind!',
            arrowTag: 'Forge',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
    }

    if (sid === 'brew_first_elixir') {
      const herbWin = ctx.getWindowEl('herblore');
      if (herbWin && isVisibleElement(herbWin)) {
        const brewBtn = findFirstVisible(herbWin, ['[data-brew]:not([disabled])']);
        if (brewBtn) {
          return {
            key: `quest:${sid}:brew`,
            element: brewBtn,
            title: 'Brew an Elixir',
            body: 'Steep your Sunleaf Herbs into an Elixir for bonus combat power.',
            arrowTag: 'Brew',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
    }

    if (sid === 'craft_first_rune') {
      const rcWin = ctx.getWindowEl('runecrafting');
      if (rcWin && isVisibleElement(rcWin)) {
        const rcBtn = findFirstVisible(rcWin, ['[data-craft-rune]:not([disabled])']);
        if (rcBtn) {
          return {
            key: `quest:${sid}:rune`,
            element: rcBtn,
            title: 'Attune Waystone Runes',
            body: 'Channel your Rune Essence at the altar into travel & spell runes.',
            arrowTag: 'Attune',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
    }
  }

  // Priority 3: Floating Pointing Tooltip Tour inside ANY open game menu on Starfall Island!
  // Shows 100% of the REAL menu with crisp tooltips pointing directly at tabs, grids & controls.
  // Politely yields while an item/skill inspect popover (#equip-stat-tooltip) is open so tooltips never collide.
  const activeInspectTooltip = document.getElementById('equip-stat-tooltip');
  if (
    !isVisibleElement(activeInspectTooltip) &&
    ctx.topOpenWindowId &&
    ctx.topOpenWindowEl &&
    isVisibleElement(ctx.topOpenWindowEl)
  ) {
    const menuId = ctx.topOpenWindowId;
    const steps = STARFALL_MENU_TOURS[menuId];
    if (steps && steps.length > 0 && !ctx.dismissedMenuTours.has(menuId)) {
      const rawIdx = ctx.menuTourSteps.get(menuId) ?? 0;
      const stepIdx = Math.max(0, Math.min(steps.length - 1, rawIdx));
      const step = steps[stepIdx];
      const anchor =
        findFirstVisible(ctx.topOpenWindowEl, [
          step.selector,
          ...(step.fallbackSelector ? [step.fallbackSelector] : []),
          '.rpg-window-body'
        ]) ?? ctx.topOpenWindowEl;
      return {
        key: `tour:${menuId}:${stepIdx}`,
        element: anchor,
        title: step.title,
        body: step.body,
        mode: 'tour',
        preferredSide: step.preferredSide ?? 'left',
        popoverAvoidEl: menuId !== 'world_map' ? ctx.topOpenWindowEl : null,
        highlightTarget: anchor !== ctx.topOpenWindowEl && !anchor.classList.contains('rpg-window-body'),
        tourMeta: {
          menuId,
          stepIndex: stepIdx,
          stepCount: steps.length
        }
      };
    }
  }

  // Priority 4: Menu Dock hover pointing tooltip (floats cleanly outside the Menu Dock so no tiles are covered!)
  if (ctx.isMenuDockOpen && ctx.hoveredDockEntry && TUTORIAL_MENU_GUIDES[ctx.hoveredDockEntry]) {
    const dockBtn =
      ctx.hoveredDockEntry === 'heroes'
        ? document.getElementById('dock-switch-char')
        : ctx.hoveredDockEntry === 'chat'
          ? document.getElementById('btn-hud-chat-popout')
          : getDockButtonForMenu(ctx.hoveredDockEntry);
    if (isVisibleElement(dockBtn)) {
      const dockPanel = document.getElementById('menu-dock');
      const g = TUTORIAL_MENU_GUIDES[ctx.hoveredDockEntry];
      const hk = g.hotkey ? ` (${g.hotkey})` : '';
      return {
        key: `dock_hover:${ctx.hoveredDockEntry}`,
        element: dockBtn,
        title: `${g.label}${hk}`,
        body: g.tagline,
        mode: 'dock_hover',
        preferredSide: 'right',
        popoverAvoidEl: isVisibleElement(dockPanel) ? dockPanel : null,
        highlightTarget: false
      };
    }
  }

  // Priority 5: Live World Action HUD Arrows (only when no floating windows or menu dock obscure the canvas!)
  if (!ctx.isMenuDockOpen && ctx.openWindowIds.size === 0) {
    // 5A. Contextual NPC Interact pill when player stands near their Starfall quest NPC!
    const needsNpcTalk =
      inQuestZone &&
      (rec?.status === 'not_started' || activeStage?.objective.kind === 'talk_npc');
    if (needsNpcTalk) {
      const npcBtn = document.getElementById('btn-npc-nearby');
      if (isVisibleElement(npcBtn)) {
        return {
          key: `hud:npc:${nextQuest?.id ?? 'npc'}:${activeStage?.id ?? 'start'}`,
          element: npcBtn,
          title: `Speak with ${meta?.npcName ?? 'NPC'}`,
          body: 'Tap here (or press T) to talk and advance your Starfall quest.',
          arrowTag: 'Talk',
          mode: 'quest',
          preferredSide: 'top',
          highlightTarget: true
        };
      }
    }

    // 5B. Combat tutorial HUD buttons (Ch. 2: Attack, Step Dodge, Pebble Slot 1)
    if (activeStage && inQuestZone) {
      const sid = activeStage.id;
      if (sid === 'hit_dummies') {
        const atkBtn = document.getElementById('btn-auto-attack');
        if (isVisibleElement(atkBtn)) {
          return {
            key: `hud:${sid}:atk`,
            element: atkBtn,
            title: 'Basic Attack (Space)',
            body: 'Walk beside a Straw Dummy and tap ATK (or hold & drag to aim 360°).',
            arrowTag: 'Attack',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
      if (sid === 'cast_step') {
        const stepBtn = findFirstVisible(document, ['#movement-slots button']);
        if (stepBtn) {
          return {
            key: `hud:${sid}:step`,
            element: stepBtn,
            title: 'Step Dodge (Shift)',
            body: 'Tap Step to dash cleanly out of red enemy telegraphs and reposition fast.',
            arrowTag: 'Step',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
      if (sid === 'cast_combat_ability') {
        const slot1Btn = findFirstVisible(document, ['#spell-slots button']);
        if (slot1Btn) {
          return {
            key: `hud:${sid}:slot1`,
            element: slot1Btn,
            title: 'Combat Ability (Slot 1)',
            body: 'Tap or hold-and-drag Slot 1 to aim and land 3 Pebble hits!',
            arrowTag: 'Cast',
            mode: 'quest',
            preferredSide: 'top',
            highlightTarget: true
          };
        }
      }

      // 5C. Contextual Gather / Station pill (Fish, Chop, Mine, Cook, Smith, Brew, Attune)
      const isSkillActionStage =
        activeStage.objective.kind === 'gather_fish' ||
        activeStage.objective.kind === 'chop_tree' ||
        activeStage.objective.kind === 'mine_ore' ||
        activeStage.objective.kind === 'gather_herb' ||
        activeStage.objective.kind === 'gather_essence' ||
        activeStage.objective.kind === 'cook_recipe' ||
        activeStage.objective.kind === 'smith_recipe' ||
        activeStage.objective.kind === 'brew_elixir' ||
        activeStage.objective.kind === 'craft_rune';
      if (isSkillActionStage) {
        const skillBtn = document.getElementById('btn-skill-nearby');
        if (isVisibleElement(skillBtn)) {
          const actionLabel = skillBtn.querySelector('#skill-nearby-label')?.textContent?.trim() || 'Interact';
          return {
            key: `hud:skill:${sid}:${actionLabel}`,
            element: skillBtn,
            title: `${actionLabel} (G)`,
            body: 'Tap here (or press G) — your Tool Belt equips the right tool automatically!',
            arrowTag: actionLabel,
            mode: 'quest',
            preferredSide: 'top',
            highlightTarget: true
          };
        }
      }

      // 5D. Low-HP healing tip during King Pinch mini-boss fight
      if (sid === 'defeat_king_pinch' && ctx.player.hp < ctx.player.maxHp * 0.7) {
        const hpBtn = document.getElementById('btn-hp-pot');
        const hpCount = Number(document.getElementById('hp-pot-count')?.textContent?.trim() ?? '0');
        if (isVisibleElement(hpBtn) && hpCount > 0) {
          return {
            key: 'hud:king_pinch:heal',
            element: hpBtn,
            title: 'Heal Mid-Fight (Q)',
            body: 'Tap Quick Slot Q to eat Grilled Perch or drink a Health Potion!',
            arrowTag: 'Heal',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
    }
  }

  return null;
}

export interface RectLike {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface ComputedCoachLayout {
  side: CoachPlacement;
  popoverLeft: number;
  popoverTop: number;
  caretOffsetPx: number;
  arrowLeft: number;
  arrowTop: number;
  arrowDir: 'up' | 'down' | 'left' | 'right';
}

/**
 * Pure geometry solver that places the pointing tooltip + pulsing arrow cleanly beside
 * `targetRect` (and outside `popoverAvoidRect`, such as the dialogue card or Menu Dock, when provided)
 * without covering the clickable target and strictly clamped inside the viewport.
 */
export function computeCoachPopoverLayout(
  targetRect: RectLike,
  popoverWidth: number,
  popoverHeight: number,
  viewportWidth: number,
  viewportHeight: number,
  preferredSide: CoachPlacement = 'bottom',
  showArrow = true,
  popoverAvoidRect?: RectLike | null,
  arrowSideOverride?: CoachPlacement
): ComputedCoachLayout {
  const margin = 8;
  const order: CoachPlacement[] = [preferredSide, 'bottom', 'top', 'left', 'right'].filter(
    (s, idx, arr) => arr.indexOf(s) === idx
  ) as CoachPlacement[];

  const spacesFor = (rect: RectLike): Record<CoachPlacement, number> => ({
    bottom: viewportHeight - rect.bottom - margin,
    top: rect.top - margin,
    left: rect.left - margin,
    right: viewportWidth - rect.right - margin
  });

  const fitsIn = (spacesMap: Record<CoachPlacement, number>, side: CoachPlacement, g: number): boolean =>
    side === 'top' || side === 'bottom'
      ? spacesMap[side] >= popoverHeight + g
      : spacesMap[side] >= popoverWidth + g;

  let popAnchor: RectLike = targetRect;
  let gap = showArrow ? 34 : 10;
  let spaces = spacesFor(targetRect);
  let chosen: CoachPlacement = preferredSide;

  const avoidSpaces = popoverAvoidRect ? spacesFor(popoverAvoidRect) : null;
  const avoidFit = avoidSpaces ? order.find((s) => fitsIn(avoidSpaces, s, 12)) : undefined;

  if (popoverAvoidRect && avoidSpaces && avoidFit) {
    popAnchor = popoverAvoidRect;
    gap = 12;
    spaces = avoidSpaces;
    chosen = avoidFit;
  } else {
    const firstFit = order.find((s) => fitsIn(spaces, s, gap));
    if (firstFit) {
      chosen = firstFit;
    } else {
      // Pick whichever side maximizes available room relative to popover dimension
      chosen = order.reduce((best, s) => {
        const score = (side: CoachPlacement) =>
          side === 'top' || side === 'bottom' ? spaces[side] / Math.max(1, popoverHeight) : spaces[side] / Math.max(1, popoverWidth);
        return score(s) > score(best) ? s : best;
      }, preferredSide);
    }
  }

  const cx = targetRect.left + targetRect.width / 2;
  const cy = targetRect.top + targetRect.height / 2;

  let popoverLeft = 0;
  let popoverTop = 0;

  if (chosen === 'bottom') {
    popoverLeft = cx - popoverWidth / 2;
    popoverTop = popAnchor.bottom + gap;
  } else if (chosen === 'top') {
    popoverLeft = cx - popoverWidth / 2;
    popoverTop = popAnchor.top - gap - popoverHeight;
  } else if (chosen === 'left') {
    popoverLeft = popAnchor.left - gap - popoverWidth;
    popoverTop = cy - popoverHeight / 2;
  } else {
    popoverLeft = popAnchor.right + gap;
    popoverTop = cy - popoverHeight / 2;
  }

  popoverLeft = Math.round(Math.max(margin, Math.min(viewportWidth - popoverWidth - margin, popoverLeft)));
  popoverTop = Math.round(Math.max(margin, Math.min(viewportHeight - popoverHeight - margin, popoverTop)));

  const caretOffsetPx =
    chosen === 'top' || chosen === 'bottom'
      ? Math.round(Math.max(14, Math.min(popoverWidth - 14, cx - popoverLeft)))
      : Math.round(Math.max(14, Math.min(popoverHeight - 14, cy - popoverTop)));

  // Always attach the pulsing arrow directly to the clickable target element!
  const arrowSide: CoachPlacement = arrowSideOverride ?? chosen;
  let arrowLeft = cx;
  let arrowTop = cy;
  let arrowDir: 'up' | 'down' | 'left' | 'right' = 'up';

  if (arrowSide === 'bottom') {
    arrowLeft = cx;
    arrowTop = targetRect.bottom + 4;
    arrowDir = 'up';
  } else if (arrowSide === 'top') {
    arrowLeft = cx;
    arrowTop = targetRect.top - 4;
    arrowDir = 'down';
  } else if (arrowSide === 'left') {
    arrowLeft = targetRect.left - 4;
    arrowTop = cy;
    arrowDir = 'right';
  } else {
    arrowLeft = targetRect.right + 4;
    arrowTop = cy;
    arrowDir = 'left';
  }

  return {
    side: chosen,
    popoverLeft,
    popoverTop,
    caretOffsetPx,
    arrowLeft: Math.round(Math.max(14, Math.min(viewportWidth - 14, arrowLeft))),
    arrowTop: Math.round(Math.max(14, Math.min(viewportHeight - 14, arrowTop))),
    arrowDir
  };
}

function escapeCoachHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildArrowSvg(dir: 'up' | 'down' | 'left' | 'right'): string {
  const rot = dir === 'up' ? 0 : dir === 'right' ? 90 : dir === 'down' ? 180 : 270;
  return `<svg class="tutorial-coach-arrow-svg" viewBox="0 0 24 24" width="24" height="24" style="transform:rotate(${rot}deg)" aria-hidden="true">
    <path d="M12 1.8 L21.4 11.8 H15.8 V22.2 H8.2 V11.8 H2.6 Z" fill="#fde047" stroke="#1c1206" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M12 5.2 L17.6 11 H13.8 V19.6 H10.2 V11 H6.4 Z" fill="#fef9c3" opacity="0.72"/>
  </svg>`;
}

export function renderStarfallCoachOverlay(
  layerEl: HTMLElement,
  target: StarfallCoachTarget | null
): void {
  // Clear previous highlight rings
  document.querySelectorAll('.tutorial-inwin-target').forEach((el) => {
    if (!target || !target.highlightTarget || el !== target.element) {
      el.classList.remove('tutorial-inwin-target');
    }
  });

  if (!target) {
    if (!layerEl.hidden || layerEl.innerHTML) {
      layerEl.hidden = true;
      layerEl.innerHTML = '';
      delete layerEl.dataset.coachKey;
      delete layerEl.dataset.coachScrolledKey;
    }
    return;
  }

  if (target.highlightTarget) {
    target.element.classList.add('tutorial-inwin-target');
  }

  // Auto-scroll off-fold quest targets inside scrollable windows (e.g., Novice Cape at bottom of Bag)
  // once per target key so the pulsing arrow lands visibly on screen right away!
  if (
    target.mode === 'quest' &&
    layerEl.dataset.coachScrolledKey !== target.key &&
    typeof target.element.closest === 'function'
  ) {
    const scrollParent = target.element.closest<HTMLElement>('.rpg-window-scroll');
    if (scrollParent) {
      const sRect = scrollParent.getBoundingClientRect();
      const tRect = target.element.getBoundingClientRect();
      if (tRect.bottom > sRect.bottom - 12 || tRect.top < sRect.top + 12) {
        if (typeof target.element.scrollIntoView === 'function') {
          target.element.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior });
        }
      }
    }
    layerEl.dataset.coachScrolledKey = target.key;
  }

  const showArrow = target.mode === 'quest';
  const showCaret = !showArrow || Boolean(target.popoverAvoidEl);
  const tourControlsHtml =
    target.mode === 'tour' && target.tourMeta
      ? `<div class="tutorial-coach-footer">
          <span class="tutorial-coach-step-count">${target.tourMeta.stepIndex + 1}/${target.tourMeta.stepCount}</span>
          <div class="tutorial-coach-actions">
            ${
              target.tourMeta.stepIndex + 1 < target.tourMeta.stepCount
                ? `<button type="button" class="tutorial-coach-btn is-primary" data-coach-next="${escapeCoachHtml(target.tourMeta.menuId)}">Next ›</button>`
                : ''
            }
            <button type="button" class="tutorial-coach-btn" data-coach-dismiss="${escapeCoachHtml(target.tourMeta.menuId)}">${
              target.tourMeta.stepIndex + 1 < target.tourMeta.stepCount ? 'Got it' : 'Done ✓'
            }</button>
          </div>
        </div>`
      : '';

  const badgeLabel =
    target.mode === 'quest' ? '★ Click Here' : target.mode === 'tour' ? '★ Menu Tip' : '★ Menu Preview';

  // Rebuild DOM only when the logical target key changes so CSS animations stay buttery-smooth!
  if (layerEl.dataset.coachKey !== target.key || layerEl.hidden) {
    layerEl.hidden = false;
    layerEl.dataset.coachKey = target.key;
    layerEl.innerHTML = `
      ${
        showArrow
          ? `<div class="tutorial-coach-arrow" data-coach-arrow>
              ${buildArrowSvg('up')}
            </div>`
          : ''
      }
      <div class="tutorial-coach-popover is-mode-${target.mode}" data-coach-popover aria-label="Starfall Guide Tip">
        ${showCaret ? '<span class="tutorial-coach-caret" data-coach-caret aria-hidden="true"></span>' : ''}
        <div class="tutorial-coach-head">
          <span class="tutorial-coach-pill">${badgeLabel}</span>
          <strong class="tutorial-coach-title">${escapeCoachHtml(target.title)}</strong>
        </div>
        <p class="tutorial-coach-body" aria-live="polite">${escapeCoachHtml(target.body)}</p>
        ${tourControlsHtml}
      </div>
    `;
  }

  const popoverEl = layerEl.querySelector<HTMLElement>('[data-coach-popover]');
  const caretEl = layerEl.querySelector<HTMLElement>('[data-coach-caret]');
  const arrowEl = layerEl.querySelector<HTMLElement>('[data-coach-arrow]');
  if (!popoverEl) return;

  const targetRect = target.element.getBoundingClientRect();
  const avoidRect = target.popoverAvoidEl && isVisibleElement(target.popoverAvoidEl)
    ? target.popoverAvoidEl.getBoundingClientRect()
    : null;
  const popRect = popoverEl.getBoundingClientRect();
  const popW = Math.max(190, Math.min(262, popRect.width || 236));
  const popH = Math.max(54, popRect.height || 82);

  const layout = computeCoachPopoverLayout(
    targetRect,
    popW,
    popH,
    window.innerWidth,
    window.innerHeight,
    target.preferredSide ?? 'bottom',
    showArrow,
    avoidRect,
    target.arrowSideOverride
  );

  popoverEl.style.left = `${layout.popoverLeft}px`;
  popoverEl.style.top = `${layout.popoverTop}px`;
  popoverEl.dataset.side = layout.side;

  if (caretEl) {
    if (layout.side === 'top' || layout.side === 'bottom') {
      caretEl.style.left = `${layout.caretOffsetPx}px`;
      caretEl.style.top = '';
    } else {
      caretEl.style.top = `${layout.caretOffsetPx}px`;
      caretEl.style.left = '';
    }
  }

  if (arrowEl) {
    arrowEl.style.left = `${layout.arrowLeft}px`;
    arrowEl.style.top = `${layout.arrowTop}px`;
    arrowEl.dataset.dir = layout.arrowDir;
    const svg = arrowEl.querySelector<SVGSVGElement>('.tutorial-coach-arrow-svg');
    if (svg) {
      const rot =
        layout.arrowDir === 'up'
          ? 0
          : layout.arrowDir === 'right'
            ? 90
            : layout.arrowDir === 'down'
              ? 180
              : 270;
      svg.style.transform = `rotate(${rot}deg)`;
    }
  }
}
