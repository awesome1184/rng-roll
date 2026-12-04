import React, { useEffect, useState } from 'react';
import {
  CommunityOverview,
  LeaderboardEntry,
  LeaderboardMetric,
} from '../../shared/types';
import { getRarityTierById, RARITY_TIERS } from '../../shared/rarity';
import { BadgeIcon } from './BadgeIcons';
import { rollSoundEngine } from '../audio/rollSoundEngine';
import { apiFetch } from '../staticDemoApi';

interface CommunityViewProps {
  utcDate: string;
  demoMode?: boolean;
}

const METRICS: Array<{ id: LeaderboardMetric; label: string }> = [
  { id: 'ep', label: 'Highest EP' },
  { id: 'rarest', label: 'Rarest Roll' },
  { id: 'badges', label: 'Most Badges' },
  { id: 'new_disc', label: 'New Discoveries' },
];

export const CommunityView: React.FC<CommunityViewProps> = ({ utcDate, demoMode = false }) => {
  const [metric, setMetric] = useState<LeaderboardMetric>('ep');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [currentUserEntry, setCurrentUserEntry] = useState<LeaderboardEntry | null>(null);
  const [overview, setOverview] = useState<CommunityOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      apiFetch(`/api/leaderboard?metric=${metric}`).then((r) => r.json()),
      apiFetch('/api/community').then((r) => r.json()),
    ])
      .then(([lbData, commData]) => {
        if (!active) return;
        if (lbData.ok) {
          setEntries(lbData.entries || []);
          setCurrentUserEntry(lbData.currentUserEntry || null);
        }
        if (commData.ok) {
          setOverview(commData.overview || null);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [metric, utcDate]);

  const formatMetricValue = (m: LeaderboardMetric, val: number): string => {
    if (m === 'ep') return `${val.toLocaleString('en-US')} EP`;
    if (m === 'rarest') return `${val.toLocaleString('en-US')}x`;
    if (m === 'badges') return `${val} badges`;
    return `${val} new`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {demoMode && (
        <div
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '12px',
            padding: '12px 14px',
            color: 'var(--text-secondary)',
            fontSize: '12px',
            lineHeight: 1.5,
          }}
        >
          These rankings are shared across Reddit players and are not available in the browser-only demo.
        </div>
      )}
      {/* Collective Daily Goal */}
      {overview && (
        <div
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '14px',
            padding: '16px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>
              Collective Daily Goal
            </span>
            <span className="tabular-nums" style={{ fontSize: '12px', fontWeight: 700, color: overview.collectiveGoal.completed ? '#4ADE80' : 'var(--accent-soft)' }}>
              {overview.collectiveGoal.unlockedCategories.length} / {overview.collectiveGoal.targetCategories} Categories
            </span>
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {overview.collectiveGoal.completed
              ? 'Community unlocked all 4 mathematical badge categories today!'
              : 'Community-wide progress across Math, Digit Patterns, Number Theory, and Special badges.'}
          </div>
          <div
            style={{
              marginTop: '10px',
              height: '8px',
              borderRadius: '999px',
              background: 'var(--bg-elevated)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${overview.collectiveGoal.targetCategories > 0 ? Math.min(100, (overview.collectiveGoal.unlockedCategories.length / overview.collectiveGoal.targetCategories) * 100) : 0}%`,
                height: '100%',
                background: overview.collectiveGoal.completed ? '#22C55E' : 'var(--accent-primary)',
                borderRadius: '999px',
              }}
            />
          </div>
        </div>
      )}

      {/* Community Overview Strip */}
      {overview && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '12px', minWidth: 0 }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>PLAYERS</div>
            <div className="tabular-nums" style={{ fontSize: 'clamp(15px, 4vw, 18px)', fontWeight: 700, marginTop: '2px', whiteSpace: 'nowrap' }}>
              {overview.totalPlayers.toLocaleString('en-US')}
            </div>
          </div>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '12px', minWidth: 0 }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>ROLLS TODAY</div>
            <div className="tabular-nums" style={{ fontSize: 'clamp(15px, 4vw, 18px)', fontWeight: 700, marginTop: '2px', whiteSpace: 'nowrap' }}>
              {overview.totalRolls.toLocaleString('en-US')}
            </div>
          </div>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '12px', padding: '12px', minWidth: 0 }}>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>TOP EP</div>
            <div className="tabular-nums" style={{ fontSize: 'clamp(15px, 4vw, 18px)', fontWeight: 700, marginTop: '2px', color: 'var(--accent-soft)', whiteSpace: 'nowrap' }}>
              {overview.highestResult ? overview.highestResult.ep.toLocaleString('en-US') : '—'}
            </div>
          </div>
        </div>
      )}

      {/* Community Highlights */}
      {overview && (overview.rarestBadge || overview.mostFrequentBadges.length > 0) && (
        <div
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '14px',
            padding: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          {overview.rarestBadge && (
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Rarest Community Badge Today:</strong>{' '}
              {overview.rarestBadge.name}
            </div>
          )}
          {overview.mostFrequentBadges.length > 0 && (
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Most Common Today:</strong>{' '}
              {overview.mostFrequentBadges.slice(0, 3).map((b) => `${b.name} (${b.count})`).join(' · ')}
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', paddingTop: '4px' }}>
            {RARITY_TIERS.map((t) => {
              const count = overview.tierDistribution[t.id] ?? 0;
              if (count === 0) return null;
              return (
                <span
                  key={t.id}
                  className="tabular-nums"
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    color: t.color,
                    background: t.tintColor,
                    border: `1px solid ${t.borderColor}`,
                    padding: '2px 8px',
                    borderRadius: '999px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t.label}: {count}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Daily Leaderboard */}
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '14px',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BadgeIcon kind="trophy" size={18} color="#60A5FA" />
          <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>
            Daily Leaderboard ({utcDate})
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {METRICS.map((m) => {
            const active = metric === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => { rollSoundEngine.playUiClick(); setMetric(m.id); }}
                style={{
                  padding: '6px 10px',
                  borderRadius: '8px',
                  border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                  background: active ? 'var(--accent-tint)' : 'var(--bg-elevated)',
                  color: active ? 'var(--accent-soft)' : 'var(--text-secondary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {m.label}
              </button>
            );
          })}
        </div>

        {currentUserEntry && (
          <div
            style={{
              background: 'var(--accent-tint)',
              border: '1px solid rgba(59, 130, 246, 0.35)',
              borderRadius: '10px',
              padding: '10px 12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            <span>Your Rank: #{currentUserEntry.rank}</span>
            <span className="tabular-nums" style={{ color: 'var(--accent-soft)', whiteSpace: 'nowrap' }}>
              {formatMetricValue(metric, currentUserEntry.value)}
            </span>
          </div>
        )}

        {loading ? (
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '8px 0' }}>
            Loading rankings...
          </div>
        ) : entries.length === 0 ? (
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '8px 0' }}>
            {demoMode ? 'Community rankings are not available in the static demo.' : 'No official rolls recorded yet today. Be the first!'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {entries.map((entry, idx) => {
              const tier = entry.rarityId ? getRarityTierById(entry.rarityId) : null;
              return (
                <div
                  key={`${entry.userId}-${idx}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 4px',
                    borderTop: idx > 0 ? '1px solid var(--border-subtle)' : 'none',
                    gap: '8px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                    <span
                      className="tabular-nums"
                      style={{
                        minWidth: '28px',
                        flexShrink: 0,
                        fontSize: '13px',
                        fontWeight: 700,
                        color:
                          entry.rank === 1
                            ? '#FFD166'
                            : entry.rank === 2
                              ? '#E2E8F0'
                              : entry.rank === 3
                                ? '#38BDF8'
                                : 'var(--text-muted)',
                      }}
                    >
                      #{entry.rank}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 600,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        u/{entry.username}
                      </div>
                      {(entry.formattedNumber || tier) && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginTop: '2px' }}>
                          {entry.formattedNumber && (
                            <span className="tabular-nums" style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                              {entry.formattedNumber}
                            </span>
                          )}
                          {tier && (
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
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div
                    className="tabular-nums"
                    style={{
                      fontSize: '13px',
                      fontWeight: 700,
                      color: 'var(--accent-soft)',
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {formatMetricValue(metric, entry.value)}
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
