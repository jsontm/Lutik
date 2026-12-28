import {
  ITEM_TEMPLATES,
  LAIR_PARENT_ZONE,
  QUEST_DEFINITIONS,
  SLAYER_POOL_BY_MONSTER,
  STARFALL_CHAPTER_BY_QUEST_ID,
  STARFALL_FINAL_QUEST_ID,
  TOWN_BOARD_CONTRACT_BY_ID,
  TOWN_QUEST_BOARDS,
  TUTORIAL_TOWN_STOP_BY_STEP,
  TUTORIAL_ZONE_IDS,
  WORLD_MAP_EDGES,
  WORLD_MAP_ZONE_MAP,
  ZONE_METADATA,
  findActiveTownBoardContract,
  getEquippedSkillingTool,
  getJobInstructorNpcId,
  getNextTutorialQuest,
  getParentOverworldZone,
  getQuestProgress,
  getQuestStatus,
  isInteriorZone,
  isTutorialZoneId,
  isValenholdTutorialStep,
  parseTrackedId,
  type PlayerState,
  type ZoneMapData,
  type ZoneSnapshot
} from '@lutik/shared';

export type NavigationBeaconTargetKind =
  | 'npc'
  | 'monster'
  | 'fishing_spot'
  | 'tree'
  | 'campfire'
  | 'ore_vein'
  | 'anvil'
  | 'herb_patch'
  | 'cauldron'
  | 'rune_essence_rock'
  | 'rune_altar'
  | 'portal';

export interface NavigationBeacon {
  x: number;
  y: number;
  label: string;
  /** Concise overhead action callout shown on Tutorial Island (e.g. "Fish Here", "Chop Oak", "Cook Here"). */
  actionTag?: string;
  color: string;
  source: 'tutorial' | 'waypoint' | 'quest' | 'slayer';
  targetZoneId?: string;
  targetKind?: NavigationBeaconTargetKind;
  /** Clearance in tiles above target anchor so overhead arrows float cleanly above trees, roofs & NPCs. */
  verticalOffsetTiles?: number;
  /** Exact resource node ID when targeting a gather/station node. */
  nodeId?: string;
  /** Additional standing nodes of the same active tutorial gather objective (shown with subtle mini-beacons). */
  secondaryTargets?: Array<{ x: number; y: number; nodeId?: string }>;
}

const STARFALL_ZONE_SHORT_NAMES: Record<string, string> = {
  tutorial_island: 'Starfall Landing',
  tutorial_grove: 'Starfall Grove',
  tutorial_ruins: 'Ruin Glade',
  tutorial_harbor: 'Starfall Harbor'
};

/**
 * Returns the vertical clearance (in tiles above anchor `y`) so overhead guidance arrows
 * always float cleanly ABOVE tree canopies, station roofs/chimneys, NPC nameplates, and water ripples.
 */
export function getBeaconVerticalOffsetTiles(targetKind?: NavigationBeaconTargetKind): number {
  switch (targetKind) {
    case 'campfire':
    case 'anvil':
      return 2.35;
    case 'tree':
      return 2.25;
    case 'rune_altar':
      return 2.25;
    case 'npc':
      return 2.15;
    case 'cauldron':
      return 2.05;
    case 'monster':
      return 1.75;
    case 'portal':
      return 1.55;
    case 'ore_vein':
    case 'herb_patch':
    case 'rune_essence_rock':
      return 1.45;
    case 'fishing_spot':
      return 1.25;
    default:
      return 1.55;
  }
}

const ADJACENCY: Map<string, string[]> = (() => {
  const adj = new Map<string, string[]>();
  const addEdge = (a: string, b: string) => {
    if (!adj.has(a)) adj.set(a, []);
    const list = adj.get(a)!;
    if (!list.includes(b)) list.push(b);
  };
  for (const [a, b] of WORLD_MAP_EDGES) {
    addEdge(a, b);
    addEdge(b, a);
  }
  return adj;
})();

