import { isTileWalkable } from './maps.js';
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
 * Lightweight bounded BFS grid pathfinder.
 * Returns the sequence of tiles to step onto (excluding start, including goal or closest reachable tile).
 */
export function findPath(
  map: ZoneMapData,
  rawStartX: number,
  rawStartY: number,
  rawGoalX: number,
  rawGoalY: number,
  maxExplored = 350
): GridPoint[] {
  const startX = Math.round(rawStartX);
  const startY = Math.round(rawStartY);
  const goalX = Math.round(rawGoalX);
  const goalY = Math.round(rawGoalY);
  if (startX === goalX && startY === goalY) return [];
  if (startX < 0 || startY < 0 || startX >= map.width || startY >= map.height) return [];
  if (goalX < 0 || goalY < 0 || goalX >= map.width || goalY >= map.height) return [];

  const key = (x: number, y: number) => y * map.width + x;
  const startKey = key(startX, startY);
  const goalKey = key(goalX, goalY);

  const visited = new Set<number>([startKey]);
  const parent = new Map<number, number>();
  const queue: GridPoint[] = [{ x: startX, y: startY }];

  let closestKey = startKey;
  let closestDist = Math.abs(goalX - startX) + Math.abs(goalY - startY);
  let explored = 0;

  while (queue.length > 0 && explored < maxExplored) {
    const curr = queue.shift()!;
    explored++;
    const currKey = key(curr.x, curr.y);
    if (currKey === goalKey) {
      closestKey = goalKey;
      break;
    }

    for (const d of DIRS) {
      const nx = curr.x + d.x;
      const ny = curr.y + d.y;
      const nk = key(nx, ny);
      if (visited.has(nk)) continue;

      if (!isTileWalkable(map, nx, ny)) continue;

      visited.add(nk);
      parent.set(nk, currKey);

      const dist = Math.abs(goalX - nx) + Math.abs(goalY - ny);
      if (dist < closestDist) {
        closestDist = dist;
        closestKey = nk;
      }

      if (nk === goalKey) {
        closestKey = goalKey;
        queue.length = 0;
        break;
      }
      queue.push({ x: nx, y: ny });
    }
  }

  if (closestKey === startKey) return [];

  const path: GridPoint[] = [];
  let cursor: number | undefined = closestKey;
  while (cursor !== undefined && cursor !== startKey) {
    const x = cursor % map.width;
    const y = Math.floor(cursor / map.width);
    path.push({ x, y });
    cursor = parent.get(cursor);
  }
  path.reverse();
  return path;
}
