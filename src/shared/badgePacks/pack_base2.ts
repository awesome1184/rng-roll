import { b, InternalBadgeDef } from './mathAndTheory';

const popcount = (n: number): number => {
  let x = n >>> 0;
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
};

const isPal = (s: string): boolean => {
  for (let i = 0, j = s.length - 1; i < j; i++, j--) {
    if (s[i] !== s[j]) return false;
  }
  return true;
};

const isRepdigit = (s: string): boolean => {
  if (s.length < 2) return false;
  const first = s[0];
  for (let i = 1; i < s.length; i++) {
    if (s[i] !== first) return false;
  }
  return true;
};

const isBasePal = (n: number, base: number): boolean => {
  const s = n.toString(base);
  return s.length >= 2 && isPal(s);
};

const isBaseRep = (n: number, base: number): boolean => isRepdigit(n.toString(base));

const isAsciiAlnumUpper = (byte: number): boolean =>
  (byte >= 0x30 && byte <= 0x39) || (byte >= 0x41 && byte <= 0x5a);

const isAsciiPrintable = (byte: number): boolean => byte >= 0x20 && byte <= 0x7e;

export const PACK_BASE2: InternalBadgeDef[] = [
  // ===== 1. EXACT & EXTREME POPCOUNTS (8) =====
  b(
    'base2-popcount-4',
    'Quad-Bit Weight',
    'special',
    27404,
    'Binary representation has exactly 4 one-bits.',
    'Four bits set in binary.',
    (n) => popcount(n) === 4,
    'binary'
  ),
  b(
    'base2-popcount-5',
    'Penta-Bit Weight',
    'special',
    142480,
    'Binary representation has exactly 5 one-bits.',
    'Five bits set in binary.',
    (n) => popcount(n) === 5,
    'binary'
  ),
  b(
    'base2-popcount-6',
    'Hexa-Bit Weight',
    'special',
    593450,
    'Binary representation has exactly 6 one-bits.',
    'Six bits set in binary.',
    (n) => popcount(n) === 6,
    'binary'
  ),
  b(
    'base2-popcount-25',
    'Dense-25 Popcount',
    'special',
    67911,
    'Binary representation has exactly 25 one-bits.',
    'Twenty-five bits lit.',
    (n) => popcount(n) === 25,
    'binary'
  ),
  b(
    'base2-popcount-26',
    'Dense-26 Popcount',
    'special',
    10686,
    'Binary representation has exactly 26 one-bits.',
    'Twenty-six bits lit.',
    (n) => popcount(n) === 26,
    'binary'
  ),
  b(
    'base2-popcount-27',
    'Dense-27 Popcount',
    'special',
    1207,
    'Binary representation has exactly 27 one-bits.',
    'Twenty-seven bits lit.',
    (n) => popcount(n) === 27,
    'binary'
  ),
  b(
    'base2-popcount-28',
    'Dense-28 Popcount',
    'special',
    87,
    'Binary representation has exactly 28 one-bits.',
    'Twenty-eight bits lit.',
    (n) => popcount(n) === 28,
    'binary'
  ),
  b(
    'base2-popcount-29',
    'Near-Saturated 29',
    'special',
    3,
    'Binary representation has exactly 29 one-bits.',
    'Twenty-nine bits lit out of thirty.',
    (n) => popcount(n) === 29,
    'binary'
  ),

  // ===== 2. BINARY BIT PATTERNS & ALIGNMENT (10) =====
  b(
    'base2-ends-12-zeros',
    '4KB Page-Aligned',
    'special',
    244140,
    'Binary ends in at least 12 zeros (n > 0, divisible by 4,096).',
    'Twelve trailing zero bits.',
    (n) => n > 0 && (n & 4095) === 0,
    'binary'
  ),
  b(
    'base2-ends-16-zeros',
    '64KB Segment-Aligned',
    'special',
    15258,
    'Binary ends in at least 16 zeros (n > 0, divisible by 65,536).',
    'Sixteen trailing zero bits.',
    (n) => n > 0 && (n & 65535) === 0,
    'binary'
  ),
  b(
    'base2-ends-12-ones',
    '12-Bit Mask Tail',
    'special',
    244140,
    'Binary ends in at least 12 ones (n & 0xFFF === 0xFFF).',
    'Twelve trailing one-bits.',
    (n) => (n & 4095) === 4095,
    'binary'
  ),
  b(
    'base2-ends-16-ones',
    '16-Bit Mask Tail',
    'special',
    15258,
    'Binary ends in at least 16 ones (n & 0xFFFF === 0xFFFF).',
    'Sixteen trailing one-bits.',
    (n) => (n & 65535) === 65535,
    'binary'
  ),
  b(
    'base2-alternating-bits',
    'Alternating Bitstream',
    'special',
    29,
    'Binary (≥ 2 bits) strictly alternates 1 and 0 (1010...).',
    'Every adjacent bit flips.',
    (n, a) => n >= 2 && /^(10)+1?$/.test(a.binary),
    'binary'
  ),
  b(
    'base2-run-14-ones',
    'Fourteen-One Burst',
    'special',
    493703,
    'Binary contains at least 14 consecutive 1-bits.',
    'Unbroken streak of fourteen 1s.',
    (_n, a) => a.binary.includes('11111111111111'),
    'binary'
  ),
  b(
    'base2-run-14-zeros',
    'Fourteen-Zero Gap',
    'special',
    493703,
    'Binary contains at least 14 consecutive 0-bits.',
    'Unbroken streak of fourteen 0s.',
    (_n, a) => a.binary.includes('00000000000000'),
    'binary'
  ),
  b(
    'base2-antipalindrome',
    'Bitwise Antipalindrome',
    'special',
    30517,
    'Even-length binary where each bit is the complement of its mirror.',
    'Reversed binary equals bitwise NOT.',
    (n, a) => {
      const s = a.binary;
      if (n < 2 || s.length % 2 !== 0) return false;
      for (let i = 0, j = s.length - 1; i < j; i++, j--) {
        if (s[i] === s[j]) return false;
      }
      return true;
    },
    'binary'
  ),
  b(
    'base2-twin-halves',
    'Binary Twin-Halves',
    'special',
    30516,
    'Even-length binary whose first half equals its second half.',
    'Bitstring repeats itself once (AA).',
    (n, a) => {
      const s = a.binary;
      if (n < 2 || s.length % 2 !== 0) return false;
      const half = s.length >> 1;
      return s.slice(0, half) === s.slice(half);
    },
    'binary'
  ),
  b(
    'base2-bin-prime-pal',
    'Binary Prime Palindrome',
    'special',
    3657,
    'n is prime and its binary representation is a palindrome.',
    'Prime that reads symmetrically in base 2.',
    (n, a) => n >= 2 && a.isPrime && isPal(a.binary),
    'binary'
  ),

  // ===== 3. HEXADECIMAL PALINDROMES, WORDS & PATTERNS (16) =====
  b(
    'base2-hex-pal-6plus',
    'Long Hex Palindrome',
    'special',
    76443,
    'Hexadecimal representation has ≥ 6 digits and is a palindrome.',
    'Six-plus hex digits mirrored.',
    (_n, a) => a.hex.length >= 6 && isPal(a.hex),
    'hex'
  ),
  b(
    'base2-hex-repdigit',
    'Hexadecimal Repdigit',
    'special',
    93,
    'Hexadecimal representation (≥ 2 digits) repeats a single hex digit.',
    'All hex nibbles match.',
    (_n, a) => isRepdigit(a.hex),
    'hex'
  ),
  b(
    'base2-hex-coffee',
    'Hex C0FFEE',
    'special',
    107,
    'Hexadecimal representation contains the substring C0FFEE.',
    'Caffeinated hex magic.',
    (_n, a) => a.hex.includes('C0FFEE'),
    'hex'
  ),
  b(
    'base2-hex-deface',
    'Hex DEFACE',
    'special',
    107,
    'Hexadecimal representation contains the substring DEFACE.',
    'Classic DEFACE hex signature.',
    (_n, a) => a.hex.includes('DEFACE'),
    'hex'
  ),
  b(
    'base2-hex-facade',
    'Hex FACADE',
    'special',
    107,
    'Hexadecimal representation contains the substring FACADE.',
    'Architectural hex word.',
    (_n, a) => a.hex.includes('FACADE'),
    'hex'
  ),
  b(
    'base2-hex-bada55',
    'Hex BADA55',
    'special',
    107,
    'Hexadecimal representation contains the substring BADA55.',
    'Leetspeak hex attitude.',
    (_n, a) => a.hex.includes('BADA55'),
    'hex'
  ),
  b(
    'base2-hex-decade',
    'Hex DECADE',
    'special',
    107,
    'Hexadecimal representation contains the substring DECADE.',
    'Ten-year hex word.',
    (_n, a) => a.hex.includes('DECADE'),
    'hex'
  ),
  b(
    'base2-hex-0ff1ce',
    'Hex 0FF1CE',
    'special',
    107,
    'Hexadecimal representation contains the substring 0FF1CE.',
    'Back-to-the-0FF1CE hex.',
    (_n, a) => a.hex.includes('0FF1CE'),
    'hex'
  ),
  b(
    'base2-hex-beefed',
    'Hex BEEFED',
    'special',
    107,
    'Hexadecimal representation contains the substring BEEFED.',
    'Hearty hex word inside.',
    (_n, a) => a.hex.includes('BEEFED'),
    'hex'
  ),
  b(
    'base2-hex-efface',
    'Hex EFFACE',
    'special',
    107,
    'Hexadecimal representation contains the substring EFFACE.',
    'Six-letter hex word EFFACE.',
    (_n, a) => a.hex.includes('EFFACE'),
    'hex'
  ),
  b(
    'base2-hex-strict-asc',
    'Rising Hex Nibbles',
    'special',
    21748,
    'Hexadecimal representation (≥ 4 digits) has strictly increasing digits.',
    'Every hex nibble climbs.',
    (_n, a) => {
      const h = a.hex;
      if (h.length < 4) return false;
      for (let i = 1; i < h.length; i++) {
        if (parseInt(h[i], 16) <= parseInt(h[i - 1], 16)) return false;
      }
      return true;
    },
    'hex'
  ),
  b(
    'base2-hex-strict-desc',
    'Falling Hex Nibbles',
    'special',
    25636,
    'Hexadecimal representation (≥ 4 digits) has strictly decreasing digits.',
    'Every hex nibble drops.',
    (_n, a) => {
      const h = a.hex;
      if (h.length < 4) return false;
      for (let i = 1; i < h.length; i++) {
        if (parseInt(h[i], 16) >= parseInt(h[i - 1], 16)) return false;
      }
      return true;
    },
    'hex'
  ),
  b(
    'base2-hex-rep-byte-4',
    'Quad-Byte Broadcast',
    'special',
    59,
    '32-bit integer whose 4 bytes are all identical and non-zero (0xBBBBBBBB).',
    'Same non-zero byte four times.',
    (n) => {
      if (n < 0x01010101) return false;
      const b0 = n & 0xff;
      return b0 !== 0 && ((n >>> 8) & 0xff) === b0 && ((n >>> 16) & 0xff) === b0 && ((n >>> 24) & 0xff) === b0;
    },
    'hex'
  ),
  b(
    'base2-hex-rep-byte-3',
    'Tri-Byte Broadcast',
    'special',
    255,
    '24-bit integer whose 3 bytes are all identical and non-zero (0xBBBBBB).',
    'Same non-zero byte three times.',
    (n) => {
      if (n < 0x010101 || n > 0xffffff) return false;
      const b0 = n & 0xff;
      return b0 !== 0 && ((n >>> 8) & 0xff) === b0 && ((n >>> 16) & 0xff) === b0;
    },
    'hex'
  ),
  b(
    'base2-hex-pow2-nibbles',
    'Power-of-Two Nibbles',
    'special',
    54612,
    'Every hexadecimal digit is a power of 2 (1, 2, 4, or 8).',
    'Only single-bit hex nibbles.',
    (_n, a) => /^[1248]+$/.test(a.hex),
    'hex'
  ),
  b(
    'base2-hex-prime-pal',
    'Hex Prime Palindrome',
    'special',
    3641,
    'n is prime and its hexadecimal representation (≥ 2 digits) is a palindrome.',
    'Prime that reads symmetrically in base 16.',
    (n, a) => n >= 16 && a.isPrime && isPal(a.hex),
    'hex'
  ),

  // ===== 4. MULTI-BASE PALINDROMES & REPDIGITS (12) =====
  b(
    'base2-b3-pal',
    'Ternary Palindrome',
    'special',
    70485,
    'Base-3 representation (≥ 2 digits) is a palindrome.',
    'Symmetric in ternary.',
    (n) => isBasePal(n, 3),
    'binary'
  ),
  b(
    'base2-b3-repdigit',
    'Ternary Repdigit',
    'special',
    35,
    'Base-3 representation (≥ 2 digits) uses a single repeated digit.',
    'Uniform digits in base 3.',
    (n) => isBaseRep(n, 3),
    'binary'
  ),
  b(
    'base2-b5-pal',
    'Quinary Palindrome',
    'special',
    79619,
    'Base-5 representation (≥ 2 digits) is a palindrome.',
    'Symmetric in base 5.',
    (n) => isBasePal(n, 5),
    'palindrome'
  ),
  b(
    'base2-b5-repdigit',
    'Quinary Repdigit',
    'special',
    47,
    'Base-5 representation (≥ 2 digits) uses a single repeated digit.',
    'Uniform digits in base 5.',
    (n) => isBaseRep(n, 5),
    'repdigit'
  ),
  b(
    'base2-b7-pal',
    'Septenary Palindrome',
    'special',
    76298,
    'Base-7 representation (≥ 2 digits) is a palindrome.',
    'Symmetric in base 7.',
    (n) => isBasePal(n, 7),
    'palindrome'
  ),
  b(
    'base2-b7-repdigit',
    'Septenary Repdigit',
    'special',
    57,
    'Base-7 representation (≥ 2 digits) uses a single repeated digit.',
    'Uniform digits in base 7.',
    (n) => isBaseRep(n, 7),
    'repdigit'
  ),
  b(
    'base2-b9-pal',
    'Nonary Palindrome',
    'special',
    75974,
    'Base-9 representation (≥ 2 digits) is a palindrome.',
    'Symmetric in base 9.',
    (n) => isBasePal(n, 9),
    'palindrome'
  ),
  b(
    'base2-b9-repdigit',
    'Nonary Repdigit',
    'special',
    66,
    'Base-9 representation (≥ 2 digits) uses a single repeated digit.',
    'Uniform digits in base 9.',
    (n) => isBaseRep(n, 9),
    'repdigit'
  ),
  b(
    'base2-b12-pal',
    'Duodecimal Palindrome',
    'special',
    68948,
    'Base-12 representation (≥ 2 digits) is a palindrome.',
    'Symmetric in dozenal (base 12).',
    (n) => isBasePal(n, 12),
    'palindrome'
  ),
  b(
    'base2-b12-repdigit',
    'Duodecimal Repdigit',
    'special',
    79,
    'Base-12 representation (≥ 2 digits) uses a single repeated digit.',
    'Uniform digits in base 12.',
    (n) => isBaseRep(n, 12),
    'repdigit'
  ),
  b(
    'base2-dual-pal-bin-dec',
    'Dual Bin-Dec Palindrome',
    'special',
    25,
    'Palindrome in both binary (base 2) and decimal (base 10), n ≥ 10.',
    'Mirrored in both base 2 and base 10.',
    (n, a) => n >= 10 && isPal(a.digits) && isPal(a.binary),
    'binary'
  ),
  b(
    'base2-dual-pal-hex-dec',
    'Dual Hex-Dec Palindrome',
    'special',
    31,
    'Palindrome in both hexadecimal (base 16) and decimal (base 10), n ≥ 16.',
    'Mirrored in both base 16 and base 10.',
    (n, a) => n >= 16 && isPal(a.digits) && isPal(a.hex),
    'hex'
  ),

  // ===== 5. ASCII BYTE-PACKING, NETWORKING & OCTAL PRIME PALINDROME (4) =====
  b(
    'base2-ascii-3byte',
    '3-Byte Printable ASCII',
    'special',
    857375,
    '24-bit integer (0x200000..0xFFFFFF) whose 3 bytes are all printable ASCII (0x20..0x7E).',
    'Packs three printable ASCII characters.',
    (n) =>
      n >= 0x200000 &&
      n <= 0xffffff &&
      isAsciiPrintable((n >>> 16) & 0xff) &&
      isAsciiPrintable((n >>> 8) & 0xff) &&
      isAsciiPrintable(n & 0xff),
    'hex'
  ),
  b(
    'base2-ascii-4byte-alnum',
    '4-Byte Alnum ASCII',
    'special',
    466560,
    '32-bit integer (≥ 0x01000000) whose 4 bytes are all uppercase alphanumeric ASCII (0–9, A–Z).',
    'Packs four 0-9/A-Z ASCII characters.',
    (n) =>
      n >= 0x01000000 &&
      isAsciiAlnumUpper((n >>> 24) & 0xff) &&
      isAsciiAlnumUpper((n >>> 16) & 0xff) &&
      isAsciiAlnumUpper((n >>> 8) & 0xff) &&
      isAsciiAlnumUpper(n & 0xff),
    'hex'
  ),
  b(
    'base2-ipv4-10-0',
    'Private IPv4 10.0.x.x',
    'special',
    65536,
    '32-bit packed IPv4 address in the 10.0.0.0/16 block (high 16 bits === 0x0A00).',
    'Encodes a 10.0.x.x IPv4 address.',
    (n) => (n >>> 16) === 0x0a00,
    'hex'
  ),
  b(
    'base2-oct-prime-pal',
    'Octal Prime Palindrome',
    'special',
    2315,
    'n is prime and its octal representation (≥ 2 digits) is a palindrome.',
    'Prime that reads symmetrically in base 8.',
    (n, a) => n >= 8 && a.isPrime && isBasePal(n, 8),
    'binary'
  ),
];
