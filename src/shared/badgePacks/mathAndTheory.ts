import { classifyBadgeIntrinsicRarity, computeEpFromCount, DOMAIN_SIZE } from '../epFormula';
import { isPrime } from '../numberAnalyzer';
import { BadgeCategory, BadgeDefinition, IconKind, NumberAnalysis } from '../types';

export interface InternalBadgeDef extends BadgeDefinition {
  matches: (n: number, a: NumberAnalysis) => boolean;
}

const CAT_ICON: Record<BadgeCategory, IconKind> = {
  math: 'fibonacci',
  digits: 'palindrome',
  'number-theory': 'prime',
  special: 'cultural',
};

export function b(
  id: string,
  name: string,
  category: BadgeCategory,
  matchCount: number,
  description: string,
  mysteryHint: string,
  matches: (n: number, a: NumberAnalysis) => boolean,
  icon?: IconKind
): InternalBadgeDef {
  return {
    id,
    name,
    icon: icon ?? CAT_ICON[category],
    description,
    mysteryHint,
    category,
    family: 'independent',
    conditionSummary: description,
    ep: computeEpFromCount(matchCount),
    rarity: classifyBadgeIntrinsicRarity(matchCount),
    matchCount,
    probability: matchCount / DOMAIN_SIZE,
    probabilityType: 'analytical',
    examples: [],
    matches,
  };
}

// Precomputed O(1) helpers & sets
const MAX_N = 999_999_999;

const buildRec = (init: number[], nextFn: (arr: number[]) => number): Set<number> => {
  const arr = [...init];
  while (true) {
    const v = nextFn(arr);
    if (v > MAX_N) break;
    arr.push(v);
  }
  return new Set(arr);
};

const buildSeq = (fn: (k: number) => number, start = 0): Set<number> => {
  const s = new Set<number>();
  for (let k = start; ; k++) {
    const v = fn(k);
    if (v > MAX_N) break;
    if (v >= 0) s.add(v);
  }
  return s;
};

const FIB_SET = buildRec([0, 1], (a) => a[a.length - 1] + a[a.length - 2]);
const LUCAS_SET = buildRec([2, 1], (a) => a[a.length - 1] + a[a.length - 2]);
const PELL_SET = buildRec([0, 1], (a) => 2 * a[a.length - 1] + a[a.length - 2]);
const PELL_LUCAS_SET = buildRec([2, 2], (a) => 2 * a[a.length - 1] + a[a.length - 2]);
const TRIB_SET = buildRec([0, 0, 1], (a) => a[a.length - 1] + a[a.length - 2] + a[a.length - 3]);
const TETRANACCI_SET = buildRec([0, 0, 0, 1], (a) => a[a.length - 1] + a[a.length - 2] + a[a.length - 3] + a[a.length - 4]);
const PENTA_SET = buildRec([0, 0, 0, 0, 1], (a) => a[a.length - 1] + a[a.length - 2] + a[a.length - 3] + a[a.length - 4] + a[a.length - 5]);
const PADOVAN_SET = buildRec([1, 1, 1], (a) => a[a.length - 2] + a[a.length - 3]);
const PERRIN_SET = buildRec([3, 0, 2], (a) => a[a.length - 2] + a[a.length - 3]);
const JACOB_SET = buildRec([0, 1], (a) => a[a.length - 1] + 2 * a[a.length - 2]);
const JACOB_LUCAS_SET = buildRec([2, 1], (a) => a[a.length - 1] + 2 * a[a.length - 2]);
const LEONARDO_SET = buildRec([1, 1], (a) => a[a.length - 1] + a[a.length - 2] + 1);
const NARAYANA_SET = buildRec([1, 1, 1], (a) => a[a.length - 1] + a[a.length - 3]);

const CATALAN_SET = new Set([1, 2, 5, 14, 42, 132, 429, 1430, 4862, 16796, 58786, 208012, 742900, 2674440, 9694845, 35357670, 129644790, 477638700]);
const BELL_SET = new Set([1, 2, 5, 15, 52, 203, 877, 4140, 21147, 115975, 678570, 4213597, 27644437, 190899322]);
const MOTZKIN_SET = new Set([1, 2, 4, 9, 21, 51, 127, 323, 835, 2188, 5798, 15511, 41835, 113634, 310572, 853467, 2356779, 6536382, 18199284, 50852019, 142547559, 400763223]);
const FUBINI_SET = new Set([1, 3, 13, 75, 541, 4683, 47293, 545835, 7087261, 102247563]);
const SYLVESTER_SET = new Set([2, 3, 7, 43, 1807, 3263443]);
const PRIMORIAL_SET = new Set([2, 6, 30, 210, 2310, 30030, 510510, 9699690, 223092870]);
const EUCLID_SET = new Set([3, 7, 31, 211, 2311, 30031, 510511, 9699691, 223092871]);
const KUMMER_SET = new Set([1, 5, 29, 209, 2309, 30029, 510509, 9699689, 223092869]);
const FACTORIAL_SET = new Set([1, 2, 6, 24, 120, 720, 5040, 40320, 362880, 3628800, 39916800, 479001600]);
const DOUBLE_FACTORIAL_SET = new Set([1, 2, 3, 8, 15, 48, 105, 384, 945, 3840, 10395, 46080, 135135, 645120, 2027025, 10321920, 34459425, 185794560, 654729075]);
const SUPERFACTORIAL_SET = new Set([1, 2, 12, 288, 34560, 24883200]);
const HYPERFACTORIAL_SET = new Set([1, 4, 108, 27648, 86400000]);
const FACTORION_SET = new Set([1, 2, 145, 40585]);
const PERFECT_SET = new Set([6, 28, 496, 8128, 33550336]);
const HIGHLY_COMPOSITE_SET = new Set([1,2,4,6,12,24,36,48,60,120,180,240,360,720,840,1260,1680,2520,5040,7560,10080,15120,20160,25200,27720,45360,50400,55440,83160,110880,166320,221760,277200,332640,498960,554400,665280,720720,1081080,1441440,2162160,2882880,3603600,4324320,6486480,7207200,8648640,10810800,14414400,17297280,21621600,32432400,36756720,43243200,61261200,73513440,110270160,122522400,147026880,183783600,245044800,294053760,367567200,551350800,698377680,735134400]);

const CAKE_SET = buildSeq((k) => (k * k * k + 5 * k + 6) / 6, 0);
const TETRA_SET = buildSeq((k) => (k * (k + 1) * (k + 2)) / 6, 1);
const SQ_PYR_SET = buildSeq((k) => (k * (k + 1) * (2 * k + 1)) / 6, 1);
const CENTERED_CUBE_SET = buildSeq((k) => k * k * k + Math.pow(k + 1, 3), 0);
const OCTAHEDRAL_SET = buildSeq((k) => (k * (2 * k * k + 1)) / 3, 1);
const STELLA_SET = buildSeq((k) => k * (2 * k * k - 1), 1);
const DODECA_SET = buildSeq((k) => (k * (3 * k - 1) * (3 * k - 2)) / 2, 1);
const ICOSA_SET = buildSeq((k) => (k * (5 * k * k - 5 * k + 2)) / 2, 1);
const PENTATOPE_SET = buildSeq((k) => (k * (k + 1) * (k + 2) * (k + 3)) / 24, 1);
const SQ_TRI_SET = new Set([0, 1, 36, 1225, 41616, 1413721, 48024900]);
const MERSENNE_SET = new Set([3, 7, 31, 127, 2047, 8191, 131071, 524287, 8388607, 536870911]);
const FERMAT_SET = new Set([3, 5, 17, 257, 65537]);
const REPUNIT_SET = new Set([11, 111, 1111, 11111, 111111, 1111111, 11111111, 111111111]);
const CULLEN_SET = buildSeq((k) => k * Math.pow(2, k) + 1, 0);
const WOODALL_SET = buildSeq((k) => k * Math.pow(2, k) - 1, 1);
const THABIT_SET = buildSeq((k) => 3 * Math.pow(2, k) - 1, 0);
const CAROL_SET = buildSeq((k) => Math.pow(Math.pow(2, k) - 1, 2) - 2, 2);
const KYNEA_SET = buildSeq((k) => Math.pow(Math.pow(2, k) + 1, 2) - 2, 1);
const POW3_SET = buildSeq((k) => Math.pow(3, k), 0);
const POW5_SET = buildSeq((k) => Math.pow(5, k), 0);
const POW6_SET = buildSeq((k) => Math.pow(6, k), 0);
const POW7_SET = buildSeq((k) => Math.pow(7, k), 0);
const POW11_SET = buildSeq((k) => Math.pow(11, k), 0);
const POW12_SET = buildSeq((k) => Math.pow(12, k), 0);