/**
 * Breadth-first shortest hop along WORLD_MAP_EDGES from `fromZoneId` toward `targetZoneId`.
 * Returns the immediate next zone ID to walk into, or null if already there / unreachable.
 */
export function findNextZoneHop(fromZoneId: string, targetZoneId: string): string | null {
  if (!fromZoneId || !targetZoneId || fromZoneId === targetZoneId) return null;
  if (isInteriorZone(fromZoneId)) {
    return getParentOverworldZone(fromZoneId);
  }
  if (isInteriorZone(targetZoneId)) {
    const parent = getParentOverworldZone(targetZoneId);
    if (fromZoneId === parent) return targetZoneId;
    return findNextZoneHop(fromZoneId, parent);
  }

  const visited = new Set<string>([fromZoneId]);
  const queue: Array<{ zone: string; firstHop: string | null }> = [{ zone: fromZoneId, firstHop: null }];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const neighbors = ADJACENCY.get(cur.zone);
    if (!neighbors) continue;
    for (const next of neighbors) {
      if (visited.has(next)) continue;
      const hop = cur.firstHop ?? next;
      if (next === targetZoneId) return hop;
      visited.add(next);
      queue.push({ zone: next, firstHop: hop });
    }
  }
  return null;
}

function findPortalToZone(
  map: ZoneMapData,
  snapshot: ZoneSnapshot,
  nextZoneId: string
): { x: number; y: number } | null {
  const portal =
    snapshot.portals.find((p) => p.targetZoneId === nextZoneId) ??
    map.portals.find((p) => p.targetZoneId === nextZoneId);
  if (!portal) return null;
  return { x: portal.x, y: portal.y };
}

function findNpcZoneId(npcId: string): string | null {
  for (const [zoneId, meta] of Object.entries(ZONE_METADATA)) {
    if (meta.npcs.some((n) => n.id === npcId)) return zoneId;
  }
  return null;
}

function routeToZonePortal(
  map: ZoneMapData,
  snapshot: ZoneSnapshot,
  targetZoneId: string,
  label: string,
  color: string,
  source: NavigationBeacon['source']
): NavigationBeacon | null {
  if (map.isInterior) {
    const exit = snapshot.portals.find((p) => p.targetZoneId === 'valenhold') ?? map.portals[0];
    if (exit) {
      return { x: exit.x, y: exit.y, label: `Exit → ${label}`, color, source, targetZoneId, targetKind: 'portal' };
    }
    return null;
  }
  const nextHop = findNextZoneHop(map.id, targetZoneId);
  if (!nextHop) return null;
  const portalPos = findPortalToZone(map, snapshot, nextHop);
  if (!portalPos) return null;
  return { x: portalPos.x, y: portalPos.y, label, color, source, targetZoneId, targetKind: 'portal' };
}

/**
 * Resolves the active Starfall Archipelago Tutorial Island world guidance beacon across all 4
 * tutorial zones (`tutorial_island`, `tutorial_grove`, `tutorial_ruins`, `tutorial_harbor`).
 * Covers every NPC handoff, fishing spot, oak tree, cooking kitchen, copper seam, quarry forge,
 * herb patch, cauldron, rune monolith, runic altar, monster/boss target, road crossing, and sailboat.
 * Returns `null` during pure UI-menu steps so the pulsing UI coach arrows have undivided focus.
 */
