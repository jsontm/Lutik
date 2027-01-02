/**
 * Privacy-safe, first-party gameplay funnel & cohort retention telemetry.
 * Stores zero PII (only opaque account/character IDs, levels, zone IDs, and event counters)
 * to preserve Apple App Store `NSPrivacyTracking: false` compliance.
 */

export type TelemetryEventName =
  | 'account_created'
  | 'login_success'
  | 'character_created'
  | 'session_start'
  | 'session_end'
  | 'starfall_completed'
  | 'starfall_skipped'
  | 'level_milestone'
  | 'first_job_unlocked'
  | 'second_job_unlocked'
  | 'third_job_awakened'
  | 'pq_started'
  | 'pq_completed'
  | 'quest_completed'
  | 'world_boss_kill'
  | 'ge_trade'
  | 'guild_created'
  | 'era_gate_hit';

export const TELEMETRY_LEVEL_MILESTONES: readonly number[] = [
  5, 10, 15, 20, 30, 40, 60, 80, 100, 120, 140, 160, 180, 200
];

export type TelemetryMetaValue = string | number | boolean;

export interface TelemetryEventRecord {
  id: string;
  event: TelemetryEventName;
  accountId: string | null;
  characterId: string | null;
  level: number | null;
  zoneId: string | null;
  meta?: Record<string, TelemetryMetaValue>;
  createdAt: number;
}

