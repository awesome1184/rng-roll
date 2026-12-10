import express from 'express';
import { createServer, context, getServerPort, reddit, redis } from '@devvit/web/server';
import { evaluateRoll, ALL_BADGES } from '../shared/badges';
import { getPreviousUtcDate, getUtcDayWindow, isUtcDateString } from '../shared/utcClock';
import { generateRollId, generateUnbiasedRoll } from './rng';
import {
  cacheUserMeta,
  commitOfficialRoll,
  getCommunityOverview,
  getDailyLeaderboard,
  getTodayRoll,
  getUserCollection,
  getUserStats,
  markDailyRollShared,
  unmarkDailyRollShared,
} from './redisStore';
import { LeaderboardMetric } from '../shared/types';
import { getRarityTierById } from '../shared/rarity';

const app = express();
app.use(express.json());

async function resolveIdentity(): Promise<{
  userId: string;
  username: string;
  authenticated: boolean;
}> {
  const userId = context.userId;
  if (!userId) {
    return { userId: '', username: 'Guest', authenticated: false };
  }
  try {
    const username = (await reddit.getCurrentUsername()) || 'Redditor';
    return { userId, username, authenticated: true };
  } catch {
    return { userId, username: 'Redditor', authenticated: true };
  }
}

function getPostDayWindow(nowMs = Date.now()) {
  const liveClock = getUtcDayWindow(nowMs);
  const rawPostDate = context.postData?.utcDate;
  const postUtcDate = isUtcDateString(rawPostDate) ? rawPostDate : liveClock.utcDate;
  const postClock = getUtcDayWindow(Date.parse(`${postUtcDate}T12:00:00.000Z`));

  return {
    ...liveClock,
    utcDate: postUtcDate,
    yesterdayUtcDate: postClock.yesterdayUtcDate,
    isHistorical: postUtcDate !== liveClock.utcDate,
  };
}

app.get('/api/init', async (_req, res) => {
  try {
    const identity = await resolveIdentity();
    const clock = getPostDayWindow();

    if (!identity.authenticated) {
      res.json({
        ok: true,
        user: identity,
        clock,
        hasRolledToday: false,
        todayRoll: null,
        evaluatedTodayRoll: null,
        stats: {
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
        },
        discoveredBadgeIds: [],
      });
      return;
    }

    await cacheUserMeta(identity.userId, identity.username);
    const [todayRoll, stats, collection] = await Promise.all([
      getTodayRoll(identity.userId, clock.utcDate),
      getUserStats(identity.userId, clock.utcDate, clock.yesterdayUtcDate),
      getUserCollection(identity.userId),
    ]);

    const evaluatedTodayRoll = todayRoll ? evaluateRoll(todayRoll.value) : null;

    res.json({
      ok: true,
      user: identity,
      clock,
      hasRolledToday: Boolean(todayRoll),
      todayRoll,
      evaluatedTodayRoll,
      stats,
      discoveredBadgeIds: Object.keys(collection),
    });
    return;
  } catch (err) {
    console.error('GET /api/init error:', err);
    res.status(503).json({
      ok: false,
      error: { code: 'PERSISTENCE_FAILED', message: 'Could not load game state. Please retry.' },
    });
    return;
  }
});

