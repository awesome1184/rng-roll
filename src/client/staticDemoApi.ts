import { ALL_BADGES, evaluateRoll } from '../shared/badges';
import { computeUpdatedStreak, getUtcDayWindow, getEffectiveStreak } from '../shared/utcClock';
import { RARITY_TIERS } from '../shared/rarity';
import {
  BadgeDiscoveryEntry,
  CommunityOverview,
  InitResponse,
  OfficialRollRecord,
  OfficialRollResponse,
  UserStats,
} from '../shared/types';

declare global {
  interface ImportMetaEnv {
    readonly MODE: string;
  }
  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}

export const IS_STATIC_DEMO = import.meta.env.MODE === 'static-demo';

const STORAGE_KEY = 'rng-roll-static-demo-v1';

interface StaticDemoState {
  stats: UserStats;
  discoveries: Record<string, BadgeDiscoveryEntry>;
  todayRoll: OfficialRollRecord | null;
}

function emptyStats(): UserStats {
  return {
    totalRolls: 0,
    lifetimeEp: 0,
    highestEp: 0,
    bestRollValue: null,
    bestRarityId: null,
    currentStreak: 0,
    longestStreak: 0,
    lastRollDate: null,
    mythicCount: 0,
    totalBadgesDiscovered: 0,
    rarestBadgeId: null,
    recentHistory: [],
  };
}

function emptyState(): StaticDemoState {
  return { stats: emptyStats(), discoveries: {}, todayRoll: null };
}

let memoryState: StaticDemoState | null = null;

function loadState(): StaticDemoState {
  if (memoryState) return memoryState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StaticDemoState;
      if (parsed && parsed.stats && parsed.discoveries && typeof parsed.discoveries === 'object') {
        memoryState = parsed;
        return parsed;
      }
    }
  } catch {
    // Keep the demo usable when browser storage is blocked.
  }
  memoryState = emptyState();
  return memoryState;
}

function saveState(state: StaticDemoState): void {
  memoryState = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // State remains available for this tab even when storage is unavailable.
  }
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function generateRollValue(): number {
  // Rejection sampling keeps the browser-generated roll uniform over the 1-billion-value domain.
  const range = 0x1_0000_0000;
  const limit = range - (range % 1_000_000_000);
  const sample = new Uint32Array(1);
  do {
    window.crypto.getRandomValues(sample);
  } while (sample[0] >= limit);
  return sample[0] % 1_000_000_000;
}

function getStatsForToday(state: StaticDemoState, utcDate: string, yesterdayUtcDate: string): UserStats {
  return {
    ...state.stats,
    currentStreak: getEffectiveStreak(
      state.stats.lastRollDate,
      state.stats.currentStreak,
      utcDate,
      yesterdayUtcDate
    ),
  };
}

function buildLeaderboard(metric: string): { ok: true; metric: string; entries: never[]; currentUserEntry: null } {
  return { ok: true, metric, entries: [], currentUserEntry: null };
}

