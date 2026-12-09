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
import { evaluateRoll, getBadgeById } from '../shared/badges';
import { computeUpdatedStreak, getEffectiveStreak, getUtcDayWindow } from '../shared/utcClock';
import { generateRollId } from './rng';

const DAILY_STATS_TTL_BUFFER_SECONDS = 172_800; // 48h after UTC midnight so yesterday's summary always has data
const DAILY_ROLL_RETENTION_DAYS = 365;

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
  if (raw) {
    try {
      return JSON.parse(raw) as OfficialRollRecord;
    } catch {
      // Fall through to the compact history archive if the full record is malformed.
    }
  }

  // Older releases retained complete daily records for only 48 hours. Recent history
  // provides enough data to reconstruct a read-only result for those older posts.
  const historyRaw = await redis.get(KEYS.userHistory(userId));
  if (!historyRaw) return null;
  try {
    const history = JSON.parse(historyRaw) as UserStats['recentHistory'];
    if (!Array.isArray(history)) return null;
    const historyEntry = history.find((entry) => entry.utcDate === utcDate);
    if (!historyEntry || !Number.isSafeInteger(historyEntry.value)) return null;

    const evaluated = evaluateRoll(historyEntry.value);
    return {
      rollId: `history:${userId}:${utcDate}`,
      utcDate,
      rolledAt: `${utcDate}T12:00:00.000Z`,
      value: historyEntry.value,
      formatted: historyEntry.formatted || evaluated.formatted,
      totalEp: Number.isFinite(historyEntry.totalEp) ? historyEntry.totalEp : evaluated.totalEp,
      rarityId: historyEntry.rarityId || evaluated.rarity.id,
      badgeIds: evaluated.matchedBadges.map((match) => match.badge.id),
      epAwardingBadgeIds: evaluated.matchedBadges
        .filter((match) => match.awardsEp)
        .map((match) => match.badge.id),
      newlyDiscoveredBadgeIds: [],
      shared: false,
    };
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
 * Acquires the per-user per-UTC-day lock atomically, verifies ownership,
 * and persists the official roll + stats + collection + leaderboards.
 */
export async function commitOfficialRoll(
  userId: string,
  username: string,
  rollId: string,
  evaluated: EvaluatedRoll,
  nowMs = Date.now()
): Promise<AtomicRollOutcome> {
  const clock = getUtcDayWindow(nowMs);
  const lockKey = KEYS.lock(userId, clock.utcDate);
  const pendingToken = `pending:${rollId}`;
  const pendingExp = new Date(nowMs + 15_000);

  await redis.set(lockKey, pendingToken, { nx: true, expiration: pendingExp });
  const currentLock = await redis.get(lockKey);

  if (currentLock !== pendingToken) {
    const existing = await getTodayRoll(userId, clock.utcDate);
    if (existing) {
      return { status: 'already_rolled', existing };
    }
    return { status: 'in_progress' };
  }

  try {
    // Double-check daily roll key in case lock expired right after a prior commit
    const existing = await getTodayRoll(userId, clock.utcDate);
    if (existing) {
      await redis.set(lockKey, `committed:${existing.rollId}`, {
        expiration: new Date(nowMs + (clock.secondsUntilReset + 3600) * 1000),
      });
      return { status: 'already_rolled', existing };
    }

    const prevStats = await getUserStats(userId, clock.utcDate, clock.yesterdayUtcDate);
    const collection = await getUserCollection(userId);
    const nowIso = new Date(nowMs).toISOString();

    const newlyDiscovered: string[] = [];
    const updatedEntries: Record<string, string> = {};

    for (const m of evaluated.matchedBadges) {
      const id = m.badge.id;
      const existingEntry = collection[id];
      if (!existingEntry) {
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
          ...existingEntry,
          count: existingEntry.count + 1,
          lastDiscoveredAt: nowIso,
        };
        collection[id] = entry;
        updatedEntries[id] = JSON.stringify(entry);
      }
    }

    // Determine rarest individual badge discovered lifetime
    let rarestBadgeId = prevStats.rarestBadgeId;
    let rarestProb = rarestBadgeId ? getBadgeById(rarestBadgeId)?.probability ?? 1 : 1;
    for (const m of evaluated.matchedBadges) {
      if (m.badge.probability < rarestProb) {
        rarestProb = m.badge.probability;
        rarestBadgeId = m.badge.id;
      }
    }

    const { currentStreak, longestStreak } = computeUpdatedStreak(
      prevStats.lastRollDate,
      prevStats.currentStreak,
      prevStats.longestStreak,
      clock.utcDate,
      clock.yesterdayUtcDate
    );

    const isNewHighestEp = evaluated.totalEp > prevStats.highestEp;
    const tierOrder = ALL_TIERS;
    const prevBestTierIdx = prevStats.bestRarityId ? tierOrder.indexOf(prevStats.bestRarityId) : -1;
    const currTierIdx = tierOrder.indexOf(evaluated.rarity.id);
    const bestRarityId =
      currTierIdx >= prevBestTierIdx ? evaluated.rarity.id : prevStats.bestRarityId;

    const record: OfficialRollRecord = {
      rollId,
      utcDate: clock.utcDate,
      rolledAt: nowIso,
      value: evaluated.value,
      formatted: evaluated.formatted,
      totalEp: evaluated.totalEp,
      rarityId: evaluated.rarity.id,
      badgeIds: evaluated.matchedBadges.map((m) => m.badge.id),
      epAwardingBadgeIds: evaluated.matchedBadges.filter((m) => m.awardsEp).map((m) => m.badge.id),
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
      currentStreak,
      longestStreak,
      lastRollDate: clock.utcDate,
      mythicCount: prevStats.mythicCount + (evaluated.rarity.id === 'mythic' ? 1 : 0),
      totalBadgesDiscovered: Object.keys(collection).length,
      rarestBadgeId,
      recentHistory: nextHistory,
    };

    const dailyTtlSeconds = clock.secondsUntilReset + DAILY_STATS_TTL_BUFFER_SECONDS;
    const dailyTtlDate = new Date(nowMs + (clock.secondsUntilReset + 86_400) * 1000);
    const rollRetentionDate = new Date(nowMs + DAILY_ROLL_RETENTION_DAYS * 86_400_000);

    // Keep individual roll records available to their dated Reddit posts for one year.
    // Daily aggregate stats and concurrency locks still use the shorter cleanup window.
    const txn = await redis.watch(lockKey);
    await txn.multi();
    await txn.set(KEYS.dailyRoll(userId, clock.utcDate), JSON.stringify(record), {
      expiration: rollRetentionDate,
    });
    await txn.set(lockKey, `committed:${rollId}`, { expiration: dailyTtlDate });
    const execResult = await txn.exec();

    if (!execResult || (Array.isArray(execResult) && execResult.length === 0)) {
      const winner = await getTodayRoll(userId, clock.utcDate);
      if (winner) {
        return { status: 'already_rolled', existing: winner };
      }
      return { status: 'in_progress' };
    }

    // Persist lifetime stats, collection, and leaderboards
    await redis.hSet(KEYS.userStats(userId), {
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
    await redis.set(KEYS.userHistory(userId), JSON.stringify(nextHistory));
    if (Object.keys(updatedEntries).length > 0) {
      await redis.hSet(KEYS.userCollection(userId), updatedEntries);
    }
    await cacheUserMeta(userId, username);

    // Daily Leaderboards & Community Stats
    const rarestScore =
      evaluated.matchedBadges.length > 0
        ? Math.max(...evaluated.matchedBadges.map((m) => Math.round(1_000_000_000 / m.badge.matchCount)))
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
    const dailyTopResultKey = KEYS.dailyTopResult(clock.utcDate);

    await Promise.all([
      redis.zAdd(lbEpKey, { member: userId, score: evaluated.totalEp }),
      redis.zAdd(lbRarestKey, { member: userId, score: rarestScore }),
      redis.zAdd(lbBadgesKey, { member: userId, score: record.badgeIds.length }),
      redis.zAdd(lbNewDiscKey, { member: userId, score: newlyDiscovered.length }),
      redis.hSet(dailyPlayersKey, { [userId]: '1' }),
      redis.hIncrBy(dailyCountersKey, 'totalRolls', 1),
      redis.hIncrBy(dailyTiersKey, evaluated.rarity.id, 1),
    ]);

    await Promise.all([
      redis.expire(lbEpKey, dailyTtlSeconds),
      redis.expire(lbRarestKey, dailyTtlSeconds),
      redis.expire(lbBadgesKey, dailyTtlSeconds),
      redis.expire(lbNewDiscKey, dailyTtlSeconds),
      redis.expire(dailyPlayersKey, dailyTtlSeconds),
      redis.expire(dailyCountersKey, dailyTtlSeconds),
      redis.expire(dailyTiersKey, dailyTtlSeconds),
    ]);

    if (evaluated.matchedBadges.length > 0) {
      await Promise.all(
        evaluated.matchedBadges.flatMap((m) => [
          redis.zIncrBy(dailyBadgeFreqKey, m.badge.id, 1),
          redis.zAdd(dailyBadgeRarityKey, {
            member: m.badge.id,
            score: Math.round(1_000_000_000 / m.badge.matchCount),
          }),
          redis.hIncrBy(dailyGoalCatKey, m.badge.category, 1),
        ])
      );
      await Promise.all([
        redis.expire(dailyBadgeFreqKey, dailyTtlSeconds),
        redis.expire(dailyBadgeRarityKey, dailyTtlSeconds),
        redis.expire(dailyGoalCatKey, dailyTtlSeconds),
      ]);
    }

    const topRaw = await redis.hGetAll(dailyTopResultKey);
    const parsedPrevTop = Number(topRaw.ep ?? '-1');
    const prevTopEp = Number.isFinite(parsedPrevTop) ? parsedPrevTop : -1;
    if (evaluated.totalEp > prevTopEp) {
      await redis.hSet(dailyTopResultKey, {
        value: String(evaluated.value),
        formatted: evaluated.formatted,
        ep: String(evaluated.totalEp),
        rarityId: evaluated.rarity.id,
        username,
      });
      await redis.expire(dailyTopResultKey, dailyTtlSeconds);
    }

    return {
      status: 'committed',
      record,
      stats: nextStats,
      newlyDiscovered,
      isNewHighestEp,
    };
  } catch (err) {
    // Conditional rollback if pending lock is still ours
    try {
      const check = await redis.get(lockKey);
      if (check === pendingToken) {
        await redis.del(lockKey);
      }
    } catch {
      // Best-effort cleanup; 15s TTL will also clear it
    }
    throw err;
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
  const shareLockTtlDate = new Date(Date.now() + (clock.secondsUntilReset + 86_400) * 1000);
  const rollRetentionDate = new Date(Date.now() + DAILY_ROLL_RETENTION_DAYS * 86_400_000);
  const key = KEYS.shareLock(userId, utcDate);
  const token = `shared:${generateRollId()}`;
  await redis.set(key, token, { nx: true, expiration: shareLockTtlDate });
  const check = await redis.get(key);
  if (check !== token) return false;

  const roll = await getTodayRoll(userId, utcDate);
  if (roll) {
    roll.shared = true;
    await redis.set(KEYS.dailyRoll(userId, utcDate), JSON.stringify(roll), {
      expiration: rollRetentionDate,
    });
  }
  return true;
}

export async function unmarkDailyRollShared(
  userId: string,
  utcDate: UtcDateString
): Promise<void> {
  const rollRetentionDate = new Date(Date.now() + DAILY_ROLL_RETENTION_DAYS * 86_400_000);
  await redis.del(KEYS.shareLock(userId, utcDate));
  const roll = await getTodayRoll(userId, utcDate);
  if (roll && roll.shared) {
    roll.shared = false;
    await redis.set(KEYS.dailyRoll(userId, utcDate), JSON.stringify(roll), {
      expiration: rollRetentionDate,
    });
  }
}
