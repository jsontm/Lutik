import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  QUEST_DEFINITIONS,
  TUTORIAL_GROVE_BLUEPRINT,
  TUTORIAL_HARBOR_BLUEPRINT,
  TUTORIAL_ISLAND_BLUEPRINT,
  TUTORIAL_RUINS_BLUEPRINT,
  type PlayerState,
  type ZoneMapData,
  type ZoneSnapshot
} from '@lutik/shared';
import {
  getBeaconVerticalOffsetTiles,
  resolveActiveNavigationBeacon
} from '../navigation';
import {
  computeCoachPopoverLayout,
  renderStarfallCoachOverlay,
  resolveStarfallCoachTarget,
  STARFALL_MENU_TOURS,
  type StarfallCoachContext
} from '../ui/tutorialCoach';

interface StubEl {
  id?: string;
  hidden: boolean;
  textContent: string;
  dataset: Record<string, string>;
  classList: {
    contains: (cls: string) => boolean;
    add: (cls: string) => void;
    remove: (cls: string) => void;
  };
  getBoundingClientRect: () => {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
  };
  querySelector: (sel: string) => StubEl | null;
  querySelectorAll: (sel: string) => StubEl[];
}

function makeStubEl(opts: {
  id?: string;
  rect?: { left: number; top: number; width: number; height: number };
  classes?: string[];
  dataset?: Record<string, string>;
  textContent?: string;
  hidden?: boolean;
  childrenBySelector?: Record<string, StubEl[]>;
} = {}): StubEl {
  const clsSet = new Set(opts.classes ?? []);
  const r = opts.rect ?? { left: 100, top: 100, width: 44, height: 44 };
  const map = opts.childrenBySelector ?? {};
  return {
    id: opts.id,
    hidden: opts.hidden ?? false,
    textContent: opts.textContent ?? '',
    dataset: opts.dataset ?? {},
    classList: {
      contains: (c) => clsSet.has(c),
      add: (c) => {
        clsSet.add(c);
      },
      remove: (c) => {
        clsSet.delete(c);
      }
    },
    getBoundingClientRect: () => ({
      left: r.left,
      top: r.top,
      right: r.left + r.width,
      bottom: r.top + r.height,
      width: r.width,
      height: r.height
    }),
    querySelector: (sel) => map[sel]?.[0] ?? null,
    querySelectorAll: (sel) => map[sel] ?? []
  };
}

function installFakeDom(opts: {
  byId?: Record<string, StubEl>;
  bySelector?: Record<string, StubEl[]>;
}): void {
  const byId = opts.byId ?? {};
  const bySel = opts.bySelector ?? {};
  (globalThis as unknown as { document: unknown }).document = {
    getElementById: (id: string) => byId[id] ?? null,
    querySelector: (sel: string) => bySel[sel]?.[0] ?? null,
    querySelectorAll: (sel: string) => bySel[sel] ?? []
  };
  (globalThis as unknown as { window: unknown }).window = {
    innerWidth: 1280,
    innerHeight: 800,
    getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' })
  };
}

function makeTutorialPlayer(overrides: Partial<PlayerState> = {}): PlayerState {
  return {
    id: 'p_starfall',
    name: 'Tester',
    classId: 'knight',
    zoneId: 'tutorial_island',
    level: 1,
    hp: 100,
    maxHp: 100,
    mp: 50,
    maxMp: 50,
    inventory: [],
    quests: {},
    tutorial: {
      active: true,
      completed: false,
      skipped: false,
      step: 'move',
      moveDirs: [],
      attackCount: 0,
      combatAbilityCount: 0,
      craftedBronzeCount: 0,
      talkedNpcs: [],
      visitedMenus: []
    },
    ...overrides
  } as unknown as PlayerState;
}

afterEach(() => {
  delete (globalThis as unknown as { document?: unknown }).document;
  delete (globalThis as unknown as { window?: unknown }).window;
});

describe('Starfall tutorial coach geometry & tours', () => {
  it('places the pointing tooltip on preferred side with 26px arrow clearance when it fits', () => {
    const layout = computeCoachPopoverLayout(
      { left: 500, top: 200, right: 544, bottom: 244, width: 44, height: 44 },
      204,
      64,
      1280,
      800,
      'bottom',
      true
    );
    expect(layout.side).toBe('bottom');
    expect(layout.arrowDir).toBe('up');
    expect(layout.popoverTop).toBe(244 + 26);
    expect(layout.arrowTop).toBe(244 + 3);
  });

  it('flips side and clamps strictly inside narrow mobile viewports (375x667)', () => {
    // Target sitting at the very bottom-right corner where bottom & right do not fit
    const layout = computeCoachPopoverLayout(
      { left: 325, top: 615, right: 369, bottom: 659, width: 44, height: 44 },
      186,
      64,
      375,
      667,
      'bottom',
      true
    );
    expect(layout.side).toBe('top');
    expect(layout.arrowDir).toBe('down');
    expect(layout.popoverLeft).toBeGreaterThanOrEqual(8);
    expect(layout.popoverLeft + 186).toBeLessThanOrEqual(375 - 8);
    expect(layout.popoverTop).toBeGreaterThanOrEqual(8);
    expect(layout.popoverTop + 64).toBeLessThanOrEqual(667 - 8);
  });

  it('floats tooltips cleanly outside popoverAvoidRect (e.g. Dialogue card or Menu Dock) while keeping pulsing arrow on target button', () => {
    const dlgCard = { left: 260, top: 650, right: 1020, bottom: 790, width: 760, height: 140 };
    const choiceBtn = { left: 360, top: 745, right: 500, bottom: 775, width: 140, height: 30 };
    const layout = computeCoachPopoverLayout(
      choiceBtn,
      204,
      64,
      1280,
      800,
      'top',
      true,
      dlgCard,
      'left'
    );
    expect(layout.side).toBe('top');
    // Popover sits completely above the dialogue card so zero dialogue text is covered
    expect(layout.popoverTop + 64).toBeLessThanOrEqual(dlgCard.top - 10);
    // Pulsing arrow stays attached directly to the left edge of the dialogue button, never clipped at viewport bottom
    expect(layout.arrowDir).toBe('right');
    expect(layout.arrowLeft).toBe(choiceBtn.left - 3);
    expect(layout.arrowTop).toBe(760);
  });

  it('defines concise pointing-tooltip tours for all core menus', () => {
    for (const menuId of ['inventory', 'character', 'spells', 'talents', 'skills', 'world_map', 'quests']) {
      const steps = STARFALL_MENU_TOURS[menuId];
      expect(steps?.length ?? 0).toBeGreaterThan(0);
      for (const s of steps) {
        expect(s.selector.length).toBeGreaterThan(0);
        expect(s.title.length).toBeGreaterThan(0);
        expect(s.body.length).toBeGreaterThan(10);
      }
    }
  });
});

