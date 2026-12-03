import { b, InternalBadgeDef } from './mathAndTheory';

const MAX_N = 999_999_999;

const multCount = (m: number): number => Math.floor(MAX_N / m);
const remCount = (m: number, r: number): number => Math.floor((MAX_N - r) / m) + 1;

export const PACK_MOD2: InternalBadgeDef[] = [
  // Iconic 4+ digit multiples
  b('mod2-1105', 'Carmichael-1105 Multiple', 'number-theory', multCount(1105), 'Divisible by 1,105 (5 × 13 × 17, second Carmichael number).', 'Multiple of the second Carmichael number.', (n) => n > 0 && n % 1105 === 0, 'divisibility'),
  b('mod2-1492', 'Voyage-1492 Multiple', 'special', multCount(1492), 'Divisible by 1,492.', 'Multiple of 1492.', (n) => n > 0 && n % 1492 === 0, 'divisibility'),
  b('mod2-1618', 'Golden-Scaled Multiple', 'math', multCount(1618), 'Divisible by 1,618 (φ × 10³).', 'Multiple of 1618.', (n) => n > 0 && n % 1618 === 0, 'divisibility'),
  b('mod2-1729', 'Taxicab Multiple', 'number-theory', multCount(1729), 'Divisible by 1,729 (Hardy-Ramanujan taxicab number).', 'Multiple of 1729.', (n) => n > 0 && n % 1729 === 0, 'divisibility'),
  b('mod2-1776', 'Liberty-1776 Multiple', 'special', multCount(1776), 'Divisible by 1,776.', 'Multiple of 1776.', (n) => n > 0 && n % 1776 === 0, 'divisibility'),
  b('mod2-1969', 'Apollo-1969 Multiple', 'special', multCount(1969), 'Divisible by 1,969.', 'Multiple of 1969.', (n) => n > 0 && n % 1969 === 0, 'divisibility'),
  b('mod2-1984', 'Orwell-1984 Multiple', 'special', multCount(1984), 'Divisible by 1,984.', 'Multiple of 1984.', (n) => n > 0 && n % 1984 === 0, 'divisibility'),
  b('mod2-2001', 'Odyssey-2001 Multiple', 'special', multCount(2001), 'Divisible by 2,001.', 'Multiple of 2001.', (n) => n > 0 && n % 2001 === 0, 'divisibility'),
  b('mod2-2048', '2048-Tile Aligned', 'math', multCount(2048), 'Divisible by 2,048 (2¹¹).', 'Eleven trailing binary zeros.', (n) => n > 0 && n % 2048 === 0, 'binary'),
  b('mod2-2701', 'Sheldon-Mirror Product', 'number-theory', multCount(2701), 'Divisible by 2,701 (37 × 73).', 'Multiple of 37 × 73.', (n) => n > 0 && n % 2701 === 0, 'divisibility'),
  b('mod2-2718', 'Euler-Scaled Multiple', 'math', multCount(2718), 'Divisible by 2,718 (e × 10³).', 'Multiple of 2718.', (n) => n > 0 && n % 2718 === 0, 'divisibility'),
  b('mod2-3141', 'Pi-Scaled 3141', 'math', multCount(3141), 'Divisible by 3,141 (π × 10³).', 'Multiple of 3141.', (n) => n > 0 && n % 3141 === 0, 'divisibility'),
  b('mod2-4096', '4K-Page Aligned', 'math', multCount(4096), 'Divisible by 4,096 (2¹²).', 'Twelve trailing binary zeros.', (n) => n > 0 && n % 4096 === 0, 'binary'),
  b('mod2-5040', 'Magnesia 7! Multiple', 'number-theory', multCount(5040), 'Divisible by 5,040 (7!).', 'Multiple of seven factorial.', (n) => n > 0 && n % 5040 === 0, 'factorial'),
  b('mod2-5280', 'Exact-Mile Multiple', 'special', multCount(5280), 'Divisible by 5,280 (feet in a mile).', 'Multiple of 5280.', (n) => n > 0 && n % 5280 === 0, 'divisibility'),
  b('mod2-6174', 'Kaprekar Multiple', 'number-theory', multCount(6174), 'Divisible by 6,174 (Kaprekar’s constant).', 'Multiple of 6174.', (n) => n > 0 && n % 6174 === 0, 'constant'),
  b('mod2-8128', 'Fourth-Perfect Multiple', 'number-theory', multCount(8128), 'Divisible by 8,128 (fourth perfect number).', 'Multiple of 8128.', (n) => n > 0 && n % 8128 === 0, 'divisibility'),
  b('mod2-9001', 'Over-9000 Multiple', 'special', multCount(9001), 'Divisible by 9,001.', 'Multiple of 9001.', (n) => n > 0 && n % 9001 === 0, 'divisibility'),
  b('mod2-12345', 'Staircase-12345 Multiple', 'digits', multCount(12345), 'Divisible by 12,345.', 'Multiple of 12345.', (n) => n > 0 && n % 12345 === 0, 'divisibility'),
  b('mod2-20677', 'Prime-Trio 23·29·31', 'number-theory', multCount(20677), 'Divisible by 20,677 (23 × 29 × 31).', 'Multiple of 23 × 29 × 31.', (n) => n > 0 && n % 20677 === 0, 'divisibility'),
  b('mod2-27720', 'Twelve-LCM Multiple', 'number-theory', multCount(27720), 'Divisible by 27,720 (LCM of 1..12).', 'Divisible by every integer 1 to 12.', (n) => n > 0 && n % 27720 === 0, 'divisibility'),
  b('mod2-31415', 'Five-Digit Pi Multiple', 'math', multCount(31415), 'Divisible by 31,415 (π × 10⁴).', 'Multiple of 31415.', (n) => n > 0 && n % 31415 === 0, 'divisibility'),
  b('mod2-40320', 'Eight-Factorial Multiple', 'math', multCount(40320), 'Divisible by 40,320 (8!).', 'Multiple of eight factorial.', (n) => n > 0 && n % 40320 === 0, 'factorial'),
  b('mod2-65536', '64K-Segment Aligned', 'math', multCount(65536), 'Divisible by 65,536 (2¹⁶).', 'Sixteen trailing binary zeros.', (n) => n > 0 && n % 65536 === 0, 'binary'),
  b('mod2-65537', 'Fermat-F4 Multiple', 'number-theory', multCount(65537), 'Divisible by Fermat prime 65,537 (2¹⁶ + 1).', 'Multiple of Fermat prime 65537.', (n) => n > 0 && n % 65537 === 0, 'prime'),
  b('mod2-142857', 'Phoenix-Cyclic Multiple', 'number-theory', multCount(142857), 'Divisible by 142,857 (cyclic 1/7 period).', 'Multiple of 142857.', (n) => n > 0 && n % 142857 === 0, 'divisibility'),
  b('mod2-1048576', 'Megabyte Aligned', 'math', multCount(1048576), 'Divisible by 1,048,576 (2²⁰).', 'Twenty trailing binary zeros.', (n) => n > 0 && n % 1048576 === 0, 'binary'),

  // Time & Calendar unit multiples
  b('mod2-1440', 'Day-Minutes Multiple', 'special', multCount(1440), 'Divisible by 1,440 (minutes in a day).', 'Exact multiple of 1,440.', (n) => n > 0 && n % 1440 === 0, 'divisibility'),
  b('mod2-1461', 'Quadrennial-Days Multiple', 'special', multCount(1461), 'Divisible by 1,461 (days in a 4-year leap cycle).', 'Exact multiple of 1,461.', (n) => n > 0 && n % 1461 === 0, 'divisibility'),
  b('mod2-3600', 'Exact-Hour Seconds', 'special', multCount(3600), 'Divisible by 3,600 (seconds in an hour).', 'Exact multiple of 3,600.', (n) => n > 0 && n % 3600 === 0, 'divisibility'),
  b('mod2-8760', 'Year-Hours Multiple', 'special', multCount(8760), 'Divisible by 8,760 (hours in a 365-day year).', 'Exact multiple of 8,760.', (n) => n > 0 && n % 8760 === 0, 'divisibility'),
  b('mod2-10080', 'Week-Minutes Multiple', 'special', multCount(10080), 'Divisible by 10,080 (minutes in a week).', 'Exact multiple of 10,080.', (n) => n > 0 && n % 10080 === 0, 'divisibility'),
  b('mod2-43200', 'Half-Day Seconds', 'special', multCount(43200), 'Divisible by 43,200 (seconds in 12 hours).', 'Exact multiple of 43,200.', (n) => n > 0 && n % 43200 === 0, 'divisibility'),
  b('mod2-604800', 'Exact-Week Seconds', 'special', multCount(604800), 'Divisible by 604,800 (seconds in a week).', 'Exact multiple of 604,800.', (n) => n > 0 && n % 604800 === 0, 'divisibility'),

  // Modular residue & congruence milestones
  b('mod2-777-rem77', 'Lucky-77 Mod 777', 'number-theory', remCount(777, 77), 'Congruent to 77 modulo 777.', 'Remainder 77 when divided by 777.', (n) => n % 777 === 77, 'divisibility'),
  b('mod2-888-rem88', 'Double-Eight Mod 888', 'number-theory', remCount(888, 88), 'Congruent to 88 modulo 888.', 'Remainder 88 when divided by 888.', (n) => n % 888 === 88, 'divisibility'),
  b('mod2-999-rem1', 'One Past Triple-Nine', 'number-theory', remCount(999, 1), 'Congruent to 1 modulo 999.', 'Leaves remainder 1 modulo 999.', (n) => n % 999 === 1, 'divisibility'),
  b('mod2-999-rem998', 'One Shy of Triple-Nine', 'number-theory', remCount(999, 998), 'Congruent to 998 modulo 999.', 'One short of a multiple of 999.', (n) => n % 999 === 998, 'divisibility'),
  b('mod2-1001-rem1', 'One Past Scheherazade', 'number-theory', remCount(1001, 1), 'Congruent to 1 modulo 1,001.', 'Leaves remainder 1 modulo 1,001.', (n) => n % 1001 === 1, 'divisibility'),
  b('mod2-1001-rem42', 'Scheherazade’s Answer', 'number-theory', remCount(1001, 42), 'Congruent to 42 modulo 1,001.', 'Remainder 42 when divided by 1,001.', (n) => n % 1001 === 42, 'cultural'),
  b('mod2-1001-rem123', 'CRT Staircase 123', 'number-theory', remCount(1001, 123), 'Congruent to 123 modulo 1,001 (4 mod 7, 2 mod 11, 6 mod 13).', 'Remainder 123 modulo 1,001.', (n) => n % 1001 === 123, 'divisibility'),
  b('mod2-1337-rem42', 'Leet-Answer Residue', 'special', remCount(1337, 42), 'Congruent to 42 modulo 1,337.', 'Remainder 42 modulo 1,337.', (n) => n % 1337 === 42, 'cultural'),
  b('mod2-1729-rem1', 'Taxicab Plus One', 'number-theory', remCount(1729, 1), 'Congruent to 1 modulo 1,729.', 'One past a taxicab multiple.', (n) => n % 1729 === 1, 'divisibility'),
  b('mod2-2048-rem2047', 'Eleven-Bit Mask', 'math', remCount(2048, 2047), 'Congruent to 2,047 modulo 2,048 (11 trailing 1-bits).', 'Ends in eleven 1-bits in binary.', (n) => (n & 2047) === 2047, 'binary'),
  b('mod2-2520-rem1', 'Ten-LCM Remainder 1', 'number-theory', remCount(2520, 1), 'Congruent to 1 modulo 2,520 (leaves remainder 1 for 2..10).', 'Leaves 1 when divided by any 2..10.', (n) => n % 2520 === 1, 'divisibility'),
  b('mod2-2520-rem2519', 'Ten-LCM Minus One', 'number-theory', remCount(2520, 2519), 'Congruent to 2,519 modulo 2,520 (k - 1 mod k for k = 2..10).', 'One shy of a multiple of 1..10.', (n) => n % 2520 === 2519, 'divisibility'),
  b('mod2-4096-rem4095', 'Twelve-Bit Mask', 'math', remCount(4096, 4095), 'Congruent to 4,095 modulo 4,096 (12 trailing 1-bits).', 'Ends in twelve 1-bits in binary.', (n) => (n & 4095) === 4095, 'binary'),
  b('mod2-4369-rem1', 'Fermat-Pair Unit', 'number-theory', remCount(4369, 1), 'Congruent to 1 modulo 4,369 (17 × 257).', 'Leaves 1 modulo 17 and 257.', (n) => n % 4369 === 1, 'divisibility'),
  b('mod2-10007-rem0', 'Five-Digit Prime Anchor', 'number-theory', multCount(10007), 'Divisible by 10,007 (smallest 5-digit prime).', 'Multiple of 10,007.', (n) => n > 0 && n % 10007 === 0, 'prime'),
  b('mod2-65536-rem65535', 'Sixteen-Bit All-Ones', 'math', remCount(65536, 65535), 'Congruent to 65,535 modulo 65,536 (hex ends in FFFF).', 'Low 16 bits are all 1s.', (n) => (n & 65535) === 65535, 'hex'),
];
