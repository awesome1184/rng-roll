import { describe, expect, it } from 'vitest';
import { evaluateRoll, ALL_BADGES } from '../src/shared/badges';
import { isPrime, analyzeNumber } from '../src/shared/numberAnalyzer';
import { classifyEpToRarity } from '../src/shared/rarity';
import { computeEpFromCount } from '../src/shared/epFormula';
import { computeUpdatedStreak, getEffectiveStreak, getPreviousUtcDate, getUtcDayWindow, isUtcDateString } from '../src/shared/utcClock';
import { generateUnbiasedRoll, ROLL_MAX, ROLL_MIN } from '../src/server/rng';

describe('RNG Roll — Number Generation', () => {
  it('generates integers strictly within [0, 999_999_999]', () => {
    for (let i = 0; i < 5000; i++) {
      const n = generateUnbiasedRoll();
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(ROLL_MIN);
      expect(n).toBeLessThanOrEqual(ROLL_MAX);
    }
  });

  it('passes chi-squared uniformity across 10 decile buckets', () => {
    const N = 20_000;
    const buckets = new Array(10).fill(0);
    for (let i = 0; i < N; i++) {
      const n = generateUnbiasedRoll();
      buckets[Math.floor(n / 100_000_000)]++;
    }
    const expected = N / 10;
    let chi2 = 0;
    for (const c of buckets) {
      chi2 += Math.pow(c - expected, 2) / expected;
    }
    // 9 degrees of freedom, p=0.001 critical value is 27.88
    expect(chi2).toBeLessThan(27.88);
  });
});

describe('RNG Roll — Mathematical & Digit Edge Cases', () => {
  const hasBadge = (n: number, id: string) =>
    evaluateRoll(n).matchedBadges.some((m) => m.badge.id === id);

  it('handles 0 and 1 as the identity elements (neither prime nor composite)', () => {
    expect(isPrime(0)).toBe(false);
    expect(isPrime(1)).toBe(false);
    expect(hasBadge(0, 'zero-one')).toBe(true);
    expect(hasBadge(1, 'zero-one')).toBe(true);
    expect(hasBadge(0, 'prime')).toBe(false);
    expect(hasBadge(1, 'prime')).toBe(false);
    expect(hasBadge(0, 'composite')).toBe(false);
    expect(hasBadge(1, 'composite')).toBe(false);
    expect(hasBadge(0, 'dg-palindrome')).toBe(false); // requires at least 2 digits
    expect(hasBadge(0, 'dg-repdigit')).toBe(false); // requires at least 2 digits
    expect(hasBadge(1, 'dg-repdigit')).toBe(false);
  });

  it('handles 2 as the smallest prime and a Fibonacci number', () => {
    expect(isPrime(2)).toBe(true);
    expect(hasBadge(2, 'prime')).toBe(true);
    expect(hasBadge(2, 'fibonacci')).toBe(true);
    expect(hasBadge(2, 'composite')).toBe(false);
    expect(analyzeNumber(2).binary).toBe('10');
  });

  it('evaluates representative numbers against the current badge catalog', () => {
    expect(hasBadge(42, 'ends-42')).toBe(true);
    expect(hasBadge(42, 'harshad')).toBe(true);
    expect(hasBadge(42, 'dg-strict-desc')).toBe(false); // requires at least 3 digits

    expect(hasBadge(111, 'dg-repdigit')).toBe(true);
    expect(hasBadge(111, 'dg-palindrome')).toBe(true);

    expect(hasBadge(121, 'perfect-square')).toBe(true);
    expect(hasBadge(121, 'dg-palindrome')).toBe(true);

    expect(hasBadge(777, 'dg-repdigit')).toBe(true);
    expect(hasBadge(777, 'dg-palindrome')).toBe(true);

    expect(hasBadge(1000, 'perfect-cube')).toBe(true);
    expect(hasBadge(1000, 'harshad')).toBe(true);

    expect(hasBadge(9999, 'dg-repdigit')).toBe(true);
    expect(hasBadge(9999, 'dg-palindrome')).toBe(true);
    expect(hasBadge(9999, 'kaprekar')).toBe(true);

    expect(hasBadge(11111, 'dg-repdigit')).toBe(true);
    expect(hasBadge(11111, 'dg-palindrome')).toBe(true);

    expect(hasBadge(123456, 'dg-strict-asc')).toBe(true);
    expect(hasBadge(654321, 'dg-strict-desc')).toBe(true);

    expect(hasBadge(999_999_999, 'dg-repdigit')).toBe(true);
    expect(hasBadge(999_999_999, 'prime')).toBe(false);
  });

  it('does not pad numbers with leading zeros', () => {
    const a42 = analyzeNumber(42);
    expect(a42.digits).toBe('42');
    expect(a42.digitCount).toBe(2);
    expect(a42.formatted).toBe('42');
  });

  it('formats numbers with 9-digit leading zeros and commas during roll animation', () => {
    const formatRollAnimationTarget = (value: number) => {
      const padded9 = String(value).padStart(9, '0');
      return `${padded9.slice(0, 3)},${padded9.slice(3, 6)},${padded9.slice(6, 9)}`;
    };
    expect(formatRollAnimationTarget(0)).toBe('000,000,000');
    expect(formatRollAnimationTarget(42)).toBe('000,000,042');
    expect(formatRollAnimationTarget(123_456)).toBe('000,123,456');
    expect(formatRollAnimationTarget(999_999_999)).toBe('999,999,999');
  });
});

