# RNG Roll — Reddit Game of the Day

**One number. A billion possibilities.**

![RNG Roll interactive post preview](assets/rng-roll-post-preview.png)

RNG Roll is a daily mathematical discovery game built natively for Reddit with Devvit Web 0.15.6 and interactive posts. Every day at **00:00 UTC**, each player gets one ranked roll: a cryptographically uniform integer from **0 to 999,999,999**. The game analyzes the number, reveals every matching mathematical or digit-pattern badge, awards Entropy Points (EP), and updates the community leaderboard.

## The rules that matter

- **One official roll per Reddit account per UTC day.** Practice Mode is unlimited and never affects ranked state.
- **Full independent badge awards.** Every matching badge awards its full EP value. Overlapping properties are separate discoveries; there is no family cap, superseding badge, or zero-point overlap rule.
- **One scoring implementation.** Badge values use the formula in `src/shared/epFormula.ts`:
  `EP = round(4 + 0.9 × bits^1.5 + 0.000035 × bits^7.5)`, where `bits = -log2(matchCount / 1,000,000,000)`.
- **Rarity is based on total EP**, never on integer magnitude. The calibration script samples the actual `evaluateRoll()` implementation, including every full-value badge award.
- **Reddit-native posts include a game preview.** The custom post uses a Reddit-hosted share image and a Markdown image in its text fallback, so the game remains recognizable in clients that cannot render the interactive post.

## Game features

- A large catalog of mathematical, number-theory, sequence, and digit-pattern badges.
- Seven rarity tiers: Trash, Common, Uncommon, Rare, Epic, Anomaly, and Mythic.
- Daily EP, rarest-badge, badge-count, and new-discovery leaderboards.
- Player collection, statistics, streaks, and recent roll history.
- Community overview with daily rarity distribution, popular discoveries, and a collective category goal.
- A synthesized Web Audio roll sequence with mute and skip controls.
- Practice Mode for unlimited unranked experimentation.
- Reddit comment sharing and optional achievement flair.

## Architecture

- `src/shared/`: deterministic number analysis, primality and factorization helpers, badge definitions, the authoritative EP formula, and rarity classification.
- `src/server/`: Devvit Web Express server, `crypto.randomInt(0, 1_000_000_000)` generation, Redis daily-roll locks, atomic roll/state/leaderboard persistence, and Reddit post creation.
- `src/client/`: mobile-first React game UI, badge collection, stats, community views, animation, and Web Audio.
- `assets/rng-roll-post-preview.png`: preview image uploaded to Reddit when the first daily post is created.
- `scripts/calibrate.ts`: deterministic sampling through the actual `evaluateRoll()` implementation. It does not maintain a separate approximation of badge scoring.

## Development

```bash
npm install
npm run typecheck
npm run test
npm run build
npm run calibrate
```

Use a larger sample when updating rarity thresholds:

```bash
CALIBRATION_SAMPLES=50000 npm run calibrate -- --write
```

Calibration prints proposed percentile boundaries by default. Add `--write` to update `src/shared/rarity.ts` with the measured thresholds.

Playtest with the Devvit CLI:

```bash
npx devvit playtest
```

Upload after verification:

```bash
npx devvit upload
```

## Reddit post previews

Daily posts are created with the `default` interactive entrypoint. The first daily post uploads the bundled preview image to Reddit media and caches the returned `i.redd.it` URL. That URL is used for both the custom post's `styles.shareImageUrl` and the image embedded in `textFallback`. The preview does not depend on a third-party image host at runtime.

The fallback also explains how to open the interactive post, so clients that cannot render Devvit Web still show a useful game preview and description.
