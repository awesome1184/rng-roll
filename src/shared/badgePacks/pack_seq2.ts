import { b, InternalBadgeDef } from './mathAndTheory';

const MAX_N = 999_999_999;

const buildSeq = (fn: (k: number) => number, start = 1): Set<number> => {
  const s = new Set<number>();
  for (let k = start; ; k++) {
    const v = fn(k);
    if (v > MAX_N) break;
    if (v >= 0) s.add(v);
  }
  return s;
};

const isPrimeLocal = (n: number): boolean => {
  if (n < 2) return false;
  if (n === 2 || n === 3) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) {
    if (n % i === 0 || n % (i + 2) === 0) return false;
  }
  return true;
};

const isPalNum = (n: number): boolean => {
  const s = String(n);
  for (let i = 0, j = s.length - 1; i < j; i++, j--) {
    if (s[i] !== s[j]) return false;
  }
  return true;
};

// Primes up to floor(sqrt(999_999_999)) = 31622
const SIEVE_LIMIT = 31623;
const isP = new Uint8Array(SIEVE_LIMIT + 1);
isP.fill(1);
isP[0] = 0;
isP[1] = 0;
for (let i = 2; i * i <= SIEVE_LIMIT; i++) {
  if (isP[i]) {
    for (let j = i * i; j <= SIEVE_LIMIT; j += i) isP[j] = 0;
  }
}
const PRIMES_UP_TO_SQRT: number[] = [];
for (let i = 2; i <= SIEVE_LIMIT; i++) {
  if (isP[i]) PRIMES_UP_TO_SQRT.push(i);
}

// === Polygonal Figurates ===
const TRIANGULAR_SET = buildSeq((k) => (k * (k + 1)) / 2, 1);
const SQUARE_SET = buildSeq((k) => k * k, 1);
const PENTAGONAL_SET = buildSeq((k) => (k * (3 * k - 1)) / 2, 1);
const HEXAGONAL_SET = buildSeq((k) => k * (2 * k - 1), 1);
const HEPTAGONAL_SET = buildSeq((k) => (k * (5 * k - 3)) / 2, 1);
const OCTAGONAL_SET = buildSeq((k) => k * (3 * k - 2), 1);
const NONAGONAL_SET = buildSeq((k) => (k * (7 * k - 5)) / 2, 1);
const DECAGONAL_SET = buildSeq((k) => k * (4 * k - 3), 1);
const HENDECAGONAL_SET = buildSeq((k) => (k * (9 * k - 7)) / 2, 1);
const DODECAGONAL_SET = buildSeq((k) => k * (5 * k - 4), 1);

// Multi-polygonal intersections (3..10-gon)
const polyCount = new Map<number, number>();
for (const s of [
  TRIANGULAR_SET,
  SQUARE_SET,
  PENTAGONAL_SET,
  HEXAGONAL_SET,
  HEPTAGONAL_SET,
  OCTAGONAL_SET,
  NONAGONAL_SET,
  DECAGONAL_SET,
]) {
  for (const v of s) {
    polyCount.set(v, (polyCount.get(v) ?? 0) + 1);
  }
}
const POLY_DUAL_SET = new Set<number>();
const POLY_TRIPLE_SET = new Set<number>();
for (const [v, c] of polyCount) {
  if (c >= 3) POLY_TRIPLE_SET.add(v);
  // Exclude the trivial hexagonal ⊂ triangular overlap when count is 2
  if (c >= 2 && !(c === 2 && TRIANGULAR_SET.has(v) && HEXAGONAL_SET.has(v))) {
    POLY_DUAL_SET.add(v);
  }
}

const PAL_HEPT_TO_DEC_SET = new Set<number>();
for (const s of [HEPTAGONAL_SET, OCTAGONAL_SET, NONAGONAL_SET, DECAGONAL_SET]) {
  for (const v of s) {
    if (isPalNum(v)) PAL_HEPT_TO_DEC_SET.add(v);
  }
}

