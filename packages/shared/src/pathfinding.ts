import { findBestResourceGatherSpot, getPortalRect, isBoxWalkable } from './zoneMetadata.js';
import type { ZoneMapData } from './types.js';
import { getWorldPropColliders, getZoneWorldProps } from './worldProps.js';

export interface GridPoint {
  x: number;
  y: number;
}

const DIRS: GridPoint[] = [
  { x: 0, y: -1 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 1, y: 0 }
];

/**
 * Fast bounded A* grid pathfinder (typed arrays + binary min-heap, zero per-node object churn).
 * Scales cleanly to exploration-scale maps (68×46+) so players and monsters route around rivers,
 * across bridges, and through town streets smoothly.
 * Returns the sequence of tiles to step onto (excluding start, including goal or closest reachable tile).
 */
export function findPath(
  map: ZoneMapData,
  rawStartX: number,
  rawStartY: number,
  rawGoalX: number,
  rawGoalY: number,
  maxExplored?: number
): GridPoint[] {
  const startX = Math.round(rawStartX);
  const startY = Math.round(rawStartY);
  const goalX = Math.round(rawGoalX);
  const goalY = Math.round(rawGoalY);
  if (startX === goalX && startY === goalY) return [];
  if (startX < 0 || startY < 0 || startX >= map.width || startY >= map.height) return [];
  if (goalX < 0 || goalY < 0 || goalX >= map.width || goalY >= map.height) return [];

  const totalCells = map.width * map.height;
  const budget = maxExplored ?? Math.max(600, Math.min(3600, totalCells));

  const startKey = startY * map.width + startX;
  const goalKey = goalY * map.width + goalX;

  const gScore = new Int32Array(totalCells);
  gScore.fill(0x3fffffff);
  const parent = new Int32Array(totalCells);
  parent.fill(-1);
  const closed = new Uint8Array(totalCells);

  // Parallel binary min-heap arrays for (key, fScore)
  const heapKeys: number[] = [startKey];
  const heapF: number[] = [Math.abs(goalX - startX) + Math.abs(goalY - startY)];
  gScore[startKey] = 0;

  const heapPush = (k: number, f: number): void => {
    let i = heapKeys.length;
    heapKeys.push(k);
    heapF.push(f);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heapF[p] <= f) break;
      heapKeys[i] = heapKeys[p];
      heapF[i] = heapF[p];
      i = p;
    }
    heapKeys[i] = k;
    heapF[i] = f;
  };

  const heapPop = (): number => {
    const top = heapKeys[0];
    const lastK = heapKeys.pop()!;
    const lastF = heapF.pop()!;
    const len = heapKeys.length;
    if (len > 0) {
      let i = 0;
      while (true) {
        const l = (i << 1) + 1;
        const r = l + 1;
        let smallest = i;
        if (l < len && heapF[l] < lastF) smallest = l;
        if (r < len && heapF[r] < (smallest === i ? lastF : heapF[smallest])) smallest = r;
        if (smallest === i) break;
        heapKeys[i] = heapKeys[smallest];
        heapF[i] = heapF[smallest];
        i = smallest;
      }
      heapKeys[i] = lastK;
      heapF[i] = lastF;
    }
    return top;
  };

  let closestKey = startKey;
  let closestDist = Math.abs(goalX - startX) + Math.abs(goalY - startY);
  let explored = 0;

  while (heapKeys.length > 0 && explored < budget) {
    const currKey = heapPop();
    if (closed[currKey]) continue;
    closed[currKey] = 1;
    explored++;

    if (currKey === goalKey) {
      closestKey = goalKey;
      break;
    }

    const cx = currKey % map.width;
    const cy = (currKey - cx) / map.width;
    const nextG = gScore[currKey] + 1;

    for (const d of DIRS) {
      const nx = cx + d.x;
      const ny = cy + d.y;
      if (nx < 0 || ny < 0 || nx >= map.width || ny >= map.height) continue;
      const nk = ny * map.width + nx;
      if (closed[nk]) continue;
      if (nextG >= gScore[nk]) continue;
      if (!isBoxWalkable(map, nx, ny)) continue;

      gScore[nk] = nextG;
      parent[nk] = currKey;

      const h = Math.abs(goalX - nx) + Math.abs(goalY - ny);
      if (h < closestDist) {
        closestDist = h;
        closestKey = nk;
      }

      if (nk === goalKey) {
        closestKey = goalKey;
        heapKeys.length = 0;
        break;
      }
      heapPush(nk, nextG + h);
    }
  }

  if (closestKey === startKey) return [];

  const path: GridPoint[] = [];
  let cursor = closestKey;
  while (cursor !== -1 && cursor !== startKey) {
    const x = cursor % map.width;
    const y = (cursor - x) / map.width;
    path.push({ x, y });
    cursor = parent[cursor];
  }
  path.reverse();
  return path;
}

/**
 * Computes all valid shoreline liquid tiles within the same connected pond, river, or cove
 * that a fishing spot may relocate to around its home tile `(originX, originY)`.
 *
 * Guarantees:
 * - Every candidate stays strictly on the same liquid tile type (`'water'` or `'lava_crack'`),
 *   while allowing the school to swim beneath wooden `'bridge'` piers in the same body of water.
 * - Every candidate has an adjacent walkable shoreline/pier tile that is actually reachable on foot
 *   from the spot's original shoreline (never stranding fish on land, deep water, or fenced-off islands).
 * - Excludes map borders, portal zones, buildings, and solid water props (boats, boulders, pillars).
 */
