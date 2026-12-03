import { redis } from '@devvit/web/server';
import {
  BadgeCategory,
  BadgeDiscoveryEntry,
  CommunityOverview,
  EvaluatedRoll,
  LeaderboardEntry,
  LeaderboardMetric,
  OfficialRollRecord,
  RarityTierId,
  UserStats,
  UtcDateString,
} from '../shared/types';
import { getBadgeById } from '../shared/badges';
import { computeUpdatedStreak, getEffectiveStreak, getUtcDayWindow } from '../shared/utcClock';
import { generateRollId } from './rng';

const DAILY_STATS_TTL_BUFFER_SECONDS = 172_800; // 48h after UTC midnight so yesterday's summary always has data

const KEYS = {
  lock: (userId: string, utcDate: UtcDateString) => `rng:lock:${userId}:${utcDate}`,
  dailyRoll: (userId: string, utcDate: UtcDateString) => `rng:daily:${userId}:${utcDate}`,
  userStats: (userId: string) => `rng:stats:${userId}`,
  userHistory: (userId: string) => `rng:history:${userId}`,
  userCollection: (userId: string) => `rng:collection:${userId}`,
  userMeta: (userId: string) => `rng:user:meta:${userId}`,
  lb: (utcDate: UtcDateString, metric: LeaderboardMetric) => `rng:lb:${utcDate}:${metric}`,
  dailyPlayers: (utcDate: UtcDateString) => `rng:stats:${utcDate}:players`,
  dailyCounters: (utcDate: UtcDateString) => `rng:stats:${utcDate}:counters`,
  dailyTiers: (utcDate: UtcDateString) => `rng:stats:${utcDate}:tiers`,
  dailyBadgeFreq: (utcDate: UtcDateString) => `rng:stats:${utcDate}:badge_freq`,
  dailyBadgeRarity: (utcDate: UtcDateString) => `rng:stats:${utcDate}:badge_rarity`,
  dailyTopResult: (utcDate: UtcDateString) => `rng:stats:${utcDate}:top_result`,
  dailyGoalCategories: (utcDate: UtcDateString) => `rng:goal:${utcDate}:categories`,
  shareLock: (userId: string, utcDate: UtcDateString) => `rng:share:${userId}:${utcDate}`,
};

const ALL_CATEGORIES: BadgeCategory[] = ['math', 'digits', 'number-theory', 'special'];
const ALL_TIERS: RarityTierId[] = [
  'trash',
  'common',
  'uncommon',
  'rare',
  'epic',
  'anomaly',
  'mythic',
];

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

export async function cacheUserMeta(userId: string, username: string): Promise<void> {
  await redis.hSet(KEYS.userMeta(userId), { username });
}

export async function getTodayRoll(
  userId: string,
  utcDate: UtcDateString
): Promise<OfficialRollRecord | null> {
  const raw = await redis.get(KEYS.dailyRoll(userId, utcDate));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OfficialRollRecord;
  } catch {
    return null;
  }
}

export async function getUserCollection(
  userId: string
): Promise<Record<string, BadgeDiscoveryEntry>> {
  const raw = await redis.hGetAll(KEYS.userCollection(userId));
  const result: Record<string, BadgeDiscoveryEntry> = {};
  for (const [badgeId, json] of Object.entries(raw)) {
    try {
      result[badgeId] = JSON.parse(json) as BadgeDiscoveryEntry;
    } catch {
      // Skip malformed entry gracefully
    }
  }
  return result;
}