export function resolveStarfallTutorialBeacon(
  player: PlayerState,
  map: ZoneMapData,
  snapshot: ZoneSnapshot
): NavigationBeacon | null {
  if (!isTutorialZoneId(map.id)) return null;
  const serverNow = snapshot.serverTime ?? Date.now();
  const nextQuest = getNextTutorialQuest(player);
  const charterDone =
    !nextQuest ||
    getQuestStatus(player, STARFALL_FINAL_QUEST_ID) === 'completed' ||
    player.tutorial?.step === 'depart';

  const makeBeacon = (
    x: number,
    y: number,
    label: string,
    actionTag: string,
    color: string,
    targetKind: NavigationBeaconTargetKind,
    extra?: Partial<NavigationBeacon>
  ): NavigationBeacon => ({
    x,
    y,
    label,
    actionTag,
    color,
    source: 'tutorial',
    targetKind,
    verticalOffsetTiles: getBeaconVerticalOffsetTiles(targetKind),
    ...extra
  });

  if (charterDone) {
    if (map.id === 'tutorial_harbor') {
      const boat =
        snapshot.portals.find((p) => p.id === 'portal_tutorial_to_valenhold') ??
        map.portals.find((p) => p.id === 'portal_tutorial_to_valenhold');
      if (boat) {
        return makeBeacon(
          boat.x + 0.5,
          boat.y + 0.45,
          'Valenhold Sailboat',
          'Board Sailboat',
          '#fde047',
          'portal'
        );
      }
    }
    const eastPortal =
      snapshot.portals.find((p) => p.edge === 'east') ?? map.portals.find((p) => p.edge === 'east');
    if (eastPortal) {
      return makeBeacon(eastPortal.x, eastPortal.y, 'Starfall Harbor', 'East → Sailboat', '#fde047', 'portal');
    }
    return null;
  }

  if (!nextQuest) return null;
  const meta = STARFALL_CHAPTER_BY_QUEST_ID[nextQuest.id];
  const targetZoneId = meta?.zoneId ?? nextQuest.startZoneId;
  if (targetZoneId !== map.id) {
    const zoneOrder = Array.from(TUTORIAL_ZONE_IDS);
    const curIdx = zoneOrder.indexOf(map.id);
    const targetIdx = zoneOrder.indexOf(targetZoneId);
    const wantEdge = targetIdx > curIdx ? 'east' : 'west';
    const roadPortal =
      snapshot.portals.find((p) => p.edge === wantEdge) ?? map.portals.find((p) => p.edge === wantEdge);
    if (roadPortal) {
      const destName = STARFALL_ZONE_SHORT_NAMES[targetZoneId] ?? 'Next Area';
      const dirArrow = wantEdge === 'east' ? 'East →' : '← West';
      return makeBeacon(roadPortal.x, roadPortal.y, destName, `${dirArrow} ${destName}`, '#fde047', 'portal', {
        targetZoneId
      });
    }
    return null;
  }

  const findNpc = (npcId: string) =>
    snapshot.npcs.find((n) => n.id === npcId) ?? map.npcs.find((n) => n.id === npcId) ?? null;

  const findNearestNode = (
    kind: NavigationBeaconTargetKind,
    label: string,
    actionTag: string,
    color: string
  ): NavigationBeacon | null => {
    const nodes = snapshot.resourceNodes.length > 0 ? snapshot.resourceNodes : (map.resourceNodes ?? []);
    const ready: Array<(typeof nodes)[number]> = [];
    let earliestRegrow: (typeof nodes)[number] | null = null;
    for (const node of nodes) {
      if (node.kind !== kind) continue;
      const isDepleted = kind !== 'fishing_spot' && (node.depletedUntil > serverNow || node.hp <= 0);
      if (isDepleted) {
        if (!earliestRegrow || node.depletedUntil < earliestRegrow.depletedUntil) {
          earliestRegrow = node;
        }
        continue;
      }
      ready.push(node);
    }
    if (ready.length > 0) {
      ready.sort(
        (a, b) => Math.hypot(a.x - player.x, a.y - player.y) - Math.hypot(b.x - player.x, b.y - player.y)
      );
      const best = ready[0];
      const secondaryTargets =
        ready.length > 1
          ? ready.slice(1, 5).map((n) => ({ x: n.x, y: n.y, nodeId: n.id }))
          : undefined;
      return makeBeacon(best.x, best.y, label, actionTag, color, kind, {
        nodeId: best.id,
        secondaryTargets
      });
    }
    if (earliestRegrow) {
      return makeBeacon(earliestRegrow.x, earliestRegrow.y, label, 'Regrowing...', color, kind, {
        nodeId: earliestRegrow.id
      });
    }
    return null;
  };

  const findNearestMonster = (
    filter: (m: ZoneSnapshot['monsters'][number]) => boolean,
    label: string,
    actionTag: string,
    color: string
  ): NavigationBeacon | null => {
    let best: ZoneSnapshot['monsters'][number] | null = null;
    let bestDist = Infinity;
    for (const m of snapshot.monsters) {
      if (m.hp <= 0 || !filter(m)) continue;
      const d = Math.hypot(m.x - player.x, m.y - player.y);
      if (d < bestDist) {
        bestDist = d;
        best = m;
      }
    }
    if (!best) return null;
    return makeBeacon(best.x, best.y, label, actionTag, color, 'monster');
  };

  const formatNpcShortName = (name: string): string => {
    const parts = name.split(' ');
    const titleWords = new Set([
      'Old',
      'Forester',
      'Prospector',
      'Captain',
      'Elder',
      'Mystic',
      'Apprentice',
      'Harbormaster',
      'Shopkeeper'
    ]);
    return titleWords.has(parts[0]) ? (parts[1] ?? name) : parts[0];
  };

  const rec = getQuestProgress(player, nextQuest.id);
  if (rec.status === 'not_started') {
    const npc = findNpc(nextQuest.startNpcId);
    if (npc) {
      return makeBeacon(npc.x, npc.y, npc.name, `Talk to ${formatNpcShortName(npc.name)}`, '#fde047', 'npc');
    }
    return null;
  }

  if (rec.status !== 'in_progress') return null;
  const stage = nextQuest.stages[rec.stage];
  const obj = stage?.objective;
  if (!obj) return null;

  switch (obj.kind) {
    case 'talk_npc':
    case 'deliver_item': {
      const npc = findNpc(obj.npcId);
      if (!npc) return null;
      return makeBeacon(npc.x, npc.y, npc.name, `Talk to ${formatNpcShortName(npc.name)}`, '#fde047', 'npc');
    }
    case 'sell_item_shop': {
      const npc = findNpc('npc_tut_merchant');
      if (!npc) return null;
      return makeBeacon(npc.x, npc.y, npc.name, 'Shop: Sell', '#fde047', 'npc');
    }
    case 'buy_item_shop': {
      const npc = findNpc('npc_tut_merchant');
      if (!npc) return null;
      return makeBeacon(npc.x, npc.y, npc.name, 'Shop: Buy', '#fde047', 'npc');
    }
    case 'attack_dummy':
      return findNearestMonster((m) => Boolean(m.isTrainingDummy), 'Practice Dummy', 'Strike Dummy', '#fde047');
    case 'hit_combat_ability':
      return findNearestMonster(() => true, 'Practice Dummy', 'Aim & Cast Pebble', '#38bdf8');
    case 'kill_monster': {
      const isBoss = obj.monsterTemplateId === 'tutorial_crab_boss';
      return findNearestMonster(
        (m) => !m.isTrainingDummy && (!obj.monsterTemplateId || m.templateId === obj.monsterTemplateId),
        obj.targetName,
        isBoss ? 'Defeat King Pinch' : 'Fight Here',
        '#f87171'
      );
    }
    case 'gather_fish':
      return findNearestNode('fishing_spot', 'Fishing Spot', 'Fish Here', '#38bdf8');
    case 'chop_tree':
      return findNearestNode('tree', 'Oak Tree', 'Chop Oak', '#4ade80');
    case 'cook_recipe':
      return findNearestNode('campfire', 'Cooking Station', 'Cook Here', '#fb923c');
    case 'mine_ore':
      return findNearestNode('ore_vein', 'Copper Vein', 'Mine Copper', '#fbbf24');
    case 'smith_recipe':
      return findNearestNode(
        'anvil',
        'Quarry Forge',
        stage.id === 'smelt_bronze_bars' ? 'Smelt Bars' : 'Forge Weapon',
        '#fb923c'
      );
    case 'gather_herb':
      return findNearestNode('herb_patch', 'Sunleaf Herb', 'Forage Herb', '#4ade80');
    case 'brew_elixir':
      return findNearestNode(
        'cauldron',
        'Alchemy Cauldron',
        stage.id === 'brew_first_mana_potion' ? 'Brew MP Potion' : 'Brew Elixir',
        stage.id === 'brew_first_mana_potion' ? '#38bdf8' : '#c084fc'
      );
    case 'gather_essence':
      return findNearestNode('rune_essence_rock', 'Rune Monolith', 'Gather Essence', '#38bdf8');
    case 'craft_rune':
      return findNearestNode('rune_altar', 'Runic Altar', 'Attune Runes', '#60a5fa');
    default:
      // Pure UI-menu / button stages (equip_item, open_pouch_tab, bind_quick_consumable, spend_sp/ap,
      // open_skill_guide, use_item, open_world_map, use_move_ability) are guided by tutorialCoach UI arrows!
      return null;
  }
}

