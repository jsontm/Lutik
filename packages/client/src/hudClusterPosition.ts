export interface CombatClusterOffset {
  /** Positive shifts the combat cluster further LEFT (away from right edge on right-handed HUD). */
  left: number;
  /** Positive shifts the combat cluster further UP (away from bottom edge). */
  up: number;
}

export interface CombatClusterBounds {
  minLeft: number;
  maxLeft: number;
  minUp: number;
  maxUp: number;
}

export interface CombatClusterCopyMetrics {
  offset: CombatClusterOffset;
  mainRight: number;
  mainBottom: number;
  move0Right: number;
  move0Bottom: number;
  move1Right: number;
  move1Bottom: number;
  viewportWidth: number;
  viewportHeight: number;
}

export const DEFAULT_COMBAT_CLUSTER_OFFSET: CombatClusterOffset = { left: 0, up: 0 };

/**
 * Computes safe drag bounds so the combat cluster can move comfortably left/right/up/down
 * without ever pushing Bar Swap off the left edge, Move Slots off the right/bottom edge,
 * or the Mover Bar under the top HUD.
 */
export function getCombatClusterBounds(
  viewportWidth: number,
  viewportHeight: number
): CombatClusterBounds {
  const safeW = Number.isFinite(viewportWidth) ? Math.max(320, viewportWidth) : 844;
  const safeH = Number.isFinite(viewportHeight) ? Math.max(280, viewportHeight) : 390;
  const maxLeft = Math.max(40, Math.min(240, Math.round(safeW - 280)));
  const maxUp = Math.max(32, Math.min(140, Math.round(safeH - 255)));
  return {
    minLeft: -10,
    maxLeft,
    minUp: -2,
    maxUp
  };
}

/** Clamps and rounds a combat cluster offset safely within viewport bounds. */
export function clampCombatClusterOffset(
  raw: Partial<CombatClusterOffset> | null | undefined,
  bounds: CombatClusterBounds
): CombatClusterOffset {
  const rawLeft = typeof raw?.left === 'number' && Number.isFinite(raw.left) ? raw.left : 0;
  const rawUp = typeof raw?.up === 'number' && Number.isFinite(raw.up) ? raw.up : 0;
  return {
    left: Math.round(Math.max(bounds.minLeft, Math.min(bounds.maxLeft, rawLeft))),
    up: Math.round(Math.max(bounds.minUp, Math.min(bounds.maxUp, rawUp)))
  };
}

/** Compact on-bar readout: "Move" when untouched, or crisp directional px like "L14 U6" / "R4 D2". */
export function formatClusterOffsetBadge(offset: CombatClusterOffset): string {
  const left = Math.round(offset.left);
  const up = Math.round(offset.up);
  if (left === 0 && up === 0) return 'Move';
  const hPart = left >= 0 ? `L${left}` : `R${Math.abs(left)}`;
  const vPart = up >= 0 ? `U${up}` : `D${Math.abs(up)}`;
  return `${hPart} ${vPart}`;
}

/** Formats a clear one-line copyable summary so the exact phone placement can be pasted in chat. */
export function formatClusterCopyText(m: CombatClusterCopyMetrics): string {
  const leftVal = Math.round(m.offset.left);
  const upVal = Math.round(m.offset.up);
  const hStr = leftVal >= 0 ? `left +${leftVal}px` : `right +${Math.abs(leftVal)}px`;
  const vStr = upVal >= 0 ? `up +${upVal}px` : `down +${Math.abs(upVal)}px`;
  return (
    `Lutik HUD Position: ${hStr}, ${vStr} ` +
    `(Main right:${Math.round(m.mainRight)}px bottom:${Math.round(m.mainBottom)}px | ` +
    `Move1 right:${Math.round(m.move0Right)}px bottom:${Math.round(m.move0Bottom)}px | ` +
    `Move2 right:${Math.round(m.move1Right)}px bottom:${Math.round(m.move1Bottom)}px | ` +
    `${Math.round(m.viewportWidth)}x${Math.round(m.viewportHeight)})`
  );
}
