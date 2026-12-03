import React, { useMemo, useState } from 'react';
import { BadgeCategory, BadgeDefinition, BadgeDiscoveryEntry } from '../../shared/types';
import { getRarityTierById } from '../../shared/rarity';
import { BadgeIcon } from './BadgeIcons';
import { rollSoundEngine } from '../audio/rollSoundEngine';

interface CollectionViewProps {
  badges: BadgeDefinition[];
  discoveries: Record<string, BadgeDiscoveryEntry>;
}

const PAGE_SIZE = 60;

const CATEGORIES: Array<{ id: 'all' | BadgeCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'math', label: 'Math' },
  { id: 'digits', label: 'Digit Patterns' },
  { id: 'number-theory', label: 'Number Theory' },
  { id: 'special', label: 'Special' },
];

const CATEGORY_LABELS: Record<BadgeCategory, string> = {
  math: 'Math',
  digits: 'Digit Patterns',
  'number-theory': 'Number Theory',
  special: 'Special',
};

export const CollectionView: React.FC<CollectionViewProps> = ({ badges, discoveries }) => {
  const [filter, setFilter] = useState<'all' | BadgeCategory>('all');
  const [status, setStatus] = useState<'all' | 'discovered' | 'undiscovered'>('discovered');
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const discoveredCount = useMemo(
    () => badges.filter((b) => Boolean(discoveries[b.id])).length,
    [badges, discoveries]
  );
  const hiddenCount = badges.length - discoveredCount;
  const pct = badges.length > 0 ? Math.round((discoveredCount / badges.length) * 1000) / 10 : 0;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = badges.filter((b) => {
      const unlocked = Boolean(discoveries[b.id]);
      if (status === 'discovered' && !unlocked) return false;
      if (status === 'undiscovered' && unlocked) return false;
      if (filter !== 'all' && b.category !== filter) return false;
      if (q) {
        const hay = unlocked
          ? `${b.name} ${b.description} ${b.mysteryHint}`.toLowerCase()
          : '??? undiscovered — keep rolling to unlock.';
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      const aFound = Boolean(discoveries[a.id]);
      const bFound = Boolean(discoveries[b.id]);
      if (aFound !== bFound) return aFound ? -1 : 1;
      return a.ep - b.ep;
    });
  }, [badges, discoveries, filter, status, search]);

  const visible = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const remaining = filtered.length - visible.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Completion Header */}
      <div
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '14px',
          padding: '16px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '14px', fontWeight: 700 }}>Badge Collection</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
            <span className="tabular-nums" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              {discoveredCount} Discovered · {hiddenCount} Hidden
            </span>
            <span className="tabular-nums" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-soft)' }}>
              {discoveredCount} / {badges.length} ({pct}%)
            </span>
          </div>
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
              width: `${pct}%`,
              height: '100%',
              background: 'var(--accent-primary)',
              borderRadius: '999px',
              transition: 'width 300ms ease',
            }}
          />
        </div>
      </div>

      {/* Search & Status Toggle */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          placeholder="Search badges by name, description, or hint..."
          style={{
            flex: 1,
            minWidth: '180px',
            padding: '8px 12px',
            borderRadius: '10px',
            border: '1px solid var(--border-subtle)',
            background: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            fontSize: '13px',
          }}
        />
        <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-surface)', padding: '3px', borderRadius: '10px', border: '1px solid var(--border-subtle)' }}>
          {(['all', 'discovered', 'undiscovered'] as const).map((s) => {
            const active = status === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setStatus(s);
                  setVisibleCount(PAGE_SIZE);
                }}
                style={{
                  padding: '5px 10px',
                  borderRadius: '7px',
                  border: 'none',
                  background: active ? 'var(--accent-primary)' : 'transparent',
                  color: active ? '#0B0F17' : 'var(--text-secondary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                }}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {CATEGORIES.map((cat) => {
          const active = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                rollSoundEngine.playUiClick(); setFilter(cat.id);
                setVisibleCount(PAGE_SIZE);
              }}
              style={{
                padding: '6px 12px',
                borderRadius: '999px',
                border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                background: active ? 'var(--accent-tint)' : 'var(--bg-surface)',
                color: active ? 'var(--accent-soft)' : 'var(--text-secondary)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Catalog Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(156px, 1fr))',
          gap: '10px',
        }}
      >
        {visible.map((badge) => {
          const entry = discoveries[badge.id];
          const unlocked = Boolean(entry);
          const tier = getRarityTierById(badge.rarity);

          return (
            <div
              key={badge.id}
              style={{
                background: unlocked ? 'var(--bg-surface)' : 'var(--bg-canvas)',
                border: unlocked
                  ? `1px solid ${tier.borderColor}`
                  : '1px dashed var(--border-subtle)',
                borderRadius: '12px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                minWidth: 0,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', flexShrink: 0 }}>
                  <BadgeIcon
                    kind={unlocked ? badge.icon : 'lock'}
                    size={18}
                    color={unlocked ? tier.color : '#64748B'}
                  />
                </span>
                <span
                  className="tabular-nums"
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: unlocked ? tier.color : 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {unlocked ? `+${badge.ep.toLocaleString('en-US')} EP` : '??? EP'}
                </span>
              </div>

              <div style={{ fontSize: '13px', fontWeight: 700, color: unlocked ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                {unlocked ? badge.name : '???'}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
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
                  }}
                >
                  {tier.label.toUpperCase()}
                </span>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                  }}
                >
                  {CATEGORY_LABELS[badge.category]}
                </span>
              </div>

              <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                {unlocked ? badge.description : 'Undiscovered — keep rolling to unlock.'}
              </div>

              {unlocked && entry && (
                <div
                  className="tabular-nums"
                  style={{
                    marginTop: 'auto',
                    paddingTop: '4px',
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                    borderTop: '1px solid var(--border-subtle)',
                  }}
                >
                  Found {entry.count}x · First: {entry.firstNumber.toLocaleString('en-US')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pagination Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <span className="tabular-nums" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
          Showing {visible.length} of {filtered.length} badges
        </span>
        {remaining > 0 && (
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            style={{
              padding: '8px 14px',
              borderRadius: '10px',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface)',
              color: 'var(--accent-soft)',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Load More ({Math.min(PAGE_SIZE, remaining)} of {remaining} remaining)
          </button>
        )}
      </div>
    </div>
  );
};
