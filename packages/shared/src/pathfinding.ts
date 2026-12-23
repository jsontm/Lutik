import { isBoxWalkable } from './maps.js';
import type { ZoneMapData } from './types.js';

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
