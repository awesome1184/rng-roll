import { writeFile } from 'node:fs/promises';
import { evaluateRoll, ALL_BADGES } from '../src/shared/badges';
import { DOMAIN_SIZE } from '../src/shared/epFormula';

const TARGET_PERCENTILES = [40, 75, 90, 97, 99.5, 99.98] as const;
const parsedSamples = Number(process.env.CALIBRATION_SAMPLES ?? 20_000);
const SAMPLE_COUNT =
  Number.isInteger(parsedSamples) && parsedSamples >= 1_000
    ? parsedSamples
    : 20_000;

const UINT64_RANGE = 1n << 64n;
const UINT64_MASK = UINT64_RANGE - 1n;
const DOMAIN = BigInt(DOMAIN_SIZE);
const ACCEPT_LIMIT = UINT64_RANGE - (UINT64_RANGE % DOMAIN);
let state = 0x524e47524f4c4c31n;

function nextUint64(): bigint {
  state = (state + 0x9e3779b97f4a7c15n) & UINT64_MASK;
  let z = state;
  z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & UINT64_MASK;
  z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & UINT64_MASK;
  return (z ^ (z >> 31n)) & UINT64_MASK;
}

function nextUniformRoll(): number {
  let sample: bigint;
  do {
    sample = nextUint64();
  } while (sample >= ACCEPT_LIMIT);
  return Number(sample % DOMAIN);
}

function percentile(sorted: number[], p: number): number {
  const index = Math.max(0, Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[index];
}

async function writeThresholds(thresholds: number[]): Promise<void> {
  const path = 'src/shared/rarity.ts';
  let source = await (await import('node:fs/promises')).readFile(path, 'utf8');
  const ids = ['common', 'uncommon', 'rare', 'epic', 'anomaly', 'mythic'];
  for (let i = 0; i < ids.length; i++) {
    const pattern = new RegExp("(id: '" + ids[i] + "'[\\s\\S]*?minEp: )\\d+");
    if (!pattern.test(source)) {
      throw new Error('Could not find rarity threshold for tier ' + ids[i]);
    }
    source = source.replace(pattern, '$1' + String(thresholds[i]));
  }
  await writeFile(path, source);
}

console.log('RNG Roll rarity calibration');
console.log('Source of truth: evaluateRoll() from src/shared/badges.ts');
console.log('Scoring: every matched badge awards its full EP independently');
console.log('Domain: [0, ' + (DOMAIN_SIZE - 1).toLocaleString('en-US') + ']');
console.log('Badge catalog: ' + ALL_BADGES.length.toLocaleString('en-US'));
console.log('Uniform deterministic samples: ' + SAMPLE_COUNT.toLocaleString('en-US'));

const totals = new Array<number>(SAMPLE_COUNT);
let totalBadgeMatches = 0;

for (let i = 0; i < SAMPLE_COUNT; i++) {
  const evaluated = evaluateRoll(nextUniformRoll());
  totals[i] = evaluated.totalEp;
  totalBadgeMatches += evaluated.matchedBadges.length;
  if ((i + 1) % 5_000 === 0 || i + 1 === SAMPLE_COUNT) {
    process.stdout.write(
      '\rEvaluated ' +
        (i + 1).toLocaleString('en-US') +
        ' / ' +
        SAMPLE_COUNT.toLocaleString('en-US')
    );
  }
}

totals.sort((a, b) => a - b);
console.log('');
console.log('Mean matched badges per roll: ' + (totalBadgeMatches / SAMPLE_COUNT).toFixed(2));
console.log('EP percentile thresholds:');

const thresholds: number[] = [];
let previous = 0;
for (const p of TARGET_PERCENTILES) {
  const measured = percentile(totals, p);
  const threshold = Math.max(previous + 1, measured);
  thresholds.push(threshold);
  previous = threshold;
  console.log('  P' + p + ': ' + threshold.toLocaleString('en-US'));
}

if (process.argv.includes('--write')) {
  await writeThresholds(thresholds);
  console.log('Updated src/shared/rarity.ts with the measured thresholds.');
} else {
  console.log('No files changed. Re-run with --write to update the thresholds.');
}
