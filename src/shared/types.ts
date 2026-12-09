export type UtcDateString = string; // YYYY-MM-DD

export type RarityTierId =
  | 'trash'
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'anomaly'
  | 'mythic';

export type BadgeCategory =
  | 'math'
  | 'digits'
  | 'number-theory'
  | 'special';

export type BadgeFamily =
  | 'primality'
  | 'power'
  | 'sequence'
  | 'divisibility'
  | 'palindrome'
  | 'repdigit'
  | 'monotonic'
  | 'digit-sum'
  | 'digit-freq'
  | 'base-rep'
  | 'special-exact'
  | 'independent';

export type IconKind =
  | 'prime'
  | 'composite'
  | 'square'
  | 'cube'
  | 'power'
  | 'fibonacci'
  | 'factorial'
  | 'triangular'
  | 'palindrome'
  | 'repdigit'
  | 'ascending'
  | 'descending'
  | 'alternating'
  | 'digitsum'
  | 'constant'
  | 'binary'
  | 'hex'
  | 'cultural'
  | 'anomaly'
  | 'divisibility'
  | 'lock'
  | 'flame'
  | 'trophy'
  | 'share'
  | 'sound-on'
  | 'sound-off';

export interface BadgeDefinition {
  id: string;
  name: string;
  icon: IconKind;
  description: string;
  mysteryHint: string;
  category: BadgeCategory;
  family: BadgeFamily;
  conditionSummary: string;
  ep: number;
  rarity: RarityTierId;
  /** Exact or analytical count in [0, 999_999_999] */
  matchCount: number;
  /** matchCount / 1_000_000_000 */
  probability: number;
  probabilityType: 'exact' | 'analytical';
  examples: number[];
}

export interface MatchedBadge {
  badge: BadgeDefinition;
  awardsEp: boolean;
  epAwarded: number;
  supersededBy?: string; // Name of higher-EP badge in same family
  highlightIndices?: number[];
}

export interface NumberAnalysis {
  value: number;
  formatted: string;
  digits: string;
  digitCount: number;
  digitSum: number;
  distinctDigits: number;
  isPrime: boolean;
  primeFactors: Array<{ prime: number; exponent: number }>;
  divisorCount: number;
  properDivisorSum: number;
  binary: string;
  hex: string;
}

export interface RarityTierInfo {
  id: RarityTierId;
  label: string;
  minEp: number;
  color: string;
  borderColor: string;
  tintColor: string;
  description: string;
  targetPercentile: string;
}

export interface EvaluatedRoll {
  value: number;
  formatted: string;
  analysis: NumberAnalysis;
  matchedBadges: MatchedBadge[];
  baseEp: number;
  badgeEp: number;
  totalEp: number;
  rarity: RarityTierInfo;
}

export interface OfficialRollRecord {
  rollId: string;
  utcDate: UtcDateString;
  rolledAt: string;
  value: number;
  formatted: string;
  totalEp: number;
  rarityId: RarityTierId;
  badgeIds: string[];
  epAwardingBadgeIds: string[];
  newlyDiscoveredBadgeIds: string[];
  shared: boolean;
}

export interface UserStats {
  totalRolls: number;
  lifetimeEp: number;
  highestEp: number;
  bestRollValue: number | null;
  bestRarityId: RarityTierId | null;
  currentStreak: number;
  longestStreak: number;
  lastRollDate: UtcDateString | null;
  mythicCount: number;
  totalBadgesDiscovered: number;
  rarestBadgeId: string | null;
  recentHistory: Array<{
    utcDate: UtcDateString;
    value: number;
    formatted: string;
    totalEp: number;
    rarityId: RarityTierId;
    badgeCount: number;
  }>;
}

export interface BadgeDiscoveryEntry {
  badgeId: string;
  count: number;
  firstDiscoveredAt: string;
  firstNumber: number;
  lastDiscoveredAt: string;
}

export type LeaderboardMetric = 'ep' | 'rarest' | 'badges' | 'new_disc';

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  value: number;
  formattedNumber?: string;
  rarityId?: RarityTierId;
  isCurrentUser: boolean;
}

export interface CommunityOverview {
  utcDate: UtcDateString;
  totalPlayers: number;
  totalRolls: number;
  highestResult: {
    value: number;
    formatted: string;
    ep: number;
    rarityId: RarityTierId;
    username: string;
  } | null;
  rarestBadge: {
    badgeId: string;
    name: string;
    rarity: RarityTierId;
    probability: number;
  } | null;
  mostFrequentBadges: Array<{
    badgeId: string;
    name: string;
    count: number;
  }>;
  tierDistribution: Record<RarityTierId, number>;
  collectiveGoal: {
    unlockedCategories: BadgeCategory[];
    targetCategories: number;
    completed: boolean;
  };
}

export interface InitResponse {
  ok: true;
  user: {
    userId: string;
    username: string;
    authenticated: boolean;
  };
  clock: {
    utcDate: UtcDateString;
    nextResetAt: string;
    serverTime: string;
    isHistorical?: boolean;
  };
  hasRolledToday: boolean;
  todayRoll: OfficialRollRecord | null;
  evaluatedTodayRoll: EvaluatedRoll | null;
  stats: UserStats;
  discoveredBadgeIds: string[];
}

export interface OfficialRollResponse {
  ok: true;
  roll: OfficialRollRecord;
  evaluated: EvaluatedRoll;
  stats: UserStats;
  newlyDiscoveredBadgeIds: string[];
  isNewHighestEp: boolean;
  clock: {
    utcDate: UtcDateString;
    nextResetAt: string;
  };
}