export async function getUserStats(
  userId: string,
  utcDate: UtcDateString,
  yesterdayUtcDate: UtcDateString
): Promise<UserStats> {
  const raw = await redis.hGetAll(KEYS.userStats(userId));
  if (!raw || Object.keys(raw).length === 0) {
    return emptyStats();
  }

  let recentHistory: UserStats['recentHistory'] = [];
  const histRaw = await redis.get(KEYS.userHistory(userId));
  if (histRaw) {
    try {
      const parsed: unknown = JSON.parse(histRaw);
      recentHistory = Array.isArray(parsed) ? (parsed as UserStats['recentHistory']) : [];
    } catch {
      recentHistory = [];
    }
  }

  const storedCurrentStreak = Number(raw.currentStreak ?? '0');
  const lastRollDate = raw.lastRollDate || null;

  return {
    totalRolls: Number(raw.totalRolls ?? '0'),
    lifetimeEp: Number(raw.lifetimeEp ?? '0'),
    highestEp: Number(raw.highestEp ?? '0'),
    bestRollValue:
      raw.bestRollValue !== undefined && raw.bestRollValue !== ''
        ? Number(raw.bestRollValue)
        : null,
    bestRarityId: (raw.bestRarityId as RarityTierId) || null,
    currentStreak: getEffectiveStreak(
      lastRollDate,
      storedCurrentStreak,
      utcDate,
      yesterdayUtcDate
    ),
    longestStreak: Number(raw.longestStreak ?? '0'),
    lastRollDate,
    mythicCount: Number(raw.mythicCount ?? '0'),
    totalBadgesDiscovered: Number(raw.totalBadgesDiscovered ?? '0'),
    rarestBadgeId: raw.rarestBadgeId || null,
    recentHistory,
  };
}


export type AtomicRollOutcome =
  | { status: 'committed'; record: OfficialRollRecord; stats: UserStats; newlyDiscovered: string[]; isNewHighestEp: boolean }
  | { status: 'already_rolled'; existing: OfficialRollRecord }
  | { status: 'in_progress' };

/**
 * Serialize a user's commits across UTC boundaries and atomically persist the
 * daily roll, lifetime state, collection, leaderboards, and community counters.
 *
 * The top-result hash is watched as well, so concurrent players cannot replace
 * a higher EP result with a lower one.
 */