export interface TelemetrySummary {
  windowDays: number;
  generatedAt: number;
  totalEvents: number;
  countsByEvent: Record<string, number>;
  activeAccounts: {
    dau: number;
    wau: number;
    mau: number;
  };
  retention: {
    d1Eligible: number;
    d1Retained: number;
    d1RatePct: number;
    d7Eligible: number;
    d7Retained: number;
    d7RatePct: number;
  };
  onboardingFunnel: {
    accountsCreated: number;
    charactersCreated: number;
    starfallCompleted: number;
    starfallSkipped: number;
    starfallCompletionRatePct: number;
    reachedLv5: number;
    reachedLv10: number;
    reachedLv20: number;
    firstJobUnlocked: number;
    secondJobUnlocked: number;
    thirdJobAwakened?: number;
  };
  engagement: {
    sessionsStarted: number;
    sessionsEnded: number;
    avgSessionDurationSec: number;
    pqsStarted: number;
    pqsCompleted: number;
    pqClearRatePct: number;
    questsCompleted: number;
    worldBossKills: number;
    geTrades: number;
    guildsCreated: number;
    eraGateHits: number;
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;

function pct(num: number, denom: number): number {
  if (denom <= 0) return 0;
  return Math.round((num / denom) * 1000) / 10;
}

/**
 * Aggregates raw telemetry events into DAU/WAU/MAU, D1/D7 cohort retention,
 * Starfall onboarding funnel, level milestones, PQ clear rate, and Era Gate demand.
 */
export function computeTelemetrySummary(
  events: ReadonlyArray<TelemetryEventRecord>,
  options?: { nowMs?: number; windowDays?: number }
): TelemetrySummary {
  const nowMs = options?.nowMs ?? Date.now();
  const windowDays = Math.max(1, Math.min(365, Math.floor(options?.windowDays ?? 30)));
  const windowStart = nowMs - windowDays * DAY_MS;

  const inWindow = events.filter((ev) => ev.createdAt >= windowStart && ev.createdAt <= nowMs + 60_000);
  const countsByEvent: Record<string, number> = {};
  for (const ev of inWindow) {
    countsByEvent[ev.event] = (countsByEvent[ev.event] ?? 0) + 1;
  }

  // Active accounts (DAU / WAU / MAU) based on account_created, login_success, or session_start
  const dauSet = new Set<string>();
  const wauSet = new Set<string>();
  const mauSet = new Set<string>();
  const activityByAccount = new Map<string, number[]>();
  const signupByAccount = new Map<string, number>();

  for (const ev of events) {
    if (!ev.accountId) continue;
    if (ev.event === 'account_created') {
      const prev = signupByAccount.get(ev.accountId);
      if (prev === undefined || ev.createdAt < prev) {
        signupByAccount.set(ev.accountId, ev.createdAt);
      }
    }
    if (ev.event === 'account_created' || ev.event === 'login_success' || ev.event === 'session_start') {
      const arr = activityByAccount.get(ev.accountId);
      if (arr) arr.push(ev.createdAt);
      else activityByAccount.set(ev.accountId, [ev.createdAt]);

      const ageMs = nowMs - ev.createdAt;
      if (ageMs >= -60_000) {
        if (ageMs <= DAY_MS) dauSet.add(ev.accountId);
        if (ageMs <= 7 * DAY_MS) wauSet.add(ev.accountId);
        if (ageMs <= 30 * DAY_MS) mauSet.add(ev.accountId);
      }
    }
  }

  // Cohort retention (D1: active 20h..48h after signup; D7: active 6d..14d after signup)
  let d1Eligible = 0;
  let d1Retained = 0;
  let d7Eligible = 0;
  let d7Retained = 0;
  for (const [accountId, signupAt] of signupByAccount.entries()) {
    if (signupAt < windowStart) continue;
    const stamps = activityByAccount.get(accountId) ?? [];
    if (nowMs - signupAt >= DAY_MS) {
      d1Eligible += 1;
      const retainedD1 = stamps.some((ts) => ts >= signupAt + 20 * 3_600_000 && ts <= signupAt + 48 * 3_600_000);
      if (retainedD1) d1Retained += 1;
    }
    if (nowMs - signupAt >= 7 * DAY_MS) {
      d7Eligible += 1;
      const retainedD7 = stamps.some((ts) => ts >= signupAt + 6 * DAY_MS && ts <= signupAt + 14 * DAY_MS);
      if (retainedD7) d7Retained += 1;
    }
  }

  // Unique characters reaching key onboarding & progression milestones within window
  const starfallDoneChars = new Set<string>();
  const starfallSkipChars = new Set<string>();
  const lv5Chars = new Set<string>();
  const lv10Chars = new Set<string>();
  const lv20Chars = new Set<string>();
  const firstJobChars = new Set<string>();
  const secondJobChars = new Set<string>();
  const thirdJobChars = new Set<string>();

  let sessionDurationSum = 0;
  let sessionDurationCount = 0;

  for (const ev of inWindow) {
    const cid = ev.characterId ?? ev.accountId ?? ev.id;
    if (ev.event === 'starfall_completed') starfallDoneChars.add(cid);
    if (ev.event === 'starfall_skipped') starfallSkipChars.add(cid);
    if (ev.event === 'first_job_unlocked') firstJobChars.add(cid);
    if (ev.event === 'second_job_unlocked') secondJobChars.add(cid);
    if (ev.event === 'third_job_awakened') thirdJobChars.add(cid);
    if (ev.event === 'level_milestone') {
      const reached = typeof ev.meta?.milestone === 'number' ? ev.meta.milestone : (ev.level ?? 0);
      if (reached >= 5) lv5Chars.add(cid);
      if (reached >= 10) lv10Chars.add(cid);
      if (reached >= 20) lv20Chars.add(cid);
    }
    if (ev.event === 'session_end' && typeof ev.meta?.durationSec === 'number' && Number.isFinite(ev.meta.durationSec)) {
      sessionDurationSum += Math.max(0, ev.meta.durationSec);
      sessionDurationCount += 1;
    }
  }

  const starfallTotal = starfallDoneChars.size + starfallSkipChars.size;
  const pqsStarted = countsByEvent.pq_started ?? 0;
  const pqsCompleted = countsByEvent.pq_completed ?? 0;

  return {
    windowDays,
    generatedAt: nowMs,
    totalEvents: inWindow.length,
    countsByEvent,
    activeAccounts: {
      dau: dauSet.size,
      wau: wauSet.size,
      mau: mauSet.size
    },
    retention: {
      d1Eligible,
      d1Retained,
      d1RatePct: pct(d1Retained, d1Eligible),
      d7Eligible,
      d7Retained,
      d7RatePct: pct(d7Retained, d7Eligible)
    },
    onboardingFunnel: {
      accountsCreated: countsByEvent.account_created ?? 0,
      charactersCreated: countsByEvent.character_created ?? 0,
      starfallCompleted: starfallDoneChars.size,
      starfallSkipped: starfallSkipChars.size,
      starfallCompletionRatePct: pct(starfallDoneChars.size, starfallTotal),
      reachedLv5: lv5Chars.size,
      reachedLv10: lv10Chars.size,
      reachedLv20: lv20Chars.size,
      firstJobUnlocked: firstJobChars.size,
      secondJobUnlocked: secondJobChars.size,
      thirdJobAwakened: thirdJobChars.size
    },
    engagement: {
      sessionsStarted: countsByEvent.session_start ?? 0,
      sessionsEnded: countsByEvent.session_end ?? 0,
      avgSessionDurationSec: sessionDurationCount > 0 ? Math.round(sessionDurationSum / sessionDurationCount) : 0,
      pqsStarted,
      pqsCompleted,
      pqClearRatePct: pct(pqsCompleted, pqsStarted),
      questsCompleted: countsByEvent.quest_completed ?? 0,
      worldBossKills: countsByEvent.world_boss_kill ?? 0,
      geTrades: countsByEvent.ge_trade ?? 0,
      guildsCreated: countsByEvent.guild_created ?? 0,
      eraGateHits: countsByEvent.era_gate_hit ?? 0
    }
  };
}
