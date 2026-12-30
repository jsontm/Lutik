import { ensureDailyBountiesState } from './eventsAndBounties.js';
import { ensureTownBoardState, TOWN_BOARD_CONTRACT_BY_ID } from './questBoard.js';
import { getQuestStatus, isQuestRetired, QUEST_DEFINITIONS } from './quests.js';
import type { PlayerState, TownBoardActiveContract } from './types.js';

export const MAX_TRACKED_QUESTS = 4;
export const BOARD_TRACK_PREFIX = 'board:';
export const BOUNTY_TRACK_PREFIX = 'bounty:';
export const SLAYER_TRACK_ID = 'slayer';

export type ParsedTrackedId =
  | { kind: 'quest'; questId: string }
  | { kind: 'board'; contractId: string }
  | { kind: 'bounty'; bountyId: string }
  | { kind: 'slayer' };

export function makeBoardTrackId(contractId: string): string {
  return contractId.startsWith(BOARD_TRACK_PREFIX) ? contractId : `${BOARD_TRACK_PREFIX}${contractId}`;
}

export function makeBountyTrackId(bountyId: string): string {
  return bountyId.startsWith(BOUNTY_TRACK_PREFIX) ? bountyId : `${BOUNTY_TRACK_PREFIX}${bountyId}`;
}

export function parseTrackedId(trackId: string): ParsedTrackedId {
  if (trackId === SLAYER_TRACK_ID) {
    return { kind: 'slayer' };
  }
  if (trackId.startsWith(BOARD_TRACK_PREFIX)) {
    return { kind: 'board', contractId: trackId.slice(BOARD_TRACK_PREFIX.length) };
  }
  if (trackId.startsWith(BOUNTY_TRACK_PREFIX)) {
    return { kind: 'bounty', bountyId: trackId.slice(BOUNTY_TRACK_PREFIX.length) };
  }
  return { kind: 'quest', questId: trackId };
}

/**
 * Resolve an active (unclaimed) Town Board contract by full daily key or template ID.
 */
export function findActiveTownBoardContract(
  player: Pick<PlayerState, 'townBoard'>,
  contractId: string,
  nowMs?: number
): TownBoardActiveContract | null {
  const boardState =
    nowMs !== undefined ? ensureTownBoardState(player.townBoard, nowMs) : player.townBoard;
  if (!boardState || !Array.isArray(boardState.activeContracts)) return null;
  const cleanId = contractId.startsWith(BOARD_TRACK_PREFIX)
    ? contractId.slice(BOARD_TRACK_PREFIX.length)
    : contractId;
  return (
    boardState.activeContracts.find(
      (c) => !c.claimed && (c.id === cleanId || c.templateId === cleanId)
    ) ?? null
  );
}

/**
 * Returns the deduplicated ordered list of tracked objective IDs (max 4).
 * Stays backwards-compatible with saves and callers that only read/write `pinnedQuestId`.
 */
export function getTrackedQuestIds(
  player: Pick<PlayerState, 'pinnedQuestId' | 'pinnedQuestIds'>
): string[] {
  // Respect legacy callers that explicitly set pinnedQuestId = null without touching pinnedQuestIds
  if (
    player.pinnedQuestId === null &&
    Array.isArray(player.pinnedQuestIds) &&
    player.pinnedQuestIds.length > 0
  ) {
    return [];
  }

  const out: string[] = [];
  const pushUnique = (id: string | null | undefined) => {
    if (!id || typeof id !== 'string') return;
    if (out.includes(id)) return;
    if (out.length >= MAX_TRACKED_QUESTS) return;
    out.push(id);
  };

  if (Array.isArray(player.pinnedQuestIds)) {
    // If legacy code mutated pinnedQuestId directly to a different ID, honor it at the lead slot
    if (player.pinnedQuestId && !player.pinnedQuestIds.includes(player.pinnedQuestId)) {
      pushUnique(player.pinnedQuestId);
    }
    for (const id of player.pinnedQuestIds) {
      pushUnique(id);
    }
  } else if (player.pinnedQuestId) {
    pushUnique(player.pinnedQuestId);
  }

  return out;
}

export function isTrackedObjective(
  player: Pick<PlayerState, 'pinnedQuestId' | 'pinnedQuestIds'>,
  trackId: string
): boolean {
  return getTrackedQuestIds(player).includes(trackId);
}

/**
 * Synchronizes both `pinnedQuestIds` (ordered array, up to 4) and legacy `pinnedQuestId` (lead slot or null).
 */
export function setTrackedQuestIds(
  player: Pick<PlayerState, 'pinnedQuestId' | 'pinnedQuestIds'>,
  nextIds: string[]
): string[] {
  const deduped: string[] = [];
  for (const id of nextIds) {
    if (!id || typeof id !== 'string') continue;
    if (deduped.includes(id)) continue;
    deduped.push(id);
    if (deduped.length >= MAX_TRACKED_QUESTS) break;
  }
  player.pinnedQuestIds = deduped;
  player.pinnedQuestId = deduped[0] ?? null;
  return deduped;
}

/**
 * Checks whether a canonical trackId refers to a currently active/trackable objective on the hero.
 */
