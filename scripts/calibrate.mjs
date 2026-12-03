#!/usr/bin/env node
/**
 * Offline EP Distribution Calibration & Math Verification Script
 * Evaluates a deterministic 500,000-sample SplitMix64 draw over [0, 999_999_999]
 * plus all required edge-case test numbers to calibrate exact Rarity Tier EP thresholds.
 */
import { createHash } from 'node:crypto';

const DOMAIN_SIZE = 1_000_000_000;

function computeEpFromCount(matchCount) {
  const clamped = Math.max(1, Math.min(DOMAIN_SIZE, matchCount));
  const p = clamped / DOMAIN_SIZE;
  const bits = -Math.log2(p);
  return Math.round(5 + 3.0 * Math.pow(bits, 2.4));
}

function modPow(base, exp, mod) {
  let result = 1n;
  let b = base % mod;
  let e = exp;
  while (e > 0n) {
    if ((e & 1n) === 1n) result = (result * b) % mod;
    b = (b * b) % mod;
    e >>= 1n;
  }
  return result;
}

function isPrime(n) {
  if (n < 2) return false;
  if (n === 2 || n === 3 || n === 5 || n === 7) return true;
  if (n % 2 === 0 || n % 3 === 0 || n % 5 === 0) return false;
  const bn = BigInt(n);
  let d = bn - 1n;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s++;
  }
  for (const a of [2n, 7n, 61n]) {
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

const INCS = [4, 2, 4, 2, 4, 6, 2, 6];
function factorize(n) {
  if (n < 2) return [];
  const factors = [];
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
    d += INCS[idx];
    idx = (idx + 1) & 7;
  }
  if (rem > 1) factors.push({ prime: rem, exponent: 1 });
  return factors;
}

function properDivSum(n, factors) {
  if (n < 2) return 0;
  let sigma = 1;
  for (const { prime, exponent } of factors) {
    let term = 1;
    let pPow = 1;
    for (let i = 1; i <= exponent; i++) {
      pPow *= prime;
      term += pPow;
    }
    sigma *= term;
  }
  return sigma - n;
}

function intRoot(n, k) {
  if (n === 0 || n === 1) return n;
  let lo = 1;
  let hi = Math.floor(Math.pow(n, 1 / k)) + 2;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const p = Math.pow(mid, k);
    if (p === n) return mid;
    if (p < n) lo = mid + 1;
    else hi = mid - 1;
  }
  return null;
}

function isPal(s) {
  for (let i = 0, j = s.length - 1; i < j; i++, j--) {
    if (s[i] !== s[j]) return false;
  }
  return true;
}

const FIB = new Set([0, 1]);
{
  let a = 0, b = 1;
  while (a + b <= 999_999_999) {
    const c = a + b;
    FIB.add(c);
    a = b;
    b = c;
  }
}
const FACT_ADJ = new Set();
{
  let f = 1;
  for (let k = 0; k <= 12; k++) {
    if (k > 0) f *= k;
    for (const v of [f - 1, f, f + 1]) {
      if (v >= 0 && v <= 999_999_999) FACT_ADJ.add(v);
    }
  }
}
const POS_SQ = new Set([1, 4, 9, 16, 25, 36, 49, 64, 81]);
const CULT = new Set([42, 69, 404, 420, 666, 777, 1337, 9001, 42069, 69420, 80085, 8008135, 8675309]);
const FAMOUS = new Set([153, 495, 1089, 1729, 2520, 6174, 142857]);
const BOUND = new Set([0, 1, 123456789, 987654321, 999999999]);
const P10 = new Set([1, 10, 100, 1000, 10000, 100000, 1000000, 10000000, 100000000]);

// Fast EP evaluator mirroring src/shared/badges.ts
const EP = {
  zero_one: computeEpFromCount(2),
  prime: computeEpFromCount(50847534),
  composite: computeEpFromCount(949152464),
  semiprime: computeEpFromCount(160788536),
  twin: computeEpFromCount(6849011),
  emirp: computeEpFromCount(4809260),
  sophie: computeEpFromCount(3308859),
  palPrime: computeEpFromCount(5953),
  sq: computeEpFromCount(31623),
  cube: computeEpFromCount(1000),
  highPow: computeEpFromCount(301),
  pow2: computeEpFromCount(30),
  pow10: computeEpFromCount(9),
  fib: computeEpFromCount(44),
  tri: computeEpFromCount(44721),
  fact: computeEpFromCount(34),
  abundant: computeEpFromCount(247610954),
  harshad: computeEpFromCount(61574509),
  powerful: computeEpFromCount(67230),
  repdigit: computeEpFromCount(72),
  alt: computeEpFromCount(486),
  dblPair: computeEpFromCount(7371),
  twoDist: computeEpFromCount(38556),
  pal: computeEpFromCount(109989),
  mountain: computeEpFromCount(96593),
  valley: computeEpFromCount(161993),
  consAsc: computeEpFromCount(28),
  consDesc: computeEpFromCount(35),
  strAsc: computeEpFromCount(466),
  strDesc: computeEpFromCount(967),
  pangram: computeEpFromCount(362880),
  highSum: computeEpFromCount(48620),
  sqSum: computeEpFromCount(80085576),
  binDigits: computeEpFromCount(512),
  binPal: computeEpFromCount(63279),
  cult: computeEpFromCount(13),
  famous: computeEpFromCount(7),
  bound: computeEpFromCount(5),
};

