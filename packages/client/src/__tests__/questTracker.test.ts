import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  createNewPlayer,
  ensureDailyBountiesState,
  ensureTownBoardState,
  makeBoardTrackId,
  makeBountyTrackId,
  makeTownBoardContractKey,
  OVERWORLD_BLUEPRINTS,
  setTrackedQuestIds,
  SLAYER_TRACK_ID,
  type ZoneSnapshot
} from '@lutik/shared';
import { resolveActiveNavigationBeacon } from '../navigation';
import { buildTrackedHudEntries, renderTrackedHudHtml } from '../ui/questTracker';

describe('Multi-Quest & Daily HUD Tracker (Client View Model & Compass)', () => {
  it('builds structured view-models for 4 concurrent kill, trophy, Slayer, and Daily Bounty objectives and renders expanded/collapsed HTML', () => {
    const nowMs = Date.UTC(2026, 11, 28, 12, 0, 0);
    const player = createNewPlayer('TrackerHero', 'knight', { skipTutorial: true });
    const tb = ensureTownBoardState(player.townBoard, nowMs);
    const kSlimes = makeTownBoardContractKey(tb.dateKey, 'board_valenhold', 'vh_slay_meadow_slimes');
    const kTusks = makeTownBoardContractKey(tb.dateKey, 'board_valenhold', 'vh_trophy_boar_tusks');
    tb.activeContracts = [
      {
        id: kSlimes,
        boardId: 'board_valenhold',
        templateId: 'vh_slay_meadow_slimes',
        dateKey: tb.dateKey,
        progress: 4,
        target: 10,
        claimed: false,
        acceptedAt: nowMs
      },
      {
        id: kTusks,
        boardId: 'board_valenhold',
        templateId: 'vh_trophy_boar_tusks',
        dateKey: tb.dateKey,
        progress: 5,
        target: 5,
        claimed: false,
        acceptedAt: nowMs
      }
    ];
    player.townBoard = tb;
    player.slayerTask = {
      monsterTemplateId: 'wild_boar',
      monsterName: 'Wild Boar',
      zoneId: 'meadows',
      zoneName: 'Whispering Meadows',
      required: 12,
      killed: 7,
      assignedAt: nowMs
    };
    player.dailyBounties = ensureDailyBountiesState(player.dailyBounties, nowMs);
    const firstBounty = player.dailyBounties.tasks[0];
    const partialBountyProgress = Math.max(0, firstBounty.target - 1);
    firstBounty.progress = partialBountyProgress;

    setTrackedQuestIds(player, [
      makeBoardTrackId(kSlimes),
      makeBoardTrackId(kTusks),
      SLAYER_TRACK_ID,
      makeBountyTrackId(firstBounty.id)
    ]);

    const entries = buildTrackedHudEntries(player, nowMs);
    expect(entries).toHaveLength(4);

    // 1. Slay daily contract
    expect(entries[0].category).toBe('slay');
    expect(entries[0].badgeText).toBe('DAILY');
    expect(entries[0].objectiveText).toContain('Slime');
    expect(entries[0].countText).toBe('4/10');
    expect(entries[0].progressPct).toBe(40);
    expect(entries[0].isPrimary).toBe(true);
    expect(entries[0].isReady).toBe(false);

    // 2. Monster trophy daily contract (ready to claim!)
    expect(entries[1].category).toBe('drop');
    expect(entries[1].isReady).toBe(true);
    expect(entries[1].countText).toBe('5/5 ✓');
    expect(entries[1].objectiveText).toContain('Turn in');

    // 3. Active Slayer task
    expect(entries[2].category).toBe('slayer');
    expect(entries[2].badgeText).toBe('SLAYER');
    expect(entries[2].countText).toBe('7/12');
    expect(entries[2].openTarget.modal).toBe('slayer');

    // 4. Daily Bounty task
    expect(entries[3].source).toBe('bounty');
    expect(entries[3].badgeText).toBe('BOUNTY');
    expect(entries[3].countText).toBe(`${partialBountyProgress}/${firstBounty.target}`);

    // Expanded HTML includes all 4 rows, focus controls on non-primary rows, and ready badge
    const expandedHtml = renderTrackedHudHtml(entries, {
      collapsed: false,
      bumpedIds: new Set([entries[0].trackId])
    });
    expect(expandedHtml).toContain('4/4');
    expect(expandedHtml).toContain('1 ✓');
    expect(expandedHtml).toContain('data-pq-focus=');
    expect(expandedHtml).toContain('data-pq-unpin=');
    expect(expandedHtml).toContain('is-bumped');
    expect(expandedHtml).toContain('pq-prog-fill');

    // Collapsed HTML hides row list while keeping compact summary header
    const collapsedHtml = renderTrackedHudHtml(entries, { collapsed: true });
    expect(collapsedHtml).toContain('4/4');
    expect(collapsedHtml).toContain('1 ✓');
    expect(collapsedHtml).not.toContain('pq-list');
  });

  it('routes compass beacon to matching monsters and board turn-in when a Town Board daily contract is focused', () => {
    const nowMs = Date.UTC(2026, 11, 28, 12, 0, 0);
    const meadowsMap = OVERWORLD_BLUEPRINTS.meadows.map;
    const player = createNewPlayer('DailyNavigator', 'ranger', { skipTutorial: true });
    player.tutorial = { step: 'town_bank', completed: true };
    player.zoneId = 'meadows';
    player.x = meadowsMap.spawnX;
    player.y = meadowsMap.spawnY;

    const tb = ensureTownBoardState(player.townBoard, nowMs);
    const kSlimes = makeTownBoardContractKey(tb.dateKey, 'board_valenhold', 'vh_slay_meadow_slimes');
    tb.activeContracts = [
      {
        id: kSlimes,
        boardId: 'board_valenhold',
        templateId: 'vh_slay_meadow_slimes',
        dateKey: tb.dateKey,
        progress: 2,
        target: 10,
        claimed: false,
        acceptedAt: nowMs
      }
    ];
    player.townBoard = tb;
    setTrackedQuestIds(player, [makeBoardTrackId(kSlimes)]);

    const snap: ZoneSnapshot = {
      zoneId: meadowsMap.id,
      zoneName: meadowsMap.name,
      zoneSubtitle: meadowsMap.subtitle,
      isSafeZone: meadowsMap.isSafeZone,
      serverTime: nowMs,
      players: [],
      monsters: [
        {
          id: 'mon_slime_1',
          templateId: 'emerald_slime',
          name: 'Emerald Slime',
          level: 1,
          x: meadowsMap.spawnX + 4,
          y: meadowsMap.spawnY + 2,
          hp: 60,
          maxHp: 60,
          dir: 'down',
          isBoss: false,
          isTrainingDummy: false,
          sprite: 'slime',
          targetPlayerId: null
        }
      ],
      projectiles: [],
      loot: [],
      npcs: meadowsMap.npcs,
      portals: meadowsMap.portals,
      obelisks: [],
      resourceNodes: meadowsMap.resourceNodes ?? [],
      pq: null
    };

    const beacon = resolveActiveNavigationBeacon(player, meadowsMap, snap, null);
    expect(beacon).not.toBeNull();
    expect(beacon?.targetKind).toBe('monster');
    expect(beacon?.label).toContain('2/10');

    // Once completed (10/10), compass guides player back toward Valenhold Quest Board!
    tb.activeContracts[0].progress = 10;
    const turnInBeacon = resolveActiveNavigationBeacon(player, meadowsMap, snap, null);
    expect(turnInBeacon).not.toBeNull();
    expect(turnInBeacon?.color).toBe('#4ade80');
    expect(turnInBeacon?.label).toContain('Claim:');
  });

  it('never truncates quest helper or multi-quest objective directions with ellipsis in style.css', () => {
    const css = readFileSync(resolve(process.cwd(), 'packages/client/src/style.css'), 'utf8');
    const tutorialDescBlock = css.match(/\.tutorial-tracker-desc\s*\{[^}]*\}/)?.[0] ?? '';
    expect(tutorialDescBlock).toContain('white-space: normal');
    expect(tutorialDescBlock).not.toContain('text-overflow: ellipsis');
    expect(tutorialDescBlock).not.toContain('white-space: nowrap');

    const pqObjBlock = css.match(/\.pq-obj\s*\{[^}]*\}/)?.[0] ?? '';
    expect(pqObjBlock).toContain('white-space: normal');
    expect(pqObjBlock).not.toContain('text-overflow: ellipsis');
    expect(pqObjBlock).not.toContain('white-space: nowrap');
  });

  it('omits quick-open menu shortcut buttons (e.g. BAG ->) from the top tutorial helper banner so players use the real Menu dock', () => {
    const mainTs = readFileSync(resolve(process.cwd(), 'packages/client/src/main.ts'), 'utf8');
    expect(mainTs).not.toContain('data-tutorial-open-menu');
    expect(mainTs).not.toContain('tutorial-next-btn');
    // Still spotlights the real Menu button (≡) and dock tiles during tutorial menu stages
    expect(mainTs).toContain('getActiveStarfallSpotlightMenus');
  });
});