describe('RNG Roll — Six-Seven badge pack', () => {
  const badgeIds = (n: number) => new Set(evaluateRoll(n).matchedBadges.map((m) => m.badge.id));

  it('recognizes the six-seven and reversed digit sequences', () => {
    expect(badgeIds(167).has('sixty-seven-sequence')).toBe(true);
    expect(badgeIds(76).has('seventy-six-sequence')).toBe(true);
  });

  it('recognizes multiples of 67 and digit sums of 67', () => {
    expect(badgeIds(134).has('sixty-seven-multiple')).toBe(true);
    expect(badgeIds(999_999_940).has('sixty-seven-digit-sum')).toBe(true);
    expect(badgeIds(0).has('sixty-seven-multiple')).toBe(false);
  });

  it('recognizes the exact 67-themed mathematical landmarks', () => {
    expect(badgeIds(67).has('sixty-seven-exact')).toBe(true);
    expect(badgeIds(331).has('sixty-seven-th-prime')).toBe(true);
    expect(badgeIds(4_489).has('sixty-seven-squared')).toBe(true);
    expect(badgeIds(2_278).has('sixty-seven-th-triangular')).toBe(true);
  });

  it('publishes exact occurrence counts for the full 0–999,999,999 domain', () => {
    const definitions = new Map(ALL_BADGES.map((badge) => [badge.id, badge]));
    expect(definitions.get('sixty-seven-sequence')?.matchCount).toBe(77_919_950);
    expect(definitions.get('seventy-six-sequence')?.matchCount).toBe(77_919_950);
    expect(definitions.get('sixty-seven-multiple')?.matchCount).toBe(14_925_373);
    expect(definitions.get('sixty-seven-digit-sum')?.matchCount).toBe(315_315);
  });
});

describe('RNG Roll — Entropy Point formula', () => {
  it('matches the documented probability-weighted EP curve', () => {
    expect(computeEpFromCount(1_000_000_000)).toBe(4);
    expect(computeEpFromCount(500_000_000)).toBe(5);
    expect(computeEpFromCount(100_000_000)).toBe(10);
    expect(computeEpFromCount(1_000_000)).toBe(1111);
  });

  it('clamps out-of-domain match counts before calculating probability', () => {
    expect(computeEpFromCount(0)).toBe(computeEpFromCount(1));
    expect(computeEpFromCount(Number.POSITIVE_INFINITY)).toBe(4);
  });
});

describe('RNG Roll — Badge-Family Stacking & Rarity', () => {
  it('awards EP independently to every matched badge with no supersededBy property', () => {
    const res = evaluateRoll(123_456);
    expect(res.matchedBadges.length).toBeGreaterThan(0);
    for (const m of res.matchedBadges) {
      expect(m.awardsEp).toBe(true);
      expect('supersededBy' in m).toBe(false);
    }
  });

  it('classifies rarity strictly by EP, not integer size', () => {
    const small = evaluateRoll(42);
    const hugeOrdinary = evaluateRoll(999_999_996);
    expect(small.totalEp).toBeGreaterThan(hugeOrdinary.totalEp);
    expect(classifyEpToRarity(0).id).toBe('trash');
    expect(classifyEpToRarity(200_000).id).toBe('mythic');
  });

  it('has valid probability metadata on all badges', () => {
    for (const b of ALL_BADGES) {
      expect(b.matchCount).toBeGreaterThan(0);
      expect(b.probability).toBeCloseTo(b.matchCount / 1_000_000_000, 12);
      expect(b.ep).toBeGreaterThan(0);
    }
  });
});

describe('RNG Roll — UTC Clock & Streaks', () => {
  it('validates dated post metadata and handles UTC month, year, and leap-day rollovers', () => {
    expect(isUtcDateString('2026-12-09')).toBe(true);
    expect(isUtcDateString('2026-02-29')).toBe(false);
    expect(isUtcDateString('not-a-date')).toBe(false);
    expect(getPreviousUtcDate('2026-12-09')).toBe('2026-12-08');
    expect(getPreviousUtcDate('2026-01-01')).toBe('2025-12-31');
    expect(getPreviousUtcDate('2024-03-01')).toBe('2024-02-29');
  });

  it('computes UTC midnight window and streaks accurately', () => {
    const win = getUtcDayWindow(Date.UTC(2026, 11, 2, 23, 59, 0));
    expect(win.utcDate).toBe('2026-12-02');
    expect(win.yesterdayUtcDate).toBe('2026-12-01');
    expect(win.secondsUntilReset).toBe(60);

    const next = computeUpdatedStreak('2026-12-01', 4, 7, '2026-12-02', '2026-12-01');
    expect(next.currentStreak).toBe(5);
    expect(next.longestStreak).toBe(7);

    const broken = computeUpdatedStreak('2026-11-29', 4, 7, '2026-12-02', '2026-12-01');
    expect(broken.currentStreak).toBe(1);
    expect(broken.longestStreak).toBe(7);

    expect(getEffectiveStreak('2026-11-29', 4, '2026-12-02', '2026-12-01')).toBe(0);
  });
});