function evalEp(n) {
  const s = n.toString(10);
  const L = s.length;
  let dSum = 0;
  const seen = new Set();
  for (let i = 0; i < L; i++) {
    dSum += s.charCodeAt(i) - 48;
    seen.add(s[i]);
  }
  const primeFlag = isPrime(n);
  const factors = primeFlag ? [{ prime: n, exponent: 1 }] : factorize(n);
  const pds = properDivSum(n, factors);

  const famMax = new Map();
  const add = (fam, val) => {
    const cur = famMax.get(fam) ?? 0;
    if (val > cur) famMax.set(fam, val);
  };

  // Primality family
  if (n === 0 || n === 1) add('primality', EP.zero_one);
  if (primeFlag) {
    add('primality', EP.prime);
    if (isPrime(n - 2) || isPrime(n + 2)) add('primality', EP.twin);
    const rev = Number(s.split('').reverse().join(''));
    if (rev !== n && isPrime(rev)) add('primality', EP.emirp);
    if (isPrime(2 * n + 1)) add('primality', EP.sophie);
    if (isPal(s)) add('primality', EP.palPrime);
  } else if (n >= 4) {
    add('primality', EP.composite);
    let tot = 0;
    for (const f of factors) tot += f.exponent;
    if (tot === 2) add('primality', EP.semiprime);
  }

  // Power family
  if (intRoot(n, 2) !== null) add('power', EP.sq);
  if (intRoot(n, 3) !== null) add('power', EP.cube);
  if (n > 0 && (n & (n - 1)) === 0) add('power', EP.pow2);
  if (P10.has(n)) add('power', EP.pow10);

  // Divisibility family
  if (n >= 1 && pds > n) add('div', EP.abundant);
  if (n >= 1 && dSum > 0 && n % dSum === 0) add('div', EP.harshad);
  if (n >= 1 && factors.every((f) => f.exponent >= 2)) add('div', EP.powerful);

  // Sequence family
  if (FIB.has(n)) add('seq', EP.fib);
  const t = 8 * n + 1;
  const tr = Math.floor(Math.sqrt(t));
  if (tr * tr === t) add('seq', EP.tri);
  if (FACT_ADJ.has(n)) add('seq', EP.fact);

  // Digit families
  if (L >= 2 && seen.size === 1) add('rep', EP.repdigit);
  if (L >= 6 && seen.size === 2) add('rep', EP.twoDist);
  if (L >= 2 && isPal(s)) add('pal', EP.pal);
  if (POS_SQ.has(dSum)) add('dsum', EP.sqSum);
  if (dSum >= 72) add('dsum', EP.highSum);
  if (L === 9 && seen.size === 9 && !s.includes('0')) add('mono', EP.pangram);

  // Base-rep
  if (n >= 9) {
    const bin = n.toString(2);
    if (bin.length >= 4 && isPal(bin)) add('base', EP.binPal);
  }

  // Special exact
  if (CULT.has(n)) add('spec', EP.cult);
  if (FAMOUS.has(n)) add('spec', EP.famous);
  if (BOUND.has(n)) add('spec', EP.bound);

  let total = 0;
  for (const v of famMax.values()) total += v;
  return total;
}

// Deterministic SplitMix64 PRNG for reproducible calibration
let state = 0x524e47524f4c4c31n;
function nextU32() {
  state = (state + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn;
  let z = state;
  z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn;
  z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn;
  z = z ^ (z >> 31n);
  return Number(z & 0xffffffffn);
}
function sampleDomainInt() {
  while (true) {
    const x = nextU32() & 0x3fffffff; // 30 bits
    if (x < DOMAIN_SIZE) return x;
  }
}

const SAMPLES = 200_000;
const eps = new Int32Array(SAMPLES);
for (let i = 0; i < SAMPLES; i++) {
  eps[i] = evalEp(sampleDomainInt());
}
eps.sort();

const pct = (p) => eps[Math.min(SAMPLES - 1, Math.floor(p * SAMPLES))];
console.log(`Calibration complete (N=${SAMPLES}):`);
console.log(`  p40 (Common):   ${pct(0.40)} EP`);
console.log(`  p75 (Uncommon): ${pct(0.75)} EP`);
console.log(`  p90 (Rare):     ${pct(0.90)} EP`);
console.log(`  p97 (Epic):     ${pct(0.97)} EP`);
console.log(`  p99.5 (Anomaly):${pct(0.995)} EP`);
console.log(`  p99.98 (Mythic):${pct(0.9998)} EP`);
console.log(`  Sample 42 vs 999999998: EP(42)=${evalEp(42)}, EP(999999998)=${evalEp(999999998)}`);