export async function commitOfficialRoll(
  userId: string,
  username: string,
  rollId: string,
  evaluated: EvaluatedRoll,
  nowMs = Date.now()
): Promise<AtomicRollOutcome> {
  const clock = getUtcDayWindow(nowMs);
  const dailyLockKey = KEYS.lock(userId, clock.utcDate);
  const dailyRollKey = KEYS.dailyRoll(userId, clock.utcDate);
  const commitLockKey = 'rng:lock:user_commit:' + userId;
  const topResultKey = KEYS.dailyTopResult(clock.utcDate);
  const pendingToken = 'pending:' + rollId;
  const pendingExp = new Date(nowMs + 25_000);
  const dailyTtlSeconds = clock.secondsUntilReset + DAILY_STATS_TTL_BUFFER_SECONDS;
  const dailyTtlDate = new Date(nowMs + (clock.secondsUntilReset + 86_400) * 1000);

  const acquired = await redis.set(commitLockKey, pendingToken, {
    nx: true,
    expiration: pendingExp,
  });
  const lockOwner = await redis.get(commitLockKey);
  if (acquired !== 'OK' && lockOwner !== pendingToken) {
    const existing = await getTodayRoll(userId, clock.utcDate);
    return existing ? { status: 'already_rolled', existing } : { status: 'in_progress' };
  }
  if (lockOwner !== pendingToken) {
    const existing = await getTodayRoll(userId, clock.utcDate);
    return existing ? { status: 'already_rolled', existing } : { status: 'in_progress' };
  }

  let txn: Awaited<ReturnType<typeof redis.watch>> | undefined;
  let multiStarted = false;
  let transactionClosed = false;

  const releaseCommitLock = async (): Promise<void> => {
    try {
      if ((await redis.get(commitLockKey)) === pendingToken) {
        await redis.del(commitLockKey);
      }
    } catch {
      // The lock has a bounded TTL; a failed cleanup must not hide the main result.
    }
  };

  try {
    // Watch both the per-user mutex and the community high-score record.
    txn = await redis.watch(commitLockKey, topResultKey);
    if ((await txn.get(commitLockKey)) !== pendingToken) {
      await txn.unwatch();
      transactionClosed = true;
      const existing = await getTodayRoll(userId, clock.utcDate);
      return existing ? { status: 'already_rolled', existing } : { status: 'in_progress' };
    }

    const existing = await getTodayRoll(userId, clock.utcDate);
    if (existing) {
      await txn.unwatch();
      transactionClosed = true;
      await releaseCommitLock();
      return { status: 'already_rolled', existing };
    }

    const prevStats = await getUserStats(userId, clock.utcDate, clock.yesterdayUtcDate);
    const collection = await getUserCollection(userId);
    const nowIso = new Date(nowMs).toISOString();
    const newlyDiscovered: string[] = [];
    const updatedEntries: Record<string, string> = {};

    for (const match of evaluated.matchedBadges) {
      const id = match.badge.id;
      const prior = collection[id];
      if (!prior) {
        newlyDiscovered.push(id);
        const entry: BadgeDiscoveryEntry = {
          badgeId: id,
          count: 1,
          firstDiscoveredAt: nowIso,
          firstNumber: evaluated.value,
          lastDiscoveredAt: nowIso,
        };
        collection[id] = entry;
        updatedEntries[id] = JSON.stringify(entry);
      } else {
        const entry: BadgeDiscoveryEntry = {
          ...prior,
          count: prior.count + 1,
          lastDiscoveredAt: nowIso,
        };
        collection[id] = entry;
        updatedEntries[id] = JSON.stringify(entry);
      }
    }

    let rarestBadgeId = prevStats.rarestBadgeId;
    let rarestProbability = rarestBadgeId
      ? getBadgeById(rarestBadgeId)?.probability ?? 1
      : 1;
    for (const match of evaluated.matchedBadges) {
      if (match.badge.probability < rarestProbability) {
        rarestProbability = match.badge.probability;
        rarestBadgeId = match.badge.id;
      }
    }

    const streak = computeUpdatedStreak(
      prevStats.lastRollDate,
      prevStats.currentStreak,
      prevStats.longestStreak,
      clock.utcDate,
      clock.yesterdayUtcDate
    );
    const isNewHighestEp = evaluated.totalEp > prevStats.highestEp;
    const tierIndex = (tier: RarityTierId | null): number =>
      tier ? ALL_TIERS.indexOf(tier) : -1;
    const bestRarityId =
      tierIndex(evaluated.rarity.id) >= tierIndex(prevStats.bestRarityId)
        ? evaluated.rarity.id
        : prevStats.bestRarityId;

    const record: OfficialRollRecord = {
      rollId,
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
      newlyDiscoveredBadgeIds: newlyDiscovered,
      shared: false,
    };

    const nextHistory = [
      {
        utcDate: clock.utcDate,
        value: evaluated.value,
        formatted: evaluated.formatted,
        totalEp: evaluated.totalEp,
        rarityId: evaluated.rarity.id,
        badgeCount: record.badgeIds.length,
      },
      ...prevStats.recentHistory,
    ].slice(0, 30);

    const nextStats: UserStats = {
      totalRolls: prevStats.totalRolls + 1,
      lifetimeEp: prevStats.lifetimeEp + evaluated.totalEp,
      highestEp: Math.max(prevStats.highestEp, evaluated.totalEp),
      bestRollValue:
        isNewHighestEp || prevStats.bestRollValue === null
          ? evaluated.value
          : prevStats.bestRollValue,
      bestRarityId,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastRollDate: clock.utcDate,
      mythicCount: prevStats.mythicCount + (evaluated.rarity.id === 'mythic' ? 1 : 0),
      totalBadgesDiscovered: Object.keys(collection).length,
      rarestBadgeId,
      recentHistory: nextHistory,
    };

    const rarestScore =
      evaluated.matchedBadges.length > 0
        ? Math.max(
            ...evaluated.matchedBadges.map((match) =>
              Math.round(1_000_000_000 / match.badge.matchCount)
            )
          )
        : 1;

    const lbEpKey = KEYS.lb(clock.utcDate, 'ep');
    const lbRarestKey = KEYS.lb(clock.utcDate, 'rarest');
    const lbBadgesKey = KEYS.lb(clock.utcDate, 'badges');
    const lbNewDiscKey = KEYS.lb(clock.utcDate, 'new_disc');
    const dailyPlayersKey = KEYS.dailyPlayers(clock.utcDate);
    const dailyCountersKey = KEYS.dailyCounters(clock.utcDate);
    const dailyTiersKey = KEYS.dailyTiers(clock.utcDate);
    const dailyBadgeFreqKey = KEYS.dailyBadgeFreq(clock.utcDate);
    const dailyBadgeRarityKey = KEYS.dailyBadgeRarity(clock.utcDate);
    const dailyGoalCatKey = KEYS.dailyGoalCategories(clock.utcDate);

    const topRaw = await txn.hGetAll(topResultKey);
    const previousTopEp = Number(topRaw.ep ?? '-1');

    const categoryCounts: Record<string, number> = {};
    for (const match of evaluated.matchedBadges) {
      categoryCounts[match.badge.category] =
        (categoryCounts[match.badge.category] ?? 0) + 1;
    }

    await txn.multi();
    multiStarted = true;

    // One Redis EXEC commits the daily record and all related player/community
    // state together. No daily roll can be consumed while these writes are pending.
    await txn.hSet(KEYS.userStats(userId), {
      totalRolls: String(nextStats.totalRolls),
      lifetimeEp: String(nextStats.lifetimeEp),
      highestEp: String(nextStats.highestEp),
      bestRollValue: nextStats.bestRollValue !== null ? String(nextStats.bestRollValue) : '',
      bestRarityId: nextStats.bestRarityId ?? '',
      currentStreak: String(nextStats.currentStreak),
      longestStreak: String(nextStats.longestStreak),
      lastRollDate: clock.utcDate,
      mythicCount: String(nextStats.mythicCount),
      totalBadgesDiscovered: String(nextStats.totalBadgesDiscovered),
      rarestBadgeId: nextStats.rarestBadgeId ?? '',
    });
    await txn.set(KEYS.userHistory(userId), JSON.stringify(nextHistory));
    if (Object.keys(updatedEntries).length > 0) {
      await txn.hSet(KEYS.userCollection(userId), updatedEntries);
    }
    await txn.hSet(KEYS.userMeta(userId), { username });

    await txn.zAdd(lbEpKey, { member: userId, score: evaluated.totalEp });
    await txn.zAdd(lbRarestKey, { member: userId, score: rarestScore });
    await txn.zAdd(lbBadgesKey, { member: userId, score: record.badgeIds.length });
    await txn.zAdd(lbNewDiscKey, { member: userId, score: newlyDiscovered.length });
    await txn.hSet(dailyPlayersKey, { [userId]: '1' });
    await txn.hIncrBy(dailyCountersKey, 'totalRolls', 1);
    await txn.hIncrBy(dailyTiersKey, evaluated.rarity.id, 1);

    if (evaluated.matchedBadges.length > 0) {
      for (const match of evaluated.matchedBadges) {
        await txn.zIncrBy(dailyBadgeFreqKey, match.badge.id, 1);
        await txn.zAdd(dailyBadgeRarityKey, {
          member: match.badge.id,
          score: Math.round(1_000_000_000 / match.badge.matchCount),
        });
      }
      for (const [category, count] of Object.entries(categoryCounts)) {
        await txn.hIncrBy(dailyGoalCatKey, category, count);
      }
      await txn.expire(dailyBadgeFreqKey, dailyTtlSeconds);
      await txn.expire(dailyBadgeRarityKey, dailyTtlSeconds);
      await txn.expire(dailyGoalCatKey, dailyTtlSeconds);
    }

    await txn.expire(lbEpKey, dailyTtlSeconds);
    await txn.expire(lbRarestKey, dailyTtlSeconds);
    await txn.expire(lbBadgesKey, dailyTtlSeconds);
    await txn.expire(lbNewDiscKey, dailyTtlSeconds);
    await txn.expire(dailyPlayersKey, dailyTtlSeconds);
    await txn.expire(dailyCountersKey, dailyTtlSeconds);
    await txn.expire(dailyTiersKey, dailyTtlSeconds);

    if (evaluated.totalEp > (Number.isFinite(previousTopEp) ? previousTopEp : -1)) {
      await txn.hSet(topResultKey, {
        value: String(evaluated.value),
        formatted: evaluated.formatted,
        ep: String(evaluated.totalEp),
        rarityId: evaluated.rarity.id,
        username,
      });
      await txn.expire(topResultKey, dailyTtlSeconds);
    }

    await txn.set(dailyRollKey, JSON.stringify(record), { expiration: dailyTtlDate });
    await txn.set(dailyLockKey, 'committed:' + rollId, { expiration: dailyTtlDate });
    await txn.del(commitLockKey);

    const execResult = await txn.exec();
    transactionClosed = true;

    if (!execResult || execResult.length === 0) {
      const winner = await getTodayRoll(userId, clock.utcDate);
      return winner
        ? { status: 'already_rolled', existing: winner }
        : { status: 'in_progress' };
    }

    return {
      status: 'committed',
      record,
      stats: nextStats,
      newlyDiscovered,
      isNewHighestEp,
    };
  } catch (error) {
    if (txn && !transactionClosed) {
      try {
        if (multiStarted) await txn.discard();
        else await txn.unwatch();
      } catch {
        // EXEC or a transport failure may already have closed the transaction.
      }
    }

    // If EXEC reached Redis but its response was lost, recognize our own
    // committed record rather than telling the client that the roll was unused.
    try {
      const persisted = await getTodayRoll(userId, clock.utcDate);
      if (persisted?.rollId === rollId) {
        const repairedStats = await getUserStats(
          userId,
          clock.utcDate,
          clock.yesterdayUtcDate
        );
        return {
          status: 'committed',
          record: persisted,
          stats: repairedStats,
          newlyDiscovered: persisted.newlyDiscoveredBadgeIds,
          isNewHighestEp: evaluated.totalEp >= repairedStats.highestEp,
        };
      }
    } catch {
      // Preserve the original error if Redis is still unavailable.
    }

    await releaseCommitLock();
    throw error;
  } finally {
    if (transactionClosed) {
      await releaseCommitLock();
    }
  }
}