const isIntSq = (d: number): number => {
  if (d < 0) return -1;
  const s = Math.round(Math.sqrt(d));
  return s * s === d ? s : -1;
};

const dSumOf = (x: number): number => {
  let s = 0;
  while (x > 0) {
    s += x % 10;
    x = (x / 10) | 0;
  }
  return s;
};

const dProdOf = (n: number): number => {
  if (n === 0) return 0;
  let p = 1;
  let x = n;
  while (x > 0) {
    p *= x % 10;
    x = (x / 10) | 0;
  }
  return p;
};

const happyCheck = (n: number): boolean => {
  if (n <= 0) return false;
  let x = n;
  while (x !== 1 && x !== 4) {
    let s = 0;
    while (x > 0) {
      const d = x % 10;
      s += d * d;
      x = (x / 10) | 0;
    }
    x = s;
  }
  return x === 1;
};

const multPersistence = (n: number): number => {
  let x = n;
  let steps = 0;
  while (x >= 10) {
    x = dProdOf(x);
    steps++;
  }
  return steps;
};

const addPersistence = (n: number): number => {
  let x = n;
  let steps = 0;
  while (x >= 10) {
    x = dSumOf(x);
    steps++;
  }
  return steps;
};

const gcd = (x: number, y: number): number => {
  while (y) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
};

const totalExp = (a: NumberAnalysis): number => {
  let t = 0;
  for (const f of a.primeFactors) t += f.exponent;
  return t;
};

const isPalStr = (s: string): boolean => {
  for (let i = 0, j = s.length - 1; i < j; i++, j--) if (s[i] !== s[j]) return false;
  return true;
};

const POS_SQUARES = new Set([1, 4, 9, 16, 25, 36, 49, 64, 81]);
const CUBES_SMALL = new Set([1, 8, 27, 64]);
const FACT_SMALL = new Set([1, 2, 6, 24, 120, 720, 5040, 40320, 362880]);

