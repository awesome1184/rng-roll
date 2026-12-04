import React from 'react';
import { BadgeDefinition, UserStats } from '../../shared/types';
import { getRarityTierById } from '../../shared/rarity';
import { BadgeIcon } from './BadgeIcons';

interface StatsViewProps {
  username: string;
  authenticated: boolean;
  stats: UserStats;
  badges: BadgeDefinition[];
  onSyncFlair: () => Promise<void>;
  flairStatus: string | null;
  demoMode?: boolean;
}

export const StatsView: React.FC<StatsViewProps> = ({
  username,
  authenticated,
  stats,
  badges,
  onSyncFlair,
  flairStatus,
  demoMode = false,
}) => {
  const totalBadges = badges.length;
  const pct = totalBadges > 0 ? Math.round((stats.totalBadgesDiscovered / totalBadges) * 1000) / 10 : 0;
  const bestTier = stats.bestRarityId ? getRarityTierById(stats.bestRarityId) : null;
  const rarestBadge = stats.rarestBadgeId
    ? badges.find((b) => b.id === stats.rarestBadgeId) ?? null
    : null;
  const rarestBadgeTier = rarestBadge ? getRarityTierById(rarestBadge.rarity) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Player Header */}
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '14px',
          padding: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            PLAYER PROFILE
          </div>
          <div style={{ fontSize: '18px', fontWeight: 700, marginTop: '2px' }}>
            {demoMode ? 'Local Demo Player' : authenticated ? `u/${username}` : 'Guest Session'}
          </div>
        </div>

        {authenticated && !demoMode && (
          <button
            type="button"
            onClick={onSyncFlair}
            style={{
              padding: '7px 12px',
              borderRadius: '8px',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-elevated)',
              color: 'var(--accent-soft)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {flairStatus || 'Sync Reddit Flair'}
          </button>
        )}
      </div>

      {/* KPI Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
          gap: '10px',
        }}
      >
        <StatCard label="Official Rolls" value={stats.totalRolls.toLocaleString('en-US')} />
        <StatCard
          label="Lifetime EP"
          value={stats.lifetimeEp.toLocaleString('en-US')}
          accent="var(--accent-soft)"
        />
        <StatCard label="Highest EP" value={stats.highestEp.toLocaleString('en-US')} />
        <StatCard
          label="Best Rarity"
          value={bestTier ? bestTier.label : '—'}
          accent={bestTier?.color}
        />
        <StatCard
          label="Streak (Cur / Best)"
          value={`${stats.currentStreak}d / ${stats.longestStreak}d`}
          accent={stats.currentStreak > 0 ? '#F59E0B' : undefined}
        />
        <StatCard
          label="Collection"
          value={`${stats.totalBadgesDiscovered}/${totalBadges} (${pct}%)`}
        />
        <StatCard
          label="Mythic Hits"
          value={stats.mythicCount.toLocaleString('en-US')}
          accent={stats.mythicCount > 0 ? '#FFD166' : undefined}
        />
      </div>

      {/* Rarest Individual Badge */}
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '14px',
          padding: '16px',
        }}
      >
        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Rarest Badge Discovered
        </div>
        {rarestBadge ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: rarestBadgeTier ? rarestBadgeTier.tintColor : 'var(--accent-tint)',
                border: `1px solid ${rarestBadgeTier ? rarestBadgeTier.borderColor : 'var(--border-subtle)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <BadgeIcon
                kind={rarestBadge.icon}
                size={20}
                color={rarestBadgeTier ? rarestBadgeTier.color : '#60A5FA'}
              />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '15px', fontWeight: 700 }}>{rarestBadge.name}</span>
                {rarestBadgeTier && (
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      background: rarestBadgeTier.tintColor,
                      color: rarestBadgeTier.color,
                      border: `1px solid ${rarestBadgeTier.borderColor}`,
                      padding: '1px 6px',
                      borderRadius: '999px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {rarestBadgeTier.label.toUpperCase()}
                  </span>
                )}
              </div>
              <div className="tabular-nums" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                1 in {Math.round(1 / rarestBadge.probability).toLocaleString('en-US')} ·{' '}
                <span style={{ whiteSpace: 'nowrap' }}>
                  {rarestBadge.ep.toLocaleString('en-US')} EP
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '8px' }}>
            Complete an official daily roll to unlock your first badge.
          </div>
        )}
      </div>

      {/* Recent Roll History */}
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '14px',
          padding: '16px',
        }}
      >
        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
          Recent Official History
        </div>
        {stats.recentHistory.length === 0 ? (
          <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No official rolls recorded yet.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {stats.recentHistory.slice(0, 10).map((item, idx) => {
              const tier = getRarityTierById(item.rarityId);
              return (
                <div
                  key={`${item.utcDate}-${idx}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderTop: idx > 0 ? '1px solid var(--border-subtle)' : 'none',
                    gap: '8px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="tabular-nums" style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700 }}>
                      {item.formatted}
                    </div>
                    <div className="tabular-nums" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {item.utcDate} · {item.badgeCount} badges
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        background: tier.tintColor,
                        color: tier.color,
                        border: `1px solid ${tier.borderColor}`,
                        padding: '1px 6px',
                        borderRadius: '999px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {tier.label.toUpperCase()}
                    </span>
                    <div className="tabular-nums" style={{ fontSize: '12px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      {item.totalEp.toLocaleString('en-US')} EP
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string; accent?: string }> = ({
  label,
  value,
  accent,
}) => (
  <div
    style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border-subtle)',
      borderRadius: '12px',
      padding: '12px 14px',
      minWidth: 0,
    }}
  >
    <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
      {label}
    </div>
    <div
      className="tabular-nums"
      style={{
        fontSize: 'clamp(15px, 3.8vw, 18px)',
        fontWeight: 700,
        marginTop: '4px',
        color: accent || 'var(--text-primary)',
        overflowWrap: 'anywhere',
      }}
    >
      {value}
    </div>
  </div>
);
