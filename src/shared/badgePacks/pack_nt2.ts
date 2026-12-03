import { b, InternalBadgeDef } from './mathAndTheory';
import { isPrime } from '../numberAnalyzer';
import { NumberAnalysis } from '../types';

const isIntSq = (d: number): number => {
  if (d < 0) return -1;
  const s = Math.round(Math.sqrt(d));
  return s * s === d ? s : -1;
};

const isPalStr = (s: string): boolean => {
  for (let i = 0, j = s.length - 1; i < j; i++, j--) {
    if (s[i] !== s[j]) return false;
  }
  return true;
};

const totalExp = (a: NumberAnalysis): number => {
  let t = 0;
  for (const f of a.primeFactors) t += f.exponent;
  return t;
};

const popcount = (n: number): number => {
  let x = n;
  let c = 0;
  while (x) {
    x &= x - 1;
    c++;
  }
  return c;
};

const prevPrime = (n: number): number => {
  if (n <= 2) return -1;
  if (n === 3) return 2;
  let x = (n - 1) | 1;
  if (x >= n) x -= 2;
  while (x >= 3) {
    if (isPrime(x)) return x;
    x -= 2;
  }
  return 2;
};

const nextPrime = (n: number): number => {
  if (n < 2) return 2;
  let x = (n + 1) | 1;
  while (true) {
    if (isPrime(x)) return x;
    x += 2;
  }
};

const FIB_SUM_SET = new Set([2, 3, 5, 8, 13, 21, 34, 55, 89]);

const allDigitsIn = (s: string, allowed: string): boolean => {
  for (let i = 0; i < s.length; i++) {
    if (!allowed.includes(s[i])) return false;
  }
  return true;
};

