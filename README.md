# RNG Roll — Reddit Game of the Day Hackathon

**One number. A billion possibilities.**  
RNG Roll is a daily mathematical discovery game built natively for Reddit using **Devvit Web (v0.15)** and **Interactive Posts**. Every day at `00:00 UTC`, players roll a cryptographically uniform integer from `0` to `999,999,999`, uncover mathematical and digit-pattern badges, earn Entropy Points (EP), and compete on the daily community leaderboard.

## What Makes RNG Roll Distinct from RNGdle
- **1,000x Larger Number Space (`0–999,999,999`)**: Moves from `10^6` to `10^9` (`1,000,000,000` uniform outcomes), unlocking 9-digit pangrams, 9-digit palindromic primes, large-scale factorizations, and base-2 / base-16 patterns.
- **Information-Theoretic EP Economy**: Replaces linear `100 / P` scoring (which explodes at `10^-9`) with `EP(b) = round(5 + 3.0 * (-log2(p_b))^2.4)` and explicit **Badge-Family Stacking** so overlapping properties display as *Additional Discoveries* (`+0 EP`) without inflating scores.
- **Empirically Calibrated 7-Tier Rarity**: `Trash → Common → Uncommon → Rare → Epic → Anomaly → Mythic` thresholds are calibrated via `scripts/calibrate.mjs` against the actual EP distribution over `[0, 999,999,999]`, strictly independent of integer magnitude.
- **Native Reddit Integration**: Atomic Redis daily roll enforcement, 4-tab Daily Leaderboards, Community Overview with a Collective Daily Category Goal, one-click Reddit comment sharing, and optional achievement user flair.
- **Synthesized Web Audio Engine**: Custom zero-dependency 3-stage Web Audio API synthesizer (ascending crystalline plucks, rhythmic note-block arpeggio, and fifths shimmer) synchronized to the ~16s roll choreography with mute & skip controls.

## Architecture
- `src/shared/`: Deterministic Miller-Rabin primality (`[2, 7, 61]` exact for `< 4.75e9`), wheel factorization, 49-badge catalog with exact combinatorial/sieve probabilities, family stacking, and rarity classifier.
- `src/server/`: Devvit Web Express server (`@devvit/web/server`), `crypto.randomInt(0, 1_000_000_000)` CSPRNG, atomic `SET ... NX` + `WATCH/MULTI/EXEC` Redis daily lock, leaderboards, and Reddit API routes.
- `src/client/`: Mobile-first dark-mode React UI with `tabular-nums` typography, custom geometric SVG badge icons, Web Audio synthesizer, Practice Mode, Collection, Stats, and Community views.

## Commands
```bash
npm install
npm run calibrate   # Re-run empirical EP percentile calibration
npm run test        # Run Vitest unit & math verification suite
npm run build       # Build client (dist/client) & CJS server (dist/server/index.cjs)
npm run dev         # Playtest on your Reddit test subreddit via Devvit CLI
```

## Judge Instructions
1. Open the pinned **RNG Roll** Interactive Post in the test subreddit.
2. Press **Roll Daily Number** to experience the animated roll, Web Audio sequence, staggered badge reveals, and rarity classification.
3. Toggle **Practice Mode** (top-right) to test unlimited unranked rolls without affecting your daily lock or streak.
4. Explore **Collection**, **Stats**, and **Community** tabs, and test **Share to Reddit** to post your verified roll summary.
