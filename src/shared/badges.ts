import { PACK_BASE2 } from './badgePacks/pack_base2';
import { PACK_DIG2 } from './badgePacks/pack_dig2';
import { PACK_FREQ2 } from './badgePacks/pack_freq2';
import { PACK_LEGENDS_EXTRA } from './badgePacks/pack_legends2';
import { PACK_MOD2 } from './badgePacks/pack_mod2';
import { PACK_NT2 } from './badgePacks/pack_nt2';
import { PACK_SEQ2 } from './badgePacks/pack_seq2';
import { PACK_EVERYDAY } from './badgePacks/pack_everyday';
import { PACK_67 } from './badgePacks/pack_67';
import { EXTENDED_BADGES } from './badgePacks/extendedBadges';
import { InternalBadgeDef, MATH_AND_THEORY_BADGES } from './badgePacks/mathAndTheory';
import { PATTERNS_AND_LEGENDS_BADGES } from './badgePacks/patternsAndLegends';
import { scoreMatchedBadges } from './epFormula';
import { analyzeNumber } from './numberAnalyzer';
import { classifyEpToRarity } from './rarity';
import { BadgeDefinition, EvaluatedRoll } from './types';

export type { InternalBadgeDef };

// Exclude only exact-concept duplicates and overly-esoteric jargon so ~70%+ of badges are immediately comprehendable
const EXCLUDED_IDS = new Set<string>([
  'droot-1', 'droot-2', 'droot-3', 'droot-4', 'droot-5', 'droot-6', 'droot-7', 'droot-8', 'droot-9',
  'luhn-checksum', 'no-zero-digit', 'no-nine-digit', 'two-pair-digits', 'sphenic-number',
  'aliquot-abundant', 'two-distinct-primes-semi', 'alt-sum-div11', 'dg-no-adj-rep',
  'qr-mod7', 'qnr-mod7', 'qr-mod11', 'qr-mod13', 'cubic-mod7', 'prim-root-7',
  'damm-valid', 'ean13-valid', 'mb-evil', 'mb-odious', 'mb-pernicious', 'mb-b3-bal', 'mb-b36-letters',
  'mult-9', 'ev-div-12', 'ev-div-15', 'ev-div-25', 'ev-div-50', 'ev-div-100', 'mod-111', 'mod-360', 'div-999', 'ends-000', 'mod-1001', 'mod2-4096', 'mod2-65536', 'base2-ends-16-zeros', 'mod2-1048576', 'base2-ends-16-ones', 'nt2-tail-997', 'powerful-number', 'max-prime-factor-le-7', 'max-prime-factor-le-13', 'seq2-landau-sq-plus1', 'prime-emirp-like', 'div-count-prime', 'div-count-4', 'div-count-8', 'freq2-seven-same', 'freq2-eight-same', 'mod6-flank',
  'dig2-sub-2026', 'dig2-ends-7777', 'mb-b16-00', 'popcount-eq-2', 'popcount-eq-3', 'hex-pal', 'hex-all-letters', 'bin-ends-8-1s', 'oct-repdigit', 'b36-pal', 'tb-all-eq', 'dsum-eq-81', 'even-pos-eq-odd-pos', 'has-four-same', 'has-five-same', 'has-six-same', 'asc-4-run', 'echo-trio-edges', 'zigzag-all', 'dig2-triple-trio', 'dig2-bookend4-copy', 'dig2-mirror-9comp-4', 'dig2-pal-8plus', 'ev-alternator', 'ev-hills',
  'has-911-sub', 'has-404-sub', 'has-420-sub', 'has-666-sub', 'has-777-sub', 'has-1337-sub', 'has-808-sub', 'ev-sub-365', 'dig2-sub-1729', 'dig2-sub-6174', 'dig2-sub-1776', 'dig2-sub-1984', 'dig2-sub-1492', 'tb-len-1', 'tb-len-2', 'tb-len-3', 'tb-len-4', 'tb-len-5', 'tb-len-6', 'tb-len-7', 'tb-len-8', 'tb-len-9', 'adj-consec-d', 'full-house-3-2', 'dg-span-9', 'max-prime-gt-sqrt', 'prime-mod4-1', 'prime-mod4-3', 'prime-mod10-7', 'alt-sum-zero', 'ev-clean-zero', 'div-count-2', 'omega-eq-4', 'achilles-number', 'prime-sexy', 'prime-sophie', 'prime-safe', 'popcount-eq-1', 'popcount-eq-8', 'base2-popcount-4', 'bin-pal', 'bin-no-adj-1s', 'bin-no-adj-0s', 'hex-all-digits', 'hex-ends-ff', 'hex-ends-00', 'base2-ascii-3byte', 'all-even-digits', 'all-odd-digits', 'all-prime-digits', 'all-comp-digits', 'all-fib-digits', 'mod-digit-sum-0', 'niven-twice', 'mod-144', 'dig2-ends-1337', 'dig2-ends-0000', 'nt2-all-odd-digits', 'nt2-tail-421', 'base2-ends-12-zeros', 'base2-ends-12-ones', 'ev-ends-00', 'prod-zero', 'prod-nonzero', 'oct-pal', 'base2-b3-pal',
]);