export async function getDailyLeaderboard(
  utcDate: UtcDateString,
  metric: LeaderboardMetric,
  currentUserId?: string,
  limit = 20
): Promise<{ entries: LeaderboardEntry[]; currentUserEntry: LeaderboardEntry | null }> {
  const key = KEYS.lb(utcDate, metric);
  const safeLimit = Math.max(1, limit);
  const top = await redis.zRange(key, 0, safeLimit - 1, { by: 'rank', reverse: true });

  const entries: LeaderboardEntry[] = await Promise.all(
    top.map(async (item, idx) => {
      const [meta, roll] = await Promise.all([
        redis.hGetAll(KEYS.userMeta(item.member)),
        getTodayRoll(item.member, utcDate),
      ]);
      return {
        rank: idx + 1,
        userId: item.member,
        username: meta.username || 'Redditor',
        value: item.score,
        formattedNumber: roll?.formatted,
        rarityId: roll?.rarityId,
        isCurrentUser: Boolean(currentUserId && item.member === currentUserId),
      };
    })
  );

  let currentUserEntry: LeaderboardEntry | null =
    entries.find((e) => e.isCurrentUser) ?? null;

  if (!currentUserEntry && currentUserId) {
    const score = await redis.zScore(key, currentUserId);
    if (score !== undefined && score !== null) {
      const all = await redis.zRange(key, 0, 999, { by: 'rank', reverse: true });
      const idx = all.findIndex((x) => x.member === currentUserId);
      const [meta, roll] = await Promise.all([
        redis.hGetAll(KEYS.userMeta(currentUserId)),
        getTodayRoll(currentUserId, utcDate),
      ]);
      currentUserEntry = {
        rank: idx >= 0 ? idx + 1 : all.length + 1,
        userId: currentUserId,
        username: meta.username || 'You',
        value: score,
        formattedNumber: roll?.formatted,
        rarityId: roll?.rarityId,
        isCurrentUser: true,
      };
    }
  }

  return { entries, currentUserEntry };
}

