import { b, InternalBadgeDef } from './mathAndTheory';

const countsOf = (s: string): number[] => {
  const c = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < s.length; i++) c[s.charCodeAt(i) - 48]++;
  return c;
};

const sortedCountsDesc = (s: string): number[] =>
  countsOf(s)
    .filter((x) => x > 0)
    .sort((x, y) => y - x);

const digitProduct = (s: string): number => {
  let p = 1;
  for (let i = 0; i < s.length; i++) {
    const d = s.charCodeAt(i) - 48;
    if (d === 0) return 0;
    p *= d;
  }
  return p;
};

export const PACK_FREQ2: InternalBadgeDef[] = [
  // ===== 5+ COPIES OF SPECIFIC DIGITS (7) =====
  b('freq2-five-1s', 'Five Ones', 'digits', 890920, 'Contains at least five 1s.', 'Five ones inside.', (_n, a) => countsOf(a.digits)[1] >= 5, 'repdigit'),
  b('freq2-five-2s', 'Five Twos', 'digits', 890920, 'Contains at least five 2s.', 'Five twos inside.', (_n, a) => countsOf(a.digits)[2] >= 5, 'repdigit'),
  b('freq2-five-3s', 'Five Threes', 'digits', 890920, 'Contains at least five 3s.', 'Five threes inside.', (_n, a) => countsOf(a.digits)[3] >= 5, 'repdigit'),
  b('freq2-five-4s', 'Five Fours', 'digits', 890920, 'Contains at least five 4s.', 'Five fours inside.', (_n, a) => countsOf(a.digits)[4] >= 5, 'repdigit'),
  b('freq2-five-5s', 'Five Fives', 'digits', 890920, 'Contains at least five 5s.', 'Five fives inside.', (_n, a) => countsOf(a.digits)[5] >= 5, 'repdigit'),
  b('freq2-five-6s', 'Five Sixes', 'digits', 890920, 'Contains at least five 6s.', 'Five sixes inside.', (_n, a) => countsOf(a.digits)[6] >= 5, 'repdigit'),
  b('freq2-five-8s', 'Five Eights', 'digits', 890920, 'Contains at least five 8s.', 'Five eights inside.', (_n, a) => countsOf(a.digits)[8] >= 5, 'repdigit'),

  // ===== 6+ COPIES OF SPECIFIC DIGITS (6) =====
  b('freq2-six-2s', 'Six Twos', 'digits', 64234, 'Contains at least six 2s.', 'Six twos inside.', (_n, a) => countsOf(a.digits)[2] >= 6, 'repdigit'),
  b('freq2-six-3s', 'Six Threes', 'digits', 64234, 'Contains at least six 3s.', 'Six threes inside.', (_n, a) => countsOf(a.digits)[3] >= 6, 'repdigit'),
  b('freq2-six-4s', 'Six Fours', 'digits', 64234, 'Contains at least six 4s.', 'Six fours inside.', (_n, a) => countsOf(a.digits)[4] >= 6, 'repdigit'),
  b('freq2-six-5s', 'Six Fives', 'digits', 64234, 'Contains at least six 5s.', 'Six fives inside.', (_n, a) => countsOf(a.digits)[5] >= 6, 'repdigit'),
  b('freq2-six-6s', 'Six Sixes', 'digits', 64234, 'Contains at least six 6s.', 'Six sixes inside.', (_n, a) => countsOf(a.digits)[6] >= 6, 'repdigit'),
  b('freq2-six-8s', 'Six Eights', 'digits', 64234, 'Contains at least six 8s.', 'Six eights inside.', (_n, a) => countsOf(a.digits)[8] >= 6, 'repdigit'),

  // ===== 7+ & 8+ OF A KIND (5) =====
  b('freq2-seven-same', 'Seven of a Kind', 'digits', 27648, 'At least one digit appears 7+ times.', 'Seven matching digits anywhere.', (_n, a) => Math.max(...countsOf(a.digits)) >= 7, 'repdigit'),
  b('freq2-eight-same', 'Eight of a Kind', 'digits', 747, 'At least one digit appears 8+ times.', 'Eight matching digits anywhere.', (_n, a) => Math.max(...countsOf(a.digits)) >= 8, 'repdigit'),
  b('freq2-seven-7s', 'Hepta-Sevens', 'digits', 2998, 'Contains at least seven 7s.', 'Seven lucky sevens.', (_n, a) => countsOf(a.digits)[7] >= 7, 'repdigit'),
  b('freq2-seven-0s', 'Hepta-Zeros', 'digits', 666, 'Contains at least seven 0s.', 'Seven zeros inside.', (_n, a) => countsOf(a.digits)[0] >= 7, 'repdigit'),
  b('freq2-seven-9s', 'Hepta-Nines', 'digits', 2998, 'Contains at least seven 9s.', 'Seven nines inside.', (_n, a) => countsOf(a.digits)[9] >= 7, 'repdigit'),

  // ===== RARE POKER HAND SIGNATURES (9) =====
  b('freq2-triple-triple', 'Triple-Triple Hand', 'digits', 181440, 'Three distinct digits each appear 3 times (3+3+3).', 'Three triplets fill all nine slots.', (_n, a) => {
    const s = sortedCountsDesc(a.digits);
    return s.length === 3 && s[0] === 3 && s[1] === 3 && s[2] === 3;
  }, 'digitsum'),
  b('freq2-five-plus-triple', 'Five-Plus-Triple Hand', 'digits', 348138, 'One digit appears ≥ 5 times and another ≥ 3 times.', 'Five of a kind plus a triplet.', (_n, a) => {
    const s = sortedCountsDesc(a.digits);
    return s.length >= 2 && s[0] >= 5 && s[1] >= 3;
  }, 'digitsum'),
  b('freq2-five-plus-quad', 'Five-Plus-Quad Hand', 'digits', 10206, 'One digit appears 5 times and another 4 times (5+4).', 'Five of one, four of another.', (_n, a) => {
    const s = sortedCountsDesc(a.digits);
    return s.length === 2 && s[0] === 5 && s[1] === 4;
  }, 'digitsum'),
  b('freq2-six-plus-pair', 'Six-Plus-Pair Hand', 'digits', 175284, 'One digit appears ≥ 6 times and another ≥ 2 times.', 'Six of a kind plus a pair.', (_n, a) => {
    const s = sortedCountsDesc(a.digits);
    return s.length >= 2 && s[0] >= 6 && s[1] >= 2;
  }, 'digitsum'),
  b('freq2-six-plus-triple', 'Six-Plus-Triple Hand', 'digits', 6804, 'One digit appears 6 times and another 3 times (6+3).', 'Six of one, three of another.', (_n, a) => {
    const s = sortedCountsDesc(a.digits);
    return s.length === 2 && s[0] === 6 && s[1] === 3;
  }, 'digitsum'),
  b('freq2-seven-plus-pair', 'Seven-Plus-Pair Hand', 'digits', 2916, 'One digit appears 7 times and another 2 times (7+2).', 'Seven of one, two of another.', (_n, a) => {
    const s = sortedCountsDesc(a.digits);
    return s.length === 2 && s[0] === 7 && s[1] === 2;
  }, 'digitsum'),
  b('freq2-quad-quad', 'Double-Quad Hand', 'digits', 206955, 'Two distinct digits each appear 4 times (4+4).', 'Two separate four-of-a-kinds.', (_n, a) => {
    const s = sortedCountsDesc(a.digits);
    return s.length >= 2 && s[0] === 4 && s[1] === 4;
  }, 'digitsum'),
  b('freq2-exact-4-3-2', 'Poker Trio (4+3+2)', 'digits', 816480, 'Nine-digit hand with exact counts 4, 3, and 2.', 'Quad, triple, and pair in nine digits.', (_n, a) => {
    const s = sortedCountsDesc(a.digits);
    return s.length === 3 && s[0] === 4 && s[1] === 3 && s[2] === 2;
  }, 'digitsum'),
  b('freq2-five-two-pair', 'Five-Plus-Two-Pair', 'digits', 244944, 'One digit appears 5 times and two others appear 2 times each (5+2+2).', 'Five of a kind plus two pairs.', (_n, a) => {
    const s = sortedCountsDesc(a.digits);
    return s.length === 3 && s[0] === 5 && s[1] === 2 && s[2] === 2;
  }, 'digitsum'),

  // ===== DUAL- & TRI-DIGIT PALETTES (11) =====
  b('freq2-distinct-eq-2', 'Duo-Digit Palette', 'digits', 40662, 'Uses exactly 2 distinct digits.', 'Only two unique symbols.', (_n, a) => a.distinctDigits === 2, 'digitsum'),
  b('freq2-only-17', 'One-Seven Duet', 'digits', 1022, 'Every digit is 1 or 7.', 'Only {1, 7} allowed.', (_n, a) => /^[17]+$/.test(a.digits), 'digitsum'),
  b('freq2-only-28', 'Two-Eight Duet', 'digits', 1022, 'Every digit is 2 or 8.', 'Only {2, 8} allowed.', (_n, a) => /^[28]+$/.test(a.digits), 'digitsum'),
  b('freq2-only-39', 'Three-Nine Duet', 'digits', 1022, 'Every digit is 3 or 9.', 'Only {3, 9} allowed.', (_n, a) => /^[39]+$/.test(a.digits), 'digitsum'),
  b('freq2-only-07', 'Zero-Seven Duet', 'digits', 512, 'Every digit is 0 or 7.', 'Only {0, 7} allowed.', (_n, a) => /^[07]+$/.test(a.digits), 'digitsum'),
  b('freq2-only-24', 'Two-Four Duet', 'digits', 1022, 'Every digit is 2 or 4.', 'Only {2, 4} allowed.', (_n, a) => /^[24]+$/.test(a.digits), 'digitsum'),
  b('freq2-only-69', 'Six-Nine Duet', 'digits', 1022, 'Every digit is 6 or 9.', 'Only {6, 9} allowed.', (_n, a) => /^[69]+$/.test(a.digits), 'cultural'),
  b('freq2-only-13', 'One-Three Duet', 'digits', 1022, 'Every digit is 1 or 3.', 'Only {1, 3} allowed.', (_n, a) => /^[13]+$/.test(a.digits), 'digitsum'),
  b('freq2-only-58', 'Five-Eight Duet', 'digits', 1022, 'Every digit is 5 or 8.', 'Only {5, 8} allowed.', (_n, a) => /^[58]+$/.test(a.digits), 'digitsum'),
  b('freq2-only-123', 'One-Two-Three Triad', 'digits', 29523, 'Every digit is 1, 2, or 3.', 'Only {1, 2, 3} allowed.', (_n, a) => /^[123]+$/.test(a.digits), 'digitsum'),
  b('freq2-only-369', 'Tesla 3-6-9 Triad', 'digits', 29523, 'Every digit is 3, 6, or 9.', 'Only {3, 6, 9} allowed.', (_n, a) => /^[369]+$/.test(a.digits), 'digitsum'),

  // ===== EXACT DIGIT-PRODUCT POWERS (12) =====
  b('freq2-prod-243', 'Product 243 (3⁵)', 'digits', 1848, 'Digit product equals 243 (3⁵).', 'Digits multiply to 3⁵.', (_n, a) => digitProduct(a.digits) === 243, 'power'),
  b('freq2-prod-512', 'Product 512 (2⁹)', 'digits', 21033, 'Digit product equals 512 (2⁹).', 'Digits multiply to 2⁹.', (_n, a) => digitProduct(a.digits) === 512, 'power'),
  b('freq2-prod-729', 'Product 729 (3⁶)', 'digits', 2892, 'Digit product equals 729 (3⁶).', 'Digits multiply to 3⁶.', (_n, a) => digitProduct(a.digits) === 729, 'power'),
  b('freq2-prod-1024', 'Product 1024 (2¹⁰)', 'digits', 27864, 'Digit product equals 1,024 (2¹⁰).', 'Digits multiply to 2¹⁰.', (_n, a) => digitProduct(a.digits) === 1024, 'power'),
  b('freq2-prod-2187', 'Product 2187 (3⁷)', 'digits', 3873, 'Digit product equals 2,187 (3⁷).', 'Digits multiply to 3⁷.', (_n, a) => digitProduct(a.digits) === 2187, 'power'),
  b('freq2-prod-3125', 'Product 3125 (5⁵)', 'digits', 210, 'Digit product equals 3,125 (5⁵).', 'Digits multiply to 5⁵.', (_n, a) => digitProduct(a.digits) === 3125, 'power'),
  b('freq2-prod-4096', 'Product 4096 (2¹²)', 'digits', 38258, 'Digit product equals 4,096 (2¹²).', 'Digits multiply to 2¹².', (_n, a) => digitProduct(a.digits) === 4096, 'power'),
  b('freq2-prod-6561', 'Product 6561 (3⁸)', 'digits', 4477, 'Digit product equals 6,561 (3⁸).', 'Digits multiply to 3⁸.', (_n, a) => digitProduct(a.digits) === 6561, 'power'),
  b('freq2-prod-15625', 'Product 15625 (5⁶)', 'digits', 120, 'Digit product equals 15,625 (5⁶).', 'Digits multiply to 5⁶.', (_n, a) => digitProduct(a.digits) === 15625, 'power'),
  b('freq2-prod-16384', 'Product 16384 (2¹⁴)', 'digits', 38257, 'Digit product equals 16,384 (2¹⁴).', 'Digits multiply to 2¹⁴.', (_n, a) => digitProduct(a.digits) === 16384, 'power'),
  b('freq2-prod-32768', 'Product 32768 (2¹⁵)', 'digits', 33989, 'Digit product equals 32,768 (2¹⁵).', 'Digits multiply to 2¹⁵.', (_n, a) => digitProduct(a.digits) === 32768, 'power'),
  b('freq2-prod-65536', 'Product 65536 (2¹⁶)', 'digits', 27864, 'Digit product equals 65,536 (2¹⁶).', 'Digits multiply to 2¹⁶.', (_n, a) => digitProduct(a.digits) === 65536, 'power'),
];