app.post('/api/roll', async (_req, res) => {
  try {
    const identity = await resolveIdentity();
    if (!identity.authenticated) {
      res.status(401).json({
        ok: false,
        error: { code: 'UNAUTHORIZED', message: 'Sign in to Reddit to record your official daily roll.' },
      });
      return;
    }

    const nowMs = Date.now();
    const liveClock = getUtcDayWindow(nowMs);
    const postClock = getPostDayWindow(nowMs);
    if (postClock.isHistorical) {
      res.status(409).json({
        ok: false,
        error: {
          code: 'DAILY_POST_ARCHIVED',
          message: 'This daily post is read-only. Open the current Daily Roll post to make today’s roll.',
        },
      });
      return;
    }
    const clock = liveClock;
    const rollValue = generateUnbiasedRoll();
    const rollId = generateRollId();
    const evaluated = evaluateRoll(rollValue);

    const outcome = await commitOfficialRoll(
      identity.userId,
      identity.username,
      rollId,
      evaluated,
      nowMs
    );

    if (outcome.status === 'already_rolled') {
      res.status(409).json({
        ok: false,
        error: {
          code: 'DAILY_ROLL_ALREADY_USED',
          message: 'You have already used your official roll for today.',
          existingRoll: outcome.existing,
          evaluatedExisting: evaluateRoll(outcome.existing.value),
          nextResetAt: clock.nextResetAt,
        },
      });
      return;
    }

    if (outcome.status === 'in_progress') {
      res.status(409).json({
        ok: false,
        error: {
          code: 'ROLL_IN_PROGRESS',
          message: 'Your daily roll is currently being processed.',
          retryAfterSeconds: 1,
        },
      });
      return;
    }

    res.json({
      ok: true,
      roll: outcome.record,
      evaluated,
      stats: outcome.stats,
      newlyDiscoveredBadgeIds: outcome.newlyDiscovered,
      isNewHighestEp: outcome.isNewHighestEp,
      clock: {
        utcDate: clock.utcDate,
        nextResetAt: clock.nextResetAt,
      },
    });
    return;
  } catch (err) {
    console.error('POST /api/roll error:', err);
    res.status(503).json({
      ok: false,
      error: {
        code: 'PERSISTENCE_FAILED',
        message: 'Temporary storage error. Your daily roll was not consumed; please try again.',
      },
    });
    return;
  }
});


app.get('/api/collection', async (_req, res) => {
  try {
    const identity = await resolveIdentity();
    const discoveries = identity.authenticated
      ? await getUserCollection(identity.userId)
      : {};

    res.json({
      ok: true,
      badges: ALL_BADGES,
      discoveries,
      discoveredCount: Object.keys(discoveries).length,
      totalCount: ALL_BADGES.length,
    });
    return;
  } catch (err) {
    console.error('GET /api/collection error:', err);
    res.status(503).json({
      ok: false,
      error: { code: 'PERSISTENCE_FAILED', message: 'Failed to load badge collection.' },
    });
    return;
  }
});

app.get('/api/stats', async (_req, res) => {
  try {
    const identity = await resolveIdentity();
    if (!identity.authenticated) {
      res.status(401).json({
        ok: false,
        error: { code: 'UNAUTHORIZED', message: 'Sign in to view player statistics.' },
      });
      return;
    }
    const clock = getPostDayWindow();
    const stats = await getUserStats(identity.userId, clock.utcDate, clock.yesterdayUtcDate);
    res.json({ ok: true, stats });
    return;
  } catch (err) {
    console.error('GET /api/stats error:', err);
    res.status(503).json({
      ok: false,
      error: { code: 'PERSISTENCE_FAILED', message: 'Failed to load player stats.' },
    });
    return;
  }
});

app.get('/api/leaderboard', async (req, res) => {
  try {
    const identity = await resolveIdentity();
    const clock = getPostDayWindow();
    const rawMetric = String(req.query.metric || 'ep');
    const metric: LeaderboardMetric = (['ep', 'rarest', 'badges', 'new_disc'] as const).includes(
      rawMetric as LeaderboardMetric
    )
      ? (rawMetric as LeaderboardMetric)
      : 'ep';

    const data = await getDailyLeaderboard(clock.utcDate, metric, identity.userId, 20);
    res.json({
      ok: true,
      metric,
      utcDate: clock.utcDate,
      entries: data.entries,
      currentUserEntry: data.currentUserEntry,
    });
    return;
  } catch (err) {
    console.error('GET /api/leaderboard error:', err);
    res.status(503).json({
      ok: false,
      error: { code: 'PERSISTENCE_FAILED', message: 'Failed to load leaderboard.' },
    });
    return;
  }
});