describe('Starfall pulsing arrow & pointing tooltip target resolver', () => {
  it('guides equip_novice_cape step-by-step: Menu toggle → Dock Bag → Cape tile → Equip button', () => {
    const equipCapeStageIdx = QUEST_DEFINITIONS.quest_tut_01_awakening.stages.findIndex(
      (s) => s.id === 'equip_novice_cape'
    );
    expect(equipCapeStageIdx).toBeGreaterThanOrEqual(0);
    const player = makeTutorialPlayer({
      inventory: [
        {
          id: 'cape_1',
          templateId: 'starfall_novice_cape',
          name: 'Starfall Novice Cape',
          quantity: 1
        } as unknown as PlayerState['inventory'][number]
      ],
      quests: {
        quest_tut_01_awakening: {
          status: 'in_progress',
          stage: equipCapeStageIdx
        }
      }
    });

    const menuToggle = makeStubEl({ id: 'btn-menu-toggle', rect: { left: 1210, top: 8, width: 40, height: 34 } });
    const dockBag = makeStubEl({ rect: { left: 900, top: 64, width: 64, height: 48 } });
    const backpackTab = makeStubEl({ classes: ['active'] });
    const capeTile = makeStubEl({ rect: { left: 820, top: 200, width: 44, height: 44 } });
    const equipBtn = makeStubEl({ rect: { left: 560, top: 260, width: 88, height: 28 } });
    const bagWin = makeStubEl({
      rect: { left: 780, top: 110, width: 340, height: 420 },
      childrenBySelector: {
        '[data-bag-subtab="backpack"]': [backpackTab],
        '[data-inspect-bag="cape_1"]': [capeTile]
      }
    });

    const baseCtx: StarfallCoachContext = {
      player,
      currentZoneId: 'tutorial_island',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: null,
      topOpenWindowEl: null,
      openWindowIds: new Set(),
      getWindowEl: () => null,
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    };

    // Step A: Menu closed → points pulsing arrow at Menu (☰)
    installFakeDom({ byId: { 'btn-menu-toggle': menuToggle } });
    const tToggle = resolveStarfallCoachTarget(baseCtx);
    expect(tToggle?.mode).toBe('quest');
    expect(tToggle?.element).toBe(menuToggle);

    // Step B: Menu Dock open → points pulsing arrow at Bag button inside Dock
    installFakeDom({
      byId: { 'btn-menu-toggle': menuToggle },
      bySelector: { '#menu-dock .dock-btn[data-modal="inventory"]': [dockBag] }
    });
    const tDock = resolveStarfallCoachTarget({ ...baseCtx, isMenuDockOpen: true });
    expect(tDock?.mode).toBe('quest');
    expect(tDock?.element).toBe(dockBag);

    // Step C: Bag window open → points pulsing arrow straight at Novice Cape tile
    installFakeDom({ byId: { 'btn-menu-toggle': menuToggle } });
    const tTile = resolveStarfallCoachTarget({
      ...baseCtx,
      topOpenWindowId: 'inventory',
      topOpenWindowEl: bagWin as unknown as HTMLElement,
      openWindowIds: new Set(['inventory']),
      getWindowEl: (id) => (id === 'inventory' ? (bagWin as unknown as HTMLElement) : null)
    });
    expect(tTile?.mode).toBe('quest');
    expect(tTile?.element).toBe(capeTile);

    // Step D: Cape inspect popover open → points pulsing arrow straight at Equip button
    installFakeDom({
      bySelector: { '.equip-stat-tooltip [data-equip="cape_1"]': [equipBtn] }
    });
    const tEquip = resolveStarfallCoachTarget({
      ...baseCtx,
      topOpenWindowId: 'inventory',
      topOpenWindowEl: bagWin as unknown as HTMLElement,
      openWindowIds: new Set(['inventory']),
      getWindowEl: (id) => (id === 'inventory' ? (bagWin as unknown as HTMLElement) : null)
    });
    expect(tEquip?.mode).toBe('quest');
    expect(tEquip?.element).toBe(equipBtn);
  });

  it('guides spend_ability_point through Ability Tree tab → Node → +1 Rank', () => {
    const spendSpStageIdx = QUEST_DEFINITIONS.quest_tut_02_training_yard.stages.findIndex(
      (s) => s.id === 'spend_ability_point'
    );
    expect(spendSpStageIdx).toBeGreaterThanOrEqual(0);
    const player = makeTutorialPlayer({
      quests: {
        quest_tut_01_awakening: { status: 'completed', stage: 2 },
        quest_tut_02_training_yard: { status: 'in_progress', stage: spendSpStageIdx }
      }
    });

    const treeTabInactive = makeStubEl({ classes: [] });
    const treeTabActive = makeStubEl({ classes: ['active'] });
    const treeNode = makeStubEl({ dataset: { treeNode: 'knight_vanguard_1' } });
    const allocSpBtn = makeStubEl({ rect: { left: 420, top: 320, width: 96, height: 28 } });

    const spellsWinBars = makeStubEl({
      childrenBySelector: { '#tab-abilities-tree': [treeTabInactive] }
    });
    const spellsWinTree = makeStubEl({
      childrenBySelector: {
        '#tab-abilities-tree': [treeTabActive],
        '[data-tree-node]:not(.is-locked):not(.is-maxed):not([disabled])': [treeNode]
      }
    });

    const baseCtx: StarfallCoachContext = {
      player,
      currentZoneId: 'tutorial_island',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: 'spells',
      topOpenWindowEl: spellsWinBars as unknown as HTMLElement,
      openWindowIds: new Set(['spells']),
      getWindowEl: (id) => (id === 'spells' ? (spellsWinBars as unknown as HTMLElement) : null),
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    };

    installFakeDom({});
    const tTab = resolveStarfallCoachTarget(baseCtx);
    expect(tTab?.mode).toBe('quest');
    expect(tTab?.element).toBe(treeTabInactive);

    const tNode = resolveStarfallCoachTarget({
      ...baseCtx,
      topOpenWindowEl: spellsWinTree as unknown as HTMLElement,
      getWindowEl: (id) => (id === 'spells' ? (spellsWinTree as unknown as HTMLElement) : null)
    });
    expect(tNode?.mode).toBe('quest');
    expect(tNode?.element).toBe(treeNode);

    installFakeDom({
      bySelector: { '.equip-stat-tooltip [data-alloc-sp]:not([disabled])': [allocSpBtn] }
    });
    const tAlloc = resolveStarfallCoachTarget({
      ...baseCtx,
      topOpenWindowEl: spellsWinTree as unknown as HTMLElement,
      getWindowEl: (id) => (id === 'spells' ? (spellsWinTree as unknown as HTMLElement) : null)
    });
    expect(tAlloc?.mode).toBe('quest');
    expect(tAlloc?.element).toBe(allocSpBtn);
  });

  it('shows pointing-tooltip menu tour on open Character window, yields to inspect popup, and hides when dismissed', () => {
    const player = makeTutorialPlayer();
    const paperdoll = makeStubEl({ rect: { left: 820, top: 140, width: 220, height: 220 } });
    const beltTab = makeStubEl({ rect: { left: 910, top: 100, width: 72, height: 26 } });
    const charWin = makeStubEl({
      childrenBySelector: {
        '.paperdoll-stage, .paperdoll-layout, .paperdoll-layout-compact': [paperdoll],
        '[data-char-subtab="belt"]': [beltTab]
      }
    });

    const baseCtx: StarfallCoachContext = {
      player,
      currentZoneId: 'tutorial_island',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: 'character',
      topOpenWindowEl: charWin as unknown as HTMLElement,
      openWindowIds: new Set(['character']),
      getWindowEl: (id) => (id === 'character' ? (charWin as unknown as HTMLElement) : null),
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    };

    installFakeDom({});
    const step0 = resolveStarfallCoachTarget(baseCtx);
    expect(step0?.mode).toBe('tour');
    expect(step0?.element).toBe(paperdoll);
    expect(step0?.tourMeta).toEqual({ menuId: 'character', stepIndex: 0, stepCount: 3 });

    const step1 = resolveStarfallCoachTarget({
      ...baseCtx,
      menuTourSteps: new Map([['character', 1]])
    });
    expect(step1?.mode).toBe('tour');
    expect(step1?.element).toBe(beltTab);
    expect(step1?.tourMeta?.stepIndex).toBe(1);

    // Yields cleanly while an inspect tooltip (#equip-stat-tooltip) is open
    const inspectPopup = makeStubEl({ id: 'equip-stat-tooltip', rect: { left: 500, top: 200, width: 230, height: 180 } });
    installFakeDom({ byId: { 'equip-stat-tooltip': inspectPopup } });
    expect(resolveStarfallCoachTarget(baseCtx)).toBeNull();

    // Hidden once dismissed
    installFakeDom({});
    expect(
      resolveStarfallCoachTarget({
        ...baseCtx,
        dismissedMenuTours: new Set(['character'])
      })
    ).toBeNull();
  });

  it('points at quest dialogue buttons with Priority 1 and retires top-of-window guide banners in main.ts', () => {
    const player = makeTutorialPlayer();
    const questChoice = makeStubEl({ textContent: 'Accept Quest' });
    const dlgOverlay = makeStubEl({
      id: 'rpg-dialogue-overlay',
      childrenBySelector: {
        '.rpg-dlg-choice-btn.tone-quest:not([disabled])': [questChoice]
      }
    });
    installFakeDom({ byId: { 'rpg-dialogue-overlay': dlgOverlay } });

    const target = resolveStarfallCoachTarget({
      player,
      currentZoneId: 'tutorial_island',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: null,
      topOpenWindowEl: null,
      openWindowIds: new Set(),
      getWindowEl: () => null,
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: true,
      isCutsceneActive: false
    });
    expect(target?.mode).toBe('quest');
    expect(target?.element).toBe(questChoice);

    // Guardrail: legacy top-of-window Starfall guide banner markup must never return in main.ts
    const mainSrc = readFileSync(resolve(__dirname, '../main.ts'), 'utf8');
    expect(mainSrc).not.toContain('tutorial-win-guide-list');
    expect(mainSrc).not.toContain('★ Starfall Menu Tip:');
  });

  it('never highlights Heal: Lyra (#btn-npc-nearby) when Captain Garrick is required for Ch. 2', () => {
    const player = makeTutorialPlayer({
      quests: {
        quest_tut_01_awakening: { status: 'completed', stage: 2 }
      }
    });
    const npcPill = makeStubEl({
      id: 'btn-npc-nearby',
      textContent: 'Heal: Lyra',
      rect: { left: 500, top: 260, width: 118, height: 42 }
    });
    installFakeDom({ byId: { 'btn-npc-nearby': npcPill } });

    const baseCtx: StarfallCoachContext = {
      player,
      currentZoneId: 'tutorial_island',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: null,
      topOpenWindowEl: null,
      openWindowIds: new Set(),
      getWindowEl: () => null,
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    };

    // Standing beside Elder Lyra while Ch. 2 expects Captain Garrick → must NOT highlight!
    expect(
      resolveStarfallCoachTarget({
        ...baseCtx,
        nearestNpcId: 'npc_tutorial_guide'
      })
    ).toBeNull();

    // Missing nearestNpcId must also never highlight blindly
    expect(resolveStarfallCoachTarget(baseCtx)).toBeNull();

    // Walking beside Captain Garrick → highlights #btn-npc-nearby cleanly
    const garrickTarget = resolveStarfallCoachTarget({
      ...baseCtx,
      nearestNpcId: 'npc_tut_captain'
    });
    expect(garrickTarget?.mode).toBe('quest');
    expect(garrickTarget?.element).toBe(npcPill);
    expect(garrickTarget?.title).toBe('Speak with Captain Garrick');
  });

  it('guards talk_npc turn-in stages and open dialogue overlays by exact Starfall NPC ID', () => {
    const reportPipIdx = QUEST_DEFINITIONS.quest_tut_03_grove_survival.stages.findIndex(
      (s) => s.id === 'report_pip'
    );
    expect(reportPipIdx).toBeGreaterThanOrEqual(0);
    const player = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      quests: {
        quest_tut_01_awakening: { status: 'completed', stage: 2 },
        quest_tut_02_training_yard: { status: 'completed', stage: 6 },
        quest_tut_03_grove_survival: { status: 'in_progress', stage: reportPipIdx }
      }
    });

    const npcPill = makeStubEl({ id: 'btn-npc-nearby', rect: { left: 500, top: 260, width: 120, height: 40 } });
    const questChoice = makeStubEl({ textContent: 'Show Pip my Grilled Perch' });
    const dlgOverlay = makeStubEl({
      id: 'rpg-dialogue-overlay',
      childrenBySelector: {
        '.rpg-dlg-choice-btn.tone-turnin:not([disabled])': [questChoice]
      }
    });
    installFakeDom({
      byId: {
        'btn-npc-nearby': npcPill,
        'rpg-dialogue-overlay': dlgOverlay
      }
    });

    const baseCtx: StarfallCoachContext = {
      player,
      currentZoneId: 'tutorial_grove',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: null,
      topOpenWindowEl: null,
      openWindowIds: new Set(),
      getWindowEl: () => null,
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    };

    // Standing beside Apprentice Bramwell in Starfall Grove while Pip turn-in is active → null
    expect(resolveStarfallCoachTarget({ ...baseCtx, nearestNpcId: 'npc_tut_smith' })).toBeNull();

    // Standing beside Pip → matches
    const pipTarget = resolveStarfallCoachTarget({ ...baseCtx, nearestNpcId: 'npc_tut_pip' });
    expect(pipTarget?.element).toBe(npcPill);
    expect(pipTarget?.title).toBe('Speak with Pip the Camp Cook');

    // Dialogue open with Bramwell → must NOT highlight dialogue choice
    expect(
      resolveStarfallCoachTarget({
        ...baseCtx,
        isDialogueOpen: true,
        activeDialogueNpcId: 'npc_tut_smith'
      })
    ).toBeNull();

    // Dialogue open with Pip → highlights turn-in choice
    const pipDlgTarget = resolveStarfallCoachTarget({
      ...baseCtx,
      isDialogueOpen: true,
      activeDialogueNpcId: 'npc_tut_pip'
    });
    expect(pipDlgTarget?.element).toBe(questChoice);
  });

  it('only highlights #btn-skill-nearby for the exact required gather/station node kind and exact smithing recipe', () => {
    const mineIdx = QUEST_DEFINITIONS.quest_tut_04_copper_and_anvil.stages.findIndex(
      (s) => s.id === 'mine_copper'
    );
    const forgeIdx = QUEST_DEFINITIONS.quest_tut_04_copper_and_anvil.stages.findIndex(
      (s) => s.id === 'forge_bronze_weapon'
    );
    expect(mineIdx).toBeGreaterThanOrEqual(0);
    expect(forgeIdx).toBeGreaterThanOrEqual(0);

    const minePlayer = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      quests: {
        quest_tut_01_awakening: { status: 'completed', stage: 2 },
        quest_tut_02_training_yard: { status: 'completed', stage: 6 },
        quest_tut_03_grove_survival: { status: 'completed', stage: 3 },
        quest_tut_04_copper_and_anvil: { status: 'in_progress', stage: mineIdx }
      }
    });

    const skillLabel = makeStubEl({ id: 'skill-nearby-label', textContent: 'Mine Copper Vein' });
    const skillPill = makeStubEl({
      id: 'btn-skill-nearby',
      rect: { left: 480, top: 260, width: 140, height: 40 },
      childrenBySelector: { '#skill-nearby-label': [skillLabel] }
    });
    installFakeDom({ byId: { 'btn-skill-nearby': skillPill } });

    const mineCtx: StarfallCoachContext = {
      player: minePlayer,
      currentZoneId: 'tutorial_grove',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: null,
      topOpenWindowEl: null,
      openWindowIds: new Set(),
      getWindowEl: () => null,
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    };

    // Standing by a tree or campfire while Ch. 4 asks to mine copper ore → must NOT highlight!
    expect(resolveStarfallCoachTarget({ ...mineCtx, nearestSkillNodeKind: 'tree' })).toBeNull();
    expect(resolveStarfallCoachTarget({ ...mineCtx, nearestSkillNodeKind: 'campfire' })).toBeNull();

    // Standing by an ore_vein → highlights #btn-skill-nearby
    const oreTarget = resolveStarfallCoachTarget({ ...mineCtx, nearestSkillNodeKind: 'ore_vein' });
    expect(oreTarget?.element).toBe(skillPill);
    expect(oreTarget?.title).toBe('Mine Copper Vein (G)');

    // During forge_bronze_weapon, smithing window with only smelt_bronze_bar enabled must NOT highlight wrong recipe!
    const forgePlayer = makeTutorialPlayer({
      classId: 'knight',
      zoneId: 'tutorial_grove',
      quests: {
        quest_tut_01_awakening: { status: 'completed', stage: 2 },
        quest_tut_02_training_yard: { status: 'completed', stage: 6 },
        quest_tut_03_grove_survival: { status: 'completed', stage: 3 },
        quest_tut_04_copper_and_anvil: { status: 'in_progress', stage: forgeIdx }
      }
    });
    const wrongSmeltBtn = makeStubEl({ rect: { left: 400, top: 200, width: 90, height: 28 } });
    const swordBtn = makeStubEl({ rect: { left: 400, top: 260, width: 90, height: 28 } });
    const smithWinOnlySmelt = makeStubEl({
      childrenBySelector: {
        '[data-smith]:not([disabled])': [wrongSmeltBtn],
        '[data-smith^="smelt_bronze_bar:"]:not([disabled])': [wrongSmeltBtn]
      }
    });
    const smithWinWithSword = makeStubEl({
      childrenBySelector: {
        '[data-smith^="smith_starfall_bronze_sword:"]:not([disabled])': [swordBtn]
      }
    });
    installFakeDom({});
    expect(
      resolveStarfallCoachTarget({
        ...mineCtx,
        player: forgePlayer,
        topOpenWindowId: 'smithing',
        topOpenWindowEl: smithWinOnlySmelt as unknown as HTMLElement,
        openWindowIds: new Set(['smithing']),
        getWindowEl: (id) => (id === 'smithing' ? (smithWinOnlySmelt as unknown as HTMLElement) : null)
      })
    ).toBeNull();

    const swordTarget = resolveStarfallCoachTarget({
      ...mineCtx,
      player: forgePlayer,
      topOpenWindowId: 'smithing',
      topOpenWindowEl: smithWinWithSword as unknown as HTMLElement,
      openWindowIds: new Set(['smithing']),
      getWindowEl: (id) => (id === 'smithing' ? (smithWinWithSword as unknown as HTMLElement) : null)
    });
    expect(swordTarget?.element).toBe(swordBtn);
  });

  it('targets exact Step and Pebble spell buttons rather than empty or unrelated radial slots', () => {
    const stepIdx = QUEST_DEFINITIONS.quest_tut_02_training_yard.stages.findIndex((s) => s.id === 'cast_step');
    const pebbleIdx = QUEST_DEFINITIONS.quest_tut_02_training_yard.stages.findIndex(
      (s) => s.id === 'cast_combat_ability'
    );
    const stepBtn = makeStubEl({ rect: { left: 720, top: 320, width: 48, height: 48 } });
    const pebbleBtn = makeStubEl({ rect: { left: 620, top: 320, width: 48, height: 48 } });

    const baseCtx = (stageIdx: number): StarfallCoachContext => ({
      player: makeTutorialPlayer({
        quests: {
          quest_tut_01_awakening: { status: 'completed', stage: 2 },
          quest_tut_02_training_yard: { status: 'in_progress', stage: stageIdx }
        }
      }),
      currentZoneId: 'tutorial_island',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: null,
      topOpenWindowEl: null,
      openWindowIds: new Set(),
      getWindowEl: () => null,
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    });

    // Empty movement slot must NOT be targeted during cast_step
    installFakeDom({
      bySelector: { '#movement-slots button': [makeStubEl({ classes: ['radial-empty'] })] }
    });
    expect(resolveStarfallCoachTarget(baseCtx(stepIdx))).toBeNull();

    // Exact beginner_nimble_step matches
    installFakeDom({
      bySelector: { '#movement-slots button[data-spell-id="beginner_nimble_step"]': [stepBtn] }
    });
    expect(resolveStarfallCoachTarget(baseCtx(stepIdx))?.element).toBe(stepBtn);

    // Exact beginner_pebble_toss matches during cast_combat_ability
    installFakeDom({
      bySelector: { '#spell-slots button[data-spell-id="beginner_pebble_toss"]': [pebbleBtn] }
    });
    expect(resolveStarfallCoachTarget(baseCtx(pebbleIdx))?.element).toBe(pebbleBtn);
  });

  it('keeps Starfall coach popovers clear of left and right phone earpiece / Dynamic Island safe margins', () => {
    // Simulated iPhone landscape (852x393) with 59px safe-area-inset + 16px cushion = 75px side safe margin
    const safeMargins = { left: 75, right: 75, top: 8, bottom: 27 };
    const menuBtnRect = { left: 67, top: 6, right: 107, bottom: 46, width: 40, height: 40 };

    const leftLayout = computeCoachPopoverLayout(
      menuBtnRect,
      182,
      54,
      852,
      393,
      'bottom',
      true,
      null,
      undefined,
      safeMargins
    );
    expect(leftLayout.side).toBe('bottom');
    expect(leftLayout.popoverLeft).toBeGreaterThanOrEqual(75);
    expect(leftLayout.popoverLeft + 182).toBeLessThanOrEqual(852 - 75);
    expect(leftLayout.arrowLeft).toBe(87);
    expect(leftLayout.arrowDir).toBe('up');

    // Rotated phone with earpiece on the right edge
    const rightBtnRect = { left: 745, top: 180, right: 785, bottom: 220, width: 40, height: 40 };
    const rightLayout = computeCoachPopoverLayout(
      rightBtnRect,
      182,
      54,
      852,
      393,
      'bottom',
      true,
      null,
      undefined,
      safeMargins
    );
    expect(rightLayout.popoverLeft + 182).toBeLessThanOrEqual(852 - 75);
    expect(rightLayout.popoverLeft).toBeGreaterThanOrEqual(75);
  });

  it('reads resolved safe-area padding in renderStarfallCoachOverlay so Open Menu tooltip clears the iPhone earpiece', () => {
    const popoverStyle: Record<string, string> = {};
    const arrowStyle: Record<string, string> = {};
    const popoverEl = {
      ...makeStubEl({ rect: { left: 0, top: 0, width: 182, height: 42 } }),
      style: popoverStyle
    };
    const arrowEl = {
      ...makeStubEl({ rect: { left: 0, top: 0, width: 18, height: 18 } }),
      style: arrowStyle
    };
    const layerEl = {
      ...makeStubEl({
        id: 'tutorial-arrow-layer',
        rect: { left: 0, top: 0, width: 852, height: 393 },
        childrenBySelector: {
          '[data-coach-popover]': [popoverEl],
          '[data-coach-arrow]': [arrowEl]
        }
      }),
      innerHTML: ''
    };
    const menuBtn = makeStubEl({
      id: 'btn-menu-toggle',
      rect: { left: 67, top: 6, width: 40, height: 40 }
    });

    (globalThis as unknown as { document: unknown }).document = {
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => []
    };
    (globalThis as unknown as { window: unknown }).window = {
      innerWidth: 852,
      innerHeight: 393,
      getComputedStyle: (el: unknown) =>
        el === layerEl
          ? {
              display: 'block',
              visibility: 'visible',
              opacity: '1',
              paddingLeft: '59px',
              paddingRight: '59px',
              paddingTop: '0px',
              paddingBottom: '21px'
            }
          : { display: 'block', visibility: 'visible', opacity: '1' }
    };

    renderStarfallCoachOverlay(layerEl as unknown as HTMLElement, {
      key: 'quest:spend_sp:toggle:spells',
      element: menuBtn as unknown as HTMLElement,
      title: 'Open Menu → Abilities',
      body: 'Tap ☰ to open Abilities (K).',
      arrowTag: 'Menu',
      mode: 'quest',
      preferredSide: 'bottom',
      highlightTarget: true
    });

    expect(parseFloat(popoverStyle.left)).toBeGreaterThanOrEqual(75);
    expect(popoverStyle.left).toBe('75px');
    expect(arrowStyle.left).toBe('87px');
  });

  it('guides Ch. 3 Tool Belt equipping through Character (C) → Belt tab → Equip Net & Hatchet buttons (with Bag fallback)', () => {
    const equipNetIdx = QUEST_DEFINITIONS.quest_tut_03_grove_survival.stages.findIndex(
      (s) => s.id === 'equip_reed_net'
    );
    const equipHatchetIdx = QUEST_DEFINITIONS.quest_tut_03_grove_survival.stages.findIndex(
      (s) => s.id === 'equip_callum_hatchet'
    );
    expect(equipNetIdx).toBe(0);
    expect(equipHatchetIdx).toBeGreaterThan(equipNetIdx);

    const player = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      inventory: [
        {
          id: 'net_1',
          templateId: 'starfall_practice_net',
          name: 'Starfall Practice Net',
          quantity: 1
        } as unknown as PlayerState['inventory'][number],
        {
          id: 'axe_1',
          templateId: 'starfall_practice_hatchet',
          name: 'Starfall Practice Hatchet',
          quantity: 1
        } as unknown as PlayerState['inventory'][number]
      ],
      quests: {
        quest_tut_01_awakening: { status: 'completed', stage: 2 },
        quest_tut_02_training_yard: { status: 'completed', stage: 6 },
        quest_tut_03_grove_survival: { status: 'in_progress', stage: equipNetIdx }
      }
    });

    const inspectBeltIdx = QUEST_DEFINITIONS.quest_tut_03_grove_survival.stages.findIndex(
      (s) => s.id === 'inspect_tool_belt'
    );
    const fishIdx = QUEST_DEFINITIONS.quest_tut_03_grove_survival.stages.findIndex(
      (s) => s.id === 'catch_grove_fish'
    );
    expect(inspectBeltIdx).toBe(equipNetIdx + 1);
    expect(fishIdx).toBe(inspectBeltIdx + 1);

    const menuToggle = makeStubEl({ id: 'btn-menu-toggle', rect: { left: 1210, top: 8, width: 40, height: 34 } });
    const dockBag = makeStubEl({ rect: { left: 900, top: 120, width: 64, height: 48 } });
    const dockChar = makeStubEl({ rect: { left: 900, top: 64, width: 64, height: 48 } });
    const backpackTabActive = makeStubEl({ classes: ['active'] });
    const netTile = makeStubEl({ rect: { left: 820, top: 200, width: 44, height: 44 } });
    const axeTile = makeStubEl({ rect: { left: 870, top: 200, width: 44, height: 44 } });
    const beltTabInactive = makeStubEl({ classes: [] });
    const beltTabActive = makeStubEl({ classes: ['active'] });
    const equipNetBtn = makeStubEl({ rect: { left: 840, top: 240, width: 80, height: 26 } });
    const netSlotCard = makeStubEl({ rect: { left: 800, top: 180, width: 150, height: 74 } });
    const rodSlotCard = makeStubEl({ rect: { left: 960, top: 180, width: 150, height: 74 } });
    const removeNetBtn = makeStubEl({ rect: { left: 880, top: 230, width: 52, height: 22 } });
    const bagWin = makeStubEl({
      rect: { left: 780, top: 100, width: 340, height: 420 },
      childrenBySelector: {
        '[data-bag-subtab="backpack"]': [backpackTabActive],
        '[data-inspect-bag="net_1"]': [netTile],
        '[data-inspect-bag="axe_1"]': [axeTile]
      }
    });
    const charWinGear = makeStubEl({
      rect: { left: 780, top: 100, width: 360, height: 440 },
      childrenBySelector: { '[data-char-subtab="belt"]': [beltTabInactive] }
    });
    const charWinBelt = makeStubEl({
      rect: { left: 780, top: 100, width: 360, height: 440 },
      childrenBySelector: {
        '[data-char-subtab="belt"]': [beltTabActive],
        '[data-belt-stow-item="net_1"]': [equipNetBtn],
        '[data-belt-slot="fish_net"]': [netSlotCard],
        '[data-belt-slot="fish_rod"]': [rodSlotCard],
        '[data-belt-remove]': [removeNetBtn]
      }
    });

    const baseCtx: StarfallCoachContext = {
      player,
      currentZoneId: 'tutorial_grove',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: null,
      topOpenWindowEl: null,
      openWindowIds: new Set(),
      getWindowEl: () => null,
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    };

    // 1. First tool (equip_reed_net): Menu closed → points pulsing arrow at Menu (☰) introducing Bag (I)
    installFakeDom({ byId: { 'btn-menu-toggle': menuToggle } });
    const tMenu = resolveStarfallCoachTarget(baseCtx);
    expect(tMenu?.element).toBe(menuToggle);
    expect(tMenu?.title).toContain('Bag');

    // 2. Menu Dock open → points directly at Bag button
    installFakeDom({
      byId: { 'btn-menu-toggle': menuToggle },
      bySelector: { '#menu-dock .dock-btn[data-modal="inventory"]': [dockBag] }
    });
    const tDockBag = resolveStarfallCoachTarget({ ...baseCtx, isMenuDockOpen: true });
    expect(tDockBag?.element).toBe(dockBag);

    // 3. Bag window open → points at Practice Net tile, then To Tool Belt inside its inspect tooltip!
    installFakeDom({});
    const tNetTile = resolveStarfallCoachTarget({
      ...baseCtx,
      topOpenWindowId: 'inventory',
      topOpenWindowEl: bagWin as unknown as HTMLElement,
      openWindowIds: new Set(['inventory']),
      getWindowEl: (id) => (id === 'inventory' ? (bagWin as unknown as HTMLElement) : null)
    });
    expect(tNetTile?.element).toBe(netTile);
    expect(tNetTile?.arrowTag).toBe('Tap Tool');

    const stowBtn = makeStubEl({ rect: { left: 520, top: 260, width: 96, height: 28 } });
    installFakeDom({
      bySelector: { '.equip-stat-tooltip [data-stow-tool="net_1"]': [stowBtn] }
    });
    const tStowNet = resolveStarfallCoachTarget(baseCtx);
    expect(tStowNet?.element).toBe(stowBtn);
    expect(tStowNet?.arrowTag).toBe('To Belt');

    // 4. Right after belting Reed's Net -> inspect_tool_belt guides Menu -> Character (C) -> Belt tab ONCE!
    const inspectBeltPlayer = makeTutorialPlayer({
      ...player,
      quests: {
        ...player.quests,
        quest_tut_03_grove_survival: { status: 'in_progress', stage: inspectBeltIdx }
      }
    });
    installFakeDom({
      byId: { 'btn-menu-toggle': menuToggle },
      bySelector: { '#menu-dock .dock-btn[data-modal="character"]': [dockChar] }
    });
    const tInspectCharDock = resolveStarfallCoachTarget({
      ...baseCtx,
      player: inspectBeltPlayer,
      isMenuDockOpen: true
    });
    expect(tInspectCharDock?.element).toBe(dockChar);

    installFakeDom({});
    const tBeltTab = resolveStarfallCoachTarget({
      ...baseCtx,
      player: inspectBeltPlayer,
      topOpenWindowId: 'character',
      topOpenWindowEl: charWinGear as unknown as HTMLElement,
      openWindowIds: new Set(['character']),
      getWindowEl: (id) => (id === 'character' ? (charWinGear as unknown as HTMLElement) : null)
    });
    expect(tBeltTab?.element).toBe(beltTabInactive);
    expect(tBeltTab?.arrowTag).toBe('Belt Tab');

    // 5. Opening Belt tab completes inspect_tool_belt (now on catch_grove_fish) & launches the 3-step Tool Belt feature tour!
    const fishPlayer = makeTutorialPlayer({
      ...player,
      quests: {
        ...player.quests,
        quest_tut_03_grove_survival: { status: 'in_progress', stage: fishIdx }
      }
    });
    const beltTourStep0 = resolveStarfallCoachTarget({
      ...baseCtx,
      player: fishPlayer,
      topOpenWindowId: 'character',
      topOpenWindowEl: charWinBelt as unknown as HTMLElement,
      openWindowIds: new Set(['character']),
      getWindowEl: (id) => (id === 'character' ? (charWinBelt as unknown as HTMLElement) : null)
    });
    expect(beltTourStep0?.mode).toBe('tour');
    expect(beltTourStep0?.tourMeta).toEqual({ menuId: 'character_belt', stepIndex: 0, stepCount: 3 });
    expect(beltTourStep0?.element).toBe(netSlotCard);

    const beltTourStep1 = resolveStarfallCoachTarget({
      ...baseCtx,
      player: fishPlayer,
      topOpenWindowId: 'character',
      topOpenWindowEl: charWinBelt as unknown as HTMLElement,
      openWindowIds: new Set(['character']),
      getWindowEl: (id) => (id === 'character' ? (charWinBelt as unknown as HTMLElement) : null),
      menuTourSteps: new Map([['character_belt', 1]])
    });
    expect(beltTourStep1?.element).toBe(rodSlotCard);
    expect(beltTourStep1?.tourMeta?.stepIndex).toBe(1);

    const beltTourStep2 = resolveStarfallCoachTarget({
      ...baseCtx,
      player: fishPlayer,
      topOpenWindowId: 'character',
      topOpenWindowEl: charWinBelt as unknown as HTMLElement,
      openWindowIds: new Set(['character']),
      getWindowEl: (id) => (id === 'character' ? (charWinBelt as unknown as HTMLElement) : null),
      menuTourSteps: new Map([['character_belt', 2]])
    });
    expect(beltTourStep2?.element).toBe(removeNetBtn);
    expect(beltTourStep2?.tourMeta?.stepIndex).toBe(2);

    // 6. Forester Callum's hatchet (2nd tool) guides straight through Bag -> Tap Hatchet (no Character Belt tour!)
    const hatchetPlayer = makeTutorialPlayer({
      ...player,
      quests: {
        ...player.quests,
        quest_tut_03_grove_survival: { status: 'in_progress', stage: equipHatchetIdx }
      }
    });
    installFakeDom({
      byId: { 'btn-menu-toggle': menuToggle },
      bySelector: { '#menu-dock .dock-btn[data-modal="inventory"]': [dockBag] }
    });
    expect(resolveStarfallCoachTarget({ ...baseCtx, player: hatchetPlayer, isMenuDockOpen: true })?.element).toBe(
      dockBag
    );
    installFakeDom({});
    const tAxeTile = resolveStarfallCoachTarget({
      ...baseCtx,
      player: hatchetPlayer,
      topOpenWindowId: 'inventory',
      topOpenWindowEl: bagWin as unknown as HTMLElement,
      openWindowIds: new Set(['inventory']),
      getWindowEl: (id) => (id === 'inventory' ? (bagWin as unknown as HTMLElement) : null)
    });
    expect(tAxeTile?.element).toBe(axeTile);

    // 7. Smart fallback: if Character -> Belt is already open while belting Net, still points straight at Equip Net!
    const tEquipNetFallback = resolveStarfallCoachTarget({
      ...baseCtx,
      topOpenWindowId: 'character',
      topOpenWindowEl: charWinBelt as unknown as HTMLElement,
      openWindowIds: new Set(['character']),
      getWindowEl: (id) => (id === 'character' ? (charWinBelt as unknown as HTMLElement) : null)
    });
    expect(tEquipNetFallback?.element).toBe(equipNetBtn);
    expect(tEquipNetFallback?.arrowTag).toBe('Equip');
  });

  it('guides Resource Pouches inspection, Q/E Quickslot food binding, and Taggart Pickaxe belting', () => {
    const pouchIdx = QUEST_DEFINITIONS.quest_tut_03_grove_survival.stages.findIndex(
      (s) => s.id === 'inspect_resource_pouches'
    );
    const bindIdx = QUEST_DEFINITIONS.quest_tut_03_grove_survival.stages.findIndex(
      (s) => s.id === 'bind_food_quickslot'
    );
    const pickIdx = QUEST_DEFINITIONS.quest_tut_04_copper_and_anvil.stages.findIndex(
      (s) => s.id === 'equip_taggart_pickaxe'
    );
    expect(pouchIdx).toBeGreaterThan(0);
    expect(bindIdx).toBeGreaterThan(pouchIdx);
    expect(pickIdx).toBe(0);

    const pouchesTab = makeStubEl({ rect: { left: 920, top: 120, width: 120, height: 28 } });
    const backpackTab = makeStubEl({ classes: ['active'] });
    const perchTile = makeStubEl({ rect: { left: 820, top: 200, width: 44, height: 44 } });
    const bindQBtn = makeStubEl({ rect: { left: 560, top: 280, width: 72, height: 26 } });
    const equipPickBtn = makeStubEl({ rect: { left: 840, top: 180, width: 88, height: 26 } });
    const beltTabActive = makeStubEl({ classes: ['active'] });

    const bagWin = makeStubEl({
      rect: { left: 780, top: 100, width: 340, height: 420 },
      childrenBySelector: {
        '[data-bag-subtab="pouches"]': [pouchesTab],
        '[data-bag-subtab="backpack"]': [backpackTab],
        '[data-inspect-bag="perch_1"]': [perchTile]
      }
    });
    const charWinBelt = makeStubEl({
      rect: { left: 780, top: 100, width: 360, height: 440 },
      childrenBySelector: {
        '[data-char-subtab="belt"]': [beltTabActive],
        '[data-belt-stow-item="pick_1"]': [equipPickBtn]
      }
    });

    const mkCtx = (
      player: PlayerState,
      zoneId: string,
      openId: string | null,
      openEl: StubEl | null
    ): StarfallCoachContext => ({
      player,
      currentZoneId: zoneId,
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: openId,
      topOpenWindowEl: openEl as unknown as HTMLElement | null,
      openWindowIds: openId ? new Set([openId]) : new Set(),
      getWindowEl: (id) => (id === openId ? (openEl as unknown as HTMLElement | null) : null),
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    });

    // 1. inspect_resource_pouches → highlights Bag → Pouches tab
    installFakeDom({});
    const pouchTarget = resolveStarfallCoachTarget(
      mkCtx(
        makeTutorialPlayer({
          zoneId: 'tutorial_grove',
          quests: {
            quest_tut_01_awakening: { status: 'completed', stage: 2 },
            quest_tut_02_training_yard: { status: 'completed', stage: 6 },
            quest_tut_03_grove_survival: { status: 'in_progress', stage: pouchIdx }
          }
        }),
        'tutorial_grove',
        'inventory',
        bagWin
      )
    );
    expect(pouchTarget?.element).toBe(pouchesTab);
    expect(pouchTarget?.arrowTag).toBe('Pouches');

    // 2. bind_food_quickslot → highlights Grilled Perch tile then Bind Q button
    const bindPlayer = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      inventory: [
        { id: 'perch_1', templateId: 'grilled_perch', name: 'Grilled Perch', quantity: 2 } as unknown as PlayerState['inventory'][number]
      ],
      quests: {
        quest_tut_01_awakening: { status: 'completed', stage: 2 },
        quest_tut_02_training_yard: { status: 'completed', stage: 6 },
        quest_tut_03_grove_survival: { status: 'in_progress', stage: bindIdx }
      }
    });
    expect(resolveStarfallCoachTarget(mkCtx(bindPlayer, 'tutorial_grove', 'inventory', bagWin))?.element).toBe(
      perchTile
    );
    installFakeDom({
      bySelector: { '.equip-stat-tooltip [data-bind-quick="0:grilled_perch"]': [bindQBtn] }
    });
    const bindBtnTarget = resolveStarfallCoachTarget(mkCtx(bindPlayer, 'tutorial_grove', 'inventory', bagWin));
    expect(bindBtnTarget?.element).toBe(bindQBtn);
    expect(bindBtnTarget?.arrowTag).toBe('Bind Food');

    // 3. equip_taggart_pickaxe → highlights Equip Pickaxe in Character → Belt
    installFakeDom({});
    const pickTarget = resolveStarfallCoachTarget(
      mkCtx(
        makeTutorialPlayer({
          zoneId: 'tutorial_grove',
          inventory: [
            {
              id: 'pick_1',
              templateId: 'starfall_practice_pickaxe',
              name: 'Starfall Practice Pickaxe',
              quantity: 1
            } as unknown as PlayerState['inventory'][number]
          ],
          quests: {
            quest_tut_01_awakening: { status: 'completed', stage: 2 },
            quest_tut_02_training_yard: { status: 'completed', stage: 6 },
            quest_tut_03_grove_survival: { status: 'completed', stage: 9 },
            quest_tut_04_copper_and_anvil: { status: 'in_progress', stage: pickIdx }
          }
        }),
        'tutorial_grove',
        'character',
        charWinBelt
      )
    );
    expect(pickTarget?.element).toBe(equipPickBtn);

    // 4. Desktop Bag list-view inline Bind Food (Q) button (when no .equip-stat-tooltip popup exists!)
    const inlineBindQ = makeStubEl({ rect: { left: 880, top: 220, width: 64, height: 26 } });
    const desktopBagWin = makeStubEl({
      rect: { left: 780, top: 100, width: 360, height: 460 },
      childrenBySelector: {
        '[data-bag-subtab="backpack"]': [backpackTab],
        '[data-bind-quick="0:grilled_perch"]': [inlineBindQ]
      }
    });
    installFakeDom({});
    const desktopBind = resolveStarfallCoachTarget(mkCtx(bindPlayer, 'tutorial_grove', 'inventory', desktopBagWin));
    expect(desktopBind?.element).toBe(inlineBindQ);
    expect(desktopBind?.arrowTag).toBe('Bind Food');

    // 5. Ch. 5 bind_mp_quickslot → highlights Sapphire Potion Bind MP (E) button in Bag
    const bindMpIdx = QUEST_DEFINITIONS.quest_tut_05_herbs_and_runes.stages.findIndex((s) => s.id === 'bind_mp_quickslot');
    const mpBindEBtn = makeStubEl({ rect: { left: 880, top: 250, width: 72, height: 26 } });
    const mpBagWin = makeStubEl({
      rect: { left: 780, top: 100, width: 360, height: 460 },
      childrenBySelector: {
        '[data-bag-subtab="backpack"]': [backpackTab],
        '[data-bind-quick="1:mana_potion"]': [mpBindEBtn]
      }
    });
    const mpPlayer = makeTutorialPlayer({
      zoneId: 'tutorial_ruins',
      inventory: [
        { id: 'mp_1', templateId: 'mana_potion', name: 'Sapphire Potion', quantity: 2 } as unknown as PlayerState['inventory'][number]
      ],
      quests: {
        quest_tut_01_awakening: { status: 'completed', stage: 3 },
        quest_tut_02_training_yard: { status: 'completed', stage: 6 },
        quest_tut_03_grove_survival: { status: 'completed', stage: 9 },
        quest_tut_04_copper_and_anvil: { status: 'completed', stage: 7 },
        quest_tut_05_herbs_and_runes: { status: 'in_progress', stage: bindMpIdx }
      }
    });
    const mpBindTarget = resolveStarfallCoachTarget(mkCtx(mpPlayer, 'tutorial_ruins', 'inventory', mpBagWin));
    expect(mpBindTarget?.element).toBe(mpBindEBtn);
    expect(mpBindTarget?.arrowTag).toBe('Bind MP');
  });

  it('guides players on Starfall Tutorial Island with explicit world arrows across all 5 Grove specialists, Ruin Glade combat trial, road crossings & sailboat', () => {
    const mkSnap = (map: ZoneMapData, serverTime = 5000, monsters: ZoneSnapshot['monsters'] = []): ZoneSnapshot => ({
      zoneId: map.id,
      zoneName: map.name,
      zoneSubtitle: map.subtitle,
      isSafeZone: map.isSafeZone,
      pq: null,
      serverTime,
      players: [],
      monsters,
      npcs: map.npcs.map((n) => ({ ...n })),
      loot: [],
      projectiles: [],
      groundAuras: [],
      portals: map.portals.map((p) => ({ ...p })),
      obelisks: [],
      shrines: [],
      resourceNodes: (map.resourceNodes ?? []).map((n) => ({ ...n }))
    });

    const groveMap = TUTORIAL_GROVE_BLUEPRINT.map;
    const ruinsMap = TUTORIAL_RUINS_BLUEPRINT.map;
    const harborMap = TUTORIAL_HARBOR_BLUEPRINT.map;
    const landingMap = TUTORIAL_ISLAND_BLUEPRINT.map;

    const groveStages = QUEST_DEFINITIONS.quest_tut_03_grove_survival.stages;
    const forgeStages = QUEST_DEFINITIONS.quest_tut_04_copper_and_anvil.stages;
    const ruinStages = QUEST_DEFINITIONS.quest_tut_05_herbs_and_runes.stages;
    const harborStages = QUEST_DEFINITIONS.quest_tut_06_harbor_trial.stages;

    const baseQuestsCh3 = {
      quest_tut_01_awakening: { status: 'completed' as const, stage: 2 },
      quest_tut_02_training_yard: { status: 'completed' as const, stage: 6 }
    };

    // 1. After Ch.2 on Starfall Landing -> points straight to East Road into Starfall Grove!
    const leavingLanding = makeTutorialPlayer({
      zoneId: 'tutorial_island',
      x: 20,
      y: 12,
      quests: baseQuestsCh3
    });
    const roadToGrove = resolveActiveNavigationBeacon(leavingLanding, landingMap, mkSnap(landingMap), 'valenhold');
    expect(roadToGrove?.source).toBe('tutorial');
    expect(roadToGrove?.targetKind).toBe('portal');
    expect(roadToGrove?.actionTag).toContain('Starfall Grove');

    // 2. Arriving in Starfall Grove before accepting Ch.3 -> points to Old Reed the Angler!
    const meetReed = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: 6,
      y: 18,
      quests: baseQuestsCh3
    });
    const reedBeacon = resolveActiveNavigationBeacon(meetReed, groveMap, mkSnap(groveMap), null);
    expect(reedBeacon?.targetKind).toBe('npc');
    expect(reedBeacon?.actionTag).toBe('Talk to Reed');
    expect(reedBeacon?.verticalOffsetTiles).toBe(getBeaconVerticalOffsetTiles('npc'));

    // 3. Pure UI menu stage (equip_reed_net) suppresses world arrow so UI Tool Belt arrow gets full focus
    const equipNetIdx = groveStages.findIndex((s) => s.id === 'equip_reed_net');
    const onEquipNet = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: 20,
      y: 26,
      quests: { ...baseQuestsCh3, quest_tut_03_grove_survival: { status: 'in_progress', stage: equipNetIdx } }
    });
    expect(resolveActiveNavigationBeacon(onEquipNet, groveMap, mkSnap(groveMap), null)).toBeNull();

    // 4. catch_grove_fish -> points directly to nearest Net Shoal + marks alternate shoals!
    const fishIdx = groveStages.findIndex((s) => s.id === 'catch_grove_fish');
    const onFish = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: 16,
      y: 27,
      quests: { ...baseQuestsCh3, quest_tut_03_grove_survival: { status: 'in_progress', stage: fishIdx } }
    });
    const fishBeacon = resolveActiveNavigationBeacon(onFish, groveMap, mkSnap(groveMap), null);
    expect(fishBeacon?.targetKind).toBe('fishing_spot');
    expect(fishBeacon?.actionTag).toBe('Fish Here');
    expect((fishBeacon?.secondaryTargets?.length ?? 0)).toBeGreaterThanOrEqual(2);

    // 5. Handoff to Forester Callum -> points north to Whispering Timber Copse!
    const callumIdx = groveStages.findIndex((s) => s.id === 'meet_woodsman_callum');
    const onCallum = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: 16,
      y: 24,
      quests: { ...baseQuestsCh3, quest_tut_03_grove_survival: { status: 'in_progress', stage: callumIdx } }
    });
    expect(resolveActiveNavigationBeacon(onCallum, groveMap, mkSnap(groveMap), null)?.actionTag).toBe('Talk to Callum');

    // 6. chop_grove_oak -> skips depleted/regrowing stump and snaps onto next standing Oak Tree with canopy clearance!
    const chopIdx = groveStages.findIndex((s) => s.id === 'chop_grove_oak');
    const groveSnapChop = mkSnap(groveMap, 5000);
    const closestOak = groveSnapChop.resourceNodes.find((n) => n.id === 'tut_grove_oak_4')!;
    closestOak.hp = 0;
    closestOak.depletedUntil = 19_000;
    const onChop = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: closestOak.x - 1,
      y: closestOak.y,
      quests: { ...baseQuestsCh3, quest_tut_03_grove_survival: { status: 'in_progress', stage: chopIdx } }
    });
    const chopBeacon = resolveActiveNavigationBeacon(onChop, groveMap, groveSnapChop, null);
    expect(chopBeacon?.targetKind).toBe('tree');
    expect(chopBeacon?.actionTag).toBe('Chop Oak');
    expect(chopBeacon?.nodeId).not.toBe('tut_grove_oak_4');
    expect(chopBeacon?.verticalOffsetTiles).toBeGreaterThanOrEqual(2.2);
    expect((chopBeacon?.secondaryTargets?.length ?? 0)).toBeGreaterThanOrEqual(3);

    // 7. Handoff to Pip the Camp Cook -> points southeast to Lakeside Hearth Camp, then straight to Kitchen!
    const meetPipIdx = groveStages.findIndex((s) => s.id === 'meet_cook_pip');
    const onMeetPip = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: 20,
      y: 18,
      quests: { ...baseQuestsCh3, quest_tut_03_grove_survival: { status: 'in_progress', stage: meetPipIdx } }
    });
    expect(resolveActiveNavigationBeacon(onMeetPip, groveMap, mkSnap(groveMap), null)?.actionTag).toBe('Talk to Pip');

    const cookIdx = groveStages.findIndex((s) => s.id === 'cook_hearth_meal');
    const onCook = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: 36,
      y: 26,
      quests: { ...baseQuestsCh3, quest_tut_03_grove_survival: { status: 'in_progress', stage: cookIdx } }
    });
    const cookBeacon = resolveActiveNavigationBeacon(onCook, groveMap, mkSnap(groveMap), null);
    expect(cookBeacon?.targetKind).toBe('campfire');
    expect(cookBeacon?.actionTag).toBe('Cook Here');
    expect(cookBeacon?.nodeId).toBe('campfire_tutorial_grove');
    expect(cookBeacon?.verticalOffsetTiles).toBeGreaterThanOrEqual(2.2);

    // 8. Ch.4 Prospector Taggart -> Copper Vein -> Apprentice Bramwell -> Quarry Forge (Smelt + Forge)
    const baseQuestsCh4 = {
      ...baseQuestsCh3,
      quest_tut_03_grove_survival: { status: 'completed' as const, stage: 9 }
    };
    const meetTaggart = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: 30,
      y: 18,
      quests: baseQuestsCh4
    });
    expect(resolveActiveNavigationBeacon(meetTaggart, groveMap, mkSnap(groveMap), null)?.actionTag).toBe('Talk to Taggart');

    const mineIdx = forgeStages.findIndex((s) => s.id === 'mine_copper');
    const meetBramwellIdx = forgeStages.findIndex((s) => s.id === 'meet_smith_bramwell');
    const smeltIdx = forgeStages.findIndex((s) => s.id === 'smelt_bronze_bars');
    const forgeIdx = forgeStages.findIndex((s) => s.id === 'forge_bronze_weapon');
    const onMine = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: 27,
      y: 8,
      quests: { ...baseQuestsCh4, quest_tut_04_copper_and_anvil: { status: 'in_progress', stage: mineIdx } }
    });
    expect(resolveActiveNavigationBeacon(onMine, groveMap, mkSnap(groveMap), null)?.actionTag).toBe('Mine Copper');

    const onMeetBramwell = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: 32,
      y: 7,
      quests: { ...baseQuestsCh4, quest_tut_04_copper_and_anvil: { status: 'in_progress', stage: meetBramwellIdx } }
    });
    expect(resolveActiveNavigationBeacon(onMeetBramwell, groveMap, mkSnap(groveMap), null)?.actionTag).toBe('Talk to Bramwell');

    const onSmelt = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: 40,
      y: 8,
      quests: { ...baseQuestsCh4, quest_tut_04_copper_and_anvil: { status: 'in_progress', stage: smeltIdx } }
    });
    expect(resolveActiveNavigationBeacon(onSmelt, groveMap, mkSnap(groveMap), null)?.actionTag).toBe('Smelt Bars');

    const onForge = makeTutorialPlayer({
      zoneId: 'tutorial_grove',
      x: 40,
      y: 8,
      quests: { ...baseQuestsCh4, quest_tut_04_copper_and_anvil: { status: 'in_progress', stage: forgeIdx } }
    });
    expect(resolveActiveNavigationBeacon(onForge, groveMap, mkSnap(groveMap), null)?.actionTag).toBe('Forge Shortsword');
    expect(
      resolveActiveNavigationBeacon({ ...onForge, classId: 'ranger' }, groveMap, mkSnap(groveMap), null)?.actionTag
    ).toBe('Fletch Shortbow');
    expect(
      resolveActiveNavigationBeacon({ ...onForge, classId: 'wizard' }, groveMap, mkSnap(groveMap), null)?.actionTag
    ).toBe('Craft Runed Staff');

    // 9. Ch.5 Starfall Ruin Glade -> Combat trial beacons pointing to Starfall Beetles & Moss Wisps!
    const baseQuestsCh5 = {
      ...baseQuestsCh4,
      quest_tut_04_copper_and_anvil: { status: 'completed' as const, stage: 7 }
    };
    const ruinMonsters: ZoneSnapshot['monsters'] = [
      { id: 'm_b1', templateId: 'tutorial_beetle', name: 'Starfall Beetle', x: 14, y: 4, hp: 30, maxHp: 30 } as ZoneSnapshot['monsters'][number],
      { id: 'm_w1', templateId: 'tutorial_wisp', name: 'Moss Wisp', x: 18, y: 5, hp: 25, maxHp: 25 } as ZoneSnapshot['monsters'][number]
    ];
    const herbIdx = ruinStages.findIndex((s) => s.id === 'forage_sunleaf_herbs');
    const herbBeacon = resolveActiveNavigationBeacon(
      makeTutorialPlayer({
        zoneId: 'tutorial_ruins',
        x: 15,
        y: 12,
        quests: { ...baseQuestsCh5, quest_tut_05_herbs_and_runes: { status: 'in_progress', stage: herbIdx } }
      }),
      ruinsMap,
      mkSnap(ruinsMap, 5000, ruinMonsters),
      null
    );
    expect(herbBeacon?.targetKind).toBe('herb_patch');
    expect(herbBeacon?.actionTag).toBe('Forage Herb');

    const brewMpIdx = ruinStages.findIndex((s) => s.id === 'brew_first_mana_potion');
    const brewMpBeacon = resolveActiveNavigationBeacon(
      makeTutorialPlayer({
        zoneId: 'tutorial_ruins',
        x: 15,
        y: 12,
        quests: { ...baseQuestsCh5, quest_tut_05_herbs_and_runes: { status: 'in_progress', stage: brewMpIdx } }
      }),
      ruinsMap,
      mkSnap(ruinsMap, 5000, ruinMonsters),
      null
    );
    expect(brewMpBeacon?.targetKind).toBe('cauldron');
    expect(brewMpBeacon?.actionTag).toBe('Brew MP Potion');

    for (const sid of ['defeat_ruin_beetles', 'defeat_ruin_wisps']) {
      const idx = ruinStages.findIndex((s) => s.id === sid);
      const p = makeTutorialPlayer({
        zoneId: 'tutorial_ruins',
        x: 15,
        y: 12,
        quests: { ...baseQuestsCh5, quest_tut_05_herbs_and_runes: { status: 'in_progress', stage: idx } }
      });
      const b = resolveActiveNavigationBeacon(p, ruinsMap, mkSnap(ruinsMap, 5000, ruinMonsters), null);
      expect(b?.targetKind).toBe('monster');
      expect(b?.actionTag).toBe('Fight Here');
    }

    // 10. Ch.6 Charter complete -> points directly to Valenhold Sailboat on Starfall Harbor pier!
    const readyToSail = makeTutorialPlayer({
      zoneId: 'tutorial_harbor',
      x: 10,
      y: 12,
      quests: {
        ...baseQuestsCh5,
        quest_tut_05_herbs_and_runes: { status: 'completed', stage: 2 },
        quest_tut_06_harbor_trial: { status: 'completed', stage: harborStages.length - 1 }
      }
    });
    const boatBeacon = resolveActiveNavigationBeacon(readyToSail, harborMap, mkSnap(harborMap), null);
    expect(boatBeacon?.targetKind).toBe('portal');
    expect(boatBeacon?.actionTag).toBe('Board Sailboat');
  });

  it('guides inspect_quest_journal early in Ch. 1: Menu → Dock Quests → Quest Row (or Detail ← All Quests) + 4-step Quests tour', () => {
    const journalStageIdx = QUEST_DEFINITIONS.quest_tut_01_awakening.stages.findIndex(
      (s) => s.id === 'inspect_quest_journal'
    );
    expect(journalStageIdx).toBeGreaterThanOrEqual(0);
    expect(STARFALL_MENU_TOURS.quests.length).toBeGreaterThanOrEqual(4);
    expect(STARFALL_MENU_TOURS.quests.some((s) => /Start/i.test(s.title) || /Start NPC/i.test(s.body))).toBe(true);

    const player = makeTutorialPlayer({
      quests: {
        quest_tut_01_awakening: {
          status: 'in_progress',
          stage: journalStageIdx
        }
      }
    });

    const menuToggle = makeStubEl({ id: 'btn-menu-toggle', rect: { left: 14, top: 10, width: 40, height: 34 } });
    const dockQuests = makeStubEl({ rect: { left: 86, top: 112, width: 64, height: 48 } });
    const ch2Row = makeStubEl({
      rect: { left: 790, top: 240, width: 300, height: 48 },
      dataset: { questId: 'quest_tut_02_training_yard' }
    });
    const backBtn = makeStubEl({
      id: 'btn-quest-back',
      rect: { left: 790, top: 120, width: 100, height: 26 }
    });
    const questsTab = makeStubEl({ classes: ['active'] });

    const questsWinList = makeStubEl({
      rect: { left: 770, top: 90, width: 340, height: 430 },
      childrenBySelector: {
        '[data-quests-tab="quests"]': [questsTab],
        '.quest-row[data-quest-id="quest_tut_02_training_yard"]': [ch2Row]
      }
    });
    const questsWinDetail = makeStubEl({
      rect: { left: 770, top: 90, width: 340, height: 430 },
      childrenBySelector: {
        '#btn-quest-back': [backBtn]
      }
    });

    const baseCtx: StarfallCoachContext = {
      player,
      currentZoneId: 'tutorial_island',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: null,
      topOpenWindowEl: null,
      openWindowIds: new Set(),
      getWindowEl: () => null,
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    };

    // 1. Menu closed -> points at Menu toggle (mentioning Quests J & top-left Quest Tracker)
    installFakeDom({ byId: { 'btn-menu-toggle': menuToggle } });
    const step1 = resolveStarfallCoachTarget(baseCtx);
    expect(step1?.key).toContain('toggle:quests');
    expect(step1?.title).toContain('Quests');
    expect(step1?.body).toContain('Quest Tracker');

    // 2. Menu Dock open -> points straight at Quests dock tile
    installFakeDom({
      byId: { 'btn-menu-toggle': menuToggle },
      bySelector: { '#menu-dock .dock-btn[data-modal="quests"]': [dockQuests] }
    });
    const step2 = resolveStarfallCoachTarget({ ...baseCtx, isMenuDockOpen: true });
    expect(step2?.key).toContain('dock:quests');
    expect(step2?.element).toBe(dockQuests);

    // 3. Quests window open on list view -> points directly at Ch. 2 quest row to inspect Start NPC & location
    installFakeDom({ byId: { 'btn-menu-toggle': menuToggle } });
    const step3 = resolveStarfallCoachTarget({
      ...baseCtx,
      topOpenWindowId: 'quests',
      topOpenWindowEl: questsWinList as unknown as HTMLElement,
      openWindowIds: new Set(['quests']),
      getWindowEl: (id) => (id === 'quests' ? (questsWinList as unknown as HTMLElement) : null)
    });
    expect(step3?.key).toBe('quest:inspect_quest_journal:row:quest_tut_02_training_yard');
    expect(step3?.arrowTag).toBe('Inspect');
    expect(step3?.body).toContain('Start NPC');

    // 4. Quests window opened directly into detail view (e.g. via top-left HUD tracker) -> points at ← All Quests
    const step4 = resolveStarfallCoachTarget({
      ...baseCtx,
      topOpenWindowId: 'quests',
      topOpenWindowEl: questsWinDetail as unknown as HTMLElement,
      openWindowIds: new Set(['quests']),
      getWindowEl: (id) => (id === 'quests' ? (questsWinDetail as unknown as HTMLElement) : null)
    });
    expect(step4?.key).toBe('quest:inspect_quest_journal:back_to_list');
    expect(step4?.arrowTag).toBe('All Quests');
  });

  it('guides Starfall Ch. 6 Harbor Town Square shop beacons and pulsing Sell/Buy coach arrows with Shopkeeper Maren', () => {
    const ch6Stages = QUEST_DEFINITIONS.quest_tut_06_harbor_trial.stages;
    const visitMarenIdx = ch6Stages.findIndex((s) => s.id === 'visit_harbor_merchant');
    const sellIdx = ch6Stages.findIndex((s) => s.id === 'sell_at_harbor_shop');
    const buyIdx = ch6Stages.findIndex((s) => s.id === 'buy_at_harbor_shop');
    expect(visitMarenIdx).toBeGreaterThanOrEqual(0);
    expect(sellIdx).toBe(visitMarenIdx + 1);
    expect(buyIdx).toBe(sellIdx + 1);

    const makeCh6Player = (stage: number) =>
      makeTutorialPlayer({
        zoneId: 'tutorial_harbor',
        x: 11,
        y: 17,
        gold: stage >= buyIdx ? 35 : 0,
        quests: {
          quest_tut_01_awakening: { status: 'completed', stage: 2 },
          quest_tut_02_training_yard: { status: 'completed', stage: 6 },
          quest_tut_03_grove_survival: { status: 'completed', stage: 12 },
          quest_tut_04_copper_and_anvil: { status: 'completed', stage: 9 },
          quest_tut_05_herbs_and_runes: { status: 'completed', stage: 8 },
          quest_tut_06_harbor_trial: { status: 'in_progress', stage }
        }
      });

    const harborMap = TUTORIAL_HARBOR_BLUEPRINT.map;
    const marenNpc = harborMap.npcs.find((n) => n.id === 'npc_tut_merchant')!;
    expect(marenNpc).toBeTruthy();
    expect(marenNpc.role).toBe('merchant');

    const snapshot = {
      zoneId: harborMap.id,
      zoneName: harborMap.name,
      zoneSubtitle: harborMap.subtitle,
      isSafeZone: harborMap.isSafeZone,
      serverTime: 1000,
      npcs: harborMap.npcs,
      players: [],
      monsters: [],
      projectiles: [],
      groundLoot: [],
      effects: [],
      resourceNodes: []
    } as unknown as ZoneSnapshot;

    // 1. World beacons point cleanly to Shopkeeper Maren across all 3 Town Square shop stages
    const visitBeacon = resolveActiveNavigationBeacon(makeCh6Player(visitMarenIdx), harborMap, snapshot, null);
    expect(visitBeacon?.targetKind).toBe('npc');
    expect(visitBeacon?.actionTag).toBe('Talk to Maren');
    expect(visitBeacon?.x).toBe(marenNpc.x);

    const sellBeacon = resolveActiveNavigationBeacon(makeCh6Player(sellIdx), harborMap, snapshot, null);
    expect(sellBeacon?.targetKind).toBe('npc');
    expect(sellBeacon?.actionTag).toBe('Shop: Sell');
    expect(sellBeacon?.x).toBe(marenNpc.x);

    const buyBeacon = resolveActiveNavigationBeacon(makeCh6Player(buyIdx), harborMap, snapshot, null);
    expect(buyBeacon?.targetKind).toBe('npc');
    expect(buyBeacon?.actionTag).toBe('Shop: Buy');
    expect(buyBeacon?.x).toBe(marenNpc.x);

    // 2. Standing beside Maren with shop closed during sell stage highlights #btn-npc-nearby with "Shop"
    const npcPill = makeStubEl({ id: 'btn-npc-nearby', textContent: 'Shop: Maren' });
    installFakeDom({ byId: { 'btn-npc-nearby': npcPill } });
    const pillTarget = resolveStarfallCoachTarget({
      player: makeCh6Player(sellIdx),
      currentZoneId: 'tutorial_harbor',
      nearestNpcId: 'npc_tut_merchant',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: null,
      topOpenWindowEl: null,
      openWindowIds: new Set(),
      getWindowEl: () => null,
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    });
    expect(pillTarget?.element).toBe(npcPill);
    expect(pillTarget?.arrowTag).toBe('Shop');

    // 3. Inside open Merchant Shop during sell stage: Stock tab active -> points at Sell tab
    const stockTabActive = makeStubEl({ classes: ['talents-tab-btn', 'active'] });
    const sellTabInactive = makeStubEl({ classes: ['talents-tab-btn'] });
    const shopWinOnStock = makeStubEl({
      rect: { left: 740, top: 90, width: 380, height: 420 },
      childrenBySelector: {
        '[data-merchant-tab="stock"]': [stockTabActive],
        '[data-merchant-tab="sell"]': [sellTabInactive]
      }
    });
    installFakeDom({});
    const sellTabStep = resolveStarfallCoachTarget({
      player: makeCh6Player(sellIdx),
      currentZoneId: 'tutorial_harbor',
      nearestNpcId: 'npc_tut_merchant',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: 'merchant',
      topOpenWindowEl: shopWinOnStock as unknown as HTMLElement,
      openWindowIds: new Set(['merchant']),
      getWindowEl: (id) => (id === 'merchant' ? (shopWinOnStock as unknown as HTMLElement) : null),
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    });
    expect(sellTabStep?.key).toBe('quest:sell_at_harbor_shop:sell_tab');
    expect(sellTabStep?.element).toBe(sellTabInactive);
    expect(sellTabStep?.arrowTag).toBe('Sell Tab');

    // 4. Inside Sell tab -> spotlights Reef-Washed Silver Goblet Sell button directly
    const sellTabActive = makeStubEl({ classes: ['talents-tab-btn', 'active'] });
    const stockTabInactive = makeStubEl({ classes: ['talents-tab-btn'] });
    const gobletSellBtn = makeStubEl({
      dataset: { shopSell: 'goblet_1', shopSellTpl: 'starfall_salvage_goblet' },
      textContent: 'Sell (35g)'
    });
    const shopWinOnSell = makeStubEl({
      rect: { left: 740, top: 90, width: 380, height: 420 },
      childrenBySelector: {
        '[data-merchant-tab="sell"]': [sellTabActive],
        '[data-merchant-tab="stock"]': [stockTabInactive],
        '[data-shop-sell-tpl="starfall_salvage_goblet"]:not([disabled])': [gobletSellBtn]
      }
    });
    const sellGobletStep = resolveStarfallCoachTarget({
      player: makeCh6Player(sellIdx),
      currentZoneId: 'tutorial_harbor',
      nearestNpcId: 'npc_tut_merchant',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: 'merchant',
      topOpenWindowEl: shopWinOnSell as unknown as HTMLElement,
      openWindowIds: new Set(['merchant']),
      getWindowEl: (id) => (id === 'merchant' ? (shopWinOnSell as unknown as HTMLElement) : null),
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    });
    expect(sellGobletStep?.element).toBe(gobletSellBtn);
    expect(sellGobletStep?.arrowTag).toBe('Sell');
    expect(sellGobletStep?.title).toContain('Salvage Goblet');

    // 4b. Bag-style Sell Grid -> spotlights Salvage Goblet tile first when no tooltip is open yet
    const gobletTile = makeStubEl({
      dataset: { inspectShopSell: 'goblet_1', inspectShopSellTpl: 'starfall_salvage_goblet' },
      classes: ['compact-icon-tile']
    });
    const shopWinOnBagGrid = makeStubEl({
      rect: { left: 740, top: 90, width: 380, height: 420 },
      childrenBySelector: {
        '[data-merchant-tab="sell"]': [sellTabActive],
        '[data-merchant-tab="stock"]': [stockTabInactive],
        '[data-inspect-shop-sell-tpl="starfall_salvage_goblet"]:not(.is-item-locked)': [gobletTile]
      }
    });
    const sellTileStep = resolveStarfallCoachTarget({
      player: makeCh6Player(sellIdx),
      currentZoneId: 'tutorial_harbor',
      nearestNpcId: 'npc_tut_merchant',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: 'merchant',
      topOpenWindowEl: shopWinOnBagGrid as unknown as HTMLElement,
      openWindowIds: new Set(['merchant']),
      getWindowEl: (id) => (id === 'merchant' ? (shopWinOnBagGrid as unknown as HTMLElement) : null),
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    });
    expect(sellTileStep?.element).toBe(gobletTile);
    expect(sellTileStep?.arrowTag).toBe('Tap Item');
    expect(sellTileStep?.title).toContain('Salvage Goblet');

    // 5. After selling -> buy stage while still on Sell tab points back to Shop Stock tab
    const backToStockStep = resolveStarfallCoachTarget({
      player: makeCh6Player(buyIdx),
      currentZoneId: 'tutorial_harbor',
      nearestNpcId: 'npc_tut_merchant',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: 'merchant',
      topOpenWindowEl: shopWinOnSell as unknown as HTMLElement,
      openWindowIds: new Set(['merchant']),
      getWindowEl: (id) => (id === 'merchant' ? (shopWinOnSell as unknown as HTMLElement) : null),
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    });
    expect(backToStockStep?.key).toBe('quest:buy_at_harbor_shop:stock_tab');
    expect(backToStockStep?.element).toBe(stockTabInactive);
    expect(backToStockStep?.arrowTag).toBe('Shop Stock');

    // 6. On Shop Stock tab -> points directly at Town Return Scroll buy button
    const buyScrollBtn = makeStubEl({ dataset: { buy: 'town_return_scroll' }, textContent: 'Buy 35g' });
    const shopWinBuyReady = makeStubEl({
      rect: { left: 740, top: 90, width: 380, height: 420 },
      childrenBySelector: {
        '[data-merchant-tab="stock"]': [stockTabActive],
        '[data-buy="town_return_scroll"]:not([disabled])': [buyScrollBtn]
      }
    });
    const buySupplyStep = resolveStarfallCoachTarget({
      player: makeCh6Player(buyIdx),
      currentZoneId: 'tutorial_harbor',
      nearestNpcId: 'npc_tut_merchant',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: 'merchant',
      topOpenWindowEl: shopWinBuyReady as unknown as HTMLElement,
      openWindowIds: new Set(['merchant']),
      getWindowEl: (id) => (id === 'merchant' ? (shopWinBuyReady as unknown as HTMLElement) : null),
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    });
    expect(buySupplyStep?.element).toBe(buyScrollBtn);
    expect(buySupplyStep?.arrowTag).toBe('Buy');
  });

  it('walks players through BOTH Starfall Harbor Task Board requests (Patrol + Delivery) on accept & turn-in and routes to Harbor Cove Shoal / Campfire if short on Grilled Perch', () => {
    const ch6Stages = QUEST_DEFINITIONS.quest_tut_06_harbor_trial.stages;
    const acceptBoardIdx = ch6Stages.findIndex((s) => s.id === 'accept_harbor_board');
    const claimBoardIdx = ch6Stages.findIndex((s) => s.id === 'claim_harbor_board');
    expect(acceptBoardIdx).toBeGreaterThanOrEqual(0);
    expect(claimBoardIdx).toBeGreaterThan(acceptBoardIdx);

    const harborMap = TUTORIAL_HARBOR_BLUEPRINT.map;
    const boardNpc = harborMap.npcs.find((n) => n.id === 'board_starfall_harbor')!;
    const snapshot = {
      zoneId: harborMap.id,
      zoneName: harborMap.name,
      zoneSubtitle: harborMap.subtitle,
      isSafeZone: harborMap.isSafeZone,
      serverTime: 1000,
      npcs: harborMap.npcs,
      players: [],
      monsters: [],
      projectiles: [],
      groundLoot: [],
      effects: [],
      resourceNodes: harborMap.resourceNodes ?? []
    } as unknown as ZoneSnapshot;

    const makeBoardPlayer = (stage: number, overrides: Partial<PlayerState> = {}) =>
      makeTutorialPlayer({
        zoneId: 'tutorial_harbor',
        x: boardNpc.x,
        y: boardNpc.y + 1,
        quests: {
          quest_tut_01_awakening: { status: 'completed', stage: 2 },
          quest_tut_02_training_yard: { status: 'completed', stage: 6 },
          quest_tut_03_grove_survival: { status: 'completed', stage: 12 },
          quest_tut_04_copper_and_anvil: { status: 'completed', stage: 9 },
          quest_tut_05_herbs_and_runes: { status: 'completed', stage: 8 },
          quest_tut_06_harbor_trial: { status: 'in_progress', stage }
        },
        ...overrides
      });

    // 1. Accept stage (0/2) -> Task 1/2: Patrol Request
    const patrolAcceptBtn = makeStubEl({ dataset: { tqbAccept: 'sf_req_pinch_crabs' }, textContent: 'Accept Request' });
    const deliveryAcceptBtn = makeStubEl({ dataset: { tqbAccept: 'sf_req_galley_perch' }, textContent: 'Accept Request' });
    const boardWinBothOpen = makeStubEl({
      rect: { left: 680, top: 80, width: 460, height: 420 },
      childrenBySelector: {
        '[data-tqb-accept="sf_req_pinch_crabs"]:not([disabled])': [patrolAcceptBtn],
        '[data-tqb-accept="sf_req_galley_perch"]:not([disabled])': [deliveryAcceptBtn],
        '[data-tqb-accept]:not([disabled])': [patrolAcceptBtn, deliveryAcceptBtn]
      }
    });
    const acceptStep1 = resolveStarfallCoachTarget({
      player: makeBoardPlayer(acceptBoardIdx),
      currentZoneId: 'tutorial_harbor',
      nearestNpcId: 'board_starfall_harbor',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: 'quest_board',
      topOpenWindowEl: boardWinBothOpen as unknown as HTMLElement,
      openWindowIds: new Set(['quest_board']),
      getWindowEl: (id) => (id === 'quest_board' ? (boardWinBothOpen as unknown as HTMLElement) : null),
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    });
    expect(acceptStep1?.element).toBe(patrolAcceptBtn);
    expect(acceptStep1?.title).toContain('1/2');
    expect(acceptStep1?.title).toContain('Patrol');

    // 2. Accept stage (1/2 after accepting Patrol) -> Task 2/2: Delivery Request
    const playerOneAccepted = makeBoardPlayer(acceptBoardIdx, {
      townBoard: {
        dateKey: '2026-12-30',
        activeContracts: [
          {
            id: 'local:board_starfall_harbor:sf_req_pinch_crabs',
            boardId: 'board_starfall_harbor',
            templateId: 'sf_req_pinch_crabs',
            dateKey: '2026-12-30',
            progress: 0,
            target: 2,
            claimed: false,
            acceptedAt: 1000,
            isLocalRequest: true
          }
        ],
        claimedIds: [],
        completedLocalIds: [],
        completedToday: 0,
        dailyChestClaimed: false,
        streak: 0
      }
    });
    const boardWinOneLeft = makeStubEl({
      rect: { left: 680, top: 80, width: 460, height: 420 },
      childrenBySelector: {
        '[data-tqb-accept="sf_req_galley_perch"]:not([disabled])': [deliveryAcceptBtn],
        '[data-tqb-accept]:not([disabled])': [deliveryAcceptBtn]
      }
    });
    const acceptStep2 = resolveStarfallCoachTarget({
      player: playerOneAccepted,
      currentZoneId: 'tutorial_harbor',
      nearestNpcId: 'board_starfall_harbor',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: 'quest_board',
      topOpenWindowEl: boardWinOneLeft as unknown as HTMLElement,
      openWindowIds: new Set(['quest_board']),
      getWindowEl: (id) => (id === 'quest_board' ? (boardWinOneLeft as unknown as HTMLElement) : null),
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    });
    expect(acceptStep2?.element).toBe(deliveryAcceptBtn);
    expect(acceptStep2?.title).toContain('2/2');
    expect(acceptStep2?.title).toContain('Delivery');

    // 3. Turn-in stage (1/2 claimed, Delivery remaining) -> Deliver Fish Order (2/2)
    const deliveryClaimBtn = makeStubEl({ dataset: { tqbClaim: 'sf_req_galley_perch' }, textContent: 'Deliver & Claim!' });
    const boardWinSecondTurnIn = makeStubEl({
      rect: { left: 680, top: 80, width: 460, height: 420 },
      childrenBySelector: {
        '[data-tqb-claim="sf_req_galley_perch"]:not([disabled])': [deliveryClaimBtn],
        '[data-tqb-claim]:not([disabled])': [deliveryClaimBtn]
      }
    });
    const playerOneClaimed = makeBoardPlayer(claimBoardIdx, {
      townBoard: {
        dateKey: '2026-12-30',
        activeContracts: [
          {
            id: 'local:board_starfall_harbor:sf_req_galley_perch',
            boardId: 'board_starfall_harbor',
            templateId: 'sf_req_galley_perch',
            dateKey: '2026-12-30',
            progress: 0,
            target: 2,
            claimed: false,
            acceptedAt: 1000,
            isLocalRequest: true
          }
        ],
        claimedIds: [],
        completedLocalIds: ['sf_req_pinch_crabs'],
        completedToday: 0,
        dailyChestClaimed: false,
        streak: 0
      }
    });
    const claimStep2 = resolveStarfallCoachTarget({
      player: playerOneClaimed,
      currentZoneId: 'tutorial_harbor',
      nearestNpcId: 'board_starfall_harbor',
      isMenuDockOpen: false,
      hoveredDockEntry: null,
      topOpenWindowId: 'quest_board',
      topOpenWindowEl: boardWinSecondTurnIn as unknown as HTMLElement,
      openWindowIds: new Set(['quest_board']),
      getWindowEl: (id) => (id === 'quest_board' ? (boardWinSecondTurnIn as unknown as HTMLElement) : null),
      dismissedMenuTours: new Set(),
      menuTourSteps: new Map(),
      isDialogueOpen: false,
      isCutsceneActive: false
    });
    expect(claimStep2?.element).toBe(deliveryClaimBtn);
    expect(claimStep2?.title).toContain('2/2');
    expect(claimStep2?.arrowTag).toBe('Deliver');

    // 4. Navigation beacon when short on Grilled Perch: routes to Harbor Cove Shoal (0 raw perch) or Harbor Campfire (has raw perch)
    const noFishBeacon = resolveActiveNavigationBeacon(playerOneClaimed, harborMap, snapshot, null);
    expect(noFishBeacon?.actionTag).toBe('Catch Perch');

    const withRawPerch = makeBoardPlayer(claimBoardIdx, {
      inventory: [{ id: 'raw1', templateId: 'raw_perch', quantity: 2 } as unknown as PlayerState['inventory'][number]],
      townBoard: playerOneClaimed.townBoard
    });
    const rawFishBeacon = resolveActiveNavigationBeacon(withRawPerch, harborMap, snapshot, null);
    expect(rawFishBeacon?.actionTag).toBe('Cook Perch');
  });
});