const RAW_BADGES: InternalBadgeDef[] = [
  ...MATH_AND_THEORY_BADGES,
  ...PATTERNS_AND_LEGENDS_BADGES,
  ...EXTENDED_BADGES,
  ...PACK_LEGENDS_EXTRA,
  ...PACK_NT2,
  ...PACK_MOD2,
  ...PACK_DIG2,
  ...PACK_BASE2,
  ...PACK_SEQ2,
  ...PACK_FREQ2,
  ...PACK_EVERYDAY,
  ...PACK_67,
];

const SEEN_IDS = new Set<string>();
const INTERNAL_BADGES: InternalBadgeDef[] = [];
for (const badge of RAW_BADGES) {
  if (!EXCLUDED_IDS.has(badge.id) && !SEEN_IDS.has(badge.id)) {
    SEEN_IDS.add(badge.id);
    INTERNAL_BADGES.push(badge);
  }
}

export const ALL_BADGES: readonly BadgeDefinition[] = INTERNAL_BADGES.map(
  ({ matches: _m, ...publicDef }) => publicDef
);

const BADGE_MAP = new Map<string, BadgeDefinition>(ALL_BADGES.map((b) => [b.id, b]));

export function getBadgeById(id: string): BadgeDefinition | undefined {
  return BADGE_MAP.get(id);
}