/**
 * Universal navigation beacon resolver with strict priority:
 * 0. Starfall Archipelago Tutorial Island guidance (NPCs, Fishing, Logs, Cooking, Ore, Forge, Herbs, Runes, Boss, Sailboat)
 * 1. Valenhold Tutorial Town Tour
 * 2. Manual World Map Waypoint
 * 3. Pinned Quest objective (NPC / zone / monster / resource)
 * 4. Active Slayer Task hunting zone / closest live target
 */
export function resolveActiveNavigationBeacon(
  player: PlayerState | null,
  map: ZoneMapData | null,
  snapshot: ZoneSnapshot | null,
  manualWaypointZoneId: string | null
): NavigationBeacon | null {
  if (!player || !map || !snapshot) return null;

  // 0. Starfall Archipelago Tutorial Island — explicit world guidance arrows & compass beacons!
  if (isTutorialZoneId(map.id)) {
    return resolveStarfallTutorialBeacon(player, map, snapshot);
  }

  // 1. Valenhold Tutorial Town Tour (highest priority while active)
  if (player.tutorial && !player.tutorial.completed && isValenholdTutorialStep(player.tutorial.step)) {
    const stop = TUTORIAL_TOWN_STOP_BY_STEP[player.tutorial.step];
    if (stop) {
      if (map.id === stop.interiorZoneId) {
        const npc = snapshot.npcs.find((n) => n.id === stop.npcId) ?? map.npcs.find((n) => n.id === stop.npcId);
        if (npc) {
          return {
            x: npc.x,
            y: npc.y,
            label: stop.npcName,
            color: stop.accentColor,
            source: 'tutorial',
            targetKind: 'npc',
            verticalOffsetTiles: getBeaconVerticalOffsetTiles('npc')
          };
        }
      } else if (map.id === 'valenhold') {
        const portal =
          snapshot.portals.find((p) => p.id === stop.portalId) ?? map.portals.find((p) => p.id === stop.portalId);
        if (portal) {
          return {
            x: portal.x,
            y: portal.y,
            label: stop.shortLabel,
            color: stop.accentColor,
            source: 'tutorial',
            targetKind: 'portal',
            verticalOffsetTiles: getBeaconVerticalOffsetTiles('portal')
          };
        }
      } else if (map.isInterior) {
        const exit = snapshot.portals.find((p) => p.targetZoneId === 'valenhold') ?? map.portals[0];
        if (exit) {
          return {
            x: exit.x,
            y: exit.y,
            label: 'Exit to Valenhold',
            color: '#fde047',
            source: 'tutorial',
            targetKind: 'portal',
            verticalOffsetTiles: getBeaconVerticalOffsetTiles('portal')
          };
        }
      } else {
        const townPortal = findPortalToZone(map, snapshot, 'valenhold');
        if (townPortal) {
          return {
            x: townPortal.x,
            y: townPortal.y,
            label: 'Valenhold Haven',
            color: '#fde047',
            source: 'tutorial',
            targetKind: 'portal',
            verticalOffsetTiles: getBeaconVerticalOffsetTiles('portal')
          };
        }
      }
    }
  }

  // Skip overworld navigation beacons inside instanced dungeons / trials
  if (
    map.id.startsWith('pq_') ||
    map.id.startsWith('rift_') ||
    map.id.startsWith('trial_')
  ) {
    return null;
  }

  // 2. Manual World Map Waypoint
  if (manualWaypointZoneId && manualWaypointZoneId !== map.id) {
    const targetName = WORLD_MAP_ZONE_MAP[manualWaypointZoneId]?.name ?? manualWaypointZoneId;
    const routed = routeToZonePortal(map, snapshot, manualWaypointZoneId, targetName, '#38bdf8', 'waypoint');
    if (routed) return routed;
  }

  // 3. Lead Tracked Quest or Town Board Daily Contract
  if (player.pinnedQuestId) {
    const parsedPin = parseTrackedId(player.pinnedQuestId);
    if (parsedPin.kind === 'board') {
      const nowMs = snapshot.serverTime ?? Date.now();
      const active = findActiveTownBoardContract(player, parsedPin.contractId, nowMs);
      const tpl = active ? TOWN_BOARD_CONTRACT_BY_ID[active.templateId] : undefined;
      if (active && tpl) {
        const board = TOWN_QUEST_BOARDS[active.boardId];
        if (active.progress >= active.target && board) {
          const localBoard =
            snapshot.npcs.find((n) => n.id === board.id) ?? map.npcs.find((n) => n.id === board.id);
          if (localBoard) {
            return {
              x: localBoard.x,
              y: localBoard.y,
              label: `Claim: ${tpl.title}`,
              color: '#4ade80',
              source: 'quest',
              targetKind: 'npc',
              verticalOffsetTiles: getBeaconVerticalOffsetTiles('npc')
            };
          }
          if (board.zoneId !== map.id) {
            const routed = routeToZonePortal(map, snapshot, board.zoneId, `Claim: ${board.name}`, '#4ade80', 'quest');
            if (routed) return routed;
          }
        } else {
          const allowedZones = tpl.zoneIds ?? [];
          const inAllowedZone = allowedZones.length === 0 || allowedZones.includes(map.id);
          if (inAllowedZone) {
            if (
              tpl.kind === 'slay_monsters' ||
              tpl.kind === 'lair_sweep' ||
              tpl.kind === 'gather_trophy'
            ) {
              const allowedMonIds = tpl.monsterTemplateIds ?? [];
              let bestMon: { x: number; y: number; name: string } | null = null;
              let bestDist = Infinity;
              for (const m of snapshot.monsters) {
                if (m.hp <= 0) continue;
                if (allowedMonIds.length > 0 && !allowedMonIds.includes(m.templateId)) continue;
                const d = Math.hypot(m.x - player.x, m.y - player.y);
                if (d < bestDist) {
                  bestDist = d;
                  bestMon = m;
                }
              }
              if (bestMon) {
                return {
                  x: bestMon.x,
                  y: bestMon.y,
                  label: `${tpl.title} (${active.progress}/${active.target})`,
                  color: tpl.kind === 'gather_trophy' ? '#fbbf24' : '#f87171',
                  source: 'quest',
                  targetKind: 'monster',
                  verticalOffsetTiles: getBeaconVerticalOffsetTiles('monster')
                };
              }
            }
            const boardGatherKind: NavigationBeaconTargetKind | null =
              tpl.kind === 'gather_fish'
                ? 'fishing_spot'
                : tpl.kind === 'chop_tree'
                  ? 'tree'
                  : tpl.kind === 'mine_ore'
                    ? 'ore_vein'
                    : tpl.kind === 'gather_herb'
                      ? 'herb_patch'
                      : tpl.kind === 'gather_essence'
                        ? 'rune_essence_rock'
                        : null;
            if (boardGatherKind) {
              let bestNode: { x: number; y: number; id?: string } | null = null;
              let bestDist = Infinity;
              for (const node of snapshot.resourceNodes) {
                if (node.kind !== boardGatherKind) continue;
                if (boardGatherKind !== 'fishing_spot' && (node.hp <= 0 || node.depletedUntil > nowMs)) continue;
                const d = Math.hypot(node.x - player.x, node.y - player.y);
                if (d < bestDist) {
                  bestDist = d;
                  bestNode = node;
                }
              }
              if (bestNode) {
                return {
                  x: bestNode.x,
                  y: bestNode.y,
                  label: `${tpl.title} (${active.progress}/${active.target})`,
                  color: '#34d399',
                  source: 'quest',
                  targetKind: boardGatherKind,
                  verticalOffsetTiles: getBeaconVerticalOffsetTiles(boardGatherKind),
                  nodeId: bestNode.id
                };
              }
            }
          } else if (allowedZones[0]) {
            const zName = WORLD_MAP_ZONE_MAP[allowedZones[0]]?.name ?? allowedZones[0];
            const routed = routeToZonePortal(
              map,
              snapshot,
              allowedZones[0],
              `${tpl.title} (${zName})`,
              '#fbbf24',
              'quest'
            );
            if (routed) return routed;
          }
        }
      }
    }

    const quest = parsedPin.kind === 'quest' ? QUEST_DEFINITIONS[parsedPin.questId] : undefined;
    if (quest) {
      const resolveNpcId = (rawNpcId: string): string =>
        rawNpcId === 'npc_job_instructor' ? getJobInstructorNpcId(player.classId) : rawNpcId;
      const routeToNpc = (rawNpcId: string, fallbackZoneId: string, fallbackLabel: string, color: string): NavigationBeacon | null => {
        const targetNpcId = resolveNpcId(rawNpcId);
        const localNpc = snapshot.npcs.find((n) => n.id === targetNpcId) ?? map.npcs.find((n) => n.id === targetNpcId);
        if (localNpc) {
          return {
            x: localNpc.x,
            y: localNpc.y,
            label: localNpc.name,
            color,
            source: 'quest',
            targetKind: 'npc',
            verticalOffsetTiles: getBeaconVerticalOffsetTiles('npc')
          };
        }
        const npcZone = findNpcZoneId(targetNpcId) ?? fallbackZoneId;
        if (npcZone && npcZone !== map.id) {
          return routeToZonePortal(map, snapshot, npcZone, fallbackLabel, color, 'quest');
        }
        return null;
      };

      const rec = getQuestProgress(player, quest.id);
      if (rec.status === 'not_started') {
        const routed = routeToNpc(quest.startNpcId, quest.startZoneId, quest.name, '#facc15');
        if (routed) return routed;
      } else if (rec.status === 'in_progress') {
        const stage = quest.stages[rec.stage];
        const obj = stage?.objective;
        if (obj) {
          if (obj.kind === 'talk_npc' || obj.kind === 'deliver_item') {
            const routed = routeToNpc(obj.npcId, quest.startZoneId, quest.name, '#4ade80');
            if (routed) return routed;
          } else if (obj.kind === 'upgrade_item') {
            const routed = routeToNpc('npc_blacksmith', 'valenhold_forge', "Orin's Forge (+1)", '#facc15');
            if (routed) return routed;
          } else if (obj.kind === 'complete_pq') {
            const routed = routeToNpc('npc_pq', 'valenhold', 'Lyra (Party Quest)', '#facc15');
            if (routed) return routed;
          } else if ('zoneId' in obj && obj.zoneId) {
            const targetZone = obj.zoneId;
            if (map.id === targetZone) {
              if (obj.kind === 'kill_monster') {
                let bestMon: { x: number; y: number } | null = null;
                let bestDist = Infinity;
                for (const m of snapshot.monsters) {
                  if (m.hp <= 0) continue;
                  if (obj.monsterTemplateId && m.templateId !== obj.monsterTemplateId) continue;
                  const d = Math.hypot(m.x - player.x, m.y - player.y);
                  if (d < bestDist) {
                    bestDist = d;
                    bestMon = m;
                  }
                }
                if (bestMon) {
                  return {
                    x: bestMon.x,
                    y: bestMon.y,
                    label: obj.targetName,
                    color: '#facc15',
                    source: 'quest',
                    targetKind: 'monster',
                    verticalOffsetTiles: getBeaconVerticalOffsetTiles('monster')
                  };
                }
              }
              const gatherKind: NavigationBeaconTargetKind | null =
                obj.kind === 'gather_fish'
                  ? 'fishing_spot'
                  : obj.kind === 'chop_tree'
                    ? 'tree'
                    : obj.kind === 'mine_ore'
                      ? 'ore_vein'
                      : obj.kind === 'gather_herb'
                        ? 'herb_patch'
                        : obj.kind === 'gather_essence'
                          ? 'rune_essence_rock'
                          : null;
              if (gatherKind) {
                let bestNode: { x: number; y: number; id?: string } | null = null;
                let bestDist = Infinity;
                const nowMs = snapshot.serverTime ?? Date.now();
                for (const node of snapshot.resourceNodes) {
                  if (node.kind !== gatherKind) continue;
                  if (gatherKind !== 'fishing_spot' && (node.hp <= 0 || node.depletedUntil > nowMs)) continue;
                  // Prefer Lv.1 shallow pool unless hero owns a fishing rod/net in toolBelt, equipment, or backpack
                  if (gatherKind === 'fishing_spot' && node.reqLevel > (player.skills?.fishing?.level ?? 1) + 1) continue;
                  if (gatherKind === 'fishing_spot' && node.tierId && node.tierId !== 'shallow_fish') {
                    const hasRodOrNet =
                      Boolean(player.toolBelt?.fish_net) ||
                      Boolean(player.toolBelt?.fish_rod) ||
                      getEquippedSkillingTool(player)?.toolKind === 'fishing_pole' ||
                      player.inventory.some((item) => ITEM_TEMPLATES[item.templateId]?.toolKind === 'fishing_pole');
                    if (!hasRodOrNet) continue;
                  }
                  const d = Math.hypot(node.x - player.x, node.y - player.y);
                  if (d < bestDist) {
                    bestDist = d;
                    bestNode = node;
                  }
                }
                const gatherLabel = 'targetName' in obj ? obj.targetName : quest.name;
                if (bestNode) {
                  return {
                    x: bestNode.x,
                    y: bestNode.y,
                    label: gatherLabel,
                    color: '#38bdf8',
                    source: 'quest',
                    targetKind: gatherKind,
                    verticalOffsetTiles: getBeaconVerticalOffsetTiles(gatherKind),
                    nodeId: bestNode.id
                  };
                }
              }
            } else {
              const zName = WORLD_MAP_ZONE_MAP[targetZone]?.name ?? targetZone;
              const routed = routeToZonePortal(map, snapshot, targetZone, `${quest.name} (${zName})`, '#facc15', 'quest');
              if (routed) return routed;
            }
          }
        }
      }
    }
  }

  // 4. Active Slayer Task
  if (player.slayerTask && player.slayerTask.killed < player.slayerTask.required) {
    const task = player.slayerTask;
    const pool = SLAYER_POOL_BY_MONSTER[task.monsterTemplateId];
    const targetZone = task.zoneId || pool?.zoneId;
    if (targetZone) {
      if (map.id === targetZone) {
        let closest: { x: number; y: number } | null = null;
        let closestDist = Infinity;
        for (const m of snapshot.monsters) {
          if (m.hp <= 0 || m.templateId !== task.monsterTemplateId) continue;
          const d = Math.hypot(m.x - player.x, m.y - player.y);
          if (d < closestDist) {
            closestDist = d;
            closest = m;
          }
        }
        if (closest) {
          return {
            x: closest.x,
            y: closest.y,
            label: `Slayer: ${task.monsterName} (${task.killed}/${task.required})`,
            color: '#f43f5e',
            source: 'slayer',
            targetKind: 'monster',
            verticalOffsetTiles: getBeaconVerticalOffsetTiles('monster')
          };
        }
      } else {
        const routed = routeToZonePortal(
          map,
          snapshot,
          targetZone,
          `Slayer: ${task.monsterName}`,
          '#f43f5e',
          'slayer'
        );
        if (routed) return routed;
      }
    }
  }

  return null;
}
