# RNG Roll — Reddit Game of the Day Hackathon

**One number. A billion possibilities.**  
RNG Roll is a daily mathematical discovery game built natively for Reddit using **Devvit Web (v0.15)** and **Interactive Posts**. Every day at `00:00 UTC`, players roll a cryptographically uniform integer from `0` to `999,999,999`, uncover mathematical and digit-pattern badges, earn Entropy Points (EP), and compete on the daily community leaderboard.

## What Makes RNG Roll Distinct from RNGdle
- **1,000x Larger Number Space (`0–999,999,999`)**: Moves from `10^6` to `10^9` (`1,000,000,000` uniform outcomes), unlocking 9-digit pangrams, 9-digit palindromic primes, large-scale factorizations, and base-2 / base-16 patterns.
- **Probability-weighted EP**: For a badge with probability `p`, let `b = -log2(p)`. Its award is `round(4 + 0.9 × b^1.5 + 0.000035 × b^7.5)`. Every matched badge contributes its full EP independently; related badges are grouped for discovery and presentation, not suppressed from scoring.
- **Empirically Calibrated 7-Tier Rarity**: `Trash → Common → Uncommon → Rare → Epic → Anomaly → Mythic` thresholds are calibrated via `scripts/calibrate.mjs` against the actual EP distribution over `[0, 999,999,999]`, strictly independent of integer magnitude.
- **Native Reddit Integration**: Atomic Redis daily roll enforcement, 4-tab Daily Leaderboards, Community Overview with a Collective Daily Category Goal, one-click Reddit comment sharing, and optional achievement user flair.
- **Number Reveal Audio**: The supplied 12-second recording plays during the normal 12-second number spin. The original synthesized roll sequence is retained as a fallback; digit-lock ticks, badge chimes, rarity fanfares, mute, and skip controls remain separate.

## Architecture
- `src/shared/`: Deterministic Miller-Rabin primality (`[2, 7, 61]` exact for `< 4.75e9`), wheel factorization, 1,149-badge catalog with exact combinatorial/sieve probabilities, related-badge families, and an EP-based rarity classifier.
- `src/server/`: Devvit Web Express server (`@devvit/web/server`), `crypto.randomInt(0, 1_000_000_000)` CSPRNG, atomic `SET ... NX` + `WATCH/MULTI/EXEC` Redis daily lock, leaderboards, and Reddit API routes.
- `src/client/`: Mobile-first dark-mode React UI with `tabular-nums` typography, custom geometric SVG badge icons, bundled number-reveal audio, Web Audio badge/rarity effects, Practice Mode, Collection, Stats, and Community views.

## Commands
```bash
npm install
npm run calibrate   # Re-run empirical EP percentile calibration
npm run test        # Run Vitest unit & math verification suite
npm run build       # Reconstruct bundled reveal audio and build client assets
npm run dev         # Playtest on your Reddit test subreddit via Devvit CLI
```

## Judge Instructions
1. Open the pinned **RNG Roll** Interactive Post in the test subreddit.
2. Press **Roll Daily Number** to experience the animated roll, Web Audio sequence, staggered badge reveals, and rarity classification.
3. Toggle **Practice Mode** (top-right) to test unlimited unranked rolls without affecting your daily lock or streak.
4. Explore **Collection**, **Stats**, and **Community** tabs, and test **Share to Reddit** to post your verified roll summary.


## Six-Seven badges

Eight additional badges recognize the Six-Seven theme:

- **Six-Seven** — the decimal digits contain the consecutive sequence `67`.
- **Seven-Six** — the decimal digits contain the reversed sequence `76`.
- **Sixty-Seven Club** — the roll is a positive multiple of 67.
- **Digit Sum: 67** — the decimal digits sum to 67.
- **Sixty-Seven** — the roll is exactly 67.
- **67th Prime** — the roll is 331, the 67th prime.
- **67 Squared** — the roll is 4,489, equal to 67².
- **67th Triangular** — the roll is 2,278, the 67th triangular number.

## GitHub Actions deployment

A manual workflow is available at **Actions → Deploy RNG Roll to Devvit → Run workflow**. Choose a patch, minor, or major upload bump. The workflow only runs from `main` and only uploads after type-checking, tests, and client/server builds pass. Pushing commits does not automatically deploy a Devvit version.

Before the first run, add a repository Actions secret named `DEVVIT_TOKEN` containing the complete contents of `~/.devvit/token` from a logged-in Devvit CLI session. Run `npx devvit login` locally to create or refresh the token. The workflow exposes that secret to the CLI as `DEVVIT_AUTH_TOKEN`. It runs `devvit upload`, which creates a private uploaded build; it does not submit the app for Reddit review. Use `npx devvit publish` separately when a version is ready for review.


## GitHub Pages static demo

The browser-only demo uses the same badge catalog and `evaluateRoll()` scoring logic as the Devvit game. It saves the demo player's daily roll, badge collection, and lifetime statistics in this browser's local storage. The daily roll resets at 00:00 UTC. Community-wide rankings, Reddit authentication, flair, and posting are intentionally unavailable in this static build; none of the demo data is sent to Reddit.

Deploy manually from **Actions → Deploy RNG Roll to GitHub Pages → Run workflow**. The Pages site is `https://awesome1184.github.io/rng-roll/`. This workflow is separate from the Devvit upload workflow and does not run automatically when code is pushed.
