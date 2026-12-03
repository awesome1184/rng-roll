import { describe, expect, it } from 'vitest';
import { computeEpFromCount, DOMAIN_SIZE } from '../src/shared/epFormula';
import { evaluateRoll } from '../src/shared/badges';

describe('Authoritative independent-badge EP scoring', () => {
  it('matches the implementation formula at representative probability boundaries', () => {
    expect(computeEpFromCount(1)).toBe(4_086_294);
    expect(computeEpFromCount(100_000_000)).toBe(10);
    expect(computeEpFromCount(DOMAIN_SIZE)).toBe(4);
  });

  it('awards every badge its full EP, including same-family overlaps', () => {
    const result = evaluateRoll(123_456);
    const totalFromBadges = result.matchedBadges.reduce(
      (sum, match) => sum + match.badge.ep,
      0
    );

    expect(result.baseEp).toBe(0);
    expect(result.badgeEp).toBe(totalFromBadges);
    expect(result.totalEp).toBe(totalFromBadges);
    expect(result.matchedBadges.length).toBeGreaterThan(1);
    expect(result.matchedBadges.every(
      (match) => match.awardsEp && match.epAwarded === match.badge.ep
    )).toBe(true);
  });
});
