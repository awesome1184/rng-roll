import { RarityTierId, RarityTierInfo } from './types';

/**
 * Seven rarity tiers. Thresholds are recalibrated with scripts/calibrate.ts, which samples
 * the real evaluateRoll() implementation using uniform deterministic inputs. This preserves
 * the live rule that every matching badge contributes its full EP independently.
 */
export const RARITY_TIERS: readonly RarityTierInfo[] = [
  {
    id: 'trash',
    label: 'Trash',
    minEp: 0,
    color: '#7A869A',
    borderColor: '#64748B',
    tintColor: 'rgba(122, 134, 154, 0.18)',
    description: 'Static, unremarkable noise. Ordinary composites with minimal structural resonance.',
    targetPercentile: 'Bottom ~40%',
  },
  {
    id: 'common',
    label: 'Common',
    minEp: 395,
    color: '#D8E2F0',
    borderColor: '#CBD5E1',
    tintColor: 'rgba(216, 226, 240, 0.16)',
    description: 'Clean, everyday arithmetic carrying a routine divisibility or digit trait.',
    targetPercentile: '40% – 75%',
  },
  {
    id: 'uncommon',
    label: 'Uncommon',
    minEp: 587,
    color: '#2EE59D',
    borderColor: '#10B981',
    tintColor: 'rgba(46, 229, 157, 0.14)',
    description: 'A noticeable spark of order where prime factors or digit symmetries align.',
    targetPercentile: '75% – 90%',
  },
  {
    id: 'rare',
    label: 'Rare',
    minEp: 1626,
    color: '#38BDF8',
    borderColor: '#0284C7',
    tintColor: 'rgba(56, 189, 248, 0.16)',
    description: 'Crystallized mathematical form — primes, figurate sequences, or tight invariants.',
    targetPercentile: '90% – 97%',
  },
  {
    id: 'epic',
    label: 'Epic',
    minEp: 4183,
    color: '#B366FF',
    borderColor: '#8B5CF6',
    tintColor: 'rgba(179, 102, 255, 0.18)',
    description: 'Harmonic convergence where algebraic structure and digit geometry amplify.',
    targetPercentile: '97% – 99.5%',
  },
  {
    id: 'anomaly',
    label: 'Anomaly',
    minEp: 22344,
    color: '#FF3B9A',
    borderColor: '#EC4899',
    tintColor: 'rgba(255, 59, 154, 0.20)',
    description: 'A fracture in the number line. Scarce, high-synergy mathematical outliers.',
    targetPercentile: '99.5% – 99.98%',
  },
  {
    id: 'mythic',
    label: 'Mythic',
    minEp: 159361,
    color: '#FFD166',
    borderColor: '#F59E0B',
    tintColor: 'rgba(255, 209, 102, 0.22)',
    description: 'Sovereign mathematical artifacts. The rarest convergences in a billion integers.',
    targetPercentile: 'Top ~0.02%',
  },
];

export function getRarityTierById(id: RarityTierId): RarityTierInfo {
  return RARITY_TIERS.find((t) => t.id === id) ?? RARITY_TIERS[0];
}

/**
 * Classifies a roll strictly by total EP (never by integer magnitude).
 */
export function classifyEpToRarity(totalEp: number): RarityTierInfo {
  for (let i = RARITY_TIERS.length - 1; i >= 0; i--) {
    if (totalEp >= RARITY_TIERS[i].minEp) {
      return RARITY_TIERS[i];
    }
  }
  return RARITY_TIERS[0];
}
