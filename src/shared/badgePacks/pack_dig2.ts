import { b, InternalBadgeDef } from './mathAndTheory';

const isPal = (s: string): boolean => {
  for (let i = 0, j = s.length - 1; i < j; i++, j--) {
    if (s[i] !== s[j]) return false;
  }
  return true;
};

const isRep = (s: string): boolean => {
  if (s.length === 0) return false;
  const ch = s[0];
  for (let i = 1; i < s.length; i++) {
    if (s[i] !== ch) return false;
  }
  return true;
};

const revStr = (s: string): string => s.split('').reverse().join('');

const hasIdenticalRun = (s: string, minLen: number): boolean => {
  if (s.length < minLen) return false;
  let run = 1;
  for (let i = 1; i < s.length; i++) {
    if (s[i] === s[i - 1]) {
      run++;
      if (run >= minLen) return true;
    } else {
      run = 1;
    }
  }
  return false;
};

const hasStepRun = (s: string, minLen: number, step: number): boolean => {
  if (s.length < minLen) return false;
  let run = 1;
  for (let i = 1; i < s.length; i++) {
    if (s.charCodeAt(i) - s.charCodeAt(i - 1) === step) {
      run++;
      if (run >= minLen) return true;
    } else {
      run = 1;
    }
  }
  return false;
};

const STROBO_MAP: Record<string, string> = {
  '0': '0',
  '1': '1',
  '6': '9',
  '8': '8',
  '9': '6',
};

const isStrobogrammatic = (s: string): boolean => {
  for (let i = 0, j = s.length - 1; i <= j; i++, j--) {
    if (STROBO_MAP[s[i]] !== s[j]) return false;
  }
  return true;
};

