import { NumberAnalysis } from './types';

/**
 * Deterministic Miller-Rabin primality test for all 32-bit integers (< 2^32).
 * Using bases [2, 7, 61] is mathematically proven 100% exact for all n < 4,759,123,141,
 * which covers our entire [0, 999_999_999] domain with zero false positives.
 */
function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n;
  let b = base % mod;
  let e = exp;
  while (e > 0n) {
    if ((e & 1n) === 1n) {
      result = (result * b) % mod;
    }
    b = (b * b) % mod;
    e >>= 1n;
  }
  return result;
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2 || n === 3 || n === 5 || n === 7) return true;
  if (n % 2 === 0 || n % 3 === 0 || n % 5 === 0) return false;

  const bn = BigInt(n);
  let d = bn - 1n;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s++;
  }

  const bases = [2n, 7n, 61n];
  for (const a of bases) {
    if (a >= bn) continue;
    let x = modPow(a, d, bn);
    if (x === 1n || x === bn - 1n) continue;
    let composite = true;
    for (let r = 1; r < s; r++) {
      x = (x * x) % bn;
      if (x === bn - 1n) {
        composite = false;
        break;
      }
    }
    if (composite) return false;
  }
  return true;
}

export function factorize(n: number): Array<{ prime: number; exponent: number }> {
  if (!Number.isInteger(n) || n < 2) return [];
  const factors: Array<{ prime: number; exponent: number }> = [];
  let rem = n;

  for (const p of [2, 3, 5]) {
    if (rem % p === 0) {
      let exp = 0;
      while (rem % p === 0) {
        rem /= p;
        exp++;
      }
      factors.push({ prime: p, exponent: exp });
    }
  }

  // Wheel factorization mod 30 (steps of 4,2,4,2,4,6,2,6)
  const increments = [4, 2, 4, 2, 4, 6, 2, 6];
  let d = 7;
  let idx = 0;
  while (d * d <= rem) {
    if (rem % d === 0) {
      let exp = 0;
      while (rem % d === 0) {
        rem /= d;
        exp++;
      }
      factors.push({ prime: d, exponent: exp });
    }
    d += increments[idx];
    idx = (idx + 1) & 7;
  }

  if (rem > 1) {
    factors.push({ prime: rem, exponent: 1 });
  }
  return factors;
}

export function computeDivisorStats(
  n: number,
  factors: Array<{ prime: number; exponent: number }>
): { divisorCount: number; properDivisorSum: number } {
  if (n === 0) return { divisorCount: 0, properDivisorSum: 0 };
  if (n === 1) return { divisorCount: 1, properDivisorSum: 0 };

  let divisorCount = 1;
  let sigma = 1;
  for (const { prime, exponent } of factors) {
    divisorCount *= exponent + 1;
    let term = 1;
    let pPow = 1;
    for (let i = 1; i <= exponent; i++) {
      pPow *= prime;
      term += pPow;
    }
    sigma *= term;
  }
  return {
    divisorCount,
    properDivisorSum: sigma - n,
  };
}

export function integerNthRoot(n: number, k: number): number | null {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 1) return null;
  if (n === 0 || n === 1) return n;
  let lo = 1;
  let hi = Math.floor(Math.pow(n, 1 / k)) + 2;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const pow = Math.pow(mid, k);
    if (pow === n) return mid;
    if (pow < n) lo = mid + 1;
    else hi = mid - 1;
  }
  return null;
}

export function formatWithCommas(n: number): string {
  return n.toLocaleString('en-US');
}

export function analyzeNumber(n: number): NumberAnalysis {
  if (!Number.isInteger(n) || n < 0 || n > 999_999_999) {
    throw new RangeError(`Number out of bounds [0, 999_999_999]: ${n}`);
  }
  const digits = n.toString(10);
  let digitSum = 0;
  const seen = new Set<string>();
  for (let i = 0; i < digits.length; i++) {
    digitSum += digits.charCodeAt(i) - 48;
    seen.add(digits[i]);
  }
  const primeFlag = isPrime(n);
  const primeFactors = primeFlag ? [{ prime: n, exponent: 1 }] : factorize(n);
  const { divisorCount, properDivisorSum } = computeDivisorStats(n, primeFactors);

  return {
    value: n,
    formatted: formatWithCommas(n),
    digits,
    digitCount: digits.length,
    digitSum,
    distinctDigits: seen.size,
    isPrime: primeFlag,
    primeFactors,
    divisorCount,
    properDivisorSum,
    binary: n.toString(2),
    hex: n.toString(16).toUpperCase(),
  };
}