// === Centered Polygonal Figurates ===
const CENTERED_TRI_SET = buildSeq((k) => (3 * k * (k + 1)) / 2 + 1, 0);
const CENTERED_SQ_SET = buildSeq((k) => k * k + (k + 1) * (k + 1), 0);
const CENTERED_PENT_SET = buildSeq((k) => (5 * k * (k - 1)) / 2 + 1, 1);
const CENTERED_HEX_SET = buildSeq((k) => 3 * k * (k - 1) + 1, 1);
const CENTERED_HEPT_SET = buildSeq((k) => (7 * k * (k - 1)) / 2 + 1, 1);
const CENTERED_NON_SET = buildSeq((k) => (9 * k * (k - 1)) / 2 + 1, 1);
const CENTERED_DEC_SET = buildSeq((k) => 5 * k * (k - 1) + 1, 1);

// === Pyramidal Figurates ===
const TETRAHEDRAL_SET = buildSeq((k) => (k * (k + 1) * (k + 2)) / 6, 1);
const SQ_PYRAMIDAL_SET = buildSeq((k) => (k * (k + 1) * (2 * k + 1)) / 6, 1);
const PENT_PYRAMIDAL_SET = buildSeq((k) => (k * k * (k + 1)) / 2, 1);
const HEX_PYRAMIDAL_SET = buildSeq((k) => (k * (k + 1) * (4 * k - 1)) / 6, 1);
const HEPT_PYRAMIDAL_SET = buildSeq((k) => (k * (k + 1) * (5 * k - 2)) / 6, 1);
const OCT_PYRAMIDAL_SET = buildSeq((k) => (k * (k + 1) * (2 * k - 1)) / 2, 1);
const PYRAMIDAL_SET = new Set<number>([
  ...TETRAHEDRAL_SET,
  ...SQ_PYRAMIDAL_SET,
  ...PENT_PYRAMIDAL_SET,
  ...HEX_PYRAMIDAL_SET,
  ...HEPT_PYRAMIDAL_SET,
  ...OCT_PYRAMIDAL_SET,
]);

// === Polyhedral & Higher-Dimensional Figurates ===
const STELLA_OCTANGULA_SET = buildSeq((k) => k * (2 * k * k - 1), 1);
const OCTAHEDRAL_SET = buildSeq((k) => (k * (2 * k * k + 1)) / 3, 1);
const DODECAHEDRAL_SET = buildSeq((k) => (k * (3 * k - 1) * (3 * k - 2)) / 2, 1);
const ICOSAHEDRAL_SET = buildSeq((k) => (k * (5 * k * k - 5 * k + 2)) / 2, 1);
const CENTERED_OCTAHEDRAL_SET = buildSeq((k) => ((2 * k + 1) * (2 * k * k + 2 * k + 3)) / 3, 0);
const RHOMBIC_DODECAHEDRAL_SET = buildSeq((k) => (2 * k - 1) * (2 * k * k - 2 * k + 1), 1);
const TRUNC_TETRAHEDRAL_SET = buildSeq((k) => (k * (23 * k * k - 27 * k + 10)) / 6, 1);
const TRUNC_OCTAHEDRAL_SET = buildSeq((k) => 16 * k * k * k - 33 * k * k + 24 * k - 6, 1);
const POLYHEDRAL_SET = new Set<number>([
  ...STELLA_OCTANGULA_SET,
  ...OCTAHEDRAL_SET,
  ...DODECAHEDRAL_SET,
  ...ICOSAHEDRAL_SET,
  ...CENTERED_OCTAHEDRAL_SET,
  ...RHOMBIC_DODECAHEDRAL_SET,
]);
const SIMPLEX_5D_SET = buildSeq((k) => (k * (k + 1) * (k + 2) * (k + 3) * (k + 4)) / 120, 1);
const SIMPLEX_6D_SET = buildSeq((k) => (k * (k + 1) * (k + 2) * (k + 3) * (k + 4) * (k + 5)) / 720, 1);

// === Powers & Power Neighbors ===
const POW4_SET = buildSeq((k) => k * k * k * k, 0);
const POW5_SET = buildSeq((k) => Math.pow(k, 5), 0);
const POW6_SET = buildSeq((k) => Math.pow(k, 6), 0);
const POW7_SET = buildSeq((k) => Math.pow(k, 7), 0);
const K_POW_K_SET = buildSeq((k) => Math.pow(k, k), 1);