export const PACK_NT2: InternalBadgeDef[] = [
  // === 1. ICONIC 3-DIGIT & 4-DIGIT PRIME TAILS (12) ===
  b('nt2-tail-101', 'Binary-Tail Prime', 'number-theory', 127460, 'Prime ending in 101.', 'Indivisible and finishes with 101.', (n, a) => a.isPrime && n % 1000 === 101, 'prime'),
  b('nt2-tail-137', 'Alpha-Constant Prime', 'number-theory', 127080, 'Prime ending in 137 (fine-structure tail).', 'Prime crowned with physics constant 137.', (n, a) => a.isPrime && n % 1000 === 137, 'prime'),
  b('nt2-tail-313', 'Palindrome-Tail Prime', 'number-theory', 126650, 'Prime ending in 313.', 'Indivisible and closes with mirror 313.', (n, a) => a.isPrime && n % 1000 === 313, 'prime'),
  b('nt2-tail-421', 'Collatz-Tail Prime', 'number-theory', 126980, 'Prime ending in 421.', 'Prime trailing off into the 4-2-1 loop.', (n, a) => a.isPrime && n % 1000 === 421, 'prime'),
  b('nt2-tail-661', 'Hex-Loop Prime', 'number-theory', 126940, 'Prime ending in 661.', 'Indivisible and ends in twin sixes and one.', (n, a) => a.isPrime && n % 1000 === 661, 'prime'),
  b('nt2-tail-733', 'Twin-Seven Tail Prime', 'number-theory', 127090, 'Prime ending in 733.', 'Prime stamped with 733 at the tail.', (n, a) => a.isPrime && n % 1000 === 733, 'prime'),
  b('nt2-tail-887', 'Octet-Tail Prime', 'number-theory', 126980, 'Prime ending in 887.', 'Indivisible with an 887 finale.', (n, a) => a.isPrime && n % 1000 === 887, 'prime'),
  b('nt2-tail-997', 'Apex-Tail Prime', 'number-theory', 127040, 'Prime ending in 997 (largest 3-digit prime).', 'Prime finishing on 997.', (n, a) => a.isPrime && n % 1000 === 997, 'prime'),
  b('nt2-tail-1337', 'Leet-Tail Prime', 'number-theory', 12662, 'Prime ending in 1337.', 'Indivisible and ends in 1337.', (n, a) => a.isPrime && n % 10000 === 1337, 'prime'),
  b('nt2-tail-1729', 'Taxicab-Tail Prime', 'number-theory', 12725, 'Prime ending in 1729 (Hardy-Ramanujan tail).', 'Prime carrying the taxicab signature.', (n, a) => a.isPrime && n % 10000 === 1729, 'prime'),
  b('nt2-tail-2027', 'Epoch-Tail Prime', 'number-theory', 12699, 'Prime ending in 2027.', 'Indivisible and ends in 2027.', (n, a) => a.isPrime && n % 10000 === 2027, 'prime'),
  b('nt2-tail-7777', 'Jackpot-Tail Prime', 'number-theory', 12697, 'Prime ending in 7777.', 'Prime sealed with four sevens.', (n, a) => a.isPrime && n % 10000 === 7777, 'prime'),

  // === 2. PRIME CONSTELLATIONS & CHAINS (10) ===
  b('nt2-triplet-2-6', 'Prime Triplet (0,2,6)', 'number-theory', 387000, 'Prime p where p + 2 and p + 6 are also prime.', 'First of a tight (p, p+2, p+6) prime trio.', (n, a) => a.isPrime && isPrime(n + 2) && isPrime(n + 6), 'prime'),
  b('nt2-triplet-4-6', 'Prime Triplet (0,4,6)', 'number-theory', 396500, 'Prime p where p + 4 and p + 6 are also prime.', 'First of a (p, p+4, p+6) prime trio.', (n, a) => a.isPrime && isPrime(n + 4) && isPrime(n + 6), 'prime'),
  b('nt2-quadruplet', 'Prime Quadruplet', 'number-theory', 25000, 'Prime p where p + 2, p + 6, and p + 8 are all prime.', 'Four primes packed within a span of 8.', (n, a) => a.isPrime && isPrime(n + 2) && isPrime(n + 6) && isPrime(n + 8), 'prime'),
  b('nt2-sexy-quadruplet', 'Sexy Prime Quadruplet', 'number-theory', 67000, 'Prime p where p + 6, p + 12, and p + 18 are all prime.', 'Four primes marching in steps of 6.', (n, a) => a.isPrime && isPrime(n + 6) && isPrime(n + 12) && isPrime(n + 18), 'prime'),
  b('nt2-ap4-30', 'Decadal Prime Quartet', 'number-theory', 218500, '4-term prime arithmetic progression with step 30 (p, p+30, p+60, p+90).', 'Four primes spaced by thirties.', (n, a) => a.isPrime && isPrime(n + 30) && isPrime(n + 60) && isPrime(n + 90), 'prime'),
  b('nt2-cunningham-1st-3', 'Cunningham Spire (1st)', 'number-theory', 330000, '3-term Cunningham chain of the first kind: p, 2p + 1, 4p + 3 all prime.', 'Double and add 1 twice; stays prime.', (n, a) => a.isPrime && isPrime(2 * n + 1) && isPrime(4 * n + 3), 'prime'),
  b('nt2-cunningham-2nd-3', 'Cunningham Spire (2nd)', 'number-theory', 328000, '3-term Cunningham chain of the second kind: p, 2p − 1, 4p − 3 all prime.', 'Double and subtract 1 twice; stays prime.', (n, a) => a.isPrime && isPrime(2 * n - 1) && isPrime(4 * n - 3), 'prime'),
  b('nt2-double-sophie', 'Bidirectional Sophie Prime', 'number-theory', 205500, 'Prime p where both (p − 1)/2 and 2p + 1 are prime.', 'Both a safe prime and a Sophie Germain prime.', (n, a) => n >= 5 && a.isPrime && (n - 1) % 2 === 0 && isPrime((n - 1) / 2) && isPrime(2 * n + 1), 'prime'),
  b('nt2-twin-sophie', 'Twin-Sophie Nexus', 'number-theory', 379000, 'Prime p where p + 2 and 2p + 1 are both prime.', 'Lower twin prime that also sparks 2p + 1.', (n, a) => a.isPrime && isPrime(n + 2) && isPrime(2 * n + 1), 'prime'),
  b('nt2-prime-quintuplet', 'Prime Quintuplet', 'number-theory', 3500, 'Prime p where p + 2, p + 6, p + 8, and p + 12 are all prime.', 'Five primes packed into a span of 12.', (n, a) => a.isPrime && isPrime(n + 2) && isPrime(n + 6) && isPrime(n + 8) && isPrime(n + 12), 'prime'),

  // === 3. BALANCED PRIMES & PRIME GAPS (5) ===
  b('nt2-balanced-gap6', 'Balanced Sexy Center', 'number-theory', 618500, 'Consecutive primes p − 6, p, p + 6 with no primes in between.', 'Equidistant prime flanked by gaps of 6.', (n, a) => n >= 7 && a.isPrime && isPrime(n - 6) && isPrime(n + 6) && !isPrime(n - 2) && !isPrime(n - 4) && !isPrime(n + 2) && !isPrime(n + 4), 'prime'),
  b('nt2-balanced-ge18', 'Deep Balanced Prime', 'number-theory', 410500, 'Balanced prime equidistant from its immediate neighbors with gap ≥ 18.', 'Sits dead-center in a wide symmetric prime gap.', (n, a) => {
    if (n < 19 || !a.isPrime) return false;
    const pp = prevPrime(n);
    const gap = n - pp;
    if (gap < 18) return false;
    return nextPrime(n) - n === gap;
  }, 'prime'),
  b('nt2-balanced-tail7', 'Lucky Balanced Prime', 'number-theory', 391000, 'Balanced prime ending in digit 7.', 'Exact midpoint of neighboring primes, ending in 7.', (n, a) => {
    if (n < 17 || !a.isPrime || n % 10 !== 7) return false;
    const pp = prevPrime(n);
    return n - pp === nextPrime(n) - n;
  }, 'prime'),
  b('nt2-gap-prev-100', 'Post-Desert Prime', 'number-theory', 157500, 'Prime preceded by a prime gap of at least 100.', 'Emerges after at least 99 composites.', (n, a) => n > 100 && a.isPrime && n - prevPrime(n) >= 100, 'prime'),
  b('nt2-gap-next-100', 'Pre-Desert Prime', 'number-theory', 166000, 'Prime followed by a prime gap of at least 100.', 'Stands on the edge of a 100+ composite desert.', (n, a) => a.isPrime && nextPrime(n) - n >= 100, 'prime'),

  // === 4. MODULAR & PRIMORIAL CONGRUENCES (6) ===
  b('nt2-mod210-1', 'Primorial-One Prime', 'number-theory', 1071000, 'Prime congruent to 1 modulo 210.', 'One past a 2·3·5·7 primorial multiple.', (n, a) => a.isPrime && n % 210 === 1, 'prime'),
  b('nt2-mod210-209', 'Primorial-Shadow Prime', 'number-theory', 1067000, 'Prime congruent to 209 modulo 210 (−1 mod 210).', 'One shy of a 2·3·5·7 primorial multiple.', (n, a) => a.isPrime && n % 210 === 209, 'prime'),
  b('nt2-mod360-1', 'Full-Circle Prime', 'number-theory', 564000, 'Prime congruent to 1 modulo 360.', 'One degree past a full geometric rotation.', (n, a) => a.isPrime && n % 360 === 1, 'prime'),
  b('nt2-mod1001-1', 'Scheherazade Prime', 'number-theory', 70484, 'Prime congruent to 1 modulo 1,001.', 'Indivisible and leaves 1 mod 7·11·13.', (n, a) => a.isPrime && n % 1001 === 1, 'prime'),
  b('nt2-mod240-1', 'Dodeca-Score Prime', 'number-theory', 810000, 'Prime congruent to 1 modulo 240.', 'One step past a multiple of 240.', (n, a) => a.isPrime && n % 240 === 1, 'prime'),
  b('nt2-mod256-255', 'Byte-Mask Prime', 'number-theory', 374000, 'Prime congruent to 255 modulo 256 (low 8 bits all 1).', 'Prime whose lowest byte is 0xFF.', (n, a) => a.isPrime && (n & 255) === 255, 'binary'),

  // === 5. DIGIT-THEORY & BASE-REPRESENTATION PRIMES (8) ===
  b('nt2-dsum-prime-tail77', 'Double-Seven Sum-Prime', 'number-theory', 461000, 'Prime ending in 77 whose digit sum is also prime.', 'Indivisible, prime-summed, and ends in 77.', (n, a) => a.isPrime && n % 100 === 77 && isPrime(a.digitSum), 'digitsum'),
  b('nt2-dsum-fib-twin', 'Fibonacci-Sum Twin Prime', 'number-theory', 454500, 'Twin prime whose digit sum is a Fibonacci number.', 'Twin prime with a golden-sequence digit sum.', (n, a) => a.isPrime && FIB_SUM_SET.has(a.digitSum) && (isPrime(n - 2) || isPrime(n + 2)), 'fibonacci'),
  b('nt2-dsum-cube', 'Cubic-Sum Prime', 'number-theory', 100500, 'Prime whose digit sum is a cube > 1 (8 or 64).', 'Prime whose digits add up to 8 or 64.', (_n, a) => a.isPrime && (a.digitSum === 8 || a.digitSum === 64), 'cube'),
  b('nt2-all-odd-digits', 'Pure-Odd Prime', 'number-theory', 240000, 'Prime composed exclusively of odd digits {1, 3, 5, 7, 9}.', 'Not a single even digit inside this prime.', (_n, a) => a.isPrime && allDigitsIn(a.digits, '13579'), 'prime'),
  b('nt2-all-prime-digits', 'Prime-Digit Prime', 'number-theory', 23169, 'Prime composed exclusively of prime digits {2, 3, 5, 7}.', 'Primes within a prime, at every digit.', (_n, a) => a.isPrime && allDigitsIn(a.digits, '2357'), 'prime'),
  b('nt2-binary-pal-prime', 'Binary-Palindrome Prime', 'number-theory', 3657, 'Prime whose binary representation is a palindrome.', 'Symmetric in base 2 and indivisible.', (_n, a) => a.isPrime && isPalStr(a.binary), 'binary'),
  b('nt2-hex-pal-prime', 'Hex-Palindrome Prime', 'number-theory', 3647, 'Prime whose hexadecimal representation is a palindrome.', 'Reads identically forwards and backwards in hex.', (_n, a) => a.isPrime && isPalStr(a.hex), 'hex'),
  b('nt2-sparse-bin-prime', 'Sparse-Bit Prime', 'number-theory', 16730, 'Prime with binary Hamming weight (popcount) ≤ 6.', 'Prime built from at most six 1-bits.', (n, a) => a.isPrime && popcount(n) <= 6, 'binary'),

  // === 6. ALGEBRAIC, SMOOTH & SPECIAL PRIMES (5) ===
  b('nt2-landau-sq1', "Landau's Form Prime", 'number-theory', 2378, 'Prime of the form k² + 1.', 'One above a perfect square, yet prime.', (n, a) => a.isPrime && isIntSq(n - 1) !== -1, 'square'),
  b('nt2-sq-plus-2', 'Quadratic-Two Prime', 'number-theory', 1237, 'Prime of the form k² + 2.', 'Two above a perfect square, yet prime.', (n, a) => a.isPrime && isIntSq(n - 2) !== -1, 'square'),
  b('nt2-2p-minus-1-sq', 'Double-Minus-One Square Prime', 'number-theory', 3349, 'Prime p where 2p − 1 is a perfect square.', 'Double it and subtract 1 to land on a square.', (n, a) => a.isPrime && isIntSq(2 * n - 1) !== -1, 'square'),
  b('nt2-pierpont-2nd', 'Second-Kind Pierpont Prime', 'number-theory', 56, 'Prime p where p + 1 is 3-smooth (2^u · 3^v).', 'One shy of a pure 2-and-3 power product.', (n, a) => {
    if (!a.isPrime) return false;
    let rem = n + 1;
    while (rem % 2 === 0) rem /= 2;
    while (rem % 3 === 0) rem /= 3;
    return rem === 1;
  }, 'prime'),
  b('nt2-proth-prime', 'Proth Prime', 'number-theory', 5018, 'Prime of the form k · 2^m + 1 with k odd and k < 2^m.', 'Prime shaped by k·2^m + 1 with small odd k.', (n, a) => {
    if (!a.isPrime || n < 3) return false;
    let k = n - 1;
    let pow2 = 1;
    while ((k & 1) === 0) {
      k >>>= 1;
      pow2 *= 2;
    }
    return k < pow2;
  }, 'binary'),

  // === 7. FACTOR-STRUCTURE & PSEUDOPRIME GEMS (4) ===
  b('nt2-carmichael', 'Carmichael Chameleon', 'number-theory', 646, 'Composite passing Fermat primality for all coprime bases (Korselt criterion).', 'Squarefree composite with 3+ primes where (p−1) | (n−1).', (n, a) => {
    if (n < 561 || a.isPrime || a.primeFactors.length < 3) return false;
    return a.primeFactors.every((f) => f.exponent === 1 && (n - 1) % (f.prime - 1) === 0);
  }, 'anomaly'),
  b('nt2-twin-prime-sq', 'Twin-Prime Square', 'number-theory', 973, 'Square of a twin prime (n = p² where p ± 2 is prime).', 'Squared prime whose root has a twin neighbor.', (_n, a) => {
    if (a.primeFactors.length !== 1 || a.primeFactors[0].exponent !== 2) return false;
    const p = a.primeFactors[0].prime;
    return isPrime(p - 2) || isPrime(p + 2);
  }, 'square'),
  b('nt2-fifth-of-prime', 'Prime Fifth Power', 'number-theory', 18, 'Fifth power of a prime (p⁵).', 'A lone prime raised to the fifth power.', (_n, a) => a.primeFactors.length === 1 && a.primeFactors[0].exponent === 5, 'power'),
  b('nt2-pal-semiprime', 'Palindromic Semiprime', 'number-theory', 18391, 'Semiprime (Ω(n) = 2) whose decimal digits form a palindrome.', 'Two prime factors wearing a symmetric face.', (n, a) => n >= 4 && !a.isPrime && totalExp(a) === 2 && isPalStr(a.digits), 'palindrome'),
];