app.get('/api/community', async (_req, res) => {
  try {
    const clock = getPostDayWindow();
    const overview = await getCommunityOverview(clock.utcDate);
    res.json({ ok: true, overview });
    return;
  } catch (err) {
    console.error('GET /api/community error:', err);
    res.status(503).json({
      ok: false,
      error: { code: 'PERSISTENCE_FAILED', message: 'Failed to load community overview.' },
    });
    return;
  }
});

app.post('/api/share', async (req, res) => {
  try {
    const identity = await resolveIdentity();
    const postId = context.postId;
    if (!identity.authenticated || !postId) {
      res.status(401).json({
        ok: false,
        error: { code: 'UNAUTHORIZED', message: 'Reddit authentication required to comment.' },
      });
      return;
    }

    const clock = getPostDayWindow();
    const todayRoll = await getTodayRoll(identity.userId, clock.utcDate);
    if (!todayRoll) {
      res.status(400).json({
        ok: false,
        error: { code: 'NO_DAILY_ROLL_TO_SHARE', message: 'Complete your daily roll before sharing.' },
      });
      return;
    }

    const evaluated = evaluateRoll(todayRoll.value);
    const tier = getRarityTierById(todayRoll.rarityId);
    const lb = await getDailyLeaderboard(clock.utcDate, 'ep', identity.userId, 20);
    const rankStr = lb.currentUserEntry ? ` | Daily Rank: #${lb.currentUserEntry.rank}` : '';
    const badgeNames = evaluated.matchedBadges
      .slice()
      .sort((a, b) => b.epAwarded - a.epAwarded)
      .slice(0, 5)
      .map((m) => m.badge.name)
      .join(', ');
    const body = req.body as { note?: unknown } | undefined;
    const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 140) : '';

    const commentText = [
      `**RNG Roll (${clock.utcDate} UTC)**`,
      `* **Number:** \`${todayRoll.formatted}\` | **EP:** \`${todayRoll.totalEp.toLocaleString('en-US')}\` | **Rarity:** **${tier.label}**${rankStr}`,
      badgeNames ? `* **Badges (${evaluated.matchedBadges.length}):** ${badgeNames}` : `* **Badges:** None`,
      note ? `\n> ${note}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const canShare = await markDailyRollShared(identity.userId, clock.utcDate);
    if (!canShare) {
      res.status(409).json({
        ok: false,
        error: { code: 'ALREADY_SHARED_TODAY', message: 'You already shared today’s roll.' },
      });
      return;
    }

    try {
      const comment = await reddit.submitComment({
        id: postId,
        text: commentText,
        runAs: 'USER',
      });
      res.json({
        ok: true,
        sharedAt: new Date().toISOString(),
        commentId: comment?.id,
        markdown: commentText,
      });
      return;
    } catch (postErr) {
      await unmarkDailyRollShared(identity.userId, clock.utcDate);
      throw postErr;
    }
  } catch (err) {
    console.error('POST /api/share error:', err);
    res.status(502).json({
      ok: false,
      error: { code: 'UPSTREAM_SHARE_FAILED', message: 'Could not post comment to Reddit.' },
    });
    return;
  }
});

app.post('/api/share-post', async (req, res) => {
  try {
    const identity = await resolveIdentity();
    const subredditName = context.subredditName;
    if (!identity.authenticated || !subredditName) {
      res.status(401).json({
        ok: false,
        error: { code: 'UNAUTHORIZED', message: 'Reddit authentication required to create a post.' },
      });
      return;
    }

    const clock = getPostDayWindow();
    const todayRoll = await getTodayRoll(identity.userId, clock.utcDate);
    if (!todayRoll) {
      res.status(400).json({
        ok: false,
        error: { code: 'NO_DAILY_ROLL_TO_SHARE', message: 'Complete your daily roll before sharing.' },
      });
      return;
    }

    const evaluated = evaluateRoll(todayRoll.value);
    const tier = getRarityTierById(todayRoll.rarityId);
    const topBadges = evaluated.matchedBadges
      .slice()
      .sort((a, b) => b.epAwarded - a.epAwarded)
      .slice(0, 5)
      .map((m) => `* **${m.badge.name}** (+${m.epAwarded.toLocaleString('en-US')} EP) — ${m.badge.description}`);
    const body = req.body as { note?: unknown } | undefined;
    const note = typeof body?.note === 'string' ? body.note.trim().slice(0, 140) : '';

    const title = `[${tier.label}] Rolled ${todayRoll.formatted} (${todayRoll.totalEp.toLocaleString('en-US')} EP) — ${clock.utcDate} UTC`;
    const text = [
      `Rolled **${todayRoll.formatted}** on **RNG Roll** (${clock.utcDate} UTC)!`,
      ``,
      `* **Rarity:** ${tier.label}`,
      `* **Total EP:** ${todayRoll.totalEp.toLocaleString('en-US')} EP`,
      `* **Badges Matched:** ${evaluated.matchedBadges.length}`,
      ``,
      ...(topBadges.length ? ['**Top Badges:**', ...topBadges] : ['No badges matched.']),
      ...(note ? ['', `> ${note}`] : []),
    ].join('\n');

    const post = await reddit.submitPost({
      subredditName,
      title,
      text,
      runAs: 'USER',
    });

    res.json({ ok: true, postId: post?.id, title, markdown: text });
    return;
  } catch (err) {
    console.error('POST /api/share-post error:', err);
    res.status(502).json({
      ok: false,
      error: { code: 'UPSTREAM_SHARE_POST_FAILED', message: 'Could not submit post to Reddit.' },
    });
    return;
  }
});

app.post('/api/flair', async (_req, res) => {
  try {
    const identity = await resolveIdentity();
    const subredditName = context.subredditName;
    if (!identity.authenticated || !subredditName) {
      res.status(401).json({
        ok: false,
        error: { code: 'UNAUTHORIZED', message: 'Reddit authentication required.' },
      });
      return;
    }

    const realUsername = await reddit.getCurrentUsername().catch(() => undefined);
    if (!realUsername) {
      res.status(200).json({ ok: false, unavailable: true });
      return;
    }

    const clock = getUtcDayWindow();
    const stats = await getUserStats(identity.userId, clock.utcDate, clock.yesterdayUtcDate);
    let flairText = 'RNG Roller';
    if (stats.mythicCount > 0) flairText = 'Mythic Roller';
    else if (stats.totalBadgesDiscovered >= 30) flairText = 'Grand Archivist';
    else if (stats.totalBadgesDiscovered >= 15) flairText = 'Master Collector';
    else if (stats.currentStreak >= 7) flairText = `${stats.currentStreak}d Streak`;

    await reddit.setUserFlair({
      subredditName,
      username: realUsername,
      text: flairText,
      backgroundColor: '#1E3A8A',
      textColor: 'light',
    });

    res.json({ ok: true, flairText });
    return;
  } catch (err) {
    console.warn('Flair update unavailable:', err);
    res.status(200).json({ ok: false, unavailable: true });
    return;
  }
});

// Internal Devvit Web Menu, Trigger, and Scheduler endpoints
async function createDailyRollPost(
  subredditName: string,
  utcDate: string,
  force = false
): Promise<{ created: boolean; postId?: string; postUrl?: string }> {
  const lockKey = `rng:daily_post_lock:${utcDate}`;
  const idKey = `rng:daily_post_id:${utcDate}`;
  let token: string | null = null;

  if (!force) {
    const existingId = await redis.get(idKey);
    if (existingId) {
      const existingPost = await reddit.getPostById(existingId as `t3_${string}`);
      if (!existingPost.removed) {
        return {
          created: false,
          postId: existingId,
          postUrl: existingPost.url ?? `https://reddit.com/r/${subredditName}/comments/${existingId.replace(/^t3_/, '')}`,
        };
      }
      console.warn(`RNG Roll: cached daily post ${existingId} for ${utcDate} was removed; recreating it.`);
      await redis.del(idKey);
      await redis.del(lockKey);
    }
    token = `post:${generateRollId()}`;
    await redis.set(lockKey, token, { nx: true, expiration: new Date(Date.now() + 30_000) });
    const owner = await redis.get(lockKey);
    if (owner !== token) {
      for (let attempt = 0; attempt < 20; attempt++) {
        const winnerId = await redis.get(idKey);
        if (winnerId) {
          const winnerPost = await reddit.getPostById(winnerId as `t3_${string}`);
          if (!winnerPost.removed) {
            return {
              created: false,
              postId: winnerId,
              postUrl: winnerPost.url ?? `https://reddit.com/r/${subredditName}/comments/${winnerId.replace(/^t3_/, '')}`,
            };
          }
          await redis.del(idKey);
        }
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
      throw new Error(`Daily post lock for ${utcDate} was held, but no live post appeared.`);
    }
  }

  const yesterdayUtcDate = getPreviousUtcDate(utcDate);
  let yesterdayRecordEp = 0;
  try {
    const yesterdayLeaderboard = await getDailyLeaderboard(yesterdayUtcDate, 'ep', undefined, 1);
    const previousBest = yesterdayLeaderboard.entries[0]?.value ?? 0;
    yesterdayRecordEp = Number.isFinite(previousBest) ? Math.max(0, Math.trunc(previousBest)) : 0;
  } catch (recordErr) {
    console.warn('Yesterday’s EP record unavailable; using 0 in daily title:', recordErr);
  }

  const title = `# [Daily Roll] ${utcDate}  —  Can you beat yesterday's record of ${yesterdayRecordEp.toLocaleString('en-US')} EP?`;

  let post: Awaited<ReturnType<typeof reddit.submitCustomPost>>;
  try {
    post = await reddit.submitCustomPost({
      subredditName,
      title,
      entry: 'default',
      postData: {
        utcDate,
        yesterdayUtcDate,
        yesterdayRecordEp,
        heroPrompt: '???,???,???',
        cta: 'ROLL THE DAILY NUMBER',
      },
      textFallback: {
        text: `Official ${utcDate} UTC RNG Roll daily thread (0–999,999,999). Can you beat yesterday's record of ${yesterdayRecordEp.toLocaleString('en-US')} EP? Open on Reddit to roll and discover badges.`,
      },
    });
  } catch (err) {
    if (token) {
      try {
        const current = await redis.get(lockKey);
        if (current === token) {
          await redis.del(lockKey);
        }
      } catch {
        // Best-effort cleanup; 30s TTL will also expire
      }
    }
    throw err;
  }

  if (post?.id) {
    if (token) {
      await redis.set(lockKey, token, { expiration: new Date(Date.now() + 172_800_000) });
    }
    await redis.set(idKey, post.id, { expiration: new Date(Date.now() + 259_200_000) });
    try {
      await reddit.submitComment({
        id: post.id,
        text: [
          `**RNG Roll — ${utcDate} UTC Official Daily Thread**`,
          ``,
          `* Yesterday's top result: **${yesterdayRecordEp.toLocaleString('en-US')} EP**. Can you beat it?`,
          `* Tap **ROLL THE DAILY NUMBER** above to draw your 1 daily integer between \`0\` and \`999,999,999\`.`,
          `* **1,260+ badges** — every matched badge awards full EP.`,
          `* Use **Share to Reddit** after rolling to post your result here!`,
        ].join('\n'),
      });
    } catch (commentErr) {
      console.warn('Initial bot comment skipped:', commentErr);
    }
  }

  const postUrl =
    post?.url ??
    (post?.id
      ? `https://reddit.com/r/${subredditName}/comments/${post.id.replace(/^t3_/, '')}`
      : undefined);

  return { created: true, postId: post?.id, postUrl };
}