export function isTrackableObjectiveValid(
  player: PlayerState,
  trackId: string,
  nowMs?: number
): boolean {
  const parsed = parseTrackedId(trackId);
  switch (parsed.kind) {
    case 'quest': {
      const q = QUEST_DEFINITIONS[parsed.questId];
      if (!q || isQuestRetired(q.id)) return false;
      const st = getQuestStatus(player, q.id);
      return st === 'in_progress' || (st === 'not_started' && q.storyLine === 'main');
    }
    case 'board': {
      const active = findActiveTownBoardContract(player, parsed.contractId, nowMs);
      return Boolean(active && TOWN_BOARD_CONTRACT_BY_ID[active.templateId]);
    }
    case 'bounty': {
      const board =
        nowMs !== undefined ? ensureDailyBountiesState(player.dailyBounties, nowMs) : player.dailyBounties;
      if (!board) return false;
      const task = board.tasks.find((t) => t.id === parsed.bountyId);
      return Boolean(task && !task.claimed);
    }
    case 'slayer':
      return Boolean(player.slayerTask && player.slayerTask.killed < player.slayerTask.required);
  }
}

/**
 * Human-readable title for toasts when pinning/unpinning any trackable objective.
 */
export function getTrackedObjectiveLabel(
  player: PlayerState,
  trackId: string,
  nowMs?: number
): string | null {
  const parsed = parseTrackedId(trackId);
  switch (parsed.kind) {
    case 'quest':
      return QUEST_DEFINITIONS[parsed.questId]?.name ?? null;
    case 'board': {
      const active = findActiveTownBoardContract(player, parsed.contractId, nowMs);
      if (!active) return null;
      return TOWN_BOARD_CONTRACT_BY_ID[active.templateId]?.title ?? null;
    }
    case 'bounty': {
      const board =
        nowMs !== undefined ? ensureDailyBountiesState(player.dailyBounties, nowMs) : player.dailyBounties;
      const task = board?.tasks.find((t) => t.id === parsed.bountyId);
      return task?.title ?? null;
    }
    case 'slayer':
      return player.slayerTask ? `Slayer: ${player.slayerTask.monsterName}` : null;
  }
}

/**
 * Prunes completed, expired, or invalid tracked IDs while keeping valid slots in order.
 */
export function pruneTrackedQuests(player: PlayerState, nowMs?: number): string[] {
  const current = getTrackedQuestIds(player);
  const valid = current.filter((id) => isTrackableObjectiveValid(player, id, nowMs));
  return setTrackedQuestIds(player, valid);
}

export interface AddTrackedOptions {
  /** Place at slot 0 (lead compass target) */
  front?: boolean;
  /** If at 4/4 capacity, replace the last non-story slot (used for critical main story / tutorial quests) */
  replaceIfFull?: boolean;
  nowMs?: number;
}

export function addTrackedQuest(
  player: PlayerState,
  trackId: string,
  options?: AddTrackedOptions
): { added: boolean; full: boolean; ids: string[] } {
  const current = pruneTrackedQuests(player, options?.nowMs);
  if (current.includes(trackId)) {
    if (options?.front && current[0] !== trackId) {
      const reordered = [trackId, ...current.filter((id) => id !== trackId)];
      return { added: false, full: false, ids: setTrackedQuestIds(player, reordered) };
    }
    return { added: false, full: false, ids: current };
  }
  if (current.length >= MAX_TRACKED_QUESTS) {
    if (!options?.replaceIfFull) {
      return { added: false, full: true, ids: current };
    }
    const next = [...current];
    // Evict the last non-main-story slot if possible, otherwise the last slot
    let evictIdx = -1;
    for (let i = next.length - 1; i >= 0; i--) {
      const p = parseTrackedId(next[i]);
      if (p.kind !== 'quest' || QUEST_DEFINITIONS[p.questId]?.storyLine !== 'main') {
        evictIdx = i;
        break;
      }
    }
    if (evictIdx < 0) evictIdx = next.length - 1;
    next.splice(evictIdx, 1);
    const updated = options.front ? [trackId, ...next] : [...next, trackId];
    return { added: true, full: false, ids: setTrackedQuestIds(player, updated) };
  }
  const updated = options?.front ? [trackId, ...current] : [...current, trackId];
  return { added: true, full: false, ids: setTrackedQuestIds(player, updated) };
}

export function removeTrackedQuest(
  player: Pick<PlayerState, 'pinnedQuestId' | 'pinnedQuestIds'>,
  trackId: string
): { removed: boolean; ids: string[] } {
  const current = getTrackedQuestIds(player);
  if (!current.includes(trackId)) {
    return { removed: false, ids: current };
  }
  const next = current.filter((id) => id !== trackId);
  return { removed: true, ids: setTrackedQuestIds(player, next) };
}

export function focusTrackedQuest(
  player: Pick<PlayerState, 'pinnedQuestId' | 'pinnedQuestIds'>,
  trackId: string
): { focused: boolean; ids: string[] } {
  const current = getTrackedQuestIds(player);
  if (!current.includes(trackId)) {
    return { focused: false, ids: current };
  }
  if (current[0] === trackId) {
    return { focused: true, ids: current };
  }
  const next = [trackId, ...current.filter((id) => id !== trackId)];
  return { focused: true, ids: setTrackedQuestIds(player, next) };
}