async function staticDemoFetch(pathname: string, search: string): Promise<Response> {
  const state = loadState();
  const clock = getUtcDayWindow();
  const todayRoll = state.todayRoll?.utcDate === clock.utcDate ? state.todayRoll : null;
  const stats = getStatsForToday(state, clock.utcDate, clock.yesterdayUtcDate);

  if (pathname === '/api/init' && !search) {
    const payload: InitResponse = {
      ok: true,
      user: { userId: 'local-demo-player', username: 'Demo Player', authenticated: true },
      clock,
      hasRolledToday: Boolean(todayRoll),
      todayRoll,
      evaluatedTodayRoll: todayRoll ? evaluateRoll(todayRoll.value) : null,
      stats,
      discoveredBadgeIds: Object.keys(state.discoveries),
    };
    return jsonResponse(payload);
  }

  if (pathname === '/api/collection') {
    return jsonResponse({
      ok: true,
      badges: ALL_BADGES,
      discoveries: state.discoveries,
      discoveredCount: Object.keys(state.discoveries).length,
      totalCount: ALL_BADGES.length,
    });
  }

  if (pathname === '/api/roll') {
    if (todayRoll) {
      return jsonResponse(
        {
          ok: false,
          error: {
            code: 'DAILY_ROLL_ALREADY_USED',
            message: 'You have already used your demo roll for today.',
            existingRoll: todayRoll,
            evaluatedExisting: evaluateRoll(todayRoll.value),
            nextResetAt: clock.nextResetAt,
          },
        },
        409
      );
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const evaluated = evaluateRoll(generateRollValue());
    const discoveries = { ...state.discoveries };
    const newlyDiscoveredBadgeIds: string[] = [];

    for (const match of evaluated.matchedBadges) {
      const id = match.badge.id;
      const previous = discoveries[id];
      if (!previous) {
        newlyDiscoveredBadgeIds.push(id);
        discoveries[id] = {
          badgeId: id,
          count: 1,
          firstDiscoveredAt: nowIso,
          firstNumber: evaluated.value,
          lastDiscoveredAt: nowIso,
        };
      } else {
        discoveries[id] = {
          ...previous,
          count: previous.count + 1,
          lastDiscoveredAt: nowIso,
        };
      }
    }

    const previousStats = state.stats;
    const streak = computeUpdatedStreak(
      previousStats.lastRollDate,
      previousStats.currentStreak,
      previousStats.longestStreak,
      clock.utcDate,
      clock.yesterdayUtcDate
    );
    const previousBestTierIndex = previousStats.bestRarityId
      ? RARITY_TIERS.findIndex((tier) => tier.id === previousStats.bestRarityId)
      : -1;
    const currentTierIndex = RARITY_TIERS.findIndex((tier) => tier.id === evaluated.rarity.id);
    const bestRarityId = currentTierIndex >= previousBestTierIndex
      ? evaluated.rarity.id
      : previousStats.bestRarityId;

    let rarestBadgeId = previousStats.rarestBadgeId;
    let rarestProbability = rarestBadgeId
      ? ALL_BADGES.find((badge) => badge.id === rarestBadgeId)?.probability ?? 1
      : 1;
    for (const match of evaluated.matchedBadges) {
      if (match.badge.probability < rarestProbability) {
        rarestProbability = match.badge.probability;
        rarestBadgeId = match.badge.id;
      }
    }

    const roll: OfficialRollRecord = {
      rollId: window.crypto.randomUUID?.() ?? `demo-${Date.now()}-${evaluated.value}`,
      utcDate: clock.utcDate,
      rolledAt: nowIso,
      value: evaluated.value,
      formatted: evaluated.formatted,
      totalEp: evaluated.totalEp,
      rarityId: evaluated.rarity.id,
      badgeIds: evaluated.matchedBadges.map((match) => match.badge.id),
      epAwardingBadgeIds: evaluated.matchedBadges
        .filter((match) => match.awardsEp)
        .map((match) => match.badge.id),
      newlyDiscoveredBadgeIds,
      shared: false,
    };

    const recentHistory: UserStats['recentHistory'] = [
      {
        utcDate: clock.utcDate,
        value: evaluated.value,
        formatted: evaluated.formatted,
        totalEp: evaluated.totalEp,
        rarityId: evaluated.rarity.id,
        badgeCount: roll.badgeIds.length,
      },
      ...previousStats.recentHistory,
    ].slice(0, 30);

    const nextStats: UserStats = {
      totalRolls: previousStats.totalRolls + 1,
      lifetimeEp: previousStats.lifetimeEp + evaluated.totalEp,
      highestEp: Math.max(previousStats.highestEp, evaluated.totalEp),
      bestRollValue:
        evaluated.totalEp > previousStats.highestEp || previousStats.bestRollValue === null
          ? evaluated.value
          : previousStats.bestRollValue,
      bestRarityId,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastRollDate: clock.utcDate,
      mythicCount: previousStats.mythicCount + (evaluated.rarity.id === 'mythic' ? 1 : 0),
      totalBadgesDiscovered: Object.keys(discoveries).length,
      rarestBadgeId,
      recentHistory,
    };

    saveState({ stats: nextStats, discoveries, todayRoll: roll });

    const payload: OfficialRollResponse = {
      ok: true,
      roll,
      evaluated,
      stats: nextStats,
      newlyDiscoveredBadgeIds,
      isNewHighestEp: evaluated.totalEp > previousStats.highestEp,
      clock: { utcDate: clock.utcDate, nextResetAt: clock.nextResetAt },
    };
    return jsonResponse(payload);
  }

  if (pathname === '/api/leaderboard') {
    const metric = new URLSearchParams(search).get('metric') || 'ep';
    return jsonResponse(buildLeaderboard(metric));
  }

  if (pathname === '/api/community') {
    const overview: CommunityOverview | null = null;
    return jsonResponse({ ok: true, overview });
  }

  if (pathname === '/api/stats') {
    return jsonResponse({ ok: true, stats });
  }

  if (pathname === '/api/share' || pathname === '/api/flair') {
    return jsonResponse(
      {
        ok: false,
        error: {
          code: 'STATIC_DEMO_UNAVAILABLE',
          message: 'This feature requires the Reddit app and is not available in the static demo.',
        },
      },
      501
    );
  }

  return jsonResponse(
    { ok: false, error: { code: 'NOT_FOUND', message: 'Demo endpoint not found.' } },
    404
  );
}

export async function apiFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (!IS_STATIC_DEMO) return fetch(input, init);
  const rawUrl = input instanceof Request ? input.url : input.toString();
  const parsed = new URL(rawUrl, window.location.href);
  return staticDemoFetch(parsed.pathname, parsed.search.slice(1));
}