const PERFECT_POWER_GE3_SET = new Set<number>([0, 1]);
for (let m = 3; m <= 29; m++) {
  for (let k = 2; ; k++) {
    const v = Math.pow(k, m);
    if (v > MAX_N) break;
    PERFECT_POWER_GE3_SET.add(v);
  }
}
const PERFECT_POWER_ALL_SET = new Set<number>(PERFECT_POWER_GE3_SET);
for (const sq of SQUARE_SET) PERFECT_POWER_ALL_SET.add(sq);

const PRIME_SQ_MINUS1_SET = new Set<number>();
const PRIME_SQ_PLUS1_SET = new Set<number>();
for (const p of PRIMES_UP_TO_SQRT) {
  const sq = p * p;
  if (sq - 1 <= MAX_N) PRIME_SQ_MINUS1_SET.add(sq - 1);
  if (sq + 1 <= MAX_N) PRIME_SQ_PLUS1_SET.add(sq + 1);
}

const CUBE_MINUS1_SET = buildSeq((k) => k * k * k - 1, 1);
const CUBE_PLUS1_SET = buildSeq((k) => k * k * k + 1, 0);

// === Consecutive Power Sums & Prime-Form Sequences ===
const SUM_3_CONSEC_SQ_SET = buildSeq((k) => k * k + (k + 1) ** 2 + (k + 2) ** 2, 0);
const SUM_4_CONSEC_SQ_SET = buildSeq((k) => k * k + (k + 1) ** 2 + (k + 2) ** 2 + (k + 3) ** 2, 0);
const SUM_5_CONSEC_SQ_SET = buildSeq(
  (k) => k * k + (k + 1) ** 2 + (k + 2) ** 2 + (k + 3) ** 2 + (k + 4) ** 2,
  0
);
const SUM_3_CONSEC_CUBES_SET = buildSeq((k) => k ** 3 + (k + 1) ** 3 + (k + 2) ** 3, 0);
const SUM_2_CONSEC_4TH_SET = buildSeq((k) => k ** 4 + (k + 1) ** 4, 0);

const LANDAU_SQ_PLUS1_SET = new Set<number>();
for (let k = 1; k * k + 1 <= MAX_N; k++) {
  const v = k * k + 1;
  if (isPrimeLocal(v)) LANDAU_SQ_PLUS1_SET.add(v);
}

const SQ_MINUS2_PRIME_SET = new Set<number>();
for (let k = 2; k * k - 2 <= MAX_N; k++) {
  const v = k * k - 2;
  if (isPrimeLocal(v)) SQ_MINUS2_PRIME_SET.add(v);
}

const LEYLAND_SET = new Set<number>();
for (let y = 2; ; y++) {
  if (2 * Math.pow(y, y) > MAX_N) break;
  for (let x = y; ; x++) {
    const v = Math.pow(x, y) + Math.pow(y, x);
    if (v > MAX_N) break;
    LEYLAND_SET.add(v);
  }
}

const MOSER_DE_BRUIJN_SET = new Set<number>([0]);
for (let p4 = 1; p4 <= MAX_N; p4 *= 4) {
  for (const x of Array.from(MOSER_DE_BRUIJN_SET)) {
    if (x + p4 <= MAX_N) MOSER_DE_BRUIJN_SET.add(x + p4);
  }
}

const POW2_PLUS_POW3_SET = new Set<number>();
for (let p2 = 1; p2 <= MAX_N; p2 *= 2) {
  for (let p3 = 1; p2 + p3 <= MAX_N; p3 *= 3) {
    POW2_PLUS_POW3_SET.add(p2 + p3);
  }
}

const PROD_2_CONSEC_PRIMES_SET = new Set<number>();
for (let i = 0; i + 1 < PRIMES_UP_TO_SQRT.length; i++) {
  const v = PRIMES_UP_TO_SQRT[i] * PRIMES_UP_TO_SQRT[i + 1];
  if (v <= MAX_N) PROD_2_CONSEC_PRIMES_SET.add(v);
}

