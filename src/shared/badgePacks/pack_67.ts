import { b, InternalBadgeDef } from './mathAndTheory';

/**
 * An eight-badge Six-Seven pack covering the meme phrase, its reversal,
 * divisibility, digit sums, and exact mathematical landmarks.
 * Counts are exact over the supported integer domain [0, 999,999,999].
 */
export const PACK_67: InternalBadgeDef[] = [
  b(
    'sixty-seven-sequence',
    'Six-Seven',
    'digits',
    77_919_950,
    'The decimal digits contain the consecutive sequence "67".',
    'Six, then seven. You know the one.',
    (_n, a) => a.digits.includes('67'),
    'cultural'
  ),
  b(
    'seventy-six-sequence',
    'Seven-Six',
    'digits',
    77_919_950,
    'The decimal digits contain the consecutive sequence "76".',
    'The six-seven call, reversed.',
    (_n, a) => a.digits.includes('76'),
    'cultural'
  ),
  b(
    'sixty-seven-multiple',
    'Sixty-Seven Club',
    'number-theory',
    14_925_373,
    'A positive multiple of 67.',
    'Divisible by the number everyone keeps saying.',
    (n) => n > 0 && n % 67 === 0,
    'divisibility'
  ),
  b(
    'sixty-seven-digit-sum',
    'Digit Sum: 67',
    'digits',
    315_315,
    'The sum of all decimal digits is exactly 67.',
    'All the digits add up to the magic number.',
    (_n, a) => a.digitSum === 67,
    'digitsum'
  ),
  b(
    'sixty-seven-exact',
    'Sixty-Seven',
    'special',
    1,
    'The roll is exactly 67.',
    'The original six-seven.',
    (n) => n === 67,
    'cultural'
  ),
  b(
    'sixty-seven-th-prime',
    '67th Prime',
    'special',
    1,
    'The roll is 331, the 67th prime number.',
    'The prime in position sixty-seven.',
    (n) => n === 331,
    'prime'
  ),
  b(
    'sixty-seven-squared',
    '67 Squared',
    'special',
    1,
    'The roll is 4,489, equal to 67².',
    'Sixty-seven multiplied by itself.',
    (n) => n === 4_489,
    'square'
  ),
  b(
    'sixty-seven-th-triangular',
    '67th Triangular',
    'special',
    1,
    'The roll is 2,278, the 67th triangular number.',
    'One through sixty-seven, all added together.',
    (n) => n === 2_278,
    'triangular'
  ),
];
