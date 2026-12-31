import {
  countBoardTasksAccepted,
  countBoardTasksClaimed,
  getNextTutorialQuest,
  getQuestProgress,
  STARFALL_CHAPTER_BY_QUEST_ID,
  TUTORIAL_BLUEPRINTS,
  TUTORIAL_MENU_GUIDES,
  type PlayerState,
  type TutorialDockEntryId
} from '@lutik/shared';

const STARFALL_NPC_NAME_BY_ID = new Map<string, string>(
  Object.values(TUTORIAL_BLUEPRINTS).flatMap((bp) => bp.map.npcs.map((npc) => [npc.id, npc.name] as const))
);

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
      body: 'Tap any item to equip gear, bind Food to Q, bind Mana Potions to E, or drink Stat-Buff Elixirs straight from your Bag.',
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
  herblore: [
    {
      selector: '.craft-bench-list',
      fallbackSelector: '.rpg-window-body',
      title: 'MP Potions & Stat-Buff Elixirs',
      body: 'Brew Sapphire Mana Potions for your MP Quickslot (E) and multi-minute Combat/Skilling Elixirs to drink straight from your Bag.',
      preferredSide: 'left'
    },
    {
      selector: '.craft-bench-inspector',
      fallbackSelector: '.rpg-window-body',
      title: 'Brewing Inspector',
      body: 'Wild herbs stack cleanly in your Backpack — pick a formula on the left and tap Brew 1 or batch brew right here.',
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
      title: '8-Slot Tool Belt',
      body: 'Clip Nets, Rods, Fly Rods, Spears, Harpoons, Axes, Pickaxes & Shears right here — they auto-draw while your weapon stays ready.',
      preferredSide: 'left'
    },
    {
      selector: '[data-char-subtab="style"]',
      title: 'Style & Titles',
      body: 'Equip unlocked Titles here and visit Mira the Royal Stylist in Valenhold for new looks.',
      preferredSide: 'left'
    }
  ],
  character_belt: [
    {
      selector: '[data-belt-slot="fish_net"]',
      fallbackSelector: '.belt-slot-card',
      title: 'Auto-Drawn Gathering Tools',
      body: 'Your Practice Net is clipped right here! Belted tools auto-draw when you fish, chop, mine, or forage herbs — so your weapon stays equipped and your Bag stays free.',
      preferredSide: 'left'
    },
    {
      selector: '[data-belt-slot="fish_rod"]',
      fallbackSelector: '.belt-slot-grid',
      title: '8 Dedicated Gathering Slots',
      body: 'Hold all 5 Fishing tools (Cast Net, Rod, Fly Rod, Spear, Harpoon) plus your Axe, Pickaxe & Herbalist Shears — each slot unlocks new catches and resource tiers.',
      preferredSide: 'left'
    },
    {
      selector: '[data-belt-remove]',
      fallbackSelector: '.belt-slot-foot',
      title: 'Equip from Bag, Swap & To Bag',
      body: 'From now on, just equip new tools straight from Bag → To Tool Belt! Come back here anytime to Swap in stronger tiers or move any tool back To Bag.',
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
      title: '15 Skills & Level Unlock Guides',
      body: 'Tap any skill card to see every tool, fish, ore, tree, crop, pasture & crafting recipe unlocked as you level.',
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
      selector: '.quest-meta-line, .quest-row[data-quest-id]',
      fallbackSelector: '.quest-msq-strip-main',
      title: 'See Where Every Quest Starts',
      body: 'Each quest lists its Start NPC and exact zone/landmark. Tap any quest to read its full Journal, requirements & rewards.',
      preferredSide: 'left'
    },
    {
      selector: '[data-pin-quest]',
      fallbackSelector: '.quest-msq-strip',
      title: 'Pin to HUD & Guidance Arrow',
      body: 'Tap Track on HUD / Pin to display a quest at top-left and aim your golden arrow straight to the next objective.',
      preferredSide: 'left'
    },
    {
      selector: '.quest-filter-row, #btn-quest-back',
      fallbackSelector: '.rpg-window-body',
      title: 'Browse & Filter All Quests',
      body: 'Switch between Active (yellow), Open to start (red), and Done (green) quests — plus Story & Side tabs on the mainland.',
      preferredSide: 'left'
    },
    {
      selector: '[data-quests-tab="bounties"], #btn-quest-back',
      fallbackSelector: '.quest-top-bar',
      title: 'Daily Bounties & World Events',
      body: 'Check the Bounties tab on the mainland for Town Board contracts, live World Events, and 3 rotating Daily Bounties.',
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
  merchant: [
    {
      selector: '[data-merchant-tab="sell"]',
      fallbackSelector: '.rpg-window-body',
      title: 'Sell Loot at Town Shops',
      body: 'Loot can only be sold at Town Shops or Valenhold’s Grand Exchange — switch to Sell to cash in bag & pouch items.',
      preferredSide: 'left'
    },
    {
      selector: '[data-merchant-tab="stock"]',
      fallbackSelector: '.rpg-window-body',
      title: 'Stock Up for the Road',
      body: 'Buy Town Return Scrolls, potions, starter tools, and early gear directly from town shopkeepers.',
      preferredSide: 'left'
    },
    {
      selector: '[data-merchant-tab="buyback"]',
      fallbackSelector: '.rpg-window-body',
      title: 'Buyback Safety Net',
      body: 'Accidentally sold something precious? Reclaim recent sales at exact cost in Buyback, or Lock gear in Sell.',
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
  /** Exact ID of the NPC currently open in #rpg-dialogue-overlay (prevents highlighting choices on wrong NPCs). */
  activeDialogueNpcId?: string | null;
  /** Exact ID of the NPC currently bound to #btn-npc-nearby (prevents highlighting wrong NPCs like Heal: Lyra when Garrick is needed). */
  nearestNpcId?: string | null;
  /** Exact kind of the resource/station node currently bound to #btn-skill-nearby (prevents highlighting wrong gather/craft nodes). */
  nearestSkillNodeKind?: string | null;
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
    const pinnedHud = document.getElementById('pinned-quest-hud');
    return {
      key: `quest:${stageKey}:toggle:${menuId}`,
      element: toggleBtn,
      title: `Open Menu → ${label}`,
      body: `Tap ☰ to open ${label}${hk}.`,
      arrowTag: 'Menu',
      mode: 'quest',
      preferredSide: 'bottom',
      popoverAvoidEl: isVisibleElement(pinnedHud) ? pinnedHud : null,
      arrowSideOverride: 'bottom',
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
        preferredSide: 'left',
        popoverAvoidEl: bagWin,
        arrowSideOverride: 'bottom',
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
        popoverAvoidEl: bagWin,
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
        popoverAvoidEl: bagWin,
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

function resolveToolBeltEquipTarget(
  stageKey: string,
  templateId: string,
  beltSlot: string,
  toolDisplayName: string,
  beltTipBody: string,
  ctx: StarfallCoachContext
): StarfallCoachTarget | null {
  const bagItem = ctx.player.inventory.find((it) => it.templateId === templateId);
  const handItem = ctx.player.equipment?.weapon?.templateId === templateId ? ctx.player.equipment.weapon : undefined;
  const item = bagItem ?? handItem;
  if (!item) return null;

  // 1. If Bag's inspect tooltip is already open with the emerald "To Tool Belt" button, point straight at it!
  const stowBtn = document.querySelector<HTMLElement>(`.equip-stat-tooltip [data-stow-tool="${item.id}"]`);
  if (isVisibleElement(stowBtn)) {
    return {
      key: `quest:${stageKey}:stow:${item.id}`,
      element: stowBtn,
      title: `Equip ${toolDisplayName}`,
      body: beltTipBody,
      arrowTag: 'To Belt',
      mode: 'quest',
      preferredSide: 'top',
      highlightTarget: true
    };
  }

  // 2. Primary path: if Bag (I) is open and the tool is in Bag, guide Backpack tab -> Tap tool -> To Tool Belt!
  const bagWin = ctx.getWindowEl('inventory');
  if (bagItem && bagWin && isVisibleElement(bagWin)) {
    const backpackTab = bagWin.querySelector<HTMLElement>('[data-bag-subtab="backpack"]');
    if (backpackTab && isVisibleElement(backpackTab) && !backpackTab.classList.contains('active')) {
      return {
        key: `quest:${stageKey}:bagtab`,
        element: backpackTab,
        title: 'Switch to Backpack',
        body: `Your ${toolDisplayName} is waiting in the main Backpack tab.`,
        arrowTag: 'Backpack',
        mode: 'quest',
        preferredSide: 'left',
        popoverAvoidEl: bagWin,
        arrowSideOverride: 'bottom',
        highlightTarget: true
      };
    }
    const inlineStowBtn = bagWin.querySelector<HTMLElement>(`[data-stow-tool="${item.id}"]`);
    if (isVisibleElement(inlineStowBtn)) {
      return {
        key: `quest:${stageKey}:inline_stow:${item.id}`,
        element: inlineStowBtn,
        title: `Equip ${toolDisplayName}`,
        body: beltTipBody,
        arrowTag: 'To Belt',
        mode: 'quest',
        preferredSide: 'left',
        popoverAvoidEl: bagWin,
        highlightTarget: true
      };
    }
    const tileBtn = bagWin.querySelector<HTMLElement>(`[data-inspect-bag="${item.id}"]`);
    if (isVisibleElement(tileBtn)) {
      return {
        key: `quest:${stageKey}:tile:${item.id}`,
        element: tileBtn,
        title: `Tap ${item.name}`,
        body: `Tap your ${toolDisplayName} in Bag and hit To Tool Belt to clip it on.`,
        arrowTag: 'Tap Tool',
        mode: 'quest',
        preferredSide: 'left',
        popoverAvoidEl: bagWin,
        highlightTarget: true
      };
    }
  }

  // 3. Smart fallback: if Character (C) window is already open (or the tool was equipped in weapon hand),
  // guide seamlessly to Belt tab -> direct 1-tap Equip button!
  const charWin = ctx.getWindowEl('character');
  if (charWin && isVisibleElement(charWin)) {
    const beltTab = charWin.querySelector<HTMLElement>('[data-char-subtab="belt"]');
    if (beltTab && isVisibleElement(beltTab) && !beltTab.classList.contains('active')) {
      return {
        key: `quest:${stageKey}:belttab`,
        element: beltTab,
        title: 'Open Your Tool Belt',
        body: 'Tap Belt to clip your tool straight onto your 8-slot Tool Belt.',
        arrowTag: 'Belt Tab',
        mode: 'quest',
        preferredSide: 'left',
        popoverAvoidEl: charWin,
        arrowSideOverride: 'bottom',
        highlightTarget: true
      };
    }
    const slotEquipBtn = findFirstVisible(charWin, [
      `[data-belt-stow-item="${item.id}"]`,
      `[data-belt-slot="${beltSlot}"] [data-belt-stow-item]`,
      `[data-belt-slot="${beltSlot}"]`
    ]);
    if (slotEquipBtn) {
      return {
        key: `quest:${stageKey}:belt_equip:${item.id}`,
        element: slotEquipBtn,
        title: `Equip ${toolDisplayName}`,
        body: beltTipBody,
        arrowTag: 'Equip',
        mode: 'quest',
        preferredSide: 'left',
        popoverAvoidEl: charWin,
        highlightTarget: true
      };
    }
  }

  // 4. Default entry: open Bag (I) to equip straight to Tool Belt (or Character if currently held in weapon hand)!
  if (!bagItem && handItem) {
    return makeOpenMenuTarget(
      stageKey,
      'character',
      ctx.isMenuDockOpen,
      `Open Character (C) → Belt to move ${toolDisplayName} from your weapon hand onto your Tool Belt.`
    );
  }
  return makeOpenMenuTarget(
    stageKey,
    'inventory',
    ctx.isMenuDockOpen,
    `Open Bag (I) to equip ${toolDisplayName} onto your Tool Belt.`
  );
}

/**
 * Resolves the single highest-priority Starfall pulsing arrow + pointing tooltip target
 * for the player's current screen state. Returns `null` when nothing should be displayed.
 */
export function resolveStarfallCoachTarget(ctx: StarfallCoachContext): StarfallCoachTarget | null {
  if (ctx.isCutsceneActive) return null;

  const nextQuest = getNextTutorialQuest(ctx.player);
  const rec = nextQuest ? getQuestProgress(ctx.player, nextQuest.id) : null;
  const meta = nextQuest ? STARFALL_CHAPTER_BY_QUEST_ID[nextQuest.id] : null;
  const activeStage = nextQuest && rec && rec.status === 'in_progress' ? nextQuest.stages[rec.stage] : null;
  const inQuestZone = Boolean(meta && ctx.currentZoneId === meta.zoneId);
  const requiredNpcId: string | null = !inQuestZone
    ? null
    : rec?.status === 'not_started'
      ? (nextQuest?.startNpcId ?? null)
      : activeStage?.objective.kind === 'talk_npc'
        ? activeStage.objective.npcId
        : activeStage?.objective.kind === 'sell_item_shop' || activeStage?.objective.kind === 'buy_item_shop'
          ? 'npc_tut_merchant'
          : activeStage?.objective.kind === 'board_accept' || activeStage?.objective.kind === 'board_claim'
            ? (activeStage.objective.boardId ?? 'board_starfall_harbor')
            : null;

  // Priority 1: Active NPC dialogue overlay — point cleanly at the primary quest accept / turn-in button,
  // ONLY when speaking with the exact required Starfall quest NPC (never on wrong NPCs!),
  // while floating the tooltip cleanly ABOVE the dialogue card so zero story text is covered!
  if (ctx.isDialogueOpen) {
    const dialogueMatchesQuestNpc =
      ctx.activeDialogueNpcId === undefined
        ? true
        : Boolean(requiredNpcId && ctx.activeDialogueNpcId === requiredNpcId);
    const dlgOverlay = dialogueMatchesQuestNpc ? document.getElementById('rpg-dialogue-overlay') : null;
    if (dlgOverlay && isVisibleElement(dlgOverlay)) {
      const isShopStage =
        activeStage?.objective.kind === 'sell_item_shop' || activeStage?.objective.kind === 'buy_item_shop';
      const choiceBtn = findFirstVisible(dlgOverlay, [
        '.rpg-dlg-choice-btn.tone-turnin:not([disabled])',
        '.rpg-dlg-choice-btn.tone-quest:not([disabled])',
        '.rpg-dlg-reply-btn.tone-turnin:not([disabled])',
        '.rpg-dlg-reply-btn.tone-quest:not([disabled])',
        ...(isShopStage ? ['.rpg-dlg-choice-btn[data-choice-action="open_service"]:not([disabled])'] : [])
      ]);
      if (choiceBtn) {
        const dlgCard =
          findFirstVisible(dlgOverlay, ['.rpg-dlg-card', '#rpg-dlg-card', '.rpg-dlg-stage']) ?? dlgOverlay;
        const isServiceBtn = choiceBtn.dataset.choiceAction === 'open_service';
        return {
          key: `dialogue:${ctx.activeDialogueNpcId ?? 'npc'}:${choiceBtn.textContent?.trim() ?? 'choice'}`,
          element: choiceBtn,
          title: isServiceBtn ? 'Open Town Shop' : 'Quest Conversation',
          body: isServiceBtn
            ? 'Tap to open Shopkeeper Maren’s Provisioner Store.'
            : 'Tap the highlighted option to continue.',
          arrowTag: isServiceBtn ? 'Shop' : 'Tap',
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

  // Priority 2: Active Quest-Driven Menu & Crafting Actions
  if (activeStage && nextQuest) {
    const sid = activeStage.id;

    if (sid === 'equip_novice_cape') {
      const target = resolveBagEquipTarget(sid, ['starfall_novice_cape'], 'Starfall Novice Cape', ctx);
      if (target) return target;
    }

    if (sid === 'inspect_quest_journal') {
      const questsWin = ctx.getWindowEl('quests');
      if (questsWin && isVisibleElement(questsWin)) {
        const backBtn = questsWin.querySelector<HTMLElement>('#btn-quest-back');
        if (backBtn && isVisibleElement(backBtn)) {
          return {
            key: `quest:${sid}:back_to_list`,
            element: backBtn,
            title: 'See All Quests & Where They Start',
            body: 'Start NPC & location sit right below! Tap ← All Quests to browse active & upcoming quests.',
            arrowTag: 'All Quests',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: questsWin,
            arrowSideOverride: 'bottom',
            highlightTarget: true
          };
        }
        const questsTab = questsWin.querySelector<HTMLElement>('[data-quests-tab="quests"]');
        if (questsTab && isVisibleElement(questsTab) && !questsTab.classList.contains('active')) {
          return {
            key: `quest:${sid}:quests_tab`,
            element: questsTab,
            title: 'Switch to Quests Tab',
            body: 'View your active, open, and completed quests here.',
            arrowTag: 'Quests',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: questsWin,
            arrowSideOverride: 'bottom',
            highlightTarget: true
          };
        }
        const inspectRow = findFirstVisible(questsWin, [
          '.quest-row[data-quest-id="quest_tut_02_training_yard"]',
          '.quest-row[data-quest-id]',
          '.quest-msq-strip-main[data-quest-id]'
        ]);
        if (inspectRow) {
          return {
            key: `quest:${sid}:row:${inspectRow.dataset.questId ?? 'any'}`,
            element: inspectRow,
            title: 'Tap a Quest to Inspect',
            body: 'Each row shows status (Active / Open / Done), Start NPC & location. Tap here to view full steps & HUD Pin!',
            arrowTag: 'Inspect',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: questsWin,
            highlightTarget: true
          };
        }
      }
      if (!ctx.isMenuDockOpen) {
        const toggleBtn = getMenuToggleButton();
        if (toggleBtn) {
          const pinnedHud = document.getElementById('pinned-quest-hud');
          return {
            key: `quest:${sid}:toggle:quests`,
            element: toggleBtn,
            title: 'Open Quests Menu (J)',
            body: 'Tap ☰ → Quests (J) — or tap your top-left Quest Tracker — to see quests & where each starts.',
            arrowTag: 'Menu',
            mode: 'quest',
            preferredSide: 'bottom',
            popoverAvoidEl: isVisibleElement(pinnedHud) ? pinnedHud : null,
            arrowSideOverride: 'bottom',
            highlightTarget: true
          };
        }
      }
      const openQuests = makeOpenMenuTarget(
        sid,
        'quests',
        ctx.isMenuDockOpen,
        'Browse Active & Open quests, check where each starts, and pin objectives to your HUD.'
      );
      if (openQuests) return openQuests;
    }

    if (sid === 'equip_reed_net' || sid === 'equip_pip_net') {
      const target = resolveToolBeltEquipTarget(
        sid,
        'starfall_practice_net',
        'fish_net',
        'Starfall Practice Net',
        'Tap To Tool Belt to clip Old Reed’s Net onto your Tool Belt — next we’ll open your Tool Belt once to show all 8 slots!',
        ctx
      );
      if (target) return target;
    }

    if (sid === 'inspect_tool_belt') {
      const charWin = ctx.getWindowEl('character');
      if (charWin && isVisibleElement(charWin)) {
        const beltTab = charWin.querySelector<HTMLElement>('[data-char-subtab="belt"]');
        if (beltTab && isVisibleElement(beltTab) && !beltTab.classList.contains('active')) {
          return {
            key: `quest:${sid}:belttab`,
            element: beltTab,
            title: 'Open Your Tool Belt',
            body: 'Your Practice Net is belted! Tap Belt to see your 8-slot Tool Belt and all its features.',
            arrowTag: 'Belt Tab',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: charWin,
            arrowSideOverride: 'bottom',
            highlightTarget: true
          };
        }
      } else {
        const openChar = makeOpenMenuTarget(
          sid,
          'character',
          ctx.isMenuDockOpen,
          'Practice Net belted! Open Character (C) → Belt once to inspect all 8 Tool Belt slots and features.'
        );
        if (openChar) return openChar;
      }
    }

    if (sid === 'equip_callum_hatchet' || sid === 'equip_pip_hatchet') {
      const target = resolveToolBeltEquipTarget(
        sid,
        'starfall_practice_hatchet',
        'axe',
        'Starfall Practice Hatchet',
        'Tap To Tool Belt right from Bag — your belted Hatchet auto-draws whenever you chop trees!',
        ctx
      );
      if (target) return target;
    }

    if (sid === 'inspect_resource_pouches') {
      const bagWin = ctx.getWindowEl('inventory');
      if (bagWin && isVisibleElement(bagWin)) {
        const pouchesTab = bagWin.querySelector<HTMLElement>('[data-bag-subtab="pouches"]');
        if (pouchesTab && isVisibleElement(pouchesTab)) {
          return {
            key: `quest:${sid}:pouches_tab`,
            element: pouchesTab,
            title: 'Inspect Resource Pouches',
            body: 'Raw fish, logs, ores, herbs & runes auto-pack here — crafting stations pull straight from Pouches!',
            arrowTag: 'Pouches',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: bagWin,
            arrowSideOverride: 'bottom',
            highlightTarget: true
          };
        }
      }
      const openBag = makeOpenMenuTarget(
        sid,
        'inventory',
        ctx.isMenuDockOpen,
        'Open Bag (I) to see where your gathered fish and oak logs auto-packed!'
      );
      if (openBag) return openBag;
    }

    if (sid === 'bind_food_quickslot') {
      const foodPriority = ['grilled_perch', 'seared_trout', 'smoked_bass', 'golden_carp_feast', 'angler_herb_skewer'];
      const foodItem =
        foodPriority
          .map((tplId) => ctx.player.inventory.find((it) => it.templateId === tplId))
          .find((it): it is NonNullable<typeof it> => Boolean(it)) ?? null;
      if (foodItem) {
        const cookWin = ctx.getWindowEl('cooking');
        if (cookWin && isVisibleElement(cookWin)) {
          const cookBindQ = findFirstVisible(cookWin, [`[data-cook-bind="0:${foodItem.templateId}"]`]);
          if (cookBindQ) {
            return {
              key: `quest:${sid}:cook_bind:${foodItem.templateId}`,
              element: cookBindQ,
              title: `Bind ${foodItem.name} to Food (Q)`,
              body: 'Cooked food is your primary HP healer — bind it to Quickslot Q for 1-tap healing in combat!',
              arrowTag: 'Bind Food',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: cookWin,
              highlightTarget: true
            };
          }
        }
        const bindQBtn = findFirstVisible(document, [`.equip-stat-tooltip [data-bind-quick="0:${foodItem.templateId}"]`]);
        if (bindQBtn) {
          return {
            key: `quest:${sid}:bind:${foodItem.templateId}`,
            element: bindQBtn,
            title: `Bind ${foodItem.name} to Food (Q)`,
            body: 'Cooked food is your primary HP healer — tap Bind Food (Q) for 1-tap healing mid-fight.',
            arrowTag: 'Bind Food',
            mode: 'quest',
            preferredSide: 'top',
            highlightTarget: true
          };
        }
        const bagWin = ctx.getWindowEl('inventory');
        if (bagWin && isVisibleElement(bagWin)) {
          const backpackTab = bagWin.querySelector<HTMLElement>('[data-bag-subtab="backpack"]');
          if (backpackTab && isVisibleElement(backpackTab) && !backpackTab.classList.contains('active')) {
            return {
              key: `quest:${sid}:bagtab`,
              element: backpackTab,
              title: 'Switch to Backpack',
              body: `Your ${foodItem.name} is ready in the Backpack tab.`,
              arrowTag: 'Backpack',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: bagWin,
              arrowSideOverride: 'bottom',
              highlightTarget: true
            };
          }
          const inlineBindBtn = findFirstVisible(bagWin, [`[data-bind-quick="0:${foodItem.templateId}"]`]);
          if (inlineBindBtn) {
            return {
              key: `quest:${sid}:inline_bind:${foodItem.templateId}`,
              element: inlineBindBtn,
              title: `Bind ${foodItem.name} to Food (Q)`,
              body: 'Cooked food is your primary HP healer — tap Bind Food (Q) for 1-tap healing mid-fight.',
              arrowTag: 'Bind Food',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: bagWin,
              highlightTarget: true
            };
          }
          const tileBtn = bagWin.querySelector<HTMLElement>(`[data-inspect-bag="${foodItem.id}"]`);
          if (isVisibleElement(tileBtn)) {
            return {
              key: `quest:${sid}:tile:${foodItem.id}`,
              element: tileBtn,
              title: `Tap ${foodItem.name}`,
              body: 'Tap your cooked food to bind it into your Food Quickslot (Q) for combat.',
              arrowTag: 'Tap Food',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: bagWin,
              highlightTarget: true
            };
          }
        }
        const openBag = makeOpenMenuTarget(
          sid,
          'inventory',
          ctx.isMenuDockOpen,
          `Open Bag (I) to bind ${foodItem.name} to your Food Quickslot (Q).`
        );
        if (openBag) return openBag;
      }
    }

    if (sid === 'bind_mp_quickslot') {
      const mpPriority = ['mana_potion', 'greater_mana_potion', 'supreme_mana_potion'];
      const mpItem =
        mpPriority
          .map((tplId) => ctx.player.inventory.find((it) => it.templateId === tplId))
          .find((it): it is NonNullable<typeof it> => Boolean(it)) ?? null;
      if (mpItem) {
        const herbWin = ctx.getWindowEl('herblore');
        if (herbWin && isVisibleElement(herbWin)) {
          const craftBindE = findFirstVisible(herbWin, [`[data-craft-bind="1:${mpItem.templateId}"]`]);
          if (craftBindE) {
            return {
              key: `quest:${sid}:herb_bind:${mpItem.templateId}`,
              element: craftBindE,
              title: `Bind ${mpItem.name} to MP (E)`,
              body: 'Crafted Mana Potions slot into MP Quickslot (E) for instant mana refills mid-fight!',
              arrowTag: 'Bind MP',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: herbWin,
              highlightTarget: true
            };
          }
        }
        const bindEBtn = findFirstVisible(document, [`.equip-stat-tooltip [data-bind-quick="1:${mpItem.templateId}"]`]);
        if (bindEBtn) {
          return {
            key: `quest:${sid}:bind:${mpItem.templateId}`,
            element: bindEBtn,
            title: `Bind ${mpItem.name} to MP (E)`,
            body: 'Tap Bind MP (E) so you can refill Mana mid-fight with one tap.',
            arrowTag: 'Bind MP',
            mode: 'quest',
            preferredSide: 'top',
            highlightTarget: true
          };
        }
        const bagWin = ctx.getWindowEl('inventory');
        if (bagWin && isVisibleElement(bagWin)) {
          const backpackTab = bagWin.querySelector<HTMLElement>('[data-bag-subtab="backpack"]');
          if (backpackTab && isVisibleElement(backpackTab) && !backpackTab.classList.contains('active')) {
            return {
              key: `quest:${sid}:bagtab`,
              element: backpackTab,
              title: 'Switch to Backpack',
              body: `Your brewed ${mpItem.name} is ready in the Backpack tab.`,
              arrowTag: 'Backpack',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: bagWin,
              arrowSideOverride: 'bottom',
              highlightTarget: true
            };
          }
          const inlineBindBtn = findFirstVisible(bagWin, [`[data-bind-quick="1:${mpItem.templateId}"]`]);
          if (inlineBindBtn) {
            return {
              key: `quest:${sid}:inline_bind:${mpItem.templateId}`,
              element: inlineBindBtn,
              title: `Bind ${mpItem.name} to MP (E)`,
              body: 'Tap Bind MP (E) so you can refill Mana mid-fight with one tap.',
              arrowTag: 'Bind MP',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: bagWin,
              highlightTarget: true
            };
          }
          const tileBtn = bagWin.querySelector<HTMLElement>(`[data-inspect-bag="${mpItem.id}"]`);
          if (isVisibleElement(tileBtn)) {
            return {
              key: `quest:${sid}:tile:${mpItem.id}`,
              element: tileBtn,
              title: `Tap ${mpItem.name}`,
              body: 'Tap your freshly brewed Mana Potion to bind it into your MP Quickslot (E).',
              arrowTag: 'Tap MP Pot',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: bagWin,
              highlightTarget: true
            };
          }
        }
        const openBag = makeOpenMenuTarget(
          sid,
          'inventory',
          ctx.isMenuDockOpen,
          `Open Bag (I) to bind ${mpItem.name} to your MP Quickslot (E).`
        );
        if (openBag) return openBag;
      }
    }

    if (sid === 'equip_taggart_pickaxe' || sid === 'equip_bramwell_pickaxe') {
      const target = resolveToolBeltEquipTarget(
        sid,
        'starfall_practice_pickaxe',
        'pickaxe',
        'Starfall Practice Pickaxe',
        'Tap To Tool Belt right from Bag — your belted Pickaxe auto-draws whenever you mine ore veins!',
        ctx
      );
      if (target) return target;
    }

    if (sid === 'forage_sunleaf_herbs' && !ctx.player.toolBelt?.shears) {
      const target = resolveToolBeltEquipTarget(
        sid,
        'starfall_practice_shears',
        'shears',
        'Starfall Practice Shears',
        'Tap To Tool Belt right from Bag — your belted Shears auto-draw whenever you forage wild herbs!',
        ctx
      );
      if (target) return target;
    }

    if (sid === 'equip_bronze_weapon') {
      const classWeaponId =
        ctx.player.classId === 'ranger'
          ? 'starfall_oak_shortbow'
          : ctx.player.classId === 'wizard'
            ? 'starfall_bronze_staff'
            : 'starfall_bronze_sword';
      const target = resolveBagEquipTarget(
        sid,
        [classWeaponId],
        'Bronze Weapon',
        ctx
      );
      if (target) return target;
    }

    if (sid === 'drink_first_elixir') {
      const elixirIds = ['elixir_might', 'elixir_arcana', 'elixir_ironbark', 'tonic_prospector'];
      const elixirItem = ctx.player.inventory.find((it) => elixirIds.includes(it.templateId));
      if (elixirItem) {
        const useBtn = document.querySelector<HTMLElement>(`.equip-stat-tooltip [data-use="${elixirItem.id}"]`);
        if (isVisibleElement(useBtn)) {
          return {
            key: `quest:${sid}:use:${elixirItem.id}`,
            element: useBtn,
            title: `Drink ${elixirItem.name} from Bag`,
            body: 'Stat-buff Elixirs don’t use quickslots — drink them straight from your Bag for lasting power alongside Food (Q) & MP (E)!',
            arrowTag: 'Drink',
            mode: 'quest',
            preferredSide: 'top',
            highlightTarget: true
          };
        }
        const bagWin = ctx.getWindowEl('inventory');
        if (bagWin && isVisibleElement(bagWin)) {
          const backpackTab = bagWin.querySelector<HTMLElement>('[data-bag-subtab="backpack"]');
          if (backpackTab && isVisibleElement(backpackTab) && !backpackTab.classList.contains('active')) {
            return {
              key: `quest:${sid}:bagtab`,
              element: backpackTab,
              title: 'Switch to Backpack',
              body: `Your brewed ${elixirItem.name} is waiting in the Backpack tab.`,
              arrowTag: 'Backpack',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: bagWin,
              arrowSideOverride: 'bottom',
              highlightTarget: true
            };
          }
          const inlineUseBtn = bagWin.querySelector<HTMLElement>(`[data-use="${elixirItem.id}"]`);
          if (isVisibleElement(inlineUseBtn)) {
            return {
              key: `quest:${sid}:inline_use:${elixirItem.id}`,
              element: inlineUseBtn,
              title: `Drink ${elixirItem.name} from Bag`,
              body: 'Stat-buff Elixirs don’t use quickslots — drink them straight from your Bag for lasting power alongside Food (Q) & MP (E)!',
              arrowTag: 'Drink',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: bagWin,
              highlightTarget: true
            };
          }
          const tileBtn = bagWin.querySelector<HTMLElement>(`[data-inspect-bag="${elixirItem.id}"]`);
          if (isVisibleElement(tileBtn)) {
            return {
              key: `quest:${sid}:tile:${elixirItem.id}`,
              element: tileBtn,
              title: `Tap ${elixirItem.name}`,
              body: 'Tap your brewed Elixir and hit Drink straight from your Bag (no quickslot needed!).',
              arrowTag: 'Tap Elixir',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: bagWin,
              highlightTarget: true
            };
          }
        }
        const openBag = makeOpenMenuTarget(
          sid,
          'inventory',
          ctx.isMenuDockOpen,
          `Open Bag (I) to drink your ${elixirItem.name} straight from inventory.`
        );
        if (openBag) return openBag;
      }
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

    if (sid === 'sell_at_harbor_shop') {
      const shopWin = ctx.getWindowEl('merchant');
      if (shopWin && isVisibleElement(shopWin)) {
        const ttSellBtn = findFirstVisible(document, [
          '#equip-stat-tooltip [data-shop-sell-tpl="starfall_salvage_goblet"]:not([disabled])',
          '#equip-stat-tooltip [data-shop-sell]:not([disabled])',
          '#equip-stat-tooltip [data-shop-pouch-sell]:not([disabled])'
        ]);
        if (ttSellBtn) {
          const isGoblet = ttSellBtn.dataset.shopSellTpl === 'starfall_salvage_goblet';
          return {
            key: `quest:${sid}:tt_sell:${ttSellBtn.dataset.shopSell ?? ttSellBtn.dataset.shopPouchSell ?? 'item'}`,
            element: ttSellBtn,
            title: isGoblet ? 'Sell the Salvage Goblet (35g)' : 'Confirm Sale',
            body: isGoblet
              ? 'Tap Sell for 35g! You can Lock prized gear from selling, and any mistake stays reclaimable in Buyback.'
              : 'Tap Sell to convert unwanted loot into gold. Mistakes stay safe in the Buyback tab!',
            arrowTag: 'Sell',
            mode: 'quest',
            preferredSide: 'top',
            highlightTarget: true
          };
        }
        const sellTab = shopWin.querySelector<HTMLElement>('[data-merchant-tab="sell"]');
        if (sellTab && isVisibleElement(sellTab) && !sellTab.classList.contains('active')) {
          return {
            key: `quest:${sid}:sell_tab`,
            element: sellTab,
            title: 'Switch to the Sell Tab',
            body: 'Loot can only be sold at Town Shops or Valenhold’s Grand Exchange — open Sell to turn salvage into gold.',
            arrowTag: 'Sell Tab',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: shopWin,
            arrowSideOverride: 'bottom',
            highlightTarget: true
          };
        }
        const sellTarget = findFirstVisible(shopWin, [
          '[data-shop-sell-tpl="starfall_salvage_goblet"]:not([disabled])',
          '[data-inspect-shop-sell-tpl="starfall_salvage_goblet"]:not(.is-item-locked)',
          '[data-shop-sell]:not([disabled])',
          '[data-inspect-shop-sell]:not(.is-item-locked)',
          '[data-inspect-shop-pouch]',
          '[data-pouch-sell]:not([disabled])'
        ]);
        if (sellTarget) {
          const isBagTile = Boolean(sellTarget.dataset.inspectShopSell || sellTarget.dataset.inspectShopPouch);
          const isGoblet =
            sellTarget.dataset.shopSellTpl === 'starfall_salvage_goblet' ||
            sellTarget.dataset.inspectShopSellTpl === 'starfall_salvage_goblet';
          return {
            key: `quest:${sid}:sell_btn:${sellTarget.dataset.shopSell ?? sellTarget.dataset.inspectShopSell ?? sellTarget.dataset.inspectShopPouch ?? sellTarget.dataset.pouchSell ?? 'item'}`,
            element: sellTarget,
            title: isBagTile
              ? isGoblet
                ? 'Tap the Salvage Goblet'
                : 'Tap an Item to Sell'
              : isGoblet
                ? 'Sell the Salvage Goblet (35g)'
                : 'Sell an Item to Maren',
            body: isBagTile
              ? isGoblet
                ? 'Tap the Reef-Washed Silver Goblet in your bag, then hit Sell (35g)!'
                : 'Tap any item in your bag grid to see its sell price and hit Sell!'
              : isGoblet
                ? 'Tap Sell for 35g! You can Lock prized gear from selling, and any mistake stays reclaimable in Buyback.'
                : 'Tap Sell to convert unwanted loot into gold. Mistakes stay safe in the Buyback tab!',
            arrowTag: isBagTile ? 'Tap Item' : 'Sell',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: shopWin,
            highlightTarget: true
          };
        }
      }
    }

    if (sid === 'buy_at_harbor_shop') {
      const shopWin = ctx.getWindowEl('merchant');
      if (shopWin && isVisibleElement(shopWin)) {
        const ttBuyBtn = findFirstVisible(document, [
          '#equip-stat-tooltip [data-tt-buy="town_return_scroll"]:not([disabled])',
          '#equip-stat-tooltip [data-tt-buy]:not([disabled])'
        ]);
        if (ttBuyBtn) {
          return {
            key: `quest:${sid}:tt_buy:${ttBuyBtn.dataset.ttBuy ?? 'item'}`,
            element: ttBuyBtn,
            title: 'Buy Road Supply',
            body: 'Confirm your purchase to stock up before marching into Pinch Cove!',
            arrowTag: 'Buy',
            mode: 'quest',
            preferredSide: 'top',
            highlightTarget: true
          };
        }
        const stockTab = shopWin.querySelector<HTMLElement>('[data-merchant-tab="stock"]');
        if (stockTab && isVisibleElement(stockTab) && !stockTab.classList.contains('active')) {
          return {
            key: `quest:${sid}:stock_tab`,
            element: stockTab,
            title: 'Switch to Shop Stock',
            body: 'Now switch back to Shop Stock to spend your gold on road supplies!',
            arrowTag: 'Shop Stock',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: shopWin,
            arrowSideOverride: 'bottom',
            highlightTarget: true
          };
        }
        const buyTarget = findFirstVisible(shopWin, [
          '[data-buy="town_return_scroll"]:not([disabled])',
          '[data-inspect-shop="town_return_scroll"]',
          '[data-buy="mana_potion"]:not([disabled])',
          '[data-buy="health_potion"]:not([disabled])',
          '[data-buy]:not([disabled])',
          '[data-inspect-shop]'
        ]);
        if (buyTarget) {
          const isInspectTile = Boolean(buyTarget.dataset.inspectShop);
          return {
            key: `quest:${sid}:buy:${buyTarget.dataset.buy ?? buyTarget.dataset.inspectShop ?? 'item'}`,
            element: buyTarget,
            title: isInspectTile ? 'Inspect a Road Supply' : 'Buy a Road Supply',
            body: isInspectTile
              ? 'Tap Town Return Scroll (35g) or any supply you can afford, then hit Buy!'
              : 'Grab a Town Return Scroll (35g) or supply from Maren’s shelf for the road ahead.',
            arrowTag: isInspectTile ? 'Tap Item' : 'Buy',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: shopWin,
            highlightTarget: true
          };
        }
      }
    }

    // Crafting modal quest arrows (Cooking, Smithing, Herblore, Runecrafting)
    if (sid === 'cook_hearth_meal') {
      const cookWin = ctx.getWindowEl('cooking');
      if (cookWin && isVisibleElement(cookWin)) {
        const cookBtn = findFirstVisible(cookWin, [
          '[data-cook^="cook_grilled_perch:"]:not([disabled])',
          '[data-cook^="grilled_perch:"]:not([disabled])',
          '[data-cook]:not([disabled])'
        ]);
        if (cookBtn) {
          return {
            key: `quest:${sid}:cook`,
            element: cookBtn,
            title: 'Grill Your Fresh Fish',
            body: 'Tap Cook to grill Perch into healing food you can bind to Q or E.',
            arrowTag: 'Cook',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: cookWin,
            highlightTarget: true
          };
        }
        const perchRow = findFirstVisible(cookWin, [
          '[data-select-recipe="cook_grilled_perch"]',
          '[data-select-recipe="grilled_perch"]'
        ]);
        if (perchRow) {
          return {
            key: `quest:${sid}:select_perch`,
            element: perchRow,
            title: 'Select Grilled Perch',
            body: 'Pick Grilled Silver Perch on the left to load it on the hearth.',
            arrowTag: 'Select',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: cookWin,
            highlightTarget: true
          };
        }
      }
    }

    if (sid === 'smelt_bronze_bars') {
      const smithWin = ctx.getWindowEl('smithing');
      if (smithWin && isVisibleElement(smithWin)) {
        const smeltBtn = findFirstVisible(smithWin, ['[data-smith^="smelt_bronze_bar:"]:not([disabled])']);
        if (smeltBtn) {
          return {
            key: `quest:${sid}:smelt`,
            element: smeltBtn,
            title: 'Smelt Bronze Bars',
            body: 'Tap Smelt to pour your Copper Ore into Bronze Bars.',
            arrowTag: 'Smelt',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: smithWin,
            highlightTarget: true
          };
        }
        const barRow = findFirstVisible(smithWin, ['[data-select-recipe="smelt_bronze_bar"]']);
        if (barRow) {
          return {
            key: `quest:${sid}:select_bar`,
            element: barRow,
            title: 'Select Bronze Bar',
            body: 'Tap Bronze Bar to view your Copper Ore and start smelting.',
            arrowTag: 'Select',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: smithWin,
            highlightTarget: true
          };
        }
        const smeltTab = findFirstVisible(smithWin, ['[data-smith-tier="smelt"]']);
        if (smeltTab) {
          return {
            key: `quest:${sid}:tab_smelt`,
            element: smeltTab,
            title: 'Open Smelt Tab',
            body: 'Switch to Smelt to pour your Copper Ore into Bronze Bars.',
            arrowTag: 'Smelt',
            mode: 'quest',
            preferredSide: 'top',
            popoverAvoidEl: smithWin,
            highlightTarget: true
          };
        }
      }
    }

    if (sid === 'forge_bronze_weapon') {
      if (ctx.player.classId === 'ranger') {
        const fletchWin = ctx.getWindowEl('fletching');
        if (fletchWin && isVisibleElement(fletchWin)) {
          const fletchBtn = findFirstVisible(fletchWin, [
            '[data-fletch-rec^="smith_starfall_oak_shortbow:"]:not([disabled])'
          ]);
          if (fletchBtn) {
            return {
              key: `quest:${sid}:fletch`,
              element: fletchBtn,
              title: 'Fletch Cured Oak Shortbow',
              body: 'Tap Fletch 1 to shape your Cured Oak Shortbow at the Fletching Bench.',
              arrowTag: 'Fletch',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: fletchWin,
              highlightTarget: true
            };
          }
          const bowRow = findFirstVisible(fletchWin, ['[data-select-recipe="smith_starfall_oak_shortbow"]']);
          if (bowRow) {
            return {
              key: `quest:${sid}:select_bow`,
              element: bowRow,
              title: 'Select Cured Oak Shortbow',
              body: 'Pick Cured Oak Shortbow on the left to fletch your starter bow.',
              arrowTag: 'Select',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: fletchWin,
              highlightTarget: true
            };
          }
          const allTab = findFirstVisible(fletchWin, ['[data-fletch-cat="all"]', '[data-fletch-cat="bows"]']);
          if (allTab) {
            return {
              key: `quest:${sid}:tab_fletch`,
              element: allTab,
              title: 'Show Bows',
              body: 'Switch to All or Bows to craft your Cured Oak Shortbow.',
              arrowTag: 'Bows',
              mode: 'quest',
              preferredSide: 'top',
              popoverAvoidEl: fletchWin,
              highlightTarget: true
            };
          }
        }
      } else if (ctx.player.classId === 'wizard') {
        const fletchWin = ctx.getWindowEl('fletching');
        if (fletchWin && isVisibleElement(fletchWin)) {
          const fletchBtn = findFirstVisible(fletchWin, [
            '[data-fletch-rec^="smith_starfall_bronze_staff:"]:not([disabled])'
          ]);
          if (fletchBtn) {
            return {
              key: `quest:${sid}:craft_staff`,
              element: fletchBtn,
              title: 'Carve Runed Oak Staff',
              body: 'Tap Craft 1 to carve oak & bronze into your Runed Oak Staff.',
              arrowTag: 'Carve',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: fletchWin,
              highlightTarget: true
            };
          }
          const staffRow = findFirstVisible(fletchWin, ['[data-select-recipe="smith_starfall_bronze_staff"]']);
          if (staffRow) {
            return {
              key: `quest:${sid}:select_staff`,
              element: staffRow,
              title: 'Select Runed Oak Staff',
              body: 'Pick Runed Oak Staff on the left to carve your wooden caster staff.',
              arrowTag: 'Select',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: fletchWin,
              highlightTarget: true
            };
          }
          const allTab = findFirstVisible(fletchWin, ['[data-fletch-cat="all"]', '[data-fletch-cat="staves"]']);
          if (allTab) {
            return {
              key: `quest:${sid}:tab_fletch_staff`,
              element: allTab,
              title: 'Show Staves & All',
              body: 'Switch to All or Staves to carve your Runed Oak Staff.',
              arrowTag: 'Staves',
              mode: 'quest',
              preferredSide: 'top',
              popoverAvoidEl: fletchWin,
              highlightTarget: true
            };
          }
        }
      } else {
        const smithWin = ctx.getWindowEl('smithing');
        if (smithWin && isVisibleElement(smithWin)) {
          const orderedRecipes = ['smith_starfall_bronze_sword'];
          const forgeBtn = findFirstVisible(
            smithWin,
            orderedRecipes.map((id) => `[data-smith^="${id}:"]:not([disabled])`)
          );
          if (forgeBtn) {
            return {
              key: `quest:${sid}:forge`,
              element: forgeBtn,
              title: 'Forge Bronze Shortsword',
              body: 'Tap Forge to hammer your first real Bronze Shortsword at the anvil.',
              arrowTag: 'Forge',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: smithWin,
              highlightTarget: true
            };
          }
          const weaponRow = findFirstVisible(
            smithWin,
            orderedRecipes.map((id) => `[data-select-recipe="${id}"]`)
          );
          if (weaponRow) {
            return {
              key: `quest:${sid}:select_weapon`,
              element: weaponRow,
              title: 'Select Bronze Shortsword',
              body: 'Pick your Bronze Shortsword on the left to forge it at the anvil.',
              arrowTag: 'Select',
              mode: 'quest',
              preferredSide: 'left',
              popoverAvoidEl: smithWin,
              highlightTarget: true
            };
          }
          const bronzeTab = findFirstVisible(smithWin, ['[data-smith-tier="bronze"]']);
          if (bronzeTab) {
            return {
              key: `quest:${sid}:tab_bronze`,
              element: bronzeTab,
              title: 'Open Bronze Tab',
              body: 'Switch to Bronze to forge your Bronze Shortsword.',
              arrowTag: 'Bronze',
              mode: 'quest',
              preferredSide: 'top',
              popoverAvoidEl: smithWin,
              highlightTarget: true
            };
          }
        }
      }
    }

    if (sid === 'accept_harbor_board') {
      const boardWin = ctx.getWindowEl('quest_board');
      if (boardWin && isVisibleElement(boardWin)) {
        const acceptedHere = countBoardTasksAccepted(ctx.player, 'board_starfall_harbor');
        const stepTag = acceptedHere === 0 ? '1/2' : '2/2';
        const patrolAcceptBtn = findFirstVisible(boardWin, ['[data-tqb-accept="sf_req_pinch_crabs"]:not([disabled])']);
        if (patrolAcceptBtn) {
          return {
            key: `quest:${sid}:accept:patrol:${acceptedHere}`,
            element: patrolAcceptBtn,
            title: `Task ${stepTag}: Patrol Request`,
            body: 'Patrol tasks track monster kills live on your 4-slot HUD Task Tracker and let you keep all loot. Accept Maren’s Pinch Cove Crab Patrol!',
            arrowTag: 'Accept Patrol',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: boardWin,
            highlightTarget: true
          };
        }
        const deliveryAcceptBtn = findFirstVisible(boardWin, ['[data-tqb-accept="sf_req_galley_perch"]:not([disabled])']);
        if (deliveryAcceptBtn) {
          return {
            key: `quest:${sid}:accept:delivery:${acceptedHere}`,
            element: deliveryAcceptBtn,
            title: `Task ${stepTag}: Delivery Request`,
            body: 'Delivery tasks ask for crafted supplies — they consume the items from your Bag/Pouches on turn-in for Gold, XP & bonus skill XP. Accept Voss’s Fish Order!',
            arrowTag: 'Accept Delivery',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: boardWin,
            highlightTarget: true
          };
        }
        const fallbackAcceptBtn = findFirstVisible(boardWin, ['[data-tqb-accept]:not([disabled])']);
        if (fallbackAcceptBtn) {
          return {
            key: `quest:${sid}:accept:${acceptedHere}`,
            element: fallbackAcceptBtn,
            title: `Accept Harbor Request (${stepTag})`,
            body: 'Accept both Harbor requests — they pin straight onto your 4-slot HUD Task Tracker so you can watch progress live!',
            arrowTag: 'Accept',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: boardWin,
            highlightTarget: true
          };
        }
      }
    }

    if (sid === 'claim_harbor_board') {
      const boardWin = ctx.getWindowEl('quest_board');
      if (boardWin && isVisibleElement(boardWin)) {
        const claimedHere = countBoardTasksClaimed(ctx.player, 'board_starfall_harbor');
        const turnInStep = `${Math.min(2, claimedHere + 1)}/2`;
        const patrolClaimBtn = findFirstVisible(boardWin, ['[data-tqb-claim="sf_req_pinch_crabs"]:not([disabled])']);
        if (patrolClaimBtn) {
          return {
            key: `quest:${sid}:claim:patrol:${claimedHere}`,
            element: patrolClaimBtn,
            title: `Turn In Patrol (${turnInStep})`,
            body: 'Task Boards pay pure XP & Gold back at the exact board where you took the task — and Patrol orders let you keep every drop! Claim Maren’s Crab Patrol.',
            arrowTag: 'Turn In',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: boardWin,
            highlightTarget: true
          };
        }
        const deliveryClaimBtn = findFirstVisible(boardWin, ['[data-tqb-claim="sf_req_galley_perch"]:not([disabled])']);
        if (deliveryClaimBtn) {
          return {
            key: `quest:${sid}:claim:delivery:${claimedHere}`,
            element: deliveryClaimBtn,
            title: `Deliver Fish Order (${turnInStep})`,
            body: 'Delivery orders consume the requested 2 Grilled Perch from your Bag for Gold, XP & Cooking XP. Mainland hub boards also post 3 Daily Contracts & a Bonus Chest!',
            arrowTag: 'Deliver',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: boardWin,
            highlightTarget: true
          };
        }
        const anyClaimBtn = findFirstVisible(boardWin, ['[data-tqb-claim]:not([disabled])']);
        if (anyClaimBtn) {
          return {
            key: `quest:${sid}:claim:${claimedHere}`,
            element: anyClaimBtn,
            title: `Turn In Harbor Task (${turnInStep})`,
            body: 'Task Boards pay pure XP & Gold when you return to the same board. Manage pinned tasks anytime in Quests → Tasks!',
            arrowTag: 'Turn In',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: boardWin,
            highlightTarget: true
          };
        }
        const missingAcceptBtn = findFirstVisible(boardWin, ['[data-tqb-accept]:not([disabled])']);
        if (missingAcceptBtn) {
          return {
            key: `quest:${sid}:reaccept:${claimedHere}`,
            element: missingAcceptBtn,
            title: 'Accept Remaining Harbor Task',
            body: 'Pick up this second Harbor Task so you can finish and turn in both Starfall Harbor requests before sailing!',
            arrowTag: 'Accept',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: boardWin,
            highlightTarget: true
          };
        }
      }
    }

    if (sid === 'brew_first_mana_potion') {
      const herbWin = ctx.getWindowEl('herblore');
      if (herbWin && isVisibleElement(herbWin)) {
        const brewBtn = findFirstVisible(herbWin, ['[data-brew^="brew_mana_potion:"]:not([disabled])']);
        if (brewBtn) {
          return {
            key: `quest:${sid}:brew`,
            element: brewBtn,
            title: 'Brew Sapphire Potions',
            body: 'Steep 2 Sunleaf Herbs into 2 Sapphire Mana Potions to bind into your MP Quickslot (E).',
            arrowTag: 'Brew MP',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: herbWin,
            highlightTarget: true
          };
        }
        const rowBtn = findFirstVisible(herbWin, ['[data-select-recipe="brew_mana_potion"]']);
        if (rowBtn) {
          return {
            key: `quest:${sid}:select`,
            element: rowBtn,
            title: 'Select Sapphire Potion',
            body: 'Tap Sapphire Potion to brew MP potions for your MP Quickslot (E).',
            arrowTag: 'Select',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: herbWin,
            highlightTarget: true
          };
        }
        const allTab = findFirstVisible(herbWin, ['[data-herb-cat="all"]']);
        if (allTab) {
          return {
            key: `quest:${sid}:tab_all`,
            element: allTab,
            title: 'Show All Formulas',
            body: 'Switch to All to select Sapphire Potion.',
            arrowTag: 'All',
            mode: 'quest',
            preferredSide: 'top',
            popoverAvoidEl: herbWin,
            highlightTarget: true
          };
        }
      }
    }

    if (sid === 'brew_first_elixir') {
      const herbWin = ctx.getWindowEl('herblore');
      if (herbWin && isVisibleElement(herbWin)) {
        const brewBtn = findFirstVisible(herbWin, [
          '[data-brew^="brew_elixir_might:"]:not([disabled])',
          '[data-brew]:not([disabled])'
        ]);
        if (brewBtn) {
          return {
            key: `quest:${sid}:brew`,
            element: brewBtn,
            title: 'Brew Elixir of Might',
            body: 'Steep 2 Sunleaf Herbs into a stat-buff Elixir (+12 ATK & +6% Crit) — drunk straight from your Bag.',
            arrowTag: 'Brew',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: herbWin,
            highlightTarget: true
          };
        }
        const rowBtn = findFirstVisible(herbWin, ['[data-select-recipe="brew_elixir_might"]']);
        if (rowBtn) {
          return {
            key: `quest:${sid}:select`,
            element: rowBtn,
            title: 'Select Elixir of Might',
            body: 'Tap Elixir of Might on the left to steep your first stat-buff Elixir.',
            arrowTag: 'Select',
            mode: 'quest',
            preferredSide: 'left',
            popoverAvoidEl: herbWin,
            highlightTarget: true
          };
        }
        const allTab = findFirstVisible(herbWin, ['[data-herb-cat="all"]']);
        if (allTab) {
          return {
            key: `quest:${sid}:tab_all`,
            element: allTab,
            title: 'Show All Formulas',
            body: 'Switch to All to select Elixir of Might.',
            arrowTag: 'All',
            mode: 'quest',
            preferredSide: 'top',
            popoverAvoidEl: herbWin,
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
    const isCharacterBeltActive =
      ctx.topOpenWindowId === 'character' &&
      Boolean(ctx.topOpenWindowEl.querySelector('[data-char-subtab="belt"]')?.classList.contains('active'));
    const menuId = isCharacterBeltActive ? 'character_belt' : ctx.topOpenWindowId;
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
    // 5A. Contextual NPC Interact pill — ONLY when player stands beside the EXACT Starfall quest NPC!
    if (requiredNpcId && ctx.nearestNpcId === requiredNpcId) {
      const npcBtn = document.getElementById('btn-npc-nearby');
      if (isVisibleElement(npcBtn)) {
        const targetNpcName =
          STARFALL_NPC_NAME_BY_ID.get(requiredNpcId) ?? meta?.npcName ?? nextQuest?.startNpcName ?? 'NPC';
        const isShopObj =
          activeStage?.objective.kind === 'sell_item_shop' || activeStage?.objective.kind === 'buy_item_shop';
        const isBoardObj =
          activeStage?.objective.kind === 'board_accept' || activeStage?.objective.kind === 'board_claim';
        const boardId =
          activeStage?.objective.kind === 'board_accept' || activeStage?.objective.kind === 'board_claim'
            ? (activeStage.objective.boardId ?? 'board_starfall_harbor')
            : 'board_starfall_harbor';
        const boardTarget =
          activeStage?.objective.kind === 'board_accept' || activeStage?.objective.kind === 'board_claim'
            ? Math.max(1, activeStage.objective.count ?? 1)
            : 1;
        const boardProgress =
          activeStage?.objective.kind === 'board_claim'
            ? countBoardTasksClaimed(ctx.player, boardId)
            : activeStage?.objective.kind === 'board_accept'
              ? countBoardTasksAccepted(ctx.player, boardId)
              : 0;
        const boardBody =
          activeStage?.objective.kind === 'board_claim'
            ? boardTarget > 1 && boardProgress > 0
              ? 'Tap here (or T) to deliver & turn in your 2nd Harbor Task for XP & Gold.'
              : boardTarget > 1
                ? 'Tap here (or T) to deliver & turn in both Harbor Tasks (Patrol + Delivery) for XP & Gold.'
                : 'Tap here (or T) to turn in your finished Local Request for XP & Gold.'
            : boardTarget > 1 && boardProgress > 0
              ? 'Tap here (or T) to open the Harbor Task Board and accept the 2nd Local Request.'
              : boardTarget > 1
                ? 'Tap here (or T) to open the Harbor Task Board and accept both Local Requests (Patrol + Delivery).'
                : 'Tap here (or T) to read the Harbor Task Board and accept a Local Request.';
        return {
          key: `hud:npc:${nextQuest?.id ?? 'npc'}:${activeStage?.id ?? 'start'}:${requiredNpcId}:${boardProgress}`,
          element: npcBtn,
          title: isBoardObj
            ? `Open ${targetNpcName}`
            : isShopObj
              ? `Open ${targetNpcName}’s Shop`
              : `Speak with ${targetNpcName}`,
          body: isBoardObj
            ? boardBody
            : isShopObj
              ? 'Tap here (or T) to open her Town Shop and trade.'
              : 'Tap here (or T) to talk.',
          arrowTag: isBoardObj ? 'Board' : isShopObj ? 'Shop' : 'Talk',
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
            body: 'Walk beside a Dummy and tap ATK (or hold & drag).',
            arrowTag: 'Attack',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
      if (sid === 'cast_step') {
        const stepBtn = findFirstVisible(document, [
          '#movement-slots button[data-spell-id="beginner_nimble_step"]',
          '#movement-slots button[data-spell-id]:not(.radial-empty)',
          '#spell-slots button[data-spell-id="beginner_nimble_step"]'
        ]);
        if (stepBtn) {
          return {
            key: `hud:${sid}:step`,
            element: stepBtn,
            title: 'Step Dodge (Shift)',
            body: 'Tap Step to dash cleanly out of danger.',
            arrowTag: 'Step',
            mode: 'quest',
            preferredSide: 'left',
            highlightTarget: true
          };
        }
      }
      if (sid === 'cast_combat_ability') {
        const slot1Btn = findFirstVisible(document, [
          '#spell-slots button[data-spell-id="beginner_pebble_toss"]',
          '#spell-slots button[data-spell-id]:not([data-spell-id="beginner_nimble_step"]):not([data-spell-id="beginner_quick_patch"]):not(.radial-empty)'
        ]);
        if (slot1Btn) {
          return {
            key: `hud:${sid}:slot1`,
            element: slot1Btn,
            title: 'Pebble Toss (Slot 1)',
            body: 'Tap or drag Pebble to land 3 hits.',
            arrowTag: 'Cast',
            mode: 'quest',
            preferredSide: 'top',
            highlightTarget: true
          };
        }
      }

      // 5C. Contextual Gather / Station pill — ONLY when standing beside the EXACT required node or station kind!
      const requiredNodeKindByObjective: Partial<Record<string, string>> = {
        gather_fish: 'fishing_spot',
        chop_tree: 'tree',
        mine_ore: 'ore_vein',
        gather_herb: 'herb_patch',
        gather_essence: 'rune_essence_rock',
        cook_recipe: 'campfire',
        smith_recipe:
          sid === 'forge_bronze_weapon'
            ? ctx.player.classId === 'ranger'
              ? 'fletching_bench'
              : ctx.player.classId === 'wizard'
                ? 'crafting_bench'
                : 'anvil'
            : 'anvil',
        brew_elixir: 'cauldron',
        craft_rune: 'rune_altar'
      };
      const requiredNodeKind = requiredNodeKindByObjective[activeStage.objective.kind] ?? null;
      if (requiredNodeKind && ctx.nearestSkillNodeKind === requiredNodeKind) {
        const skillBtn = document.getElementById('btn-skill-nearby');
        if (isVisibleElement(skillBtn)) {
          const actionLabel = skillBtn.querySelector('#skill-nearby-label')?.textContent?.trim() || 'Interact';
          const skillBodyByKind: Partial<Record<string, string>> = {
            fishing_spot: 'Your belted Net auto-draws here — tap G to cast!',
            tree: 'Your belted Hatchet auto-draws here — tap G to chop!',
            ore_vein: 'Your belted Pickaxe auto-draws here — tap G to mine!',
            herb_patch: 'Your belted Shears auto-draw here — tap G to snip!',
            rune_essence_rock: 'Chip Rune Essence straight into your Rune Pouch (G).',
            campfire: 'Kitchens pull raw fish & logs straight from your Pouches (G).',
            anvil: 'Forges pull copper ore & bars straight from your Pouches (G).',
            fletching_bench: 'Fletching Benches shape bows, wooden staves, shafts & arrows straight from your Pouches (G).',
            crafting_bench: 'Crafting Benches cut gems, set rings & stitch leather armor straight from your Pouches (G).',
            cauldron:
              sid === 'brew_first_mana_potion'
                ? 'Steep Sunleaf Herbs from your Bag into Sapphire Mana Potions for MP (E) (G).'
                : 'Steep Sunleaf Herbs from your Bag into stat-buff Elixirs to drink from Bag (G).',
            rune_altar: 'Enchant arcane sigils, wards & spell scrolls at the Arcane Altar (G).'
          };
          return {
            key: `hud:skill:${sid}:${requiredNodeKind}:${actionLabel}`,
            element: skillBtn,
            title: `${actionLabel} (G)`,
            body: skillBodyByKind[requiredNodeKind] ?? 'Tap here (or G) to interact.',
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
            title: 'Eat Food Mid-Fight (Q)',
            body: 'Tap Q to eat Grilled Perch from your Food Quickslot!',
            arrowTag: 'Eat Food',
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

export interface CoachSafeMargins {
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
}

/**
 * Pure geometry solver that places the pointing tooltip + pulsing arrow cleanly beside
 * `targetRect` (and outside `popoverAvoidRect`, such as the dialogue card or Menu Dock, when provided)
 * without covering the clickable target and strictly clamped inside the safe viewport bounds.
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
  arrowSideOverride?: CoachPlacement,
  safeMargins?: CoachSafeMargins
): ComputedCoachLayout {
  const mLeft = Math.max(8, safeMargins?.left ?? 8);
  const mRight = Math.max(8, safeMargins?.right ?? 8);
  const mTop = Math.max(8, safeMargins?.top ?? 8);
  const mBottom = Math.max(8, safeMargins?.bottom ?? 8);
  const order: CoachPlacement[] = [preferredSide, 'bottom', 'top', 'left', 'right'].filter(
    (s, idx, arr) => arr.indexOf(s) === idx
  ) as CoachPlacement[];

  const spacesFor = (rect: RectLike): Record<CoachPlacement, number> => ({
    bottom: viewportHeight - rect.bottom - mBottom,
    top: rect.top - mTop,
    left: rect.left - mLeft,
    right: viewportWidth - rect.right - mRight
  });

  const fitsIn = (spacesMap: Record<CoachPlacement, number>, side: CoachPlacement, g: number): boolean =>
    side === 'top' || side === 'bottom'
      ? spacesMap[side] >= popoverHeight + g
      : spacesMap[side] >= popoverWidth + g;

  let popAnchor: RectLike = targetRect;
  let gap = showArrow ? 26 : 9;
  let spaces = spacesFor(targetRect);
  let chosen: CoachPlacement = preferredSide;

  const avoidSpaces = popoverAvoidRect ? spacesFor(popoverAvoidRect) : null;
  const avoidFit = avoidSpaces ? order.find((s) => fitsIn(avoidSpaces, s, 10)) : undefined;

  if (popoverAvoidRect && avoidSpaces && avoidFit) {
    popAnchor = popoverAvoidRect;
    gap = 10;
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

  const maxLeft = Math.max(mLeft, viewportWidth - popoverWidth - mRight);
  const maxTop = Math.max(mTop, viewportHeight - popoverHeight - mBottom);
  popoverLeft = Math.round(Math.max(mLeft, Math.min(maxLeft, popoverLeft)));
  popoverTop = Math.round(Math.max(mTop, Math.min(maxTop, popoverTop)));

  const caretOffsetPx =
    chosen === 'top' || chosen === 'bottom'
      ? Math.round(Math.max(12, Math.min(popoverWidth - 12, cx - popoverLeft)))
      : Math.round(Math.max(12, Math.min(popoverHeight - 12, cy - popoverTop)));

  // Always attach the pulsing arrow directly to the clickable target element!
  const arrowSide: CoachPlacement = arrowSideOverride ?? chosen;
  let arrowLeft = cx;
  let arrowTop = cy;
  let arrowDir: 'up' | 'down' | 'left' | 'right' = 'up';

  if (arrowSide === 'bottom') {
    arrowLeft = cx;
    arrowTop = targetRect.bottom + 3;
    arrowDir = 'up';
  } else if (arrowSide === 'top') {
    arrowLeft = cx;
    arrowTop = targetRect.top - 3;
    arrowDir = 'down';
  } else if (arrowSide === 'left') {
    arrowLeft = targetRect.left - 3;
    arrowTop = cy;
    arrowDir = 'right';
  } else {
    arrowLeft = targetRect.right + 3;
    arrowTop = cy;
    arrowDir = 'left';
  }

  return {
    side: chosen,
    popoverLeft,
    popoverTop,
    caretOffsetPx,
    arrowLeft: Math.round(Math.max(12, Math.min(viewportWidth - 12, arrowLeft))),
    arrowTop: Math.round(Math.max(12, Math.min(viewportHeight - 12, arrowTop))),
    arrowDir
  };
}

function readCoachSafeMargins(layerEl: HTMLElement, targetEl: HTMLElement, targetRect: RectLike): CoachSafeMargins {
  let safeLeft = 0;
  let safeRight = 0;
  let safeTop = 0;
  let safeBottom = 0;

  if (typeof window.getComputedStyle === 'function') {
    if (!layerEl.hidden) {
      const cs = window.getComputedStyle(layerEl);
      safeLeft = Math.max(safeLeft, parseFloat(cs.paddingLeft) || 0);
      safeRight = Math.max(safeRight, parseFloat(cs.paddingRight) || 0);
      safeTop = Math.max(safeTop, parseFloat(cs.paddingTop) || 0);
      safeBottom = Math.max(safeBottom, parseFloat(cs.paddingBottom) || 0);
    }
    const hudTop = document.querySelector<HTMLElement>('.hud-top');
    if (hudTop) {
      const hcs = window.getComputedStyle(hudTop);
      safeLeft = Math.max(safeLeft, Math.max(0, (parseFloat(hcs.paddingLeft) || 0) - 10));
      safeRight = Math.max(safeRight, Math.max(0, (parseFloat(hcs.paddingRight) || 0) - 10));
      safeTop = Math.max(safeTop, Math.max(0, (parseFloat(hcs.paddingTop) || 0) - 8));
    }
  }

  const isPhoneLandscape = window.innerWidth <= 960 && window.innerHeight <= 500;
  const baseSide = isPhoneLandscape ? 20 : 8;
  let left = Math.round(safeLeft > 0 ? Math.max(baseSide, safeLeft + 16) : baseSide);
  const right = Math.round(safeRight > 0 ? Math.max(baseSide, safeRight + 16) : baseSide);
  const top = Math.round(safeTop > 0 ? Math.max(8, safeTop + 6) : 8);
  const bottom = Math.round(safeBottom > 0 ? Math.max(8, safeBottom + 6) : 8);

  // Never let the top-left Menu tooltip jut left past the ☰ button itself (keeps it clear of earpieces/Dynamic Islands)
  if (targetEl.id === 'btn-menu-toggle' && targetRect.left > left) {
    left = Math.round(targetRect.left);
  }

  return { left, right, top, bottom };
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
  return `<svg class="tutorial-coach-arrow-svg" viewBox="0 0 24 24" width="18" height="18" style="transform:rotate(${rot}deg)" aria-hidden="true">
    <path d="M12 2.2 L20.8 11.6 H15.5 V21.8 H8.5 V11.6 H3.2 Z" fill="#ebd07c" stroke="#1e1509" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 5.4 L17 10.8 H13.6 V19.2 H10.4 V10.8 H7 Z" fill="#fef3c7" opacity="0.48"/>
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
          <span class="tutorial-coach-star" aria-hidden="true">★</span>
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
  const popW = Math.max(168, Math.min(220, popRect.width || 200));
  const popH = Math.max(40, popRect.height || 58);
  const safeMargins = readCoachSafeMargins(layerEl, target.element, targetRect);

  const layout = computeCoachPopoverLayout(
    targetRect,
    popW,
    popH,
    window.innerWidth,
    window.innerHeight,
    target.preferredSide ?? 'bottom',
    showArrow,
    avoidRect,
    target.arrowSideOverride,
    safeMargins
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