const PROD_3_CONSEC_PRIMES_SET = new Set<number>();
for (let i = 0; i + 2 < PRIMES_UP_TO_SQRT.length; i++) {
  const v = PRIMES_UP_TO_SQRT[i] * PRIMES_UP_TO_SQRT[i + 1] * PRIMES_UP_TO_SQRT[i + 2];
  if (v > MAX_N) break;
  PROD_3_CONSEC_PRIMES_SET.add(v);
}

const PARTITION_P_SET = new Set<number>([1]);
{
  const pArr = [1];
  for (let n = 1; ; n++) {
    let sum = 0;
    for (let k = 1; ; k++) {
      const g1 = (k * (3 * k - 1)) / 2;
      const g2 = (k * (3 * k + 1)) / 2;
      if (g1 > n) break;
      const sign = k % 2 === 1 ? 1 : -1;
      sum += sign * pArr[n - g1];
      if (g2 <= n) sum += sign * pArr[n - g2];
    }
    if (sum > MAX_N) break;
    pArr.push(sum);
    PARTITION_P_SET.add(sum);
  }
}

// Keep centered-hex set referenced for completeness
void CENTERED_HEX_SET;

export const PACK_SEQ2: InternalBadgeDef[] = [
  // === 1. NEW POLYGONAL & CENTERED POLYGONAL FIGURATES ===
  b(
    'seq2-centered-pent',
    'Centered Pentagonal',
    'math',
    20000,
    'Centered pentagonal number (5k² − 5k + 2)/2.',
    'A central dot ringed by nested five-sided layers.',
    (n) => CENTERED_PENT_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-centered-hept',
    'Centered Heptagonal',
    'math',
    16903,
    'Centered heptagonal number (7k² − 7k + 2)/2.',
    'A central seed surrounded by seven-sided shells.',
    (n) => CENTERED_HEPT_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-centered-non',
    'Centered Nonagonal',
    'math',
    14907,
    'Centered nonagonal number (9k² − 9k + 2)/2.',
    'Nine-sided rings radiating from a single core.',
    (n) => CENTERED_NON_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-centered-dec',
    'Centered Decagonal',
    'math',
    14142,
    'Centered decagonal number 5k(k − 1) + 1.',
    'Ten-sided concentric shells around a center.',
    (n) => CENTERED_DEC_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-hendecagonal',
    'Hendecagonal Lattice',
    'math',
    14907,
    'Hendecagonal (11-gonal) number k(9k − 7)/2.',
    'Eleven-sided polygon figurate.',
    (n) => HENDECAGONAL_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-dodecagonal',
    'Dodecagonal Ring',
    'math',
    14142,
    'Dodecagonal (12-gonal) number k(5k − 4).',
    'Twelve-sided polygon figurate.',
    (n) => DODECAGONAL_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-centered-tri-prime',
    'Prime Tri-Core',
    'number-theory',
    2682,
    'Centered triangular number that is prime.',
    'Indivisible dot count in a centered triangle.',
    (n, a) => a.isPrime && CENTERED_TRI_SET.has(n),
    'prime'
  ),
  b(
    'seq2-centered-sq-prime',
    'Prime Diamond Quilt',
    'number-theory',
    3349,
    'Centered square number k² + (k + 1)² that is prime.',
    'Prime sum of two consecutive squares.',
    (n, a) => a.isPrime && CENTERED_SQ_SET.has(n),
    'prime'
  ),
  b(
    'seq2-centered-pent-prime',
    'Prime Pent-Core',
    'number-theory',
    1683,
    'Centered pentagonal number that is prime.',
    'Indivisible centered five-sided figurate.',
    (n, a) => a.isPrime && CENTERED_PENT_SET.has(n),
    'prime'
  ),
  b(
    'seq2-centered-hept-prime',
    'Prime Hept-Core',
    'number-theory',
    2095,
    'Centered heptagonal number that is prime.',
    'Indivisible centered seven-sided figurate.',
    (n, a) => a.isPrime && CENTERED_HEPT_SET.has(n),
    'prime'
  ),
  b(
    'seq2-centered-dec-prime',
    'Prime Deca-Core',
    'number-theory',
    3377,
    'Centered decagonal number that is prime.',
    'Prime ten-sided centered lattice.',
    (n, a) => a.isPrime && CENTERED_DEC_SET.has(n),
    'prime'
  ),
  b(
    'seq2-poly-dual',
    'Dual-Polygonal Figurate',
    'math',
    56,
    'Belongs to 2+ distinct polygonal families (3–10 sides, excluding hexagonal ⊂ triangular).',
    'Two different regular polygons claim this exact count.',
    (n) => POLY_DUAL_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-poly-triple',
    'Triple-Polygonal Figurate',
    'math',
    10,
    'Belongs to 3+ polygonal families among 3–10-gon numbers.',
    'Three geometric polygons converge on one integer.',
    (n) => POLY_TRIPLE_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-pal-hept-dec',
    'Palindromic Higher Polygon',
    'math',
    37,
    'Heptagonal, octagonal, nonagonal, or decagonal number that is a palindrome.',
    'A 7–10-sided figurate that reads the same backwards.',
    (n) => PAL_HEPT_TO_DEC_SET.has(n),
    'palindrome'
  ),

  // === 2. PYRAMIDAL, POLYHEDRAL & HIGHER-DIMENSIONAL FIGURATES ===
  b(
    'seq2-pyramidal-any',
    'Pyramidal Stack',
    'math',
    7713,
    '3D pyramidal figurate number (3–8-gonal base).',
    'Stacked polygonal layers rising to an apex.',
    (n) => PYRAMIDAL_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-pent-pyramidal',
    'Pentagonal Pyramid',
    'math',
    1259,
    'Pentagonal pyramidal number k²(k + 1)/2.',
    'Stacked pentagons forming a 3D pyramid.',
    (n) => PENT_PYRAMIDAL_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-hex-pyramidal',
    'Hexagonal Pyramid',
    'math',
    1144,
    'Hexagonal pyramidal number k(k + 1)(4k − 1)/6.',
    'Stacked hexagons forming a 3D pyramid.',
    (n) => HEX_PYRAMIDAL_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-hept-pyramidal',
    'Heptagonal Pyramid',
    'math',
    1062,
    'Heptagonal pyramidal number k(k + 1)(5k − 2)/6.',
    'Seven-sided layers tapering to a peak.',
    (n) => HEPT_PYRAMIDAL_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-oct-pyramidal',
    'Octagonal Pyramid',
    'math',
    999,
    'Octagonal pyramidal number k(k + 1)(2k − 1)/2.',
    'Eight-sided layers tapering to a peak.',
    (n) => OCT_PYRAMIDAL_SET.has(n),
    'triangular'
  ),
  b(
    'seq2-centered-octahedral',
    'Centered Octahedron',
    'math',
    909,
    'Centered octahedral (Haüy) number (2k + 1)(2k² + 2k + 3)/3.',
    'Crystal growth around an octahedral core.',
    (n) => CENTERED_OCTAHEDRAL_SET.has(n),
    'cube'
  ),
  b(
    'seq2-rhombic-dodecahedral',
    'Rhombic Dodecahedron',
    'math',
    630,
    'Rhombic dodecahedral number (2k − 1)(2k² − 2k + 1).',
    'Equals k⁴ − (k − 1)⁴, a space-filling 12-faced crystal.',
    (n) => RHOMBIC_DODECAHEDRAL_SET.has(n),
    'cube'
  ),
  b(
    'seq2-truncated-tetrahedral',
    'Truncated Tetrahedron',
    'math',
    639,
    'Truncated tetrahedral number k(23k² − 27k + 10)/6.',
    'Archimedean solid formed by slicing four corners.',
    (n) => TRUNC_TETRAHEDRAL_SET.has(n),
    'cube'
  ),
  b(
    'seq2-truncated-octahedral',
    'Truncated Octahedron',
    'math',
    397,
    'Truncated octahedral number 16k³ − 33k² + 24k − 6.',
    'Space-filling permutohedron lattice count.',
    (n) => TRUNC_OCTAHEDRAL_SET.has(n),
    'cube'
  ),
  b(
    'seq2-polyhedral-any',
    'Polyhedral Crystal',
    'math',
    4812,
    'Belongs to octahedral, dodecahedral, icosahedral, stella octangula, centered octahedral, or rhombic dodecahedral figurates.',
    'Counts spheres in a symmetric 3D polyhedron.',
    (n) => POLYHEDRAL_SET.has(n),
    'cube'
  ),
  b(
    'seq2-5d-simplex',
    '5D Pentachoron Stack',
    'math',
    162,
    '5-simplex (5D figurate) number C(k + 4, 5).',
    'Fourth-dimensional pentatopes stacked in 5D.',
    (n) => SIMPLEX_5D_SET.has(n),
    'power'
  ),
  b(
    'seq2-6d-simplex',
    '6D Hexateron Stack',
    'math',
    92,
    '6-simplex (6D figurate) number C(k + 5, 6).',
    'Sixth-dimensional simplex figurate.',
    (n) => SIMPLEX_6D_SET.has(n),
    'power'
  ),

  // === 3. HIGHER POWERS & POWER NEIGHBORS ===
  b(
    'seq2-fourth-power',
    'Tesseract (k⁴)',
    'math',
    178,
    'Exact fourth power of an integer (k⁴).',
    'Volume of a 4D hypercube.',
    (n) => POW4_SET.has(n),
    'power'
  ),
  b(
    'seq2-fifth-power',
    'Penteract (k⁵)',
    'math',
    64,
    'Exact fifth power of an integer (k⁵).',
    'Volume of a 5D hypercube.',
    (n) => POW5_SET.has(n),
    'power'
  ),
  b(
    'seq2-sixth-power',
    'Hexeract (k⁶)',
    'math',
    32,
    'Exact sixth power of an integer (k⁶).',
    'Both a square and a cube.',
    (n) => POW6_SET.has(n),
    'power'
  ),
  b(
    'seq2-seventh-power',
    'Hepteract (k⁷)',
    'math',
    20,
    'Exact seventh power of an integer (k⁷).',
    'Seven-dimensional hypercube volume.',
    (n) => POW7_SET.has(n),
    'power'
  ),
  b(
    'seq2-perfect-power-ge3',
    'Higher Perfect Power',
    'math',
    1260,
    'Expressible as k^m with integer m ≥ 3.',
    'Cube or higher pure integer power.',
    (n) => PERFECT_POWER_GE3_SET.has(n),
    'power'
  ),
  b(
    'seq2-perfect-power-all',
    'Pure Perfect Power',
    'math',
    32670,
    'Expressible as k^m with integer m ≥ 2.',
    'Square, cube, or any higher power.',
    (n) => PERFECT_POWER_ALL_SET.has(n),
    'power'
  ),
  b(
    'seq2-k-pow-k',
    'Self-Power Tower (k^k)',
    'math',
    9,
    'Equals k^k for some integer k ≥ 1.',
    'Base and exponent are identical.',
    (n) => K_POW_K_SET.has(n),
    'power'
  ),
  b(
    'seq2-prime-sq-minus1',
    'Prime-Square Shadow (p² − 1)',
    'number-theory',
    3401,
    'One less than the square of a prime (p² − 1).',
    'Flanks p² on the lower side.',
    (n) => PRIME_SQ_MINUS1_SET.has(n),
    'square'
  ),
  b(
    'seq2-prime-sq-plus1',
    'Prime-Square Echo (p² + 1)',
    'number-theory',
    3401,
    'One more than the square of a prime (p² + 1).',
    'Flanks p² on the upper side.',
    (n) => PRIME_SQ_PLUS1_SET.has(n),
    'square'
  ),
  b(
    'seq2-cube-minus1',
    'Cube Predecessor (k³ − 1)',
    'math',
    1000,
    'One less than a perfect cube (k³ − 1).',
    'Factors as (k − 1)(k² + k + 1).',
    (n) => CUBE_MINUS1_SET.has(n),
    'cube'
  ),
  b(
    'seq2-cube-plus1',
    'Cube Successor (k³ + 1)',
    'math',
    1000,
    'One more than a perfect cube (k³ + 1).',
    'Factors as (k + 1)(k² − k + 1).',
    (n) => CUBE_PLUS1_SET.has(n),
    'cube'
  ),

  // === 4. CONSECUTIVE POWER SUMS & SPECIAL SEQUENCES ===
  b(
    'seq2-sum-3-consec-sq',
    'Three-Square Triad',
    'math',
    18257,
    'Sum of 3 consecutive squares k² + (k + 1)² + (k + 2)².',
    'Three adjacent squares summed together.',
    (n) => SUM_3_CONSEC_SQ_SET.has(n),
    'square'
  ),
  b(
    'seq2-sum-4-consec-sq',
    'Four-Square Quartet',
    'math',
    15810,
    'Sum of 4 consecutive squares k² + ... + (k + 3)².',
    'Four adjacent squares summed together.',
    (n) => SUM_4_CONSEC_SQ_SET.has(n),
    'square'
  ),
  b(
    'seq2-sum-5-consec-sq',
    'Five-Square Quintet',
    'math',
    14141,
    'Sum of 5 consecutive squares k² + ... + (k + 4)².',
    'Five adjacent squares summed together.',
    (n) => SUM_5_CONSEC_SQ_SET.has(n),
    'square'
  ),
  b(
    'seq2-sum-3-consec-cubes',
    'Three-Cube Triad',
    'math',
    693,
    'Sum of 3 consecutive cubes k³ + (k + 1)³ + (k + 2)³.',
    'Always divisible by 9.',
    (n) => SUM_3_CONSEC_CUBES_SET.has(n),
    'cube'
  ),
  b(
    'seq2-sum-2-consec-4th',
    'Twin Tesseract Sum',
    'math',
    150,
    'Sum of 2 consecutive fourth powers k⁴ + (k + 1)⁴.',
    'Two adjacent 4D hypercubes combined.',
    (n) => SUM_2_CONSEC_4TH_SET.has(n),
    'power'
  ),
  b(
    'seq2-landau-sq-plus1',
    "Landau's Prime (k² + 1)",
    'number-theory',
    2378,
    'Prime number of the form k² + 1.',
    'Subject of Landau’s fourth unsolved problem.',
    (n) => LANDAU_SQ_PLUS1_SET.has(n),
    'prime'
  ),
  b(
    'seq2-sq-minus2-prime',
    'Near-Square Prime (k² − 2)',
    'number-theory',
    3243,
    'Prime number of the form k² − 2.',
    'Two steps below a square, yet indivisible.',
    (n) => SQ_MINUS2_PRIME_SET.has(n),
    'prime'
  ),
  b(
    'seq2-leyland',
    'Leyland Number',
    'math',
    76,
    'Expressible as x^y + y^x with integers x ≥ y ≥ 2.',
    'Symmetric power sum x^y + y^x.',
    (n) => LEYLAND_SET.has(n),
    'power'
  ),
  b(
    'seq2-moser-de-bruijn',
    'Moser–de Bruijn',
    'math',
    32768,
    'Sum of distinct powers of 4 (base-4 digits only 0 and 1).',
    'Cantor-like sparse lattice in base 4.',
    (n) => MOSER_DE_BRUIJN_SET.has(n),
    'binary'
  ),
  b(
    'seq2-pow2-plus-pow3',
    'Binary–Ternary Sum',
    'math',
    565,
    'Sum of a power of 2 and a power of 3 (2^a + 3^b).',
    'Powers of 2 and 3 collide.',
    (n) => POW2_PLUS_POW3_SET.has(n),
    'power'
  ),
  b(
    'seq2-prod-2-consec-primes',
    'Adjacent Prime Product',
    'number-theory',
    3400,
    'Product of two consecutive primes p_k · p_{k+1}.',
    'Two neighboring primes multiplied.',
    (n) => PROD_2_CONSEC_PRIMES_SET.has(n),
    'prime'
  ),
  b(
    'seq2-prod-3-consec-primes',
    'Prime Trio Product',
    'number-theory',
    167,
    'Product of three consecutive primes p_k · p_{k+1} · p_{k+2}.',
    'Three neighboring primes multiplied.',
    (n) => PROD_3_CONSEC_PRIMES_SET.has(n),
    'prime'
  ),
  b(
    'seq2-partition-p',
    "Euler's Partition p(k)",
    'math',
    114,
    'Integer partition count p(k) for some k ≥ 0.',
    'Ways to write k as a sum of positive integers.',
    (n) => PARTITION_P_SET.has(n),
    'fibonacci'
  ),
];
