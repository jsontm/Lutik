import {
  COOKING_RECIPES,
  CRAFTING_RECIPES,
  FISHING_SPOT_TIERS,
  FLETCHING_RECIPES,
  HERBLORE_RECIPES,
  HERB_PATCH_TIERS,
  ITEM_TEMPLATES,
  LAIR_PARENT_ZONE,
  MINING_ORE_TIERS,
  MONSTER_TEMPLATES,
  QUEST_DEFINITIONS,
  QUEST_ITEM_DROP_RULES,
  RUNECRAFTING_RECIPES,
  RUNE_ESSENCE_TIERS,
  SLAYER_POOL_BY_MONSTER,
  SMITHING_RECIPES,
  STARFALL_CHAPTER_BY_QUEST_ID,
  STARFALL_FINAL_QUEST_ID,
  TOWN_BOARD_CONTRACT_BY_ID,
  TOWN_QUEST_BOARDS,
  TUTORIAL_TOWN_STOP_BY_STEP,
  TUTORIAL_ZONE_IDS,
  WOODCUTTING_TREE_TIERS,
  WORLD_MAP_EDGES,
  WORLD_MAP_ZONE_MAP,
  ZONE_METADATA,
  canStationCraftSmithingRecipe,
  countBoardTasksAccepted,
  countBoardTasksClaimed,
  findActiveTownBoardContract,
  getBestAvailableFishingToolForStyle,
  getJobInstructorNpcId,
  getNextTutorialQuest,
  getOwnedQuestOrBagItemCount,
  getParentOverworldZone,
  getQuestProgress,
  getQuestStatus,
  getSmithingStationMeta,
  isInteriorZone,
  isTownBoardContractReady,
  isTutorialZoneId,
  isValenholdTutorialStep,
  parseTrackedId,
  type PlayerState,
  type ResourceNodeState,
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
  | 'fletching_bench'
  | 'crafting_bench'
  | 'wayfaring_course'
  | 'farm_plot'
  | 'ranch_pen'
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
    case 'fletching_bench':
    case 'crafting_bench':
    case 'wayfaring_course':
    case 'ranch_pen':
      return 2.05;
    case 'npc':
      return 2.15;
    case 'cauldron':
    case 'farm_plot':
      return 1.95;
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

function matchesGatherResourceTemplate(
  node: ResourceNodeState,
  gatherKind: NavigationBeaconTargetKind,
  filterTemplateId?: string
): boolean {
  if (!filterTemplateId) return true;
  const tierId = node.tierId;
  if (!tierId) return true;
  if (gatherKind === 'fishing_spot') {
    const def = FISHING_SPOT_TIERS[tierId];
    return !def || def.catches.some((c) => c.templateId === filterTemplateId);
  }
  if (gatherKind === 'tree') {
    const def = WOODCUTTING_TREE_TIERS[tierId];
    return !def || def.logTemplateId === filterTemplateId;
  }
  if (gatherKind === 'ore_vein') {
    const def = MINING_ORE_TIERS[tierId];
    return !def || def.oreTemplateId === filterTemplateId;
  }
  if (gatherKind === 'herb_patch') {
    const def = HERB_PATCH_TIERS[tierId];
    return !def || def.herbTemplateId === filterTemplateId;
  }
  if (gatherKind === 'rune_essence_rock') {
    const def = RUNE_ESSENCE_TIERS[tierId];
    return !def || def.essenceTemplateId === filterTemplateId;
  }
  return true;
}

/**
 * Picks the best matching mainland resource node for a quest or Town Board objective.
 * For fishing spots, strictly matches the player's available fishing tool style (Rod vs Net vs Fly vs Spear vs Harpoon)
 * so e.g. Barnaby's Driftwood Rod always points to Rod Pools and never points to Net Shoals.
 */
function findBestMainlandGatherNode(
  player: PlayerState,
  snapshot: ZoneSnapshot,
  map: ZoneMapData,
  gatherKind: NavigationBeaconTargetKind,
  nowMs: number,
  filterTemplateId?: string
): ResourceNodeState | null {
  const nodes = snapshot.resourceNodes.length > 0 ? snapshot.resourceNodes : (map.resourceNodes ?? []);
  const candidates = nodes.filter((node) => {
    if (node.kind !== gatherKind) return false;
    if (gatherKind !== 'fishing_spot' && (node.hp <= 0 || node.depletedUntil > nowMs)) return false;
    return matchesGatherResourceTemplate(node, gatherKind, filterTemplateId);
  });
  if (candidates.length === 0) return null;

  const pickClosest = (pool: ResourceNodeState[]): ResourceNodeState | null => {
    let best: ResourceNodeState | null = null;
    let bestDist = Infinity;
    for (const n of pool) {
      const d = Math.hypot(n.x - player.x, n.y - player.y);
      if (d < bestDist) {
        bestDist = d;
        best = n;
      }
    }
    return best;
  };

  if (gatherKind === 'fishing_spot') {
    const fishLv = player.skills?.fishing?.level ?? 1;
    // Pass 1: Strict match — both Fishing level and equipped/belted/bagged tool style match the spot!
    const strictMatches = candidates.filter((node) => {
      const def = node.tierId ? FISHING_SPOT_TIERS[node.tierId] : undefined;
      const reqLv = def?.reqLevel ?? node.reqLevel ?? 1;
      if (fishLv < reqLv) return false;
      if (!def) return true;
      return Boolean(getBestAvailableFishingToolForStyle(player, def.requiredToolStyle, fishLv));
    });
    if (strictMatches.length > 0) return pickClosest(strictMatches);

    // Pass 2: Tool style matches within +1 level (just-in-reach preview)
    const nearLevelStyleMatches = candidates.filter((node) => {
      const def = node.tierId ? FISHING_SPOT_TIERS[node.tierId] : undefined;
      const reqLv = def?.reqLevel ?? node.reqLevel ?? 1;
      if (reqLv > fishLv + 1) return false;
      if (!def) return true;
      return Boolean(getBestAvailableFishingToolForStyle(player, def.requiredToolStyle, fishLv + 1));
    });
    if (nearLevelStyleMatches.length > 0) return pickClosest(nearLevelStyleMatches);

    // Pass 3: Fallback when hero owns no fishing tool yet — prefer Rod Pool (shallow_fish) over Net Shoals
    const shallowPools = candidates.filter((n) => n.tierId === 'shallow_fish' && (n.reqLevel ?? 1) <= fishLv + 1);
    if (shallowPools.length > 0) return pickClosest(shallowPools);
    const affordable = candidates.filter((n) => (n.reqLevel ?? 1) <= fishLv + 1);
    return pickClosest(affordable.length > 0 ? affordable : candidates);
  }

  const skillLv =
    gatherKind === 'tree'
      ? (player.skills?.woodcutting?.level ?? 1)
      : gatherKind === 'ore_vein'
        ? (player.skills?.mining?.level ?? 1)
        : gatherKind === 'herb_patch'
          ? (player.skills?.herblore?.level ?? 1)
          : gatherKind === 'rune_essence_rock'
            ? (player.skills?.runecrafting?.level ?? 1)
            : 1;
  const levelEligible = candidates.filter((n) => (n.reqLevel ?? 1) <= skillLv);
  return pickClosest(levelEligible.length > 0 ? levelEligible : candidates);
}

function resolveCombatZoneFromTags(tags: string[] | undefined, currentZoneId: string): string | null {
  if (!tags || tags.length === 0) return null;
  if (tags.includes('world_boss')) return null;
  if (tags.includes(currentZoneId)) return currentZoneId;
  // Prefer an overworld combat zone directly reachable on the World Map
  const overworldCombat = tags.find(
    (z) => !z.startsWith('pq_') && !z.startsWith('lair_') && WORLD_MAP_ZONE_MAP[z]?.kind === 'combat'
  );
  if (overworldCombat) return overworldCombat;
  // Next prefer any non-PQ overworld zone (or lair's parent overworld zone)
  for (const tag of tags) {
    if (tag.startsWith('pq_')) continue;
    if (WORLD_MAP_ZONE_MAP[tag]) return tag;
    if (LAIR_PARENT_ZONE[tag]) return LAIR_PARENT_ZONE[tag];
  }
  return null;
}

function findPrimaryCombatZoneForMonster(
  monsterTemplateId: string | undefined,
  currentZoneId: string
): string | null {
  if (!monsterTemplateId) return null;
  const tpl = MONSTER_TEMPLATES[monsterTemplateId];
  if (!tpl) return null;
  return resolveCombatZoneFromTags(tpl.zoneTags, currentZoneId);
}

function findItemDropSource(
  questId: string,
  itemTemplateId: string,
  currentZoneId: string
): { zoneId: string; monsterTemplateIds?: string[] } | null {
  const rule = QUEST_ITEM_DROP_RULES.find(
    (r) => r.questId === questId && r.itemTemplateId === itemTemplateId
  );
  if (rule && rule.zoneIds && rule.zoneIds.length > 0) {
    const zoneId = rule.zoneIds.includes(currentZoneId) ? currentZoneId : rule.zoneIds[0];
    return { zoneId, monsterTemplateIds: rule.monsterTemplateIds };
  }

  // Fallback: inspect MONSTER_TEMPLATES drops (excluding world bosses & PQ-only bosses) sorted lowest level first
  const droppers = Object.values(MONSTER_TEMPLATES)
    .filter((m) => !m.isTrainingDummy && !m.zoneTags?.includes('world_boss') && m.drops.some((d) => d.templateId === itemTemplateId))
    .sort((a, b) => a.level - b.level);
  if (droppers.length === 0) return null;

  // If current zone already hosts one of the droppers, stay right here!
  const localDroppers = droppers.filter((m) => m.zoneTags?.includes(currentZoneId));
  if (localDroppers.length > 0) {
    return { zoneId: currentZoneId, monsterTemplateIds: localDroppers.map((m) => m.id) };
  }

  for (const mon of droppers) {
    const combatZone = resolveCombatZoneFromTags(mon.zoneTags, currentZoneId);
    if (combatZone) {
      const sameZoneDroppers = droppers
        .filter((m) => resolveCombatZoneFromTags(m.zoneTags, combatZone) === combatZone)
        .map((m) => m.id);
      return { zoneId: combatZone, monsterTemplateIds: sameZoneDroppers };
    }
  }
  return null;
}

function findCraftingStationForItem(
  templateId: string
): 'campfire' | 'anvil' | 'cauldron' | 'rune_altar' | 'fletching_bench' | 'crafting_bench' | null {
  if (COOKING_RECIPES.some((r) => r.outputTemplateId === templateId)) return 'campfire';
  if (SMITHING_RECIPES.some((r) => r.outputTemplateId === templateId)) return 'anvil';
  if (FLETCHING_RECIPES.some((r) => r.outputTemplateId === templateId)) return 'fletching_bench';
  if (CRAFTING_RECIPES.some((r) => r.outputTemplateId === templateId)) return 'crafting_bench';
  if (HERBLORE_RECIPES.some((r) => r.outputTemplateId === templateId)) return 'cauldron';
  if (RUNECRAFTING_RECIPES.some((r) => r.outputTemplateId === templateId)) return 'rune_altar';
  return null;
}

function findFallbackZoneForGather(
  gatherKind: NavigationBeaconTargetKind,
  filterTemplateId?: string,
  questId?: string
): string {
  if (gatherKind === 'fishing_spot') return 'mirrorlake';
  if (gatherKind === 'tree') return 'whisperwood';
  if (gatherKind === 'ore_vein') {
    return questId === 'quest_hunt_ironpeak_depths' ? 'ironpeak_depths' : 'ironpeak';
  }
  if (gatherKind === 'herb_patch') {
    if (filterTemplateId === 'moonpetal_herb') return 'mirrorlake';
    if (filterTemplateId === 'emberroot') return 'whisperwood';
    if (filterTemplateId === 'desert_saffron') return 'sunscorched_dunes';
    if (filterTemplateId === 'frostbloom') return 'frostpeak_summit';
    if (filterTemplateId === 'emberbloom') return 'obsidian_caldera';
    return 'valenhold';
  }
  if (gatherKind === 'rune_essence_rock') {
    if (filterTemplateId === 'pure_essence') return 'sunscorched_dunes';
    return 'ironpeak';
  }
  return 'valenhold';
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
    case 'board_accept': {
      const boardNpcId = obj.boardId ?? 'board_starfall_harbor';
      const npc = findNpc(boardNpcId);
      if (!npc) return null;
      const target = Math.max(1, obj.count ?? 1);
      const accepted = countBoardTasksAccepted(player, boardNpcId);
      const tag = target > 1 ? (accepted > 0 ? 'Accept 2nd Task' : 'Accept Both Tasks') : 'Accept Task';
      return makeBeacon(npc.x, npc.y, npc.name, tag, '#fde047', 'npc');
    }
    case 'board_claim': {
      const boardNpcId = obj.boardId ?? 'board_starfall_harbor';
      const target = Math.max(1, obj.count ?? 1);
      const claimed = countBoardTasksClaimed(player, boardNpcId);
      const accepted = countBoardTasksAccepted(player, boardNpcId);
      const activeHarbor = (player.townBoard?.activeContracts ?? []).filter(
        (c) => !c.claimed && c.boardId === boardNpcId
      );
      const hasReady = activeHarbor.some((c) => isTownBoardContractReady(player, c));
      if (hasReady) {
        const npc = findNpc(boardNpcId);
        if (!npc) return null;
        const tag = target > 1 && claimed > 0 ? 'Turn In 2nd Task' : 'Turn In Task';
        return makeBeacon(npc.x, npc.y, npc.name, tag, '#4ade80', 'npc');
      }
      if (accepted < target || activeHarbor.length === 0) {
        const npc = findNpc(boardNpcId);
        if (!npc) return null;
        return makeBeacon(npc.x, npc.y, npc.name, accepted > 0 ? 'Accept 2nd Task' : 'Accept Task', '#fde047', 'npc');
      }
      // Route to whichever active Harbor task still needs completion (Patrol crabs vs Delivery Grilled Perch)
      const activeSlay = activeHarbor.find((c) => TOWN_BOARD_CONTRACT_BY_ID[c.templateId]?.kind === 'slay_monsters');
      if (activeSlay) {
        const tpl = TOWN_BOARD_CONTRACT_BY_ID[activeSlay.templateId]!;
        const allowedMonIds = tpl.monsterTemplateIds ?? [];
        return findNearestMonster(
          (m) => !m.isTrainingDummy && (allowedMonIds.length === 0 || allowedMonIds.includes(m.templateId)),
          tpl.title,
          'Pinch Cove Crabs',
          '#f87171'
        );
      }
      const activeDelivery = activeHarbor.find(
        (c) => TOWN_BOARD_CONTRACT_BY_ID[c.templateId]?.kind === 'deliver_items'
      );
      if (activeDelivery) {
        const rawPerchInBag = player.inventory
          .filter((it) => it.templateId === 'raw_perch')
          .reduce((sum, it) => sum + (it.quantity || 1), 0);
        const rawPerchInPouch = player.resourcePouches?.fish?.['raw_perch'] ?? 0;
        if (rawPerchInBag + rawPerchInPouch > 0) {
          return findNearestNode('campfire', 'Harbor Campfire', 'Cook Perch', '#fb923c');
        }
        return (
          findNearestNode('fishing_spot', 'Harbor Cove Shoal', 'Catch Perch', '#38bdf8') ??
          findNearestNode('campfire', 'Harbor Campfire', 'Cook Perch', '#fb923c')
        );
      }
      const npc = findNpc(boardNpcId);
      return npc ? makeBeacon(npc.x, npc.y, npc.name, 'Task Board', '#fde047', 'npc') : null;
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
      if (stage.id === 'forge_bronze_weapon' && player.classId === 'ranger') {
        return findNearestNode('fletching_bench', 'Fletching Bench', 'Fletch Shortbow', '#2dd4bf');
      }
      if (stage.id === 'forge_bronze_weapon' && player.classId === 'wizard') {
        return findNearestNode('fletching_bench', 'Fletching Bench', 'Carve Oak Staff', '#2dd4bf');
      }
      return findNearestNode(
        'anvil',
        'Quarry Forge',
        stage.id === 'smelt_bronze_bars' ? 'Smelt Bars' : 'Forge Shortsword',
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
      return findNearestNode('rune_altar', 'Arcane Altar', 'Enchant', '#60a5fa');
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

  // 3. Lead Tracked Quest or Town Board Contract (Daily or Local Request)
  if (player.pinnedQuestId) {
    const parsedPin = parseTrackedId(player.pinnedQuestId);
    if (parsedPin.kind === 'board') {
      const nowMs = snapshot.serverTime ?? Date.now();
      const active = findActiveTownBoardContract(player, parsedPin.contractId, nowMs);
      const tpl = active ? TOWN_BOARD_CONTRACT_BY_ID[active.templateId] : undefined;
      if (active && tpl) {
        const board = TOWN_QUEST_BOARDS[active.boardId];
        if (isTownBoardContractReady(player, active) && board) {
          const localBoard =
            snapshot.npcs.find((n) => n.id === board.id) ?? map.npcs.find((n) => n.id === board.id);
          if (localBoard) {
            return {
              x: localBoard.x,
              y: localBoard.y,
              label: 'Claim: Task Board',
              color: '#4ade80',
              source: 'quest',
              targetKind: 'npc',
              verticalOffsetTiles: getBeaconVerticalOffsetTiles('npc')
            };
          }
          if (board.zoneId !== map.id) {
            const routed = routeToZonePortal(map, snapshot, board.zoneId, 'Claim: Task Board', '#4ade80', 'quest');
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
                  label: `${bestMon.name} (${active.progress}/${active.target})`,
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
              const bestNode = findBestMainlandGatherNode(player, snapshot, map, boardGatherKind, nowMs);
              if (bestNode) {
                const cleanName = bestNode.name.replace(/\s*\([^)]*\)/g, '').trim() || tpl.title;
                return {
                  x: bestNode.x,
                  y: bestNode.y,
                  label: `${cleanName} (${active.progress}/${active.target})`,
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
              zName,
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
      const nowMs = snapshot.serverTime ?? Date.now();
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

      const routeToMainlandStation = (
        stationKind:
          | 'campfire'
          | 'anvil'
          | 'cauldron'
          | 'rune_altar'
          | 'fletching_bench'
          | 'crafting_bench'
          | 'wayfaring_course'
          | 'farm_plot'
          | 'ranch_pen',
        label: string,
        color: string,
        filterNode?: (node: ResourceNodeState) => boolean,
        overrideZoneId?: string
      ): NavigationBeacon | null => {
        const nodes = snapshot.resourceNodes.length > 0 ? snapshot.resourceNodes : (map.resourceNodes ?? []);
        let bestStation: ResourceNodeState | null = null;
        let bestDist = Infinity;
        for (const node of nodes) {
          if (node.kind !== stationKind) continue;
          if (filterNode && !filterNode(node)) continue;
          const d = Math.hypot(node.x - player.x, node.y - player.y);
          if (d < bestDist) {
            bestDist = d;
            bestStation = node;
          }
        }
        if (bestStation && (!overrideZoneId || overrideZoneId === map.id)) {
          return {
            x: bestStation.x,
            y: bestStation.y,
            label,
            color,
            source: 'quest',
            targetKind: stationKind,
            verticalOffsetTiles: getBeaconVerticalOffsetTiles(stationKind),
            nodeId: bestStation.id
          };
        }
        const homeZone =
          overrideZoneId ??
          (stationKind === 'anvil'
            ? 'valenhold_forge'
            : stationKind === 'campfire'
              ? 'valenhold_hall'
              : stationKind === 'cauldron'
                ? 'valenhold_sanctuary'
                : stationKind === 'rune_altar'
                  ? 'valenhold_wizard_tower'
                  : stationKind === 'fletching_bench'
                    ? 'valenhold_archery_tower'
                    : stationKind === 'crafting_bench'
                      ? 'valenhold_shop'
                      : stationKind === 'wayfaring_course'
                        ? 'meadows'
                        : 'valenhold');
        if (homeZone !== map.id) {
          return routeToZonePortal(map, snapshot, homeZone, label, color, 'quest');
        }
        return null;
      };

      const findNearestAliveMonster = (
        monsterTemplateIds?: string[]
      ): { x: number; y: number } | null => {
        let bestMon: { x: number; y: number } | null = null;
        let bestDist = Infinity;
        for (const m of snapshot.monsters) {
          if (m.hp <= 0) continue;
          if (monsterTemplateIds && monsterTemplateIds.length > 0 && !monsterTemplateIds.includes(m.templateId)) {
            continue;
          }
          const d = Math.hypot(m.x - player.x, m.y - player.y);
          if (d < bestDist) {
            bestDist = d;
            bestMon = m;
          }
        }
        return bestMon;
      };

      const rec = getQuestProgress(player, quest.id);
      if (rec.status === 'not_started') {
        const routed = routeToNpc(quest.startNpcId, quest.startZoneId, quest.name, '#facc15');
        if (routed) return routed;
      } else if (rec.status === 'in_progress') {
        const stage = quest.stages[rec.stage];
        const obj = stage?.objective;
        if (obj) {
          if (obj.kind === 'talk_npc') {
            const routed = routeToNpc(obj.npcId, quest.startZoneId, quest.name, '#4ade80');
            if (routed) return routed;
          } else if (obj.kind === 'deliver_item') {
            const owned = getOwnedQuestOrBagItemCount(player, obj.itemTemplateId);
            if (owned >= obj.count) {
              const routed = routeToNpc(obj.npcId, quest.startZoneId, quest.name, '#4ade80');
              if (routed) return routed;
            } else {
              const itemName = ITEM_TEMPLATES[obj.itemTemplateId]?.name ?? quest.name;
              const collectLabel = `${itemName} (${owned}/${obj.count})`;
              const dropSource = findItemDropSource(quest.id, obj.itemTemplateId, map.id);
              if (dropSource) {
                if (map.id === dropSource.zoneId) {
                  const bestMon = findNearestAliveMonster(dropSource.monsterTemplateIds);
                  if (bestMon) {
                    return {
                      x: bestMon.x,
                      y: bestMon.y,
                      label: collectLabel,
                      color: '#facc15',
                      source: 'quest',
                      targetKind: 'monster',
                      verticalOffsetTiles: getBeaconVerticalOffsetTiles('monster')
                    };
                  }
                } else {
                  const zName = WORLD_MAP_ZONE_MAP[dropSource.zoneId]?.name ?? dropSource.zoneId;
                  const routed = routeToZonePortal(
                    map,
                    snapshot,
                    dropSource.zoneId,
                    `${collectLabel} (${zName})`,
                    '#facc15',
                    'quest'
                  );
                  if (routed) return routed;
                }
              }
              const craftStation = findCraftingStationForItem(obj.itemTemplateId);
              if (craftStation) {
                const stationColor =
                  craftStation === 'cauldron'
                    ? '#c084fc'
                    : craftStation === 'rune_altar'
                      ? '#60a5fa'
                      : craftStation === 'fletching_bench'
                        ? '#2dd4bf'
                        : craftStation === 'crafting_bench'
                          ? '#fbbf24'
                          : '#fb923c';
                const smithMatch =
                  craftStation === 'anvil'
                    ? SMITHING_RECIPES.find((r) => r.outputTemplateId === obj.itemTemplateId)
                    : undefined;
                const routed = routeToMainlandStation(
                  craftStation,
                  `Craft: ${collectLabel}`,
                  stationColor,
                  smithMatch
                    ? (node) => canStationCraftSmithingRecipe(getSmithingStationMeta(node.id, node.tierId), smithMatch).ok
                    : undefined
                );
                if (routed) return routed;
              }
              const routed = routeToNpc(obj.npcId, quest.startZoneId, collectLabel, '#facc15');
              if (routed) return routed;
            }
          } else if (obj.kind === 'upgrade_item') {
            const routed = routeToNpc('npc_blacksmith', 'valenhold_forge', "Orin's Forge (+1)", '#facc15');
            if (routed) return routed;
          } else if (obj.kind === 'complete_pq') {
            const routed = routeToNpc('npc_pq', 'valenhold', 'Lyra (Party Quest)', '#facc15');
            if (routed) return routed;
          } else if (obj.kind === 'cook_recipe') {
            const routed = routeToMainlandStation('campfire', `Cook: ${obj.targetName}`, '#fb923c');
            if (routed) return routed;
          } else if (obj.kind === 'smith_recipe') {
            const targetRecipeIds = [
              ...(obj.recipeId ? [obj.recipeId] : []),
              ...(obj.recipeIds ?? [])
            ];
            const matchedRecipes =
              targetRecipeIds.length > 0
                ? SMITHING_RECIPES.filter((r) => targetRecipeIds.includes(r.id))
                : obj.outputTemplateId
                  ? SMITHING_RECIPES.filter((r) => r.outputTemplateId === obj.outputTemplateId)
                  : [];
            const routed = routeToMainlandStation(
              'anvil',
              `Forge: ${obj.targetName}`,
              '#fb923c',
              (node) => {
                const stationMeta = getSmithingStationMeta(node.id, node.tierId);
                if (matchedRecipes.length > 0) {
                  return matchedRecipes.some((r) => canStationCraftSmithingRecipe(stationMeta, r).ok);
                }
                return stationMeta.canForge;
              }
            );
            if (routed) return routed;
          } else if (obj.kind === 'brew_elixir') {
            const routed = routeToMainlandStation('cauldron', `Brew: ${obj.targetName}`, '#c084fc');
            if (routed) return routed;
          } else if (obj.kind === 'craft_rune') {
            const routed = routeToMainlandStation('rune_altar', `Enchant: ${obj.targetName}`, '#60a5fa');
            if (routed) return routed;
          } else if (obj.kind === 'craft_item') {
            const routed = routeToMainlandStation('crafting_bench', `Craft: ${obj.targetName}`, '#fbbf24');
            if (routed) return routed;
          } else if (obj.kind === 'wayfaring_lap') {
            const routed = routeToMainlandStation(
              'wayfaring_course',
              `Wayfaring: ${obj.targetName}`,
              '#38bdf8',
              undefined,
              obj.zoneId ?? 'meadows'
            );
            if (routed) return routed;
          } else if (obj.kind === 'farm_plant') {
            const routed = routeToMainlandStation('farm_plot', `Plant: ${obj.targetName}`, '#4ade80', undefined, 'valenhold');
            if (routed) return routed;
          } else if (obj.kind === 'farm_harvest') {
            const routed = routeToMainlandStation('farm_plot', `Harvest: ${obj.targetName}`, '#4ade80', undefined, 'valenhold');
            if (routed) return routed;
          } else if (obj.kind === 'ranch_adopt') {
            const routed = routeToMainlandStation('ranch_pen', `Adopt: ${obj.targetName}`, '#f59e0b', undefined, 'valenhold');
            if (routed) return routed;
          } else if (obj.kind === 'ranch_feed') {
            const routed = routeToMainlandStation('ranch_pen', `Feed: ${obj.targetName}`, '#f59e0b', undefined, 'valenhold');
            if (routed) return routed;
          } else if (obj.kind === 'kill_monster') {
            const targetZone =
              obj.zoneId ??
              findPrimaryCombatZoneForMonster(obj.monsterTemplateId, map.id) ??
              quest.startZoneId;
            if (map.id === targetZone || (!obj.zoneId && findNearestAliveMonster(obj.monsterTemplateId ? [obj.monsterTemplateId] : undefined))) {
              const bestMon = findNearestAliveMonster(
                obj.monsterTemplateId ? [obj.monsterTemplateId] : undefined
              );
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
            if (targetZone && targetZone !== map.id) {
              const zName = WORLD_MAP_ZONE_MAP[targetZone]?.name ?? targetZone;
              const routed = routeToZonePortal(map, snapshot, targetZone, `${obj.targetName} (${zName})`, '#facc15', 'quest');
              if (routed) return routed;
            }
          } else {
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
              const gatherFilterTemplateId =
                obj.kind === 'gather_fish'
                  ? obj.fishTemplateId
                  : obj.kind === 'chop_tree'
                    ? obj.logTemplateId
                    : obj.kind === 'mine_ore'
                      ? obj.oreTemplateId
                      : obj.kind === 'gather_herb'
                        ? obj.herbTemplateId
                        : obj.kind === 'gather_essence'
                          ? obj.essenceTemplateId
                          : undefined;
              const explicitZone = 'zoneId' in obj ? obj.zoneId : undefined;
              const targetZone =
                explicitZone ??
                findFallbackZoneForGather(gatherKind, gatherFilterTemplateId, quest.id);
              const gatherLabel = 'targetName' in obj ? obj.targetName : quest.name;

              const canSearchLocal = !explicitZone || map.id === explicitZone;
              if (canSearchLocal) {
                const bestNode = findBestMainlandGatherNode(
                  player,
                  snapshot,
                  map,
                  gatherKind,
                  nowMs,
                  gatherFilterTemplateId
                );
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
              if (targetZone && targetZone !== map.id) {
                const zName = WORLD_MAP_ZONE_MAP[targetZone]?.name ?? targetZone;
                const routed = routeToZonePortal(
                  map,
                  snapshot,
                  targetZone,
                  `${gatherLabel} (${zName})`,
                  '#facc15',
                  'quest'
                );
                if (routed) return routed;
              }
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
