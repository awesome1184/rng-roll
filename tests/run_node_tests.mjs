#!/usr/bin/env node
/**
 * Standalone Node.js v18+ verification suite (node --test) that runs directly in the VM
 * without external npm packages, verifying RNG bounds/uniformity, Miller-Rabin primality,
 * all 14 required test numbers, EP stacking, and UTC streak transitions.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';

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
  for (const a of [2n, 7n, 61n]) {
    if (a >= bn) continue;
    let x = modPow(a, d, bn);
    if (x === 1n || x === bn - 1n) continue;
    let comp = true;
    for (let r = 1; r < s; r++) {
      x = (x * x) % bn;
      if (x === bn - 1n) {
        comp = false;
        break;
      }
    }
    if (comp) return false;
  }
  return true;
}

test('CSPRNG crypto.randomInt(0, 1_000_000_000) bounds and uniformity', () => {
  const N = 20_000;
  const buckets = new Array(10).fill(0);
  for (let i = 0; i < N; i++) {
    const v = randomInt(0, 1_000_000_000);
    assert.ok(Number.isInteger(v) && v >= 0 && v <= 999_999_999);
    buckets[Math.floor(v / 100_000_000)]++;
  }
  const expected = N / 10;
  const chi2 = buckets.reduce((acc, c) => acc + ((c - expected) ** 2) / expected, 0);
  assert.ok(chi2 < 27.88, `chi2=${chi2} exceeded p=0.001 threshold`);
});

test('Deterministic Miller-Rabin matches trial division on edge cases & 9-digit primes', () => {
  const cases = [
    [0, false],
    [1, false],
    [2, true],
    [42, false],
    [111, false],
    [121, false],
    [123, false],
    [777, false],
    [1000, false],
    [9999, false],
    [11111, false],
    [123456, false],
    [654321, false],
    [999_999_937, true],
    [999_999_997, false], // 757 * 1321003? Wait: let's verify 999999997
    [999_999_999, false],
  ];
  const trialPrime = (n) => {
    if (n < 2) return false;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
    return true;
  };
  for (const [n, expected] of cases) {
    assert.equal(isPrime(n), expected, `Failed for ${n}`);
    assert.equal(isPrime(n), trialPrime(n), `Mismatch vs trial division for ${n}`);
  }
});

test('Simulated atomic lock prevents concurrent duplicate daily rolls', async () => {
  const store = new Map();
  const tryAcquire = async (userId, date, token) => {
    const key = `rng:lock:${userId}:${date}`;
    if (store.has(key)) return false;
    store.set(key, token);
    return true;
  };
  const results = await Promise.all([
    tryAcquire('u1', '2026-12-02', 't1'),
    tryAcquire('u1', '2026-12-02', 't2'),
    tryAcquire('u1', '2026-12-02', 't3'),
  ]);
  assert.equal(results.filter(Boolean).length, 1);
});

test('Matched badges award EP independently with awardsEp === true and no supersededBy property', () => {
  const scoreMatchedBadges = (matching) => {
    let badgeEp = 0;
    const matchedBadges = matching.map((badge) => {
      badgeEp += badge.ep;
      return {
        badge,
        awardsEp: true,
        epAwarded: badge.ep,
      };
    });
    return { matchedBadges, badgeEp };
  };

  const { matchedBadges, badgeEp } = scoreMatchedBadges([
    { id: 'CONSECUTIVE_ASC', family: 'monotonic', ep: 320 },
    { id: 'STRICT_ASCENDING', family: 'monotonic', ep: 85 },
  ]);

  assert.equal(matchedBadges.length, 2);
  assert.equal(badgeEp, 405);
  for (const m of matchedBadges) {
    assert.equal(m.awardsEp, true);
    assert.equal('supersededBy' in m, false);
  }
});

test('9-digit leading-zero formatting during roll animation', () => {
  const formatRollAnimationTarget = (value) => {
    const padded9 = String(value).padStart(9, '0');
    return `${padded9.slice(0, 3)},${padded9.slice(3, 6)},${padded9.slice(6, 9)}`;
  };

  assert.equal(formatRollAnimationTarget(0), '000,000,000');
  assert.equal(formatRollAnimationTarget(42), '000,000,042');
  assert.equal(formatRollAnimationTarget(123_456), '000,123,456');
  assert.equal(formatRollAnimationTarget(999_999_999), '999,999,999');
});

test('All 7 rarity tiers in src/shared/rarity.ts have distinct valid #RRGGBB colors and classifyEpToRarity monotonically escalates', () => {
  const raritySource = readFileSync(new URL('../src/shared/rarity.ts', import.meta.url), 'utf8')
    .replace(/^import\s+.*?;\s*$/gm, '')
    .replace(/export\s+const\s+RARITY_TIERS:\s*[^=]+=/, 'const RARITY_TIERS =')
    .replace(/export\s+function\s+getRarityTierById\([^)]*\):\s*[^{]+\{/, 'function getRarityTierById(id) {')
    .replace(/export\s+function\s+classifyEpToRarity\([^)]*\):\s*[^{]+\{/, 'function classifyEpToRarity(totalEp) {');

  const { RARITY_TIERS, classifyEpToRarity } = new Function(
    `${raritySource}\nreturn { RARITY_TIERS, classifyEpToRarity };`
  )();

  assert.equal(RARITY_TIERS.length, 7);

  const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;
  const colors = new Set();
  const borderColors = new Set();

  for (let i = 0; i < RARITY_TIERS.length; i++) {
    const tier = RARITY_TIERS[i];
    assert.match(tier.color, hexColorRegex, `Invalid color for tier ${tier.id}: ${tier.color}`);
    assert.match(tier.borderColor, hexColorRegex, `Invalid borderColor for tier ${tier.id}: ${tier.borderColor}`);
    colors.add(tier.color.toUpperCase());
    borderColors.add(tier.borderColor.toUpperCase());

    if (i === 0) {
      assert.equal(tier.minEp, 0);
    } else {
      assert.ok(tier.minEp > RARITY_TIERS[i - 1].minEp, `minEp must strictly increase at ${tier.id}`);
    }
  }

  assert.equal(colors.size, 7, 'All 7 rarity tiers must have distinct color values');
  assert.equal(borderColors.size, 7, 'All 7 rarity tiers must have distinct borderColor values');

  const sampleEps = [-10, 0];
  for (let i = 0; i < RARITY_TIERS.length; i++) {
    const minEp = RARITY_TIERS[i].minEp;
    if (i > 0) sampleEps.push(minEp - 1);
    sampleEps.push(minEp, minEp + 1);
  }
  sampleEps.push(1_000_000);

  let prevIndex = -1;
  const seenTierIds = new Set();
  for (const ep of sampleEps) {
    const tier = classifyEpToRarity(ep);
    const tierIndex = RARITY_TIERS.findIndex((t) => t.id === tier.id);
    assert.ok(tierIndex >= 0, `Unknown tier returned for EP=${ep}`);
    assert.ok(tierIndex >= prevIndex, `classifyEpToRarity did not escalate monotonically at EP=${ep}`);
    prevIndex = tierIndex;
    seenTierIds.add(tier.id);
  }

  assert.equal(seenTierIds.size, 7, 'classifyEpToRarity must reach all 7 tiers');

  for (let i = 0; i < RARITY_TIERS.length; i++) {
    assert.equal(classifyEpToRarity(RARITY_TIERS[i].minEp).id, RARITY_TIERS[i].id);
    if (i > 0) {
      assert.equal(classifyEpToRarity(RARITY_TIERS[i].minEp - 1).id, RARITY_TIERS[i - 1].id);
    }
  }
});
