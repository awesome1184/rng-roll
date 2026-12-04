import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeDefinition,
  BadgeDiscoveryEntry,
  EvaluatedRoll,
  InitResponse,
  OfficialRollRecord,
  UserStats,
} from '../shared/types';
import { RollView } from './components/RollView';
import { CollectionView } from './components/CollectionView';
import { StatsView } from './components/StatsView';
import { CommunityView } from './components/CommunityView';
import { rollSoundEngine } from './audio/rollSoundEngine';
import { apiFetch, IS_STATIC_DEMO } from './staticDemoApi';

type TabId = 'roll' | 'collection' | 'stats' | 'community';

export const App: React.FC = () => {
  const demoMode = IS_STATIC_DEMO;
  const [tab, setTab] = useState<TabId>('roll');
  const [initData, setInitData] = useState<InitResponse | null>(null);
  const [badges, setBadges] = useState<BadgeDefinition[]>([]);
  const [discoveries, setDiscoveries] = useState<Record<string, BadgeDiscoveryEntry>>({});
  const [flairStatus, setFlairStatus] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refreshAll = async () => {
    try {
      const [init, coll] = await Promise.all([
        apiFetch('/api/init').then((r) => r.json()),
        apiFetch('/api/collection').then((r) => r.json()),
      ]);
      if (init.ok) {
        setInitData(init);
        setLoadError(null);
      }
      else setLoadError(init.error?.message || 'Failed to load RNG Roll.');
      if (coll.ok) {
        setBadges(coll.badges || []);
        setDiscoveries(coll.discoveries || {});
      }
    } catch {
      setLoadError('Could not connect to RNG Roll server.');
    }
  };

  useEffect(() => {
    void refreshAll();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab]);

  const discoveredBadgeIds = useMemo(
    () => new Set(initData?.discoveredBadgeIds ?? Object.keys(discoveries)),
    [initData, discoveries]
  );

  const handleOfficialRollComplete = (
    roll: OfficialRollRecord,
    evaluated: EvaluatedRoll,
    stats: UserStats,
    newlyDiscovered: string[]
  ) => {
    setInitData((prev) =>
      prev
        ? {
            ...prev,
            hasRolledToday: true,
            todayRoll: roll,
            evaluatedTodayRoll: evaluated,
            stats,
            discoveredBadgeIds: Array.from(
              new Set([...prev.discoveredBadgeIds, ...newlyDiscovered])
            ),
          }
        : prev
    );
    void refreshAll();
  };

  const handleShareComment = async (note: string) => {
    try {
      const res = await apiFetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        return { ok: false, error: data.error?.message || 'Share failed' };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while sharing.' };
    }
  };

  const handleSyncFlair = async () => {
    setFlairStatus('Syncing...');
    try {
      const res = await apiFetch('/api/flair', { method: 'POST' });
      const data = await res.json();
      if (data.ok) {
        setFlairStatus(`Flair: ${data.flairText}`);
      } else {
        setFlairStatus('Flair sync unavailable');
      }
    } catch {
      setFlairStatus('Flair sync failed');
    }
  };

  if (loadError) {
    return (
      <div style={{ padding: '32px 16px', textAlign: 'center', color: '#F87171' }}>
        {loadError}
      </div>
    );
  }

  if (!initData) {
    return (
      <div style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        Loading RNG Roll...
      </div>
    );
  }

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: 'roll', label: 'Daily' },
    { id: 'collection', label: 'Collection' },
    { id: 'stats', label: 'Stats' },
    { id: 'community', label: 'Community' },
  ];

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', paddingBottom: '68px' }}>
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          background: 'rgba(6, 8, 14, 0.86)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid rgba(34, 211, 238, 0.16)',
          boxShadow: '0 4px 24px rgba(0, 0, 0, 0.45)',
        }}
      >
        <div
          style={{
            maxWidth: '680px',
            margin: '0 auto',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <polygon points="12 2 21 7 21 17 12 22 3 17 3 7" stroke="#22D3EE" strokeWidth="1.8" fill="rgba(34,211,238,0.1)" />
              <circle cx="12" cy="12" r="2.6" fill="#FBBF24" />
              <circle cx="12" cy="6.5" r="1.1" fill="#67E8F9" />
              <circle cx="12" cy="17.5" r="1.1" fill="#67E8F9" />
            </svg>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '15px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              RNG <span style={{ color: 'var(--accent-primary)', textShadow: '0 0 14px rgba(34, 211, 238, 0.45)' }}>Roll</span>
            </span>
            <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em', padding: '2px 7px', borderRadius: '4px', background: 'rgba(251, 191, 36, 0.12)', border: '1px solid rgba(251, 191, 36, 0.35)', color: '#FBBF24' }}>
              0–999M
            </span>
          </div>

          <nav style={{ display: 'flex', gap: '3px', flexWrap: 'wrap', background: 'rgba(13, 18, 30, 0.9)', border: '1px solid rgba(56, 189, 248, 0.14)', padding: '3px', borderRadius: '10px' }}>
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { if (tab !== t.id) rollSoundEngine.playUiClick(); setTab(t.id); }}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '8px',
                    border: 'none',
                    background: active ? 'var(--accent-tint)' : 'transparent',
                    color: active ? 'var(--accent-soft)' : 'var(--text-secondary)',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main style={{ width: '100%', maxWidth: '680px', margin: '0 auto', padding: '16px' }}>
        {demoMode && (
          <div
            role="status"
            style={{
              marginBottom: '14px',
              padding: '10px 12px',
              borderRadius: '10px',
              border: '1px solid rgba(34, 211, 238, 0.28)',
              background: 'rgba(34, 211, 238, 0.08)',
              color: 'var(--text-secondary)',
              fontSize: '12px',
              lineHeight: 1.5,
            }}
          >
            <strong style={{ color: 'var(--accent-soft)' }}>STATIC DEMO</strong>
            {' '}Rolls and badge discoveries are saved only in this browser. Reddit sharing and community-wide rankings require the Reddit app.
          </div>
        )}
        {tab === 'roll' && (
          <RollView
            demoMode={demoMode}
            utcDate={initData.clock.utcDate}
            nextResetAt={initData.clock.nextResetAt}
            authenticated={initData.user.authenticated}
            hasRolledToday={initData.hasRolledToday}
            todayRoll={initData.todayRoll}
            evaluatedTodayRoll={initData.evaluatedTodayRoll}
            stats={initData.stats}
            discoveredBadgeIds={discoveredBadgeIds}
            onOfficialRollComplete={handleOfficialRollComplete}
            onShareComment={handleShareComment}
          />
        )}

        {tab === 'collection' && (
          <CollectionView badges={badges} discoveries={discoveries} />
        )}

        {tab === 'stats' && (
          <StatsView
            demoMode={demoMode}
            username={initData.user.username}
            authenticated={initData.user.authenticated}
            stats={initData.stats}
            badges={badges}
            onSyncFlair={handleSyncFlair}
            flairStatus={flairStatus}
          />
        )}

        {tab === 'community' && <CommunityView demoMode={demoMode} utcDate={initData.clock.utcDate} />}
      </main>
    </div>
  );
};

export default App;