app.post('/internal/menu/create-post', async (_req, res) => {
  try {
    const subredditName = context.subredditName;
    if (!subredditName) {
      res.status(400).json({ status: 'error', message: 'Missing subredditName' });
      return;
    }
    const clock = getUtcDayWindow();
    const { postUrl, postId } = await createDailyRollPost(subredditName, clock.utcDate, true);
    res.json({
      navigateTo:
        postUrl ??
        (postId
          ? `https://reddit.com/r/${subredditName}/comments/${postId.replace(/^t3_/, '')}`
          : `https://reddit.com/r/${subredditName}`),
    });
    return;
  } catch (err) {
    console.error('Create post error:', err);
    res.status(500).json({ status: 'error', message: 'Failed to create post' });
    return;
  }
});

app.post('/internal/triggers/app-install', async (_req, res) => {
  try {
    const subredditName = context.subredditName;
    if (!subredditName) throw new Error('Missing subredditName in app-install trigger context.');
    const clock = getUtcDayWindow();
    const result = await createDailyRollPost(subredditName, clock.utcDate, false);
    console.info(`RNG Roll install trigger: ${result.created ? 'created' : 'verified'} ${result.postId ?? 'no post id'} for ${clock.utcDate} in r/${subredditName}`);
    res.json({ ok: true, utcDate: clock.utcDate, ...result });
    return;
  } catch (err) {
    console.error('App install daily post error:', err);
    res.status(500).json({ ok: false });
    return;
  }
});

