import { BadgeDefinition, MatchedBadge, RarityTierId } from './types';

export const DOMAIN_SIZE = 1_000_000_000;

/**
 * Probability-weighted badge award:
 *   p = matchCount / DOMAIN_SIZE
 *   b = -log2(p)
 *   EP = round(4 + 0.9 * b^1.5 + 0.000035 * b^7.5)
 *
 * Each matching badge contributes its full award independently.
 */
export function computeEpFromCount(matchCount: number): number {
  const safe = Number.isNaN(matchCount) ? 1 : matchCount;
  const clamped = Math.max(1, Math.min(DOMAIN_SIZE, safe));
  const p = clamped / DOMAIN_SIZE;
  const bits = -Math.log2(p);
  return Math.round(4 + 0.9 * Math.pow(bits, 1.5) + 0.000035 * Math.pow(bits, 7.5));
}

export function classifyBadgeIntrinsicRarity(matchCount: number): RarityTierId {
  const safe = Number.isNaN(matchCount) ? 1 : matchCount;
  const clamped = Math.max(1, Math.min(DOMAIN_SIZE, safe));
  const p = clamped / DOMAIN_SIZE;
  if (p <= 1e-6) return 'mythic';
  if (p <= 5e-5) return 'anomaly';
  if (p <= 5e-4) return 'epic';
  if (p <= 1e-2) return 'rare';
  if (p <= 0.1) return 'uncommon';
  if (p <= 0.35) return 'common';
  return 'trash';
}

/**
 * Every matching badge awards its full EP independently (no superseding).
 * Sorted ascending by epAwarded (least worth first, most worth last) for reveal order.
 */
export function scoreMatchedBadges(matching: BadgeDefinition[]): {
  matchedBadges: MatchedBadge[];
  badgeEp: number;
} {
  let badgeEp = 0;
  const matchedBadges: MatchedBadge[] = matching.map((badge) => {
    badgeEp += badge.ep;
    return {
      badge,
      awardsEp: true,
      epAwarded: badge.ep,
    };
  });

  matchedBadges.sort((a, b) => {
    if (a.epAwarded !== b.epAwarded) return a.epAwarded - b.epAwarded;
    if (b.badge.matchCount !== a.badge.matchCount) {
      return b.badge.matchCount - a.badge.matchCount;
    }
    return a.badge.id.localeCompare(b.badge.id);
  });

  return { matchedBadges, badgeEp };
}