export const MATH_AND_THEORY_BADGES: InternalBadgeDef[] = [
  // === 1. DIGITAL ROOTS 1–9 & MODULAR / CHECKSUMS ===
  b('dr-1', 'The Monad Echo', 'math', 111111111, 'Digital root equals 1 (n > 0, n ≡ 1 mod 9).', 'Fold every digit inward until unity remains.', (n) => n > 0 && (n - 1) % 9 === 0),
  b('dr-2', 'The Dyad Pulse', 'math', 111111111, 'Digital root equals 2 (n > 0, n ≡ 2 mod 9).', 'Repeatedly sum digits until a quiet pair answers.', (n) => n > 0 && (n - 1) % 9 === 1),
  b('dr-3', 'The Triad Spark', 'math', 111111111, 'Digital root equals 3 (n > 0, n ≡ 3 mod 9).', 'Collapse the digits; the triangle survives.', (n) => n > 0 && (n - 1) % 9 === 2),
  b('dr-4', 'The Tetrad Anchor', 'math', 111111111, 'Digital root equals 4 (n > 0, n ≡ 4 mod 9).', 'Four corners hold steady once nines are cast away.', (n) => n > 0 && (n - 1) % 9 === 3),
  b('dr-5', 'The Pentad Drift', 'math', 111111111, 'Digital root equals 5 (n > 0, n ≡ 5 mod 9).', 'Cast out nines and land at the midpoint of ten.', (n) => n > 0 && (n - 1) % 9 === 4),
  b('dr-6', 'The Hexad Bloom', 'math', 111111111, 'Digital root equals 6 (n > 0, n ≡ 6 mod 9).', 'A six-petaled core emerges from the digits.', (n) => n > 0 && (n - 1) % 9 === 5),
  b('dr-7', 'The Heptad Veil', 'math', 111111111, 'Digital root equals 7 (n > 0, n ≡ 7 mod 9).', 'Sum, reduce, repeat—seven waits behind the veil.', (n) => n > 0 && (n - 1) % 9 === 6),
  b('dr-8', 'The Octad Loop', 'math', 111111111, 'Digital root equals 8 (n > 0, n ≡ 8 mod 9).', 'One step shy of nine, looping inward.', (n) => n > 0 && (n - 1) % 9 === 7),
  b('dr-9', 'The Ennead Crown', 'math', 111111111, 'Digital root equals 9 (n > 0, divisible by 9).', 'Every fold returns to the throne of nine.', (n) => n > 0 && n % 9 === 0),

  b('pythagorean-prime', 'Pythagorean Beacon', 'number-theory', 25423491, 'Prime congruent to 1 mod 4 (expressible as a² + b²).', 'Indivisible, yet splits into two integer squares.', (n, a) => a.isPrime && n % 4 === 1),
  b('gaussian-prime', 'Gaussian Fortress', 'number-theory', 25424042, 'Prime congruent to 3 mod 4.', 'Refuses to factor even in the complex plane.', (n, a) => a.isPrime && n % 4 === 3),
  b('eisenstein-prime', 'Eisenstein Lattice', 'number-theory', 25424150, 'Prime congruent to 2 mod 3.', 'Indivisible inside the hexagonal integers.', (n, a) => a.isPrime && n % 3 === 2),
  b('hexagonal-prime', 'Hexagonal Prime', 'number-theory', 25423383, 'Prime congruent to 1 mod 6.', 'One step past a multiple of six.', (n, a) => a.isPrime && n % 6 === 1),
  b('clockwork-prime', 'Clockwork Prime', 'number-theory', 6356000, 'Prime congruent to 23 mod 24.', 'Ticks at the final hour of a 24-hour dial.', (n, a) => a.isPrime && n % 24 === 23),
  b('seven-tailed-prime', 'Seven-Tailed Prime', 'number-theory', 12711500, 'Prime ending in digit 7.', 'Indivisible and ends in lucky 7.', (n, a) => a.isPrime && n % 10 === 7),

  b('mod6-flank', 'Twin-Prime Corridor', 'number-theory', 333333333, 'Congruent to ±1 mod 6.', 'Where all primes > 3 live.', (n) => n % 6 === 1 || n % 6 === 5),
  b('mod8-one', 'Octal Spark', 'math', 125000000, 'Remainder 1 modulo 8.', 'A single unit hangs over an eight-part cycle.', (n) => n % 8 === 1),
  b('mod8-seven', 'Seven-Eighths Ghost', 'math', 125000000, 'Remainder 7 modulo 8.', 'Last three binary bits are all 1s.', (n) => n % 8 === 7),
  b('mod12-zenith', 'Midnight Chime', 'math', 83333334, 'Divisible by 12.', 'Both 3 and 4 agree this strikes noon.', (n) => n % 12 === 0),
  b('mod12-one', 'Clock-One Lane', 'number-theory', 83333334, 'Remainder 1 modulo 12.', 'Sits at 1 on a 12-hour clock.', (n) => n % 12 === 1),
  b('mod12-eleven', 'Clock-Eleven Lane', 'number-theory', 83333333, 'Remainder 11 modulo 12.', 'One tick shy of noon.', (n) => n % 12 === 11),
  b('mod24-full', 'Full Day Cycle', 'math', 41666667, 'Divisible by 24.', 'A complete rotation of the 24-hour wheel.', (n) => n % 24 === 0),
  b('mod24-mirror', 'Twenty-Four Mirror', 'number-theory', 83333333, 'Congruent to ±1 mod 24.', 'Flanks a full day by one tick.', (n) => n % 24 === 1 || n % 24 === 23),
  b('mod64-bound', '64-Bit Boundary', 'math', 15625000, 'Divisible by 64.', 'Six silent zeros trail in base 2.', (n) => n % 64 === 0),
  b('mod97-iban', 'IBAN Sentinel', 'math', 10309279, 'Remainder 1 modulo 97 (ISO 7064).', 'Divide by 97; a lone survivor remains.', (n) => n % 97 === 1),
  b('mod100-end', 'Century Stamp', 'math', 10000000, 'Divisible by 100 (ends in 00).', 'Double-zero seal.', (n) => n % 100 === 0),
  b('mod360-circle', 'Full Circle 360', 'math', 2777778, 'Divisible by 360.', 'A whole number of geometric rotations.', (n) => n % 360 === 0),
  b('mod999-tri', 'Triplet Nine-Nine-Nine', 'number-theory', 1001002, 'Divisible by 999.', 'Three-digit blocks sum to a multiple of 999.', (n) => n % 999 === 0),
  b('mod1000-gate', 'Millennium Gate', 'math', 1000000, 'Divisible by 1,000.', 'A trio of zeros anchors the tail.', (n) => n % 1000 === 0),
  b('mod1001-chord', "Scheherazade's Chord", 'number-theory', 999001, 'Divisible by 1,001 (7 × 11 × 13).', 'Seven, eleven, and thirteen strike in unison.', (n) => n % 1001 === 0),

  b('luhn-valid', 'Luhn Verified', 'math', 100000000, 'Passes the Luhn mod-10 payment card checksum.', 'Double every second digit from right and hit mod 10.', (_n, a) => {
    const s = a.digits;
    let sum = 0;
    for (let i = 0; i < s.length; i++) {
      let v = s.charCodeAt(s.length - 1 - i) - 48;
      if (i % 2 === 1) { v *= 2; if (v > 9) v -= 9; }
      sum += v;
    }
    return sum % 10 === 0;
  }),
  b('isbn10-valid', "Librarian's Seal", 'math', 90909091, 'Weighted positional sum ∑(L − i)·dᵢ ≡ 0 mod 11.', 'Weight each digit by countdown index and clear 11.', (_n, a) => {
    const s = a.digits;
    let sum = 0;
    for (let i = 0; i < s.length; i++) sum += (s.length - i) * (s.charCodeAt(i) - 48);
    return sum % 11 === 0;
  }),
  b('ean13-valid', 'Barcode Parity', 'math', 100000000, 'Alternating 1–3 right-to-left weighted sum ≡ 0 mod 10.', 'Alternate weights 1 and 3 from the tail.', (_n, a) => {
    const s = a.digits;
    let sum = 0;
    for (let i = 0; i < s.length; i++) sum += (s.charCodeAt(s.length - 1 - i) - 48) * (i % 2 === 0 ? 1 : 3);
    return sum % 10 === 0;
  }),
  b('damm-valid', 'Damm Quasigroup', 'math', 100000000, 'Passes the Damm order-10 quasigroup checksum.', 'Walk a 10×10 Latin square back to zero.', (_n, a) => {
    const t = [
      [0,3,1,7,5,9,8,6,4,2],[7,0,9,2,1,5,4,8,6,3],[4,2,0,6,8,7,1,3,5,9],[1,7,5,0,9,8,3,4,2,6],[6,1,2,3,0,4,5,9,7,8],
      [3,6,7,4,2,0,9,5,8,1],[5,8,6,9,7,2,0,1,3,4],[8,9,4,5,3,6,2,0,1,7],[9,4,3,8,6,1,7,2,0,5],[2,5,8,1,4,3,6,7,9,0]
    ];
    let cur = 0;
    for (let i = 0; i < a.digits.length; i++) cur = t[cur][a.digits.charCodeAt(i) - 48];
    return cur === 0;
  }),
  b('alt-sum-zero', 'True Balance Scale', 'math', 86000000, 'Literal alternating digit sum equals 0.', 'Odd and even positions weigh the exact same.', (_n, a) => {
    let sum = 0;
    for (let i = 0; i < a.digits.length; i++) {
      const d = a.digits.charCodeAt(i) - 48;
      sum += i % 2 === 0 ? d : -d;
    }
    return sum === 0;
  }),
  b('tail-sum-mirror', 'Tail-Sum Mirror', 'math', 100000000, 'Last digit matches the last digit of its digit sum.', 'Drop the final digit and the rest sum to a multiple of 10.', (n, a) => n % 10 === a.digitSum % 10),
  b('qr-mod7', 'Heptadic Square', 'number-theory', 428571429, 'Non-zero quadratic residue mod 7.', 'A hidden square mod 7.', (n) => { const r = n % 7; return r === 1 || r === 2 || r === 4; }),
  b('qnr-mod7', 'Heptadic Shadow', 'number-theory', 428571429, 'Quadratic non-residue mod 7.', 'No integer squared lands here mod 7.', (n) => { const r = n % 7; return r === 3 || r === 5 || r === 6; }),
  b('qr-mod11', 'Undecimal Square', 'number-theory', 454545455, 'Non-zero quadratic residue mod 11.', 'Five residues out of 11 wear a square crown.', (n) => { const r = n % 11; return r === 1 || r === 3 || r === 4 || r === 5 || r === 9; }),
  b('qr-mod13', 'Tridecimal Square', 'number-theory', 461538462, 'Non-zero quadratic residue mod 13.', 'Six mod-13 residues born from squaring.', (n) => { const r = n % 13; return r === 1 || r === 3 || r === 4 || r === 9 || r === 10 || r === 12; }),
  b('cubic-mod7', 'Cubic Crown (Mod 7)', 'number-theory', 285714286, 'Non-zero cubic residue mod 7 (1 or 6).', 'Cube any integer mod 7 for ±1.', (n) => n % 7 === 1 || n % 7 === 6),
  b('prim-root-7', 'Septenary Generator', 'number-theory', 285714285, 'Congruent to a primitive root mod 7 (3 or 5).', 'Generates all non-zero residues mod 7.', (n) => n % 7 === 3 || n % 7 === 5),
  b('fermat-pseudo-2', "Fermat's Masquerade", 'number-theory', 5597, 'Composite odd n satisfying 2^(n−1) ≡ 1 mod n.', 'Wears a prime disguise under base-2 Fermat test.', (n, a) => {
    if (n < 4 || a.isPrime || n % 2 === 0) return false;
    let res = 1n, base = 2n, exp = BigInt(n - 1), mod = BigInt(n);
    while (exp > 0n) { if (exp & 1n) res = (res * base) % mod; base = (base * base) % mod; exp >>= 1n; }
    return res === 1n;
  }),
  b('sunzi-riddle', "Sunzi's Riddle", 'number-theory', 9523810, 'Satisfies n ≡ 23 mod 105 (CRT classic).', 'Count by 3s leave 2, 5s leave 3, 7s leave 2.', (n) => n % 105 === 23),

  // === 2. DIVISIBILITY & PARITY ===
  b('even', 'Even Tide', 'number-theory', 500000000, 'Divisible by 2.', 'Splits cleanly down the middle.', (n) => n % 2 === 0),
  b('odd', 'Odd Spark', 'number-theory', 500000000, 'Odd integer (n mod 2 = 1).', 'Leaves 1 behind when halved.', (n) => n % 2 === 1),
  b('mult-3', 'Triple Step', 'number-theory', 333333334, 'Divisible by 3.', 'Marches in threes.', (n) => n % 3 === 0),
  b('mult-4', 'Fourfold Frame', 'number-theory', 250000000, 'Divisible by 4.', 'Quartered without remainder.', (n) => n % 4 === 0),
  b('mult-5', 'Five-Star Beat', 'number-theory', 200000000, 'Divisible by 5.', 'Ends in 0 or 5.', (n) => n % 5 === 0),
  b('mult-6', 'Hex Harmonic', 'number-theory', 166666667, 'Divisible by 6.', 'Even and threefold.', (n) => n % 6 === 0),
  b('mult-7', 'Heptagonal Beat', 'number-theory', 142857143, 'Divisible by 7.', 'Seven equal steps from zero.', (n) => n % 7 === 0),
  b('mult-8', 'Octave Pulse', 'number-theory', 125000000, 'Divisible by 8.', 'Halves three times in a row.', (n) => n % 8 === 0),
  b('mult-9', 'Ninefold Knot', 'number-theory', 111111112, 'Divisible by 9.', 'Digital root loops to 9.', (n) => n % 9 === 0),
  b('mult-10', 'Decade Anchor', 'number-theory', 100000000, 'Divisible by 10.', 'Finishes on a crisp zero.', (n) => n % 10 === 0),
  b('mult-11', 'Alternating Zero', 'number-theory', 90909091, 'Divisible by 11.', 'Alternating digit sum clears 11.', (n) => n % 11 === 0),
  b('mult-13', "Baker's Dozen", 'number-theory', 76923077, 'Divisible by 13.', 'Measured in baker’s dozens.', (n) => n % 13 === 0),
  b('mult-15', 'Quarter-Hour', 'number-theory', 66666667, 'Divisible by 15.', 'Multiple of 3 and 5.', (n) => n % 15 === 0),
  b('mult-17', "Gauss's Heptadecagon", 'number-theory', 58823530, 'Divisible by Fermat prime 17.', 'Constructible 17-gon factor.', (n) => n % 17 === 0),
  b('mult-19', 'Metonic Cycle', 'number-theory', 52631579, 'Divisible by 19.', 'Lunar-solar Metonic period.', (n) => n % 19 === 0),
  b('mult-23', 'Enigma Twenty-Three', 'number-theory', 43478261, 'Divisible by 23.', 'Split by the 9th prime.', (n) => n % 23 === 0),
  b('mult-25', 'Quarter Century', 'number-theory', 40000000, 'Divisible by 25.', 'Ends in 00, 25, 50, or 75.', (n) => n % 25 === 0),
  b('mult-29', 'Lunar Twenty-Nine', 'number-theory', 34482759, 'Divisible by 29.', 'Divided by 29.', (n) => n % 29 === 0),
  b('mult-37', 'Repunit Breaker', 'number-theory', 27027028, 'Divisible by 37.', 'Factor of 111 and 999.', (n) => n % 37 === 0),
  b('mult-42', 'Cosmic Divisor', 'number-theory', 23809524, 'Divisible by 42.', 'Multiple of the Ultimate Answer.', (n) => n % 42 === 0),
  b('mult-50', 'Half-Century', 'number-theory', 20000000, 'Divisible by 50.', 'Ends in 00 or 50.', (n) => n % 50 === 0),
  b('mult-73', "Sheldon's Echo", 'number-theory', 13698631, 'Divisible by 73.', 'The 21st prime, mirror of 37.', (n) => n % 73 === 0),
  b('mult-111', 'Repunit Echo', 'number-theory', 9009010, 'Divisible by 111.', 'Shares a rhythm with 111.', (n) => n % 111 === 0),
  b('mult-137', 'Fine-Structure Key', 'number-theory', 7299271, 'Divisible by 137.', 'Inverse fine-structure constant.', (n) => n % 137 === 0),

  // === 3. PRIMALITY & FACTORIZATION DEEP LORE ===
  b('zero-one', 'Identity Element', 'math', 2, 'Additive (0) or multiplicative (1) identity.', 'Neither prime nor composite.', (n) => n === 0 || n === 1),
  b('prime', 'Prime Number', 'math', 50847534, 'Indivisible integer ≥ 2.', 'Only 1 and itself divide it.', (_n, a) => a.isPrime),
  b('composite', 'Composite Number', 'math', 949152464, 'Integer ≥ 4 with proper factors.', 'Factorable into smaller primes.', (n, a) => n >= 4 && !a.isPrime),
  b('semiprime', 'Semiprime Pair', 'number-theory', 160788536, 'Product of exactly 2 primes (Ω(n) = 2).', 'Built from two prime factors.', (n, a) => n >= 4 && !a.isPrime && totalExp(a) === 2),
  b('sphenic', 'Tri-Prime Weaver', 'number-theory', 203800000, 'Sphenic: product of 3 distinct primes.', 'Three unique prime threads.', (n, a) => n >= 30 && a.primeFactors.length === 3 && totalExp(a) === 3),
  b('squarefree', 'Pure Radical', 'number-theory', 607927102, 'Squarefree (no repeated prime factors).', 'Every prime factor appears at most once.', (n, a) => n >= 1 && a.primeFactors.every((f) => f.exponent === 1)),
  b('squareful', 'Square-Rooted', 'number-theory', 392072875, 'Contains at least one squared prime factor.', 'Hides a repeated prime factor.', (n, a) => n >= 4 && a.primeFactors.some((f) => f.exponent >= 2)),
  b('omega-dist-4', 'Quad-Prime Mosaic', 'number-theory', 269496000, 'Exactly 4 distinct prime factors.', 'Four different prime seeds.', (_n, a) => a.primeFactors.length === 4),
  b('omega-dist-5', 'Penta-Prime Codex', 'number-theory', 114505667, 'Exactly 5 distinct prime factors.', 'Five distinct prime signatures.', (_n, a) => a.primeFactors.length === 5),
  b('omega-dist-6p', 'Hexa-Prime Leviathan', 'number-theory', 26131333, '6 or more distinct prime factors.', 'Half a dozen unique primes dwell within.', (_n, a) => a.primeFactors.length >= 6),
  b('omega-big-3', 'Cubic Factor (Ω=3)', 'number-theory', 229773667, 'Total prime exponent sum Ω(n) = 3.', 'Three prime building blocks total.', (n, a) => n >= 8 && totalExp(a) === 3),
  b('omega-big-4', 'Quartic Factor (Ω=4)', 'number-theory', 212777000, 'Total prime exponent sum Ω(n) = 4.', 'Four prime steps from unity.', (n, a) => n >= 16 && totalExp(a) === 4),
  b('omega-big-5', 'Quintic Factor (Ω=5)', 'number-theory', 150626000, 'Total prime exponent sum Ω(n) = 5.', 'Five prime exponents summed.', (n, a) => n >= 32 && totalExp(a) === 5),
  b('omega-big-6', 'Sextic Factor (Ω=6)', 'number-theory', 91537333, 'Total prime exponent sum Ω(n) = 6.', 'Six prime multiplicities stacked.', (n, a) => n >= 64 && totalExp(a) === 6),
  b('omega-big-7', 'Septic Factor (Ω=7)', 'number-theory', 50787000, 'Total prime exponent sum Ω(n) = 7.', 'Seven prime factors with repetition.', (n, a) => n >= 128 && totalExp(a) === 7),
  b('omega-big-8p', 'Octic+ Cascade (Ω≥8)', 'number-theory', 52868333, 'Total prime exponent sum Ω(n) ≥ 8.', 'Deeply composite: 8+ prime factors.', (n, a) => n >= 256 && totalExp(a) >= 8),
  b('powerful', 'Powerful Titan', 'number-theory', 67230, 'Every prime factor has exponent ≥ 2.', 'No prime factor appears once.', (n, a) => n >= 1 && a.primeFactors.every((f) => f.exponent >= 2)),
  b('achilles', "Achilles' Heel", 'number-theory', 34561, 'Powerful number that is not a perfect power.', 'Mighty exponents, yet gcd(exponents) = 1.', (n, a) => {
    if (n < 72 || !a.primeFactors.every((f) => f.exponent >= 2)) return false;
    let g = 0;
    for (const f of a.primeFactors) g = gcd(g, f.exponent);
    return g === 1;
  }),
  b('blum-int', "Blum's Vault", 'number-theory', 38382333, 'Product of two distinct primes both ≡ 3 mod 4.', 'Cryptographic twin-3-mod-4 semiprime.', (n, a) => n >= 21 && a.primeFactors.length === 2 && totalExp(a) === 2 && a.primeFactors[0].prime % 4 === 3 && a.primeFactors[1].prime % 4 === 3),
  b('twin-prime', 'Twin Prime', 'number-theory', 6849011, 'Prime p where p − 2 or p + 2 is prime.', 'Prime with a neighbor 2 away.', (n, a) => a.isPrime && (isPrime(n - 2) || isPrime(n + 2))),
  b('cousin-prime', 'Cousin Prime', 'number-theory', 6849359, 'Prime p where p − 4 or p + 4 is prime.', 'Prime kin 4 steps away.', (n, a) => a.isPrime && (isPrime(n - 4) || isPrime(n + 4))),
  b('sexy-prime', 'Hex-Gap Prime', 'number-theory', 12939931, 'Prime p where p − 6 or p + 6 is prime.', 'Separated by a gap of six.', (n, a) => a.isPrime && (isPrime(n - 6) || isPrime(n + 6))),
  b('isolated-prime', 'Lone Wolf Prime', 'number-theory', 43998523, 'Prime with neither p − 2 nor p + 2 prime.', 'No twin prime neighbor.', (n, a) => a.isPrime && !isPrime(n - 2) && !isPrime(n + 2)),
  b('sophie-germain', "Sophie's Torch", 'number-theory', 3308859, 'Prime p where 2p + 1 is prime.', 'Double it and add 1; stays prime.', (n, a) => a.isPrime && isPrime(2 * n + 1)),
  b('safe-prime', 'Safe Citadel', 'number-theory', 1775675, 'Prime p where (p − 1)/2 is prime.', 'Halve its predecessor for another prime.', (n, a) => n >= 5 && a.isPrime && (n - 1) % 2 === 0 && isPrime((n - 1) / 2)),
  b('chen-prime', "Chen's Twin", 'number-theory', 14176573, 'Prime p where p + 2 is prime or semiprime.', 'Two steps ahead is prime or semiprime.', (n, a) => {
    if (!a.isPrime) return false;
    const m = n + 2;
    if (isPrime(m)) return true;
    for (let d = 2; d * d <= m; d++) if (m % d === 0) return isPrime(m / d);
    return false;
  }),
  b('emirp', 'Mirror Emirp', 'math', 4809260, 'Non-palindromic prime whose reversal is also prime.', 'Reverse its digits for another prime.', (n, a) => {
    if (!a.isPrime) return false;
    const rev = Number(a.digits.split('').reverse().join(''));
    return rev !== n && isPrime(rev);
  }),
  b('palindromic-prime', 'Palindromic Prime', 'math', 5953, 'Prime that reads the same forwards and backwards.', 'Symmetric and indivisible.', (_n, a) => a.isPrime && isPalStr(a.digits)),
  b('left-trunc-prime', 'Left-Shear Prime', 'math', 2166, 'Zero-free prime remaining prime as leading digits are stripped.', 'Peel from left and stay prime.', (_n, a) => {
    if (!a.isPrime || a.digits.includes('0')) return false;
    for (let i = 1; i < a.digits.length; i++) if (!isPrime(Number(a.digits.slice(i)))) return false;
    return true;
  }),
  b('right-trunc-prime', 'Right-Shear Prime', 'math', 83, 'Remains prime as trailing digits are stripped.', 'Chop from right and stay prime.', (n, a) => {
    if (!a.isPrime) return false;
    let t = (n / 10) | 0;
    while (t > 0) { if (!isPrime(t)) return false; t = (t / 10) | 0; }
    return true;
  }),
  b('circular-prime', 'Ouroboros Prime', 'math', 55, 'Every cyclic digit rotation is prime.', 'Spin its digits in a ring—all prime.', (_n, a) => {
    if (!a.isPrime) return false;
    const s = a.digits;
    if (s.length > 1 && s.includes('0')) return false;
    for (let i = 1; i < s.length; i++) if (!isPrime(Number(s.slice(i) + s.slice(0, i)))) return false;
    return true;
  }),
  b('cuban-prime', 'Cuban Prime', 'number-theory', 3325, 'Prime difference of two consecutive cubes.', 'Gap between consecutive cubes.', (n, a) => {
    if (n < 7 || !a.isPrime) return false;
    const r = isIntSq(12 * n - 3);
    return r > 3 && (r - 3) % 6 === 0;
  }),
  b('pierpont-prime', 'Pierpont Prime', 'number-theory', 65, 'Prime p where p − 1 is 3-smooth.', 'One more than 2^u · 3^v.', (n, a) => {
    if (!a.isPrime) return false;
    let rem = n - 1;
    while (rem % 2 === 0) rem /= 2;
    while (rem % 3 === 0) rem /= 3;
    return rem === 1;
  }),
  b('smith-number', 'Agent Smith', 'math', 25073000, 'Composite whose digit sum equals digit sum of its prime factors.', 'Factor digits sum to the same total.', (n, a) => {
    if (n < 4 || a.isPrime) return false;
    let pSum = 0;
    for (const f of a.primeFactors) pSum += dSumOf(f.prime) * f.exponent;
    return pSum === a.digitSum;
  }),
  b('hoax-number', 'The Great Hoax', 'math', 29799667, 'Composite whose digit sum equals digit sum of distinct prime factors.', 'Distinct prime factor digits sum to digitSum.', (n, a) => {
    if (n < 4 || a.isPrime) return false;
    let pSum = 0;
    for (const f of a.primeFactors) pSum += dSumOf(f.prime);
    return pSum === a.digitSum;
  }),
  b('smooth-3', 'Harmonic Triad (3-Smooth)', 'number-theory', 306, 'All prime factors ≤ 3.', 'Only 2s and 3s.', (n, a) => n >= 1 && a.primeFactors.every((f) => f.prime <= 3)),
  b('smooth-5', 'Hamming Regular (5-Smooth)', 'number-theory', 1529, 'All prime factors ≤ 5.', 'Built solely from 2, 3, and 5.', (n, a) => n >= 1 && a.primeFactors.every((f) => f.prime <= 5)),
  b('smooth-7', 'Humble Seven (7-Smooth)', 'number-theory', 5193, 'All prime factors ≤ 7.', 'No prime above 7.', (n, a) => n >= 1 && a.primeFactors.every((f) => f.prime <= 7)),
  b('smooth-11', 'Eleven-Bound (11-Smooth)', 'number-theory', 12866, 'All prime factors ≤ 11.', 'Factors ≤ 11.', (n, a) => n >= 1 && a.primeFactors.every((f) => f.prime <= 11)),
  b('smooth-13', 'Thirteen-Bound (13-Smooth)', 'number-theory', 27364, 'All prime factors ≤ 13.', 'Factors ≤ 13.', (n, a) => n >= 1 && a.primeFactors.every((f) => f.prime <= 13)),
  b('rough-5', 'Five-Rough Granite', 'number-theory', 333333332, 'Coprime to 6 (all prime factors ≥ 5).', 'Untouched by 2 or 3.', (n) => n >= 2 && n % 2 !== 0 && n % 3 !== 0),
  b('rough-7', 'Seven-Rough Bastion', 'number-theory', 266666665, 'Coprime to 30 (all prime factors ≥ 7).', 'Immune to 2, 3, and 5.', (n) => n >= 2 && n % 2 !== 0 && n % 3 !== 0 && n % 5 !== 0),
  b('rough-11', 'Eleven-Rough Monolith', 'number-theory', 228571427, 'Coprime to 210 (all prime factors ≥ 11).', 'No single-digit prime divides it.', (n) => n >= 2 && n % 2 !== 0 && n % 3 !== 0 && n % 5 !== 0 && n % 7 !== 0),
  b('rough-13', 'Thirteen-Rough Obelisk', 'number-theory', 207792206, 'Coprime to 2310 (all prime factors ≥ 13).', 'Every prime factor ≥ 13.', (n) => n >= 2 && n % 2 !== 0 && n % 3 !== 0 && n % 5 !== 0 && n % 7 !== 0 && n % 11 !== 0),
  b('lpf-gt-1000', 'Millennial Core', 'number-theory', 940722333, 'Largest prime factor > 1,000.', 'A 4-digit prime giant remains.', (n, a) => n > 1000 && a.primeFactors.length > 0 && a.primeFactors[a.primeFactors.length - 1].prime > 1000),
  b('lpf-gt-100000', 'Centum-Kilo Core', 'number-theory', 565909000, 'Largest prime factor > 100,000.', 'Houses a 6+ digit prime factor.', (n, a) => n > 100000 && a.primeFactors.length > 0 && a.primeFactors[a.primeFactors.length - 1].prime > 100000),
  b('lpf-lt-100', 'Century-Capped', 'number-theory', 2932333, 'All prime factors < 100.', 'Every prime factor has ≤ 2 digits.', (n, a) => n >= 2 && a.primeFactors.every((f) => f.prime < 100)),
  b('unusual-num', 'Top-Heavy Unusual', 'number-theory', 670893000, 'Composite whose largest prime factor > √n.', 'One massive prime outweighs √n.', (n, a) => n >= 6 && !a.isPrime && Math.pow(a.primeFactors[a.primeFactors.length - 1].prime, 2) > n),
  b('mono-tail-pf', 'Mono-Tail Factors', 'math', 43356000, '2+ distinct prime factors all ending in the same digit.', 'Every prime factor ends in the same digit.', (_n, a) => a.primeFactors.length >= 2 && a.primeFactors.every((f) => f.prime % 10 === a.primeFactors[0].prime % 10)),
  b('deficient', 'Lean Divisor', 'number-theory', 752389040, 'Deficient: proper divisor sum < n.', 'Parts sum to less than the whole.', (n, a) => n >= 1 && a.properDivisorSum < n),
  b('abundant', 'Overflowing Divisors', 'number-theory', 247610954, 'Abundant: proper divisor sum > n.', 'Proper divisors spill past n.', (n, a) => n >= 1 && a.properDivisorSum > n),
  b('perfect-num', 'Perfect Number', 'number-theory', 5, 'Proper divisors sum exactly to n.', 'σ(n) = 2n.', (n) => PERFECT_SET.has(n)),
  b('highly-composite', 'Highly Composite', 'number-theory', 66, 'More divisors than any smaller positive integer.', 'All-time divisor record.', (n) => HIGHLY_COMPOSITE_SET.has(n)),
  b('div-count-ge-32', 'Divisor Hydra (32+)', 'number-theory', 65000000, 'Has at least 32 positive divisors.', 'Richly divisible structure.', (_n, a) => a.divisorCount >= 32),
  b('div-count-ge-100', 'Centurion Divisors', 'number-theory', 3500000, 'Has at least 100 positive divisors.', 'A hundred ways to divide it.', (_n, a) => a.divisorCount >= 100),

  // === 4. SEQUENCES, FIGURATES & RECURRENCES ===
  b('perfect-square', 'Perfect Square', 'math', 31623, 'Square of an integer (k²).', 'Forms a k × k grid.', (n) => isIntSq(n) !== -1),
  b('perfect-cube', 'Perfect Cube', 'math', 1000, 'Cube of an integer (k³).', 'Forms a k × k × k cube.', (n) => { const r = Math.round(Math.cbrt(n)); return r * r * r === n; }),
  b('fibonacci', 'Fibonacci Number', 'math', 44, 'Member of the Fibonacci sequence.', 'Sum of the two preceding terms.', (n) => FIB_SET.has(n)),
  b('lucas', 'Shadow of Fibonacci', 'math', 44, 'Lucas number (2, 1, 3, 4, 7, 11, ...).', 'Fibonacci’s twin starting 2, 1.', (n) => LUCAS_SET.has(n)),
  b('pell', 'Silver Ratio Climber', 'math', 25, 'Pell number (0, 1, 2, 5, 12, 29, ...).', '2P(n−1) + P(n−2).', (n) => PELL_SET.has(n)),
  b('pell-lucas', 'Twin Silver Echo', 'math', 23, 'Pell-Lucas number.', 'Starts 2, 2 with Pell recurrence.', (n) => PELL_LUCAS_SET.has(n)),
  b('tribonacci', 'Three-Step Echo', 'math', 35, 'Tribonacci number (sum of previous 3).', 'Three predecessors forge the next.', (n) => TRIB_SET.has(n)),
  b('tetranacci', 'Fourfold Cascade', 'math', 33, 'Tetranacci number (sum of previous 4).', 'Four prior terms collide.', (n) => TETRANACCI_SET.has(n)),
  b('pentanacci', 'Five-Memory Chain', 'math', 32, 'Pentanacci number (sum of previous 5).', 'Five terms combine.', (n) => PENTA_SET.has(n)),
  b('padovan', 'Spiral Architect', 'math', 72, 'Padovan sequence P(n−2) + P(n−3).', 'Skip one and add the two behind.', (n) => PADOVAN_SET.has(n)),
  b('perrin', 'Plastic Pseudoprime', 'math', 71, 'Perrin sequence (3, 0, 2, ...).', 'Padovan’s quirky cousin.', (n) => PERRIN_SET.has(n)),
  b('jacobsthal', 'Double-Back Ladder', 'math', 31, 'Jacobsthal J(n−1) + 2J(n−2).', 'Previous plus twice the one before.', (n) => JACOB_SET.has(n)),
  b('jacobsthal-lucas', 'Alternating Power Twin', 'math', 30, 'Jacobsthal-Lucas 2^n + (−1)^n.', 'One away from a power of 2.', (n) => JACOB_LUCAS_SET.has(n)),
  b('leonardo', 'Heap Master', 'math', 42, 'Leonardo number L(n−1) + L(n−2) + 1.', 'Fibonacci with +1 boost.', (n) => LEONARDO_SET.has(n)),
  b('narayana', 'Eternal Herd', 'math', 54, 'Narayana’s cows a(n−1) + a(n−3).', 'Three-year maturing herd.', (n) => NARAYANA_SET.has(n)),
  b('catalan', 'Bracket Weaver', 'math', 18, 'Catalan number C(2k,k)/(k+1).', 'Balanced parentheses & binary trees.', (n) => CATALAN_SET.has(n)),
  b('bell', 'Set Partitioner', 'math', 14, 'Bell number (set partitions).', 'Ways to group k items.', (n) => BELL_SET.has(n)),
  b('motzkin', 'Chord Crosser', 'math', 22, 'Motzkin number (non-crossing circle chords).', 'Chords that never cross.', (n) => MOTZKIN_SET.has(n)),
  b('fubini', 'Podium Tie-Maker', 'math', 10, 'Ordered Bell (Fubini) number.', 'Race outcomes with ties.', (n) => FUBINI_SET.has(n)),
  b('sylvester', 'Egyptian Fraction Giant', 'math', 6, 'Sylvester’s sequence.', 'Multiply all prior terms + 1.', (n) => SYLVESTER_SET.has(n)),
  b('primorial', 'Primorial Titan', 'math', 9, 'Product of the first k primes (p#).', 'Multiply primes from 2 up.', (n) => PRIMORIAL_SET.has(n)),
  b('euclid-num', "Euclid's Proof", 'math', 9, 'Primorial plus 1 (p# + 1).', 'One above a primorial.', (n) => EUCLID_SET.has(n)),
  b('kummer-num', "Kummer's Shadow", 'math', 9, 'Primorial minus 1 (p# − 1).', 'One shy of a primorial.', (n) => KUMMER_SET.has(n)),
  b('factorial', 'Factorial Milestone', 'math', 12, 'Exact factorial k!.', 'Product 1 × 2 × ... × k.', (n) => FACTORIAL_SET.has(n)),
  b('double-factorial', 'Double Factorial', 'math', 19, 'Double factorial k!!.', 'Step-by-two product.', (n) => DOUBLE_FACTORIAL_SET.has(n)),
  b('superfactorial', 'Superfactorial', 'math', 6, 'Product of first k factorials.', 'Factorials stacked upon factorials.', (n) => SUPERFACTORIAL_SET.has(n)),
  b('hyperfactorial', 'Hyperfactorial', 'math', 5, 'Product 1^1 · 2^2 · ... · k^k.', 'Each integer raised to itself.', (n) => HYPERFACTORIAL_SET.has(n)),
  b('factorion', 'Factorion', 'math', 4, 'Equals sum of factorials of its digits.', '145 = 1! + 4! + 5!.', (n) => FACTORION_SET.has(n)),
  b('triangular', 'Bowling Pin', 'math', 44721, 'Triangular number k(k+1)/2.', 'Equilateral triangle of dots.', (n) => isIntSq(8 * n + 1) !== -1),
  b('pentagonal', 'Five-Sided Figurate', 'math', 25820, 'Pentagonal number k(3k−1)/2.', 'Nested pentagons.', (n) => { if (n < 1) return false; const s = isIntSq(24 * n + 1); return s !== -1 && (s + 1) % 6 === 0; }),
  b('hexagonal', 'Honeycomb Frame', 'math', 22360, 'Hexagonal number k(2k−1).', 'Growing hexagon lattice.', (n) => { if (n < 1) return false; const s = isIntSq(8 * n + 1); return s !== -1 && (s + 1) % 4 === 0; }),
  b('heptagonal', 'Septagon Builder', 'math', 20000, 'Heptagonal number k(5k−3)/2.', 'Seven-sided figurates.', (n) => { if (n < 1) return false; const s = isIntSq(40 * n + 9); return s !== -1 && (s + 3) % 10 === 0; }),
  b('octagonal', 'Stop-Sign Figurate', 'math', 18257, 'Octagonal number k(3k−2).', 'Eight-sided dot lattice.', (n) => { if (n < 1) return false; const s = isIntSq(3 * n + 1); return s !== -1 && (s + 1) % 3 === 0; }),
  b('nonagonal', 'Enneagon Lattice', 'math', 16903, 'Nonagonal number k(7k−5)/2.', 'Nine sides per nested polygon.', (n) => { if (n < 1) return false; const s = isIntSq(56 * n + 25); return s !== -1 && (s + 5) % 14 === 0; }),
  b('decagonal', 'Tenfold Ring', 'math', 15811, 'Decagonal number k(4k−3).', 'Ten-sided figurate polygon.', (n) => { if (n < 1) return false; const s = isIntSq(16 * n + 9); return s !== -1 && (s + 3) % 8 === 0; }),
  b('centered-tri', 'Tri-Core Ripple', 'math', 25820, 'Centered triangular number.', 'Dot wrapped in triangles.', (n) => { if (n < 1) return false; const s = isIntSq(24 * n - 15); return s >= 3 && (s - 3) % 6 === 0; }),
  b('centered-sq', 'Diamond Quilt', 'math', 22361, 'Centered square number 2k²+2k+1.', 'Tilted diamond grid.', (n) => { if (n < 1) return false; const s = isIntSq(2 * n - 1); return s !== -1 && s % 2 === 1; }),
  b('centered-hex', 'Hex-Tile Hive', 'math', 18257, 'Centered hexagonal number 3k(k+1)+1.', 'Board-game hex grid.', (n) => { if (n < 1) return false; const s = isIntSq(12 * n - 3); return s >= 3 && (s - 3) % 6 === 0; }),
  b('star-num', 'Six-Pointed Star', 'math', 12910, 'Star number 6k(k+1)+1.', 'Chinese Checkers hexagram.', (n) => { if (n < 1) return false; const s = isIntSq(6 * n + 3); return s >= 3 && (s - 3) % 6 === 0; }),
  b('pronic', 'Almost Square', 'math', 31623, 'Pronic number k(k+1).', 'Product of two consecutive integers.', (n) => isIntSq(4 * n + 1) !== -1),
  b('lazy-caterer', 'Pizza Slicer', 'math', 44721, 'Lazy caterer k(k+1)/2 + 1.', 'Max pizza slices from k cuts.', (n) => n >= 1 && isIntSq(8 * n - 7) !== -1),
  b('cake-num', '3D Bakery Cut', 'math', 1818, 'Cake number (k³+5k+6)/6.', 'Max 3D cake pieces from k cuts.', (n) => CAKE_SET.has(n)),
  b('tetrahedral', 'Cannonball Stack', 'math', 1816, 'Tetrahedral number.', 'Spheres in a triangular pyramid.', (n) => TETRA_SET.has(n)),
  b('sq-pyramidal', "Pharaoh's Pyramid", 'math', 1441, 'Square pyramidal number.', 'Sum of first k squares.', (n) => SQ_PYR_SET.has(n)),
  b('centered-cube', 'Crystal Lattice', 'math', 794, 'Centered cube k³+(k+1)³.', 'Sum of two consecutive cubes.', (n) => CENTERED_CUBE_SET.has(n)),
  b('octahedral', 'Eight-Faced Gem', 'math', 1144, 'Octahedral number.', 'Two square pyramids base-to-base.', (n) => OCTAHEDRAL_SET.has(n)),
  b('stella-oct', 'Star Tetrahedron', 'math', 793, 'Stella octangula number.', 'Two interlocking tetrahedra.', (n) => STELLA_SET.has(n)),
  b('dodecahedral', 'Dodecahedral Solid', 'math', 606, 'Dodecahedral figurate.', '12-sided polyhedron count.', (n) => DODECA_SET.has(n)),
  b('icosahedral', 'Icosahedral Solid', 'math', 737, 'Icosahedral figurate.', '20-sided polyhedron count.', (n) => ICOSA_SET.has(n)),
  b('pentatope', '4D Simplex', 'math', 392, 'Pentatope number C(k+3,4).', 'Tetrahedra stacked in 4D.', (n) => PENTATOPE_SET.has(n)),
  b('sq-triangular', "Euler's Double Figurate", 'math', 7, 'Both a square and a triangular number.', 'Only 7 exist below a billion.', (n) => SQ_TRI_SET.has(n)),
  b('mersenne', 'Mersenne Beacon', 'math', 10, 'Mersenne number 2^p − 1.', 'All ones in binary for prime p.', (n) => MERSENNE_SET.has(n)),
  b('fermat', 'Constructible Titan', 'math', 5, 'Fermat number 2^(2^k)+1.', 'Governs ruler-and-compass polygons.', (n) => FERMAT_SET.has(n)),
  b('repunit', 'Decimal Repunit', 'math', 8, 'All-1s decimal number (11, 111, ...).', 'Pure 1s in base 10.', (n) => REPUNIT_SET.has(n)),
  b('cullen', 'Cullen Giant', 'math', 26, 'Cullen number k·2^k + 1.', 'k times 2^k plus 1.', (n) => CULLEN_SET.has(n)),
  b('woodall', 'Woodall Shadow', 'math', 25, 'Woodall number k·2^k − 1.', 'k times 2^k minus 1.', (n) => WOODALL_SET.has(n)),
  b('thabit', 'Thabit Ibn Qurra', 'math', 29, 'Thabit number 3·2^k − 1.', 'Three times a power of 2 minus 1.', (n) => THABIT_SET.has(n)),
  b('carol', 'Carol Number', 'math', 14, '(2^k − 1)² − 2.', 'Symmetric binary pattern.', (n) => CAROL_SET.has(n)),
  b('kynea', 'Kynea Number', 'math', 15, '(2^k + 1)² − 2.', 'Twin of Carol numbers.', (n) => KYNEA_SET.has(n)),
  b('pow3', 'Power of Three', 'math', 19, 'Exact power of 3 (3^k).', 'Pure ternary power.', (n) => POW3_SET.has(n)),
  b('pow5', 'Power of Five', 'math', 13, 'Exact power of 5 (5^k).', 'Pure quinary power.', (n) => POW5_SET.has(n)),
  b('pow6', 'Power of Six', 'math', 12, 'Exact power of 6 (6^k).', 'Pure senary power.', (n) => POW6_SET.has(n)),
  b('pow7', 'Power of Seven', 'math', 11, 'Exact power of 7 (7^k).', 'Pure septenary power.', (n) => POW7_SET.has(n)),
  b('pow11', 'Power of Eleven', 'math', 9, 'Exact power of 11 (11^k).', 'Pascal row in decimal.', (n) => POW11_SET.has(n)),
  b('pow12', 'Power of Twelve', 'math', 9, 'Exact power of 12 (12^k).', 'Pure duodecimal power.', (n) => POW12_SET.has(n)),

  // === 5. ARITHMETIC ALCHEMY (HAPPY/SAD, PERSISTENCE, PRODUCTS) ===
  b('happy-num', 'Blissful Transmuter', 'number-theory', 145674807, 'Happy number: iterated sum of squared digits reaches 1.', 'Square and sum digits until unity.', (n) => happyCheck(n)),
  b('sad-num', 'Melancholy Loop', 'number-theory', 854325192, 'Unhappy number: trapped in the 4-cycle.', 'Falls into the eternal 4-cycle.', (n) => n >= 1 && !happyCheck(n)),
  b('narcissistic', 'Mirror of Narcissus', 'number-theory', 32, 'Armstrong number: sum of d_i^L = n.', 'Digits raised to length sum to n.', (n, a) => {
    let sum = 0;
    for (let i = 0; i < a.digitCount; i++) { sum += Math.pow(a.digits.charCodeAt(i) - 48, a.digitCount); if (sum > n) return false; }
    return sum === n;
  }),
  b('munchausen', "Baron's Bootstraps", 'number-theory', 4, 'Equals sum of d_i^d_i (with 0^0=0).', 'Each digit lifts itself by its own power.', (n) => {
    if (n === 0) return true;
    let x = n, sum = 0;
    while (x > 0) { const d = x % 10; if (d > 0) sum += Math.pow(d, d); x = (x / 10) | 0; }
    return sum === n;
  }),
  b('automorphic', 'Self-Echoing Square', 'number-theory', 18, 'Automorphic: n² ends in n.', 'Square it and n stares back from the tail.', (n, a) => {
    const bn = BigInt(n), mod = 10n ** BigInt(a.digitCount);
    return (bn * bn) % mod === bn;
  }),
  b('trimorphic', 'Cubic Chimera', 'number-theory', 98, 'Trimorphic: n³ ends in n.', 'Cube it and the tail wears its original face.', (n, a) => {
    const bn = BigInt(n), mod = 10n ** BigInt(a.digitCount);
    return (bn * bn * bn) % mod === bn;
  }),
  b('kaprekar', 'Kaprekar Split', 'number-theory', 102, 'Square splits into two parts summing to n.', 'Split n² and add halves.', (n) => {
    if (n < 1) return false;
    if (n === 1) return true;
    const s = (BigInt(n) * BigInt(n)).toString(10);
    const bn = BigInt(n);
    for (let k = 1; k < s.length; k++) {
      const l = BigInt(s.slice(0, k)), r = BigInt(s.slice(k));
      if (r > 0n && l + r === bn) return true;
    }
    return false;
  }),
  b('spy-num', 'Double Agent (Spy)', 'digits', 550, 'Digit sum equals digit product.', 'Addition and multiplication strike a truce.', (n, a) => n > 0 && a.digitSum === dProdOf(n)),
  b('zuckerman', 'Zuckerman Crucible', 'number-theory', 8403, 'Divisible by its non-zero digit product.', 'Digit product divides n cleanly.', (n) => { const p = dProdOf(n); return p > 0 && n % p === 0; }),
  b('harshad', 'Harshad Vessel', 'number-theory', 61574509, 'Divisible by its digit sum.', 'Own digit sum divides it.', (n, a) => n > 0 && n % a.digitSum === 0),
  b('moran', 'Moran Elixir', 'number-theory', 4935949, 'Harshad number where n / digitSum is prime.', 'Divide by digit sum for a prime.', (n, a) => n > 0 && n % a.digitSum === 0 && isPrime(n / a.digitSum)),
  b('strong-harshad', 'Recursive Harshad', 'number-theory', 3376096, 'Harshad where n / digitSum is also Harshad.', 'Quotient obeys the same rule.', (n, a) => {
    if (n <= 0 || n % a.digitSum !== 0) return false;
    const q = n / a.digitSum;
    return q % dSumOf(q) === 0;
  }),
  b('mult-pers-2', 'Double Distillation', 'digits', 435846750, 'Multiplicative persistence ≥ 2.', 'At least 2 rounds of digit products.', (n) => multPersistence(n) >= 2),
  b('mult-pers-3', 'Triple Distillation', 'digits', 103401734, 'Multiplicative persistence ≥ 3.', 'At least 3 rounds of digit products.', (n) => multPersistence(n) >= 3),
  b('mult-pers-4', 'Quadruple Crucible', 'digits', 45545645, 'Multiplicative persistence ≥ 4.', 'Survives 4 multiplicative cycles.', (n) => multPersistence(n) >= 4),
  b('mult-pers-5', 'Quintessential Essence', 'digits', 20864720, 'Multiplicative persistence ≥ 5.', '5+ digit-product distillations.', (n) => multPersistence(n) >= 5),
  b('mult-pers-6', 'Hexagonal Alembic', 'digits', 6961650, 'Multiplicative persistence ≥ 6.', '6+ consecutive reductions.', (n) => multPersistence(n) >= 6),
  b('mult-pers-8', "Philosopher's Persistence", 'digits', 1984431, 'Multiplicative persistence ≥ 8.', 'Ultra-tenacious 8+ step chain.', (n) => multPersistence(n) >= 8),
  b('add-pers-1', 'Single Reduction', 'digits', 48610, 'Additive persistence = 1 (n ≥ 10, digitSum < 10).', 'One sum drops below 10.', (n, a) => n >= 10 && a.digitSum < 10),
  b('add-pers-2', 'Twin Reduction', 'digits', 999951380, 'Additive persistence ≥ 2.', 'First digit sum is ≥ 10.', (n, a) => n >= 10 && a.digitSum >= 10),
  b('add-pers-3', 'Deep Reduction', 'digits', 344444445, 'Additive persistence ≥ 3.', '3+ rounds of summing digits.', (n) => addPersistence(n) >= 3),
  b('prod-zero', 'Void Catalyst', 'digits', 564151951, 'Digit product equals 0.', 'Contains at least one 0.', (n) => dProdOf(n) === 0),
  b('prod-nonzero', 'Zero-Free Elixir', 'digits', 435848049, 'Digit product > 0 (no 0s).', 'Purely non-zero digits.', (n) => dProdOf(n) > 0),
  b('prod-prime', 'Prime Catalyst', 'digits', 180, 'Digit product is prime.', 'All 1s except one prime digit.', (n) => isPrime(dProdOf(n))),
  b('prod-square', 'Square Tincture', 'digits', 33437963, 'Non-zero digit product is a perfect square.', 'Product has an integer sqrt.', (n) => { const p = dProdOf(n); return p > 0 && isIntSq(p) !== -1; }),
  b('prod-cube', 'Cubic Tincture', 'digits', 7726831, 'Non-zero digit product is a perfect cube.', 'Product is an exact cube.', (n) => { const p = dProdOf(n); if (p <= 0) return false; const r = Math.round(Math.cbrt(p)); return r * r * r === p; }),
  b('prod-gt-sum', 'Multiplicative Surge', 'digits', 435845323, 'Digit product > digit sum.', 'Multiplication outpaces addition.', (n, a) => dProdOf(n) > a.digitSum),
  b('prod-div-100', 'Centurion Vial', 'digits', 107187380, 'Non-zero digit product divisible by 100.', 'Two 5s and two evens, no 0s.', (n) => { const p = dProdOf(n); return p > 0 && p % 100 === 0; }),
  b('prod-pow2', 'Binary Potency', 'digits', 349524, 'Non-zero digit product is a power of 2.', 'Only digits {1,2,4,8}.', (n) => { const p = dProdOf(n); return p > 0 && (p & (p - 1)) === 0; }),
  b('prod-factorial', 'Factorial Brew', 'digits', 3936954, 'Non-zero digit product equals a factorial k!.', 'Product matches k!.', (n) => FACT_SMALL.has(dProdOf(n))),
  b('prod-million', 'Megaproduct Reactor', 'digits', 130004298, 'Digit product exceeds 1,000,000.', 'Large non-zero digits multiply past 1M.', (n) => dProdOf(n) > 1000000),
  b('sum-prime', 'Prime Ash', 'digits', 245108055, 'Digit sum is prime.', 'Digits add up to a prime.', (_n, a) => isPrime(a.digitSum)),
  b('sum-square', 'Quadrature Ash', 'digits', 80085576, 'Digit sum is a positive perfect square.', 'Digits add up to a square.', (_n, a) => POS_SQUARES.has(a.digitSum)),
  b('sum-cube', 'Cubic Ash', 'digits', 15069844, 'Digit sum is a positive perfect cube.', 'Digits add up to 1, 8, 27, or 64.', (_n, a) => CUBES_SMALL.has(a.digitSum)),
  b('sum-fib', 'Golden Ash', 'digits', 50309310, 'Digit sum is a positive Fibonacci number.', 'Digits sum to a Fibonacci term.', (_n, a) => a.digitSum > 0 && FIB_SET.has(a.digitSum)),
  b('sum-tri', 'Triangular Ash', 'digits', 113028032, 'Digit sum is a positive triangular number.', 'Digits sum to a triangular number.', (_n, a) => a.digitSum > 0 && isIntSq(8 * a.digitSum + 1) !== -1),
  b('sum-pow2', 'Octave Ash', 'digits', 30505023, 'Digit sum is a power of 2.', 'Digits sum to 1, 2, 4, 8, 16, 32, or 64.', (_n, a) => a.digitSum > 0 && (a.digitSum & (a.digitSum - 1)) === 0),
  b('sum-le-10', 'Featherweight Sum', 'digits', 92369, 'Digit sum ≤ 10.', 'Barely tips the scale at 10.', (_n, a) => a.digitSum <= 10),
  b('sum-ge-50', 'Heavyweight Sum', 'digits', 150720250, 'Digit sum ≥ 50.', 'Digits tip the scale at 50+.', (_n, a) => a.digitSum >= 50),
  b('sum-ge-60', 'Sexagesimal Furnace', 'digits', 6000000, 'Digit sum ≥ 60.', 'Heavy digits totaling 60+.', (_n, a) => a.digitSum >= 60),
  b('sum-ge-72', 'Extreme High Sum', 'digits', 48620, 'Digit sum ≥ 72.', 'Packed with 8s and 9s.', (_n, a) => a.digitSum >= 72),
];