app.post('/internal/triggers/app-upgrade', async (_req, res) => {
  try {
    const subredditName = context.subredditName;
    if (!subredditName) throw new Error('Missing subredditName in app-upgrade trigger context.');
    const clock = getUtcDayWindow();
    const result = await createDailyRollPost(subredditName, clock.utcDate, false);
    console.info(`RNG Roll upgrade trigger: ${result.created ? 'created' : 'verified'} ${result.postId ?? 'no post id'} for ${clock.utcDate} in r/${subredditName}`);
    res.json({ ok: true, utcDate: clock.utcDate, ...result });
    return;
  } catch (err) {
    console.error('App upgrade daily post error:', err);
    res.status(500).json({ ok: false, message: err instanceof Error ? err.message : String(err) });
    return;
  }
});

app.post('/internal/scheduler/daily-summary', async (_req, res) => {
  try {
    const subredditName = context.subredditName;
    if (!subredditName) throw new Error('Missing subredditName in daily scheduler context.');
    const clock = getUtcDayWindow();

    // Post yesterday's top roll recap if yesterday's daily post exists
    const yesterdayPostId = await redis.get(`rng:daily_post_id:${clock.yesterdayUtcDate}`);
    if (yesterdayPostId?.startsWith('t3_')) {
      try {
        const lb = await getDailyLeaderboard(clock.yesterdayUtcDate, 'ep', undefined, 5);
        if (lb.entries.length > 0) {
          const lines = lb.entries.map(
            (e) => `${e.rank}. **u/${e.username}** — \`${e.formattedNumber ?? e.value}\` (${e.value.toLocaleString('en-US')} EP)`
          );
          await reddit.submitComment({
            id: yesterdayPostId as `t3_${string}`,
            text: [`**${clock.yesterdayUtcDate} UTC Final Top Rolls**`, ``, ...lines].join('\n'),
          });
        }
      } catch (summaryErr) {
        console.warn('Yesterday summary comment skipped:', summaryErr);
      }
    }

    const result = await createDailyRollPost(subredditName, clock.utcDate, false);
    console.info(`RNG Roll scheduler completed: ${result.created ? 'created' : 'verified'} ${result.postId ?? 'no post id'} for ${clock.utcDate} in r/${subredditName}`);
    res.status(200).json({ status: 'ok', utcDate: clock.utcDate, ...result });
    return;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Daily scheduler error:', message);
    res.status(500).json({ status: 'error', message });
    return;
  }
});

const server = createServer(app);
server.listen(getServerPort());