export function computeFishingSpotMoveCandidates(
  map: ZoneMapData,
  originX: number,
  originY: number,
  maxRadius = 7
): GridPoint[] {
  const ox = Math.round(originX);
  const oy = Math.round(originY);
  const originTile = map.tiles[oy]?.[ox];
  if (originTile !== 'water' && originTile !== 'lava_crack') {
    return [{ x: ox, y: oy }];
  }

  const width = map.width;
  const height = map.height;
  const total = width * height;
  if (total <= 0) return [{ x: ox, y: oy }];

  // 1. Flood-fill walkable shoreline/pier tiles connected to the fishing spot's original gather spot
  // so every relocated candidate is guaranteed reachable on foot from the same bank/dock.
  const homeShore = findBestResourceGatherSpot(map, { kind: 'fishing_spot', x: ox, y: oy }, ox, oy);
  const reachableLand = new Uint8Array(total);
  if (homeShore) {
    const sx = Math.round(homeShore.x);
    const sy = Math.round(homeShore.y);
    const maxShoreSteps = Math.max(24, Math.ceil(maxRadius * 5));
    const maxShoreRadius = maxRadius + 8;
    const landQueueX: number[] = [];
    const landQueueY: number[] = [];
    const landQueueDist: number[] = [];
    if (sx >= 0 && sy >= 0 && sx < width && sy < height) {
      reachableLand[sy * width + sx] = 1;
      landQueueX.push(sx);
      landQueueY.push(sy);
      landQueueDist.push(0);
    }
    for (let head = 0; head < landQueueX.length; head++) {
      const cx = landQueueX[head]!;
      const cy = landQueueY[head]!;
      const dist = landQueueDist[head]!;
      if (dist >= maxShoreSteps) continue;
      for (const d of DIRS) {
        const nx = cx + d.x;
        const ny = cy + d.y;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const nk = ny * width + nx;
        if (reachableLand[nk]) continue;
        if (Math.hypot(nx - ox, ny - oy) > maxShoreRadius) continue;
        if (!isBoxWalkable(map, nx, ny)) continue;
        reachableLand[nk] = 1;
        landQueueX.push(nx);
        landQueueY.push(ny);
        landQueueDist.push(dist + 1);
      }
    }
  }

  const portalRects = (map.portals ?? []).map((p) => getPortalRect(p));
  const props = getZoneWorldProps(map.id) ?? [];
  const solidPropBoxes: Array<{ minX: number; maxX: number; minY: number; maxY: number }> = [];
  for (const prop of props) {
    if (prop.groundLayer) continue;
    for (const box of getWorldPropColliders(prop)) {
      solidPropBoxes.push(box);
    }
  }
  const fixedNodes = (map.resourceNodes ?? []).filter((n) => n.kind !== 'fishing_spot');

  const overlapsStaticObstacle = (x: number, y: number): boolean => {
    for (const r of portalRects) {
      if (x >= r.minX - 0.35 && x <= r.maxX + 0.35 && y >= r.minY - 0.35 && y <= r.maxY + 0.35) {
        return true;
      }
    }
    for (const box of solidPropBoxes) {
      if (x >= box.minX - 0.25 && x <= box.maxX + 0.25 && y >= box.minY - 0.25 && y <= box.maxY + 0.25) {
        return true;
      }
    }
    for (const n of fixedNodes) {
      if (Math.hypot(n.x - x, n.y - y) < 1.1) {
        return true;
      }
    }
    return false;
  };

  const hasReachableShoreNeighbor = (cx: number, cy: number): boolean => {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        if (homeShore) {
          if (reachableLand[ny * width + nx]) return true;
        } else if (isBoxWalkable(map, nx, ny)) {
          return true;
        }
      }
    }
    return false;
  };

  // 2. Flood-fill connected liquid tiles (allowing traversal beneath wooden bridges on water)
  const visited = new Uint8Array(total);
  const qx: number[] = [ox];
  const qy: number[] = [oy];
  visited[oy * width + ox] = 1;
  const candidates: GridPoint[] = [];

  for (let head = 0; head < qx.length; head++) {
    const cx = qx[head]!;
    const cy = qy[head]!;
    const isOrigin = cx === ox && cy === oy;
    const tile = map.tiles[cy]?.[cx];

    if (tile === originTile) {
      const insideFrame = cx > 0 && cy > 0 && cx < width - 1 && cy < height - 1;
      if (isOrigin || (insideFrame && !overlapsStaticObstacle(cx, cy) && hasReachableShoreNeighbor(cx, cy))) {
        candidates.push({ x: cx, y: cy });
      }
    }

    for (const d of DIRS) {
      const nx = cx + d.x;
      const ny = cy + d.y;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      const nk = ny * width + nx;
      if (visited[nk]) continue;
      if (Math.hypot(nx - ox, ny - oy) > maxRadius) continue;
      const nTile = map.tiles[ny]?.[nx];
      const canSwimThrough = nTile === originTile || (originTile === 'water' && nTile === 'bridge');
      if (!canSwimThrough) continue;
      visited[nk] = 1;
      qx.push(nx);
      qy.push(ny);
    }
  }

  return candidates.length > 0 ? candidates : [{ x: ox, y: oy }];
}