export async function getCommunityOverview(utcDate: UtcDateString): Promise<CommunityOverview> {
  const [playersMap, counters, tiersMap, freqTop, rarestTop, topResultRaw, goalCatsMap] =
    await Promise.all([
      redis.hGetAll(KEYS.dailyPlayers(utcDate)),
      redis.hGetAll(KEYS.dailyCounters(utcDate)),
      redis.hGetAll(KEYS.dailyTiers(utcDate)),
      redis.zRange(KEYS.dailyBadgeFreq(utcDate), 0, 4, { by: 'rank', reverse: true }),
      redis.zRange(KEYS.dailyBadgeRarity(utcDate), 0, 0, { by: 'rank', reverse: true }),
      redis.hGetAll(KEYS.dailyTopResult(utcDate)),
      redis.hGetAll(KEYS.dailyGoalCategories(utcDate)),
    ]);

  const tierDistribution: Record<RarityTierId, number> = {
    trash: Number(tiersMap.trash ?? '0'),
    common: Number(tiersMap.common ?? '0'),
    uncommon: Number(tiersMap.uncommon ?? '0'),
    rare: Number(tiersMap.rare ?? '0'),
    epic: Number(tiersMap.epic ?? '0'),
    anomaly: Number(tiersMap.anomaly ?? '0'),
    mythic: Number(tiersMap.mythic ?? '0'),
  };

  const mostFrequentBadges = freqTop
    .map((item) => {
      const badge = getBadgeById(item.member);
      return badge ? { badgeId: badge.id, name: badge.name, count: item.score } : null;
    })
    .filter((x): x is { badgeId: string; name: string; count: number } => x !== null);

  let rarestBadge: CommunityOverview['rarestBadge'] = null;
  const topRarest = rarestTop[0];
  if (topRarest) {
    const b = getBadgeById(topRarest.member);
    if (b) {
      rarestBadge = {
        badgeId: b.id,
        name: b.name,
        rarity: b.rarity,
        probability: b.probability,
      };
    }
  }

  const highestResult =
    topResultRaw && topResultRaw.value !== undefined && topResultRaw.value !== ''
      ? {
          value: Number(topResultRaw.value),
          formatted: topResultRaw.formatted ?? topResultRaw.value,
          ep: Number(topResultRaw.ep ?? '0'),
          rarityId: (topResultRaw.rarityId as RarityTierId) || 'trash',
          username: topResultRaw.username || 'Redditor',
        }
      : null;

  const unlockedCategories = Object.keys(goalCatsMap).filter((c): c is BadgeCategory =>
    ALL_CATEGORIES.includes(c as BadgeCategory)
  );

  return {
    utcDate,
    totalPlayers: Object.keys(playersMap).length,
    totalRolls: Number(counters.totalRolls ?? '0'),
    highestResult,
    rarestBadge,
    mostFrequentBadges,
    tierDistribution,
    collectiveGoal: {
      unlockedCategories,
      targetCategories: ALL_CATEGORIES.length,
      completed: unlockedCategories.length >= ALL_CATEGORIES.length,
    },
  };
}