function computeTriggerHighlights(id: string, digits: string): number[] {
  const L = digits.length;
  if (L === 0) return [];
  const all = (): number[] => Array.from({ length: L }, (_, i) => i);

  // Everyday RNGdle-style triggers
  if (id.startsWith('ev-one-')) {
    const d = id.slice('ev-one-'.length);
    if (d.length > 0) {
      const idx = digits.indexOf(d);
      if (idx !== -1) return [idx];
    }
  }
  if (id.startsWith('ev-sub-')) {
    const sub = id.slice('ev-sub-'.length);
    if (sub.length > 0) {
      const idx = digits.indexOf(sub);
      if (idx !== -1) return Array.from({ length: sub.length }, (_, k) => idx + k);
    }
  }
  if (id.startsWith('ev-pair-only-')) {
    const d = id.slice('ev-pair-only-'.length);
    const out: number[] = [];
    for (let i = 0; i < L; i++) if (digits[i] === d) out.push(i);
    if (out.length) return out;
  }
  if (id === 'ev-semi-clean' || id === 'ev-clean-zero' || id === 'ev-ends-7') return [L - 1];
  if (id === 'ev-ends-00' || id === 'ev-ends-99') return L >= 2 ? [L - 2, L - 1] : all();
  if (id === 'ev-gap-one' || id === 'ev-gap-two' || id === 'ev-liftoff' || id === 'ev-grounded') {
    return L >= 2 ? [0, L - 1] : [0];
  }
  if (id === 'ev-neighbors') {
    for (let i = 0; i < L - 1; i++) {
      if (Math.abs(digits.charCodeAt(i) - digits.charCodeAt(i + 1)) === 1) return [i, i + 1];
    }
  }
  if (id === 'ev-hopscotch') {
    for (let i = 0; i < L - 2; i++) {
      if (digits[i] === digits[i + 2]) return [i, i + 2];
    }
  }
  if (id === 'ev-pair') {
    for (let i = 0; i < L; i++) {
      const j = digits.indexOf(digits[i], i + 1);
      if (j !== -1) return [i, j];
    }
  }
  if (id.startsWith('ev-starts-')) return [0];
  if (id === 'ev-same-first-two') return L >= 2 ? [0, 1] : [0];
  if (id === 'ev-same-last-two') return L >= 2 ? [L - 2, L - 1] : [L - 1];

  // Substring triggers (e.g. has-420-sub, sub-42, has-666-sub, dig2-sub-4242, etc.)
  const subMatch = id.match(/^(?:has-|sub-|dig2-sub-)(\d+)(?:-sub)?$/);
  if (subMatch) {
    const sub = subMatch[1];
    const idx = digits.indexOf(sub);
    if (idx !== -1) return Array.from({ length: sub.length }, (_, k) => idx + k);
  }

  // Starts-with triggers
  const startMatch = id.match(/^(?:dig2-)?starts-(\d+)$/);
  if (startMatch) {
    return Array.from({ length: Math.min(L, startMatch[1].length) }, (_, k) => k);
  }

  // Ends-with triggers
  const endMatch = id.match(/^(?:dig2-)?ends-(\d+)$/);
  if (endMatch) {
    const len = Math.min(L, endMatch[1].length);
    return Array.from({ length: len }, (_, k) => L - len + k);
  }

  // First & last digit triggers
  if (id.includes('first-eq-last') || id.includes('gap-one') || id.includes('bookend')) {
    return L >= 2 ? [0, L - 1] : [0];
  }
  if (id.startsWith('first-')) return [0];
  if (id.startsWith('last-')) return [L - 1];

  // Repeated digit triggers (has-four-7s, has-5-0s, etc.)
  const repMatch = id.match(/^has-(?:four|five|six|\d+)-(\d)s$/);
  if (repMatch) {
    const ch = repMatch[1];
    const out: number[] = [];
    for (let i = 0; i < L; i++) if (digits[i] === ch) out.push(i);
    if (out.length) return out;
  }

  // Triple/four/five/six of a kind
  if (id.includes('triple-run') || id.includes('four-same') || id.includes('five-same') || id.includes('six-same')) {
    const counts = new Map<string, number[]>();
    for (let i = 0; i < L; i++) {
      const arr = counts.get(digits[i]) || [];
      arr.push(i);
      counts.set(digits[i], arr);
    }
    let best: number[] = [];
    for (const arr of counts.values()) if (arr.length > best.length) best = arr;
    if (best.length) return best;
  }

  // Center digit triggers
  if (id.includes('mid-') && L >= 3 && L % 2 === 1) {
    return [0, Math.floor(L / 2), L - 1];
  }

  return all();
}

export function evaluateRoll(n: number): EvaluatedRoll {
  const analysis = analyzeNumber(n);
  const matching = INTERNAL_BADGES
    .filter((b) => b.matches(n, analysis))
    .map((b) => BADGE_MAP.get(b.id) ?? b);
  const { matchedBadges: rawMatched, badgeEp } = scoreMatchedBadges(matching);
  const matchedBadges = rawMatched.map((m) => ({
    ...m,
    highlightIndices: computeTriggerHighlights(m.badge.id, analysis.digits),
  }));
  const baseEp = 0;
  const totalEp = baseEp + badgeEp;
  const rarity = classifyEpToRarity(totalEp);

  return {
    value: n,
    formatted: analysis.formatted,
    analysis,
    matchedBadges,
    baseEp,
    badgeEp,
    totalEp,
    rarity,
  };
}