export const PACK_DIG2: InternalBadgeDef[] = [
  // 1–16: Contains 4-digit substrings (unpadded decimal)
  b('dig2-sub-1729', 'Taxicab Substring', 'digits', 599970, 'Decimal digits contain "1729".', 'Hardy–Ramanujan cab number hides inside.', (_n, a) => a.digits.includes('1729'), 'cultural'),
  b('dig2-sub-1984', 'Orwellian Substring', 'digits', 599970, 'Decimal digits contain "1984".', 'Big Brother watches from within.', (_n, a) => a.digits.includes('1984'), 'cultural'),
  b('dig2-sub-2026', 'Year-2026 Substring', 'digits', 599970, 'Decimal digits contain "2026".', 'Current year embedded in digits.', (_n, a) => a.digits.includes('2026'), 'cultural'),
  b('dig2-sub-3141', 'Pi-Quartet Substring', 'digits', 599970, 'Decimal digits contain "3141".', 'First four digits of π inside.', (_n, a) => a.digits.includes('3141'), 'constant'),
  b('dig2-sub-1492', 'Caravel Substring', 'digits', 599970, 'Decimal digits contain "1492".', 'Historic voyage year inside.', (_n, a) => a.digits.includes('1492'), 'cultural'),
  b('dig2-sub-1776', 'Liberty Substring', 'digits', 599970, 'Decimal digits contain "1776".', 'Independence year inside.', (_n, a) => a.digits.includes('1776'), 'cultural'),
  b('dig2-sub-6174', 'Kaprekar Substring', 'digits', 599970, 'Decimal digits contain "6174".', 'Kaprekar’s 4-digit fixed point inside.', (_n, a) => a.digits.includes('6174'), 'constant'),
  b('dig2-sub-8008', 'Pocket-Calc Substring', 'digits', 599670, 'Decimal digits contain "8008".', 'Classic calculator prank inside.', (_n, a) => a.digits.includes('8008'), 'cultural'),
  b('dig2-sub-9001', 'Over-9000 Substring', 'digits', 599970, 'Decimal digits contain "9001".', 'Shatters the scouter inside.', (_n, a) => a.digits.includes('9001'), 'cultural'),
  b('dig2-sub-4242', 'Double-Answer Substring', 'digits', 595990, 'Decimal digits contain "4242".', 'Twice the ultimate answer.', (_n, a) => a.digits.includes('4242'), 'alternating'),
  b('dig2-sub-6969', 'Double-Nice Substring', 'digits', 595990, 'Decimal digits contain "6969".', 'Twin rotational yin-yang.', (_n, a) => a.digits.includes('6969'), 'alternating'),
  b('dig2-sub-7777', 'Quad-Seven Substring', 'digits', 549991, 'Decimal digits contain "7777".', 'Four lucky sevens in a row.', (_n, a) => a.digits.includes('7777'), 'repdigit'),
  b('dig2-sub-8888', 'Quad-Eight Substring', 'digits', 549991, 'Decimal digits contain "8888".', 'Four prosperity eights in a row.', (_n, a) => a.digits.includes('8888'), 'repdigit'),
  b('dig2-sub-0000', 'Quad-Zero Substring', 'digits', 450000, 'Decimal digits contain "0000".', 'Four consecutive zeros.', (_n, a) => a.digits.includes('0000'), 'repdigit'),
  b('dig2-sub-1111', 'Quad-One Substring', 'digits', 549991, 'Decimal digits contain "1111".', 'Four consecutive ones.', (_n, a) => a.digits.includes('1111'), 'repdigit'),
  b('dig2-sub-9999', 'Quad-Nine Substring', 'digits', 549991, 'Decimal digits contain "9999".', 'Four consecutive nines.', (_n, a) => a.digits.includes('9999'), 'repdigit'),

  // 17–24: Starts with 4-digit patterns
  b('dig2-starts-2026', '2026 Opener', 'digits', 111111, 'Starts with "2026".', 'Opens with the year 2026.', (_n, a) => a.digits.startsWith('2026'), 'cultural'),
  b('dig2-starts-3141', 'Pi-Quartet Opener', 'digits', 111111, 'Starts with "3141".', 'Opens with four digits of π.', (_n, a) => a.digits.startsWith('3141'), 'constant'),
  b('dig2-starts-1729', 'Taxicab Opener', 'digits', 111111, 'Starts with "1729".', 'Opens with Ramanujan’s cab.', (_n, a) => a.digits.startsWith('1729'), 'cultural'),
  b('dig2-starts-9876', 'Countdown Quartet Opener', 'digits', 111111, 'Starts with "9876".', 'Opens with a 4-step descent from 9.', (_n, a) => a.digits.startsWith('9876'), 'descending'),
  b('dig2-starts-1111', 'Quad-One Opener', 'digits', 111111, 'Starts with "1111".', 'Opens with four ones.', (_n, a) => a.digits.startsWith('1111'), 'repdigit'),
  b('dig2-starts-7777', 'Quad-Seven Opener', 'digits', 111111, 'Starts with "7777".', 'Opens with four sevens.', (_n, a) => a.digits.startsWith('7777'), 'repdigit'),
  b('dig2-starts-1234', 'Staircase Quartet Opener', 'digits', 111111, 'Starts with "1234".', 'Opens with 1-2-3-4.', (_n, a) => a.digits.startsWith('1234'), 'ascending'),
  b('dig2-starts-8888', 'Quad-Eight Opener', 'digits', 111111, 'Starts with "8888".', 'Opens with four eights.', (_n, a) => a.digits.startsWith('8888'), 'repdigit'),

  // 25–34: Ends with 4-digit patterns
  b('dig2-ends-1337', 'Leet Finale', 'digits', 100000, 'Ends with "1337".', 'Closes with 1337.', (_n, a) => a.digits.endsWith('1337'), 'cultural'),
  b('dig2-ends-3141', 'Pi-Quartet Finale', 'digits', 100000, 'Ends with "3141".', 'Closes with four digits of π.', (_n, a) => a.digits.endsWith('3141'), 'constant'),
  b('dig2-ends-1729', 'Taxicab Finale', 'digits', 100000, 'Ends with "1729".', 'Closes with 1729.', (_n, a) => a.digits.endsWith('1729'), 'cultural'),
  b('dig2-ends-4242', 'Double-Answer Finale', 'digits', 100000, 'Ends with "4242".', 'Closes with 4242.', (_n, a) => a.digits.endsWith('4242'), 'alternating'),
  b('dig2-ends-6969', 'Double-Nice Finale', 'digits', 100000, 'Ends with "6969".', 'Closes with 6969.', (_n, a) => a.digits.endsWith('6969'), 'alternating'),
  b('dig2-ends-8008', 'Pocket-Calc Finale', 'digits', 100000, 'Ends with "8008".', 'Closes with 8008.', (_n, a) => a.digits.endsWith('8008'), 'cultural'),
  b('dig2-ends-0123', 'Zero-Climb Finale', 'digits', 99999, 'Ends with "0123".', 'Closes with 0-1-2-3.', (_n, a) => a.digits.endsWith('0123'), 'ascending'),
  b('dig2-ends-3210', 'Liftoff Finale', 'digits', 100000, 'Ends with "3210".', 'Closes with 3-2-1-0.', (_n, a) => a.digits.endsWith('3210'), 'descending'),
  b('dig2-ends-7777', 'Quad-Seven Finale', 'digits', 100000, 'Ends with "7777".', 'Closes with four sevens.', (_n, a) => a.digits.endsWith('7777'), 'repdigit'),
  b('dig2-ends-0000', 'Quad-Zero Finale', 'digits', 99999, 'Ends with "0000".', 'Closes with four zeros.', (_n, a) => a.digits.endsWith('0000'), 'repdigit'),

  // 35–50: Rare Digit-Geometry & Structural Symmetry
  b(
    'dig2-outer4-mirror',
    'Outer-4 Mirror',
    'digits',
    99000,
    'First 4 digits mirror the last 4 digits (ABCD...DCBA, length ≥ 8).',
    'Four outer digits reflect in reverse.',
    (_n, a) => a.digitCount >= 8 && a.digits.slice(0, 4) === revStr(a.digits.slice(-4)),
    'palindrome'
  ),
  b(
    'dig2-repeat4-block',
    '4-Digit Repeating Block',
    'digits',
    9000,
    '8-digit number formed by repeating a 4-digit block (ABCDABCD).',
    'Two identical 4-digit halves.',
    (_n, a) => a.digitCount === 8 && a.digits.slice(0, 4) === a.digits.slice(4, 8),
    'alternating'
  ),
  b(
    'dig2-bookend4-copy',
    '4-Digit Bookend Echo',
    'digits',
    99000,
    'First 4 digits equal last 4 digits in order (ABCD...ABCD, length ≥ 8).',
    'Identical 4-digit bookends.',
    (_n, a) => a.digitCount >= 8 && a.digits.slice(0, 4) === a.digits.slice(-4),
    'alternating'
  ),
  b(
    'dig2-triple-trio',
    'Triple Trio (ABCABCABC)',
    'digits',
    900,
    '9-digit number formed by repeating a 3-digit block three times.',
    'Three identical 3-digit blocks.',
    (_n, a) =>
      a.digitCount === 9 &&
      a.digits.slice(0, 3) === a.digits.slice(3, 6) &&
      a.digits.slice(0, 3) === a.digits.slice(6, 9),
    'alternating'
  ),
  b(
    'dig2-quad-pair',
    'Quadruple Pair (ABABABAB)',
    'digits',
    90,
    '8-digit number formed by repeating a 2-digit pair four times.',
    'Four identical 2-digit pairs.',
    (_n, a) =>
      a.digitCount === 8 &&
      a.digits.slice(0, 2) === a.digits.slice(2, 4) &&
      a.digits.slice(0, 2) === a.digits.slice(4, 6) &&
      a.digits.slice(0, 2) === a.digits.slice(6, 8),
    'alternating'
  ),
  b(
    'dig2-pal-8plus',
    'Grand Palindrome (8+ Digits)',
    'digits',
    99000,
    '8- or 9-digit decimal palindrome.',
    'Massive full-span mirror.',
    (_n, a) => a.digitCount >= 8 && isPal(a.digits),
    'palindrome'
  ),
  b(
    'dig2-5-in-a-row',
    'Quintet Run',
    'digits',
    450000,
    'Contains at least 5 identical consecutive digits.',
    'Five matching digits side by side.',
    (_n, a) => hasIdenticalRun(a.digits, 5),
    'repdigit'
  ),
  b(
    'dig2-6-in-a-row',
    'Sextet Run',
    'digits',
    36000,
    'Contains at least 6 identical consecutive digits.',
    'Six matching digits side by side.',
    (_n, a) => hasIdenticalRun(a.digits, 6),
    'repdigit'
  ),
  b(
    'dig2-asc-5-run',
    'Five-Step Climb',
    'digits',
    270000,
    'Contains 5 consecutive +1 ascending digits (e.g., 23456).',
    'Five rising digits in a row.',
    (_n, a) => hasStepRun(a.digits, 5, 1),
    'ascending'
  ),
  b(
    'dig2-desc-5-run',
    'Five-Step Drop',
    'digits',
    280000,
    'Contains 5 consecutive −1 descending digits (e.g., 76543).',
    'Five falling digits in a row.',
    (_n, a) => hasStepRun(a.digits, 5, -1),
    'descending'
  ),
  b(
    'dig2-quad-double-pair',
    'Quad Double-Pair (AABBCCDD)',
    'digits',
    9000,
    '8-digit number composed of 4 consecutive doubled digits (AABBCCDD).',
    'Four adjacent pairs back to back.',
    (_n, a) =>
      a.digitCount === 8 &&
      a.digits[0] === a.digits[1] &&
      a.digits[2] === a.digits[3] &&
      a.digits[4] === a.digits[5] &&
      a.digits[6] === a.digits[7],
    'repdigit'
  ),
  b(
    'dig2-strobo-unpadded',
    'Canonical Strobogrammatic',
    'digits',
    2499,
    'Unpadded decimal digits read identically when rotated 180° (0, 1, 6, 8, 9).',
    'Flip upside down and it stays the same.',
    (_n, a) => isStrobogrammatic(a.digits),
    'palindrome'
  ),
  b(
    'dig2-bookend-pal4',
    'Double 4-Digit Palindrome',
    'digits',
    99000,
    'Both the first 4 and last 4 digits are palindromes (length ≥ 8).',
    'Two 4-digit mirrors frame the number.',
    (_n, a) => a.digitCount >= 8 && isPal(a.digits.slice(0, 4)) && isPal(a.digits.slice(-4)),
    'palindrome'
  ),
  b(
    'dig2-rep4-bookends',
    'Quad-Rep Bookends',
    'digits',
    990,
    'First 4 digits are identical and last 4 digits are identical (AAAA...BBBB, length ≥ 8).',
    'Solid 4-digit repdigits at both ends.',
    (_n, a) => a.digitCount >= 8 && isRep(a.digits.slice(0, 4)) && isRep(a.digits.slice(-4)),
    'repdigit'
  ),
  b(
    'dig2-mirror-9comp-4',
    '9-Complement Outer-4',
    'digits',
    99000,
    'Outer 4 mirror pairs each sum to 9 (length ≥ 8).',
    'Four outer pairs invert each other to 9.',
    (_n, a) => {
      if (a.digitCount < 8) return false;
      const s = a.digits;
      const L = s.length;
      for (let i = 0; i < 4; i++) {
        if ((s.charCodeAt(i) - 48) + (s.charCodeAt(L - 1 - i) - 48) !== 9) return false;
      }
      return true;
    },
    'palindrome'
  ),
  b(
    'dig2-center-pal5',
    '5-Digit Palindrome Core',
    'digits',
    900000,
    '9-digit number with matching outer digits and a 5-digit palindrome core.',
    'Outer bookends frame a 5-digit central mirror.',
    (_n, a) => a.digitCount === 9 && a.digits[0] === a.digits[8] && isPal(a.digits.slice(2, 7)),
    'palindrome'
  ),
];
