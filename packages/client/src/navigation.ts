import {
  ITEM_TEMPLATES,
  LAIR_PARENT_ZONE,
  QUEST_DEFINITIONS,
  SLAYER_POOL_BY_MONSTER,
  TUTORIAL_TOWN_STOP_BY_STEP,
  WORLD_MAP_EDGES,
  WORLD_MAP_ZONE_MAP,
  ZONE_METADATA,
  getEquippedSkillingTool,
  getJobInstructorNpcId,
  getParentOverworldZone,
  getQuestProgress,
  isInteriorZone,
  isValenholdTutorialStep,
  type PlayerState,
  type ZoneMapData,
  type ZoneSnapshot
} from '@lutik/shared';

export interface NavigationBeacon {
  x: number;
  y: number;
  label: string;
  color: string;
  source: 'tutorial' | 'waypoint' | 'quest' | 'slayer';
  targetZoneId?: string;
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
      return { x: exit.x, y: exit.y, label: `Exit → ${label}`, color, source, targetZoneId };
    }
    return null;
  }
  const nextHop = findNextZoneHop(map.id, targetZoneId);
  if (!nextHop) return null;
  const portalPos = findPortalToZone(map, snapshot, nextHop);
  if (!portalPos) return null;
  return { x: portalPos.x, y: portalPos.y, label, color, source, targetZoneId };
}

/**
 * Universal navigation beacon resolver with strict priority:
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

  // 1. Valenhold Tutorial Town Tour (highest priority while active)
  if (player.tutorial && !player.tutorial.completed && isValenholdTutorialStep(player.tutorial.step)) {
    const stop = TUTORIAL_TOWN_STOP_BY_STEP[player.tutorial.step];
    if (stop) {
      if (map.id === stop.interiorZoneId) {
        const npc = snapshot.npcs.find((n) => n.id === stop.npcId) ?? map.npcs.find((n) => n.id === stop.npcId);
        if (npc) return { x: npc.x, y: npc.y, label: stop.npcName, color: stop.accentColor, source: 'tutorial' };
      } else if (map.id === 'valenhold') {
        const portal =
          snapshot.portals.find((p) => p.id === stop.portalId) ?? map.portals.find((p) => p.id === stop.portalId);
        if (portal) return { x: portal.x, y: portal.y, label: stop.shortLabel, color: stop.accentColor, source: 'tutorial' };
      } else if (map.isInterior) {
        const exit = snapshot.portals.find((p) => p.targetZoneId === 'valenhold') ?? map.portals[0];
        if (exit) return { x: exit.x, y: exit.y, label: 'Exit to Valenhold', color: '#fde047', source: 'tutorial' };
      } else {
        const townPortal = findPortalToZone(map, snapshot, 'valenhold');
        if (townPortal) {
          return { x: townPortal.x, y: townPortal.y, label: 'Valenhold Haven', color: '#fde047', source: 'tutorial' };
        }
      }
    }
  }

  // Skip overworld navigation beacons inside instanced dungeons / trials / Starfall Archipelago
  if (
    map.id.startsWith('tutorial_') ||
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

  // 3. Pinned Quest Objective
  if (player.pinnedQuestId) {
    const quest = QUEST_DEFINITIONS[player.pinnedQuestId];
    if (quest) {
      const resolveNpcId = (rawNpcId: string): string =>
        rawNpcId === 'npc_job_instructor' ? getJobInstructorNpcId(player.classId) : rawNpcId;
      const routeToNpc = (rawNpcId: string, fallbackZoneId: string, fallbackLabel: string, color: string): NavigationBeacon | null => {
        const targetNpcId = resolveNpcId(rawNpcId);
        const localNpc = snapshot.npcs.find((n) => n.id === targetNpcId) ?? map.npcs.find((n) => n.id === targetNpcId);
        if (localNpc) {
          return { x: localNpc.x, y: localNpc.y, label: localNpc.name, color, source: 'quest' };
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
                if (bestMon) return { x: bestMon.x, y: bestMon.y, label: obj.targetName, color: '#facc15', source: 'quest' };
              }
              const gatherKind =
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
                let bestNode: { x: number; y: number } | null = null;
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
                if (bestNode) return { x: bestNode.x, y: bestNode.y, label: gatherLabel, color: '#38bdf8', source: 'quest' };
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
            source: 'slayer'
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