export async function markDailyRollShared(
  userId: string,
  utcDate: UtcDateString
): Promise<boolean> {
  const clock = getUtcDayWindow();
  const ttlDate = new Date(Date.now() + (clock.secondsUntilReset + 86_400) * 1000);
  const key = KEYS.shareLock(userId, utcDate);
  const token = `shared:${generateRollId()}`;
  await redis.set(key, token, { nx: true, expiration: ttlDate });
  const check = await redis.get(key);
  if (check !== token) return false;

  const roll = await getTodayRoll(userId, utcDate);
  if (roll) {
    roll.shared = true;
    await redis.set(KEYS.dailyRoll(userId, utcDate), JSON.stringify(roll), {
      expiration: ttlDate,
    });
  }
  return true;
}

export async function unmarkDailyRollShared(
  userId: string,
  utcDate: UtcDateString
): Promise<void> {
  const clock = getUtcDayWindow();
  const ttlDate = new Date(Date.now() + (clock.secondsUntilReset + 86_400) * 1000);
  await redis.del(KEYS.shareLock(userId, utcDate));
  const roll = await getTodayRoll(userId, utcDate);
  if (roll && roll.shared) {
    roll.shared = false;
    await redis.set(KEYS.dailyRoll(userId, utcDate), JSON.stringify(roll), {
      expiration: ttlDate,
    });
  }
}
