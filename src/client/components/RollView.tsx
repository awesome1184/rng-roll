import React, { useEffect, useMemo, useRef, useState } from 'react';
import { EvaluatedRoll, OfficialRollRecord, UserStats, UtcDateString } from '../../shared/types';
import { rollSoundEngine } from '../audio/rollSoundEngine';
import { BadgeIcon } from './BadgeIcons';
import { classifyEpToRarity, getRarityTierById } from '../../shared/rarity';
import { apiFetch } from '../staticDemoApi';

const SPLASH_DIGIT_COLORS = [
  '#E34B4B', '#E58A32', '#D6B52F', '#62A64C', '#27A89D',
  '#3D86D8', '#6858C8', '#A34DB8', '#D64E83',
];

interface RollViewProps {
  utcDate: UtcDateString;
  isHistorical?: boolean;
  nextResetAt: string;
  authenticated: boolean;
  hasRolledToday: boolean;
  todayRoll: OfficialRollRecord | null;
  evaluatedTodayRoll: EvaluatedRoll | null;
  stats: UserStats;
  discoveredBadgeIds: Set<string>;
  onOfficialRollComplete: (
    roll: OfficialRollRecord,
    evaluated: EvaluatedRoll,
    stats: UserStats,
    newlyDiscovered: string[],
    isNewHighestEp: boolean
  ) => void;
  onShareComment: (note: string) => Promise<{ ok: boolean; error?: string }>;
  demoMode?: boolean;
}

function formatCountdown(nextResetAt: string): string {
  const diff = Math.max(0, new Date(nextResetAt).getTime() - Date.now());
  const totalSec = Math.floor(diff / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function computeLockedDigitCount(progress: number): number {
  if (progress < 0.18) return 0;
  if (progress < 0.58) {
    const u = (progress - 0.18) / 0.4;
    const eased = 1 - Math.pow(1 - u, 1.5);
    return Math.min(6, Math.floor(eased * 6));
  }
  if (progress < 0.98) {
    const v = (progress - 0.58) / 0.4;
    const eased = 1 - Math.pow(1 - v, 2.2);
    return Math.min(9, 6 + Math.floor(eased * 3));
  }
  return 9;
}

function hexWithAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const RollView: React.FC<RollViewProps> = ({
  utcDate,
  isHistorical = false,
  nextResetAt,
  authenticated,
  hasRolledToday,
  todayRoll,
  evaluatedTodayRoll,
  stats,
  discoveredBadgeIds,
  onOfficialRollComplete,
  onShareComment,
  demoMode = false,
}) => {
  const [countdown, setCountdown] = useState(() => formatCountdown(nextResetAt));
  const [phase, setPhase] = useState<'idle' | 'rolling' | 'revealing' | 'done'>('idle');
  const [displayDigits, setDisplayDigits] = useState<string>('000,000,000');
  const [activeEval, setActiveEval] = useState<EvaluatedRoll | null>(null);
  const [revealedBadgeCount, setRevealedBadgeCount] = useState(0);
  const [lockedDigitCount, setLockedDigitCount] = useState(0);
  const [rollProgress, setRollProgress] = useState(0);
  const [animatedEp, setAnimatedEp] = useState(0);
  const [newlyDiscovered, setNewlyDiscovered] = useState<string[]>([]);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareNote, setShareNote] = useState('');
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rarityUpgradeCount, setRarityUpgradeCount] = useState(0);

  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const epRafRef = useRef<number | null>(null);
  const animatedEpRef = useRef(0);
  const isMountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const prevLiveRarityIdRef = useRef<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(formatCountdown(nextResetAt));
    }, 1000);
    return () => window.clearInterval(id);
  }, [nextResetAt]);

  useEffect(() => {
    if (hasRolledToday && evaluatedTodayRoll && phase === 'idle') {
      setActiveEval(evaluatedTodayRoll);
      setDisplayDigits(evaluatedTodayRoll.formatted);
      setLockedDigitCount(9);
      setRollProgress(1);
      animatedEpRef.current = evaluatedTodayRoll.totalEp;
      setAnimatedEp(evaluatedTodayRoll.totalEp);
      setRevealedBadgeCount(evaluatedTodayRoll.matchedBadges.length);
      setNewlyDiscovered(todayRoll?.newlyDiscoveredBadgeIds ?? []);
      setPhase('done');
    } else if (!hasRolledToday && phase === 'done') {
      setPhase('idle');
      setActiveEval(null);
      setDisplayDigits('000,000,000');
      setLockedDigitCount(0);
      setRollProgress(0);
      animatedEpRef.current = 0;
      setAnimatedEp(0);
    }
  }, [hasRolledToday, evaluatedTodayRoll, todayRoll, phase]);


  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      timersRef.current.forEach((t) => window.clearTimeout(t));
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (epRafRef.current) cancelAnimationFrame(epRafRef.current);
      rollSoundEngine.stop();
    };
  }, []);

  const revealedBadgeEpSum = useMemo(() => {
    if (!activeEval) return 0;
    return activeEval.matchedBadges
      .slice(0, revealedBadgeCount)
      .reduce((sum, m) => sum + (m.awardsEp ? m.epAwarded : 0), 0);
  }, [activeEval, revealedBadgeCount]);

  const liveRarity = useMemo(() => {
    return classifyEpToRarity(revealedBadgeEpSum);
  }, [revealedBadgeEpSum]);

  useEffect(() => {
    if (phase !== 'revealing') {
      prevLiveRarityIdRef.current = null;
      setRarityUpgradeCount(0);
      return;
    }
    if (prevLiveRarityIdRef.current === null) {
      prevLiveRarityIdRef.current = liveRarity.id;
    } else if (prevLiveRarityIdRef.current !== liveRarity.id) {
      prevLiveRarityIdRef.current = liveRarity.id;
      setRarityUpgradeCount((c) => c + 1);
    }
  }, [phase, liveRarity.id]);

  useEffect(() => {
    if (epRafRef.current) {
      cancelAnimationFrame(epRafRef.current);
      epRafRef.current = null;
    }

    if (!activeEval || phase === 'idle' || phase === 'rolling') {
      animatedEpRef.current = 0;
      setAnimatedEp(0);
      return;
    }

    const targetEp = phase === 'done' ? activeEval.totalEp : revealedBadgeEpSum;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || animatedEpRef.current === targetEp) {
      animatedEpRef.current = targetEp;
      setAnimatedEp(targetEp);
      return;
    }

    const startVal = animatedEpRef.current;
    const startTime = performance.now();
    const durationMs = 240;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextVal = Math.round(startVal + (targetEp - startVal) * eased);
      animatedEpRef.current = nextVal;
      setAnimatedEp(nextVal);
      if (t < 1) {
        epRafRef.current = requestAnimationFrame(step);
      } else {
        epRafRef.current = null;
      }
    };

    epRafRef.current = requestAnimationFrame(step);

    return () => {
      if (epRafRef.current) {
        cancelAnimationFrame(epRafRef.current);
        epRafRef.current = null;
      }
    };
  }, [activeEval, phase, revealedBadgeEpSum]);

  const clearAnimations = () => {
    prevLiveRarityIdRef.current = null;
    setRarityUpgradeCount(0);
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (epRafRef.current) {
      cancelAnimationFrame(epRafRef.current);
      epRafRef.current = null;
    }
    rollSoundEngine.stop();
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    rollSoundEngine.setMuted(next);
  };

  const skipAnimation = () => {
    if (!activeEval) return;
    clearAnimations();
    rollSoundEngine.playSkipWhoosh();
    setLockedDigitCount(9);
    setRollProgress(1);
    setDisplayDigits(activeEval.formatted);
    setRevealedBadgeCount(activeEval.matchedBadges.length);
    animatedEpRef.current = activeEval.totalEp;
    setAnimatedEp(activeEval.totalEp);
    setPhase('done');
    rollSoundEngine.playRarityReveal(activeEval.rarity.id);
  };

  const runChoreography = (
    evaluated: EvaluatedRoll,
    newIds: string[],
    recordFlag: boolean
  ) => {
    clearAnimations();
    setActiveEval(evaluated);
    setNewlyDiscovered(newIds);
    setIsNewRecord(recordFlag);
    setRevealedBadgeCount(0);
    setLockedDigitCount(0);
    setRollProgress(0);
    animatedEpRef.current = 0;
    setAnimatedEp(0);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setLockedDigitCount(9);
      setRollProgress(1);
      setDisplayDigits(evaluated.formatted);
      setRevealedBadgeCount(evaluated.matchedBadges.length);
      animatedEpRef.current = evaluated.totalEp;
      setAnimatedEp(evaluated.totalEp);
      setPhase('done');
      rollSoundEngine.playRarityReveal(evaluated.rarity.id);
      return;
    }

    const randomSpinString = () => {
      const c = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10).toString());
      return `${c[0]}${c[1]}${c[2]},${c[3]}${c[4]}${c[5]},${c[6]}${c[7]}${c[8]}`;
    };
    setDisplayDigits(randomSpinString());
    setPhase('rolling');
    const rollDurationMs = 12000; // ~12s number roll + ~6-8s badge/rarity reveal = ~18-20s total
    rollSoundEngine.startRollSequence(rollDurationMs);

    const padded9 = String(evaluated.value).padStart(9, '0');
    const startTime = performance.now();
    let prevLockedDigits = 0;

    const tick = (now: number) => {
      if (!isMountedRef.current) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / rollDurationMs);

      if (progress < 1) {
        // Suspenseful ease-out lock curve: digits 1-6 lock across 18%..58%, digits 7-9 slow down across 58%..98%
        const lockedDigits = computeLockedDigitCount(progress);
        const chars: string[] = [];
        for (let i = 0; i < 9; i++) {
          if (i < lockedDigits) {
            chars.push(padded9[i]);
          } else {
            chars.push(Math.floor(Math.random() * 10).toString());
          }
        }
        const next = `${chars[0]}${chars[1]}${chars[2]},${chars[3]}${chars[4]}${chars[5]},${chars[6]}${chars[7]}${chars[8]}`;
        if (lockedDigits > prevLockedDigits) {
          for (let d = prevLockedDigits; d < lockedDigits; d++) {
            rollSoundEngine.playDigitLockTick(d);
          }
          prevLockedDigits = lockedDigits;
        }
        setLockedDigitCount(lockedDigits);
        setRollProgress(progress);
        setDisplayDigits(next);
        rafRef.current = requestAnimationFrame(tick);
      } else {
        if (prevLockedDigits < 9) rollSoundEngine.playDigitLockTick(8);
        setLockedDigitCount(9);
        setRollProgress(1);
        setDisplayDigits(evaluated.formatted);
        setPhase('revealing');

        const badgeCount = evaluated.matchedBadges.length;
        if (badgeCount === 0) {
          const t = window.setTimeout(() => {
            setPhase('done');
            rollSoundEngine.playRarityReveal(evaluated.rarity.id);
          }, 600);
          timersRef.current.push(t);
        } else {
          const stepMs = Math.min(450, Math.max(220, Math.floor(4500 / badgeCount)));
          const initialBeatMs = Math.max(stepMs, 750);
          for (let i = 0; i < badgeCount; i++) {
            const t = window.setTimeout(() => {
              setRevealedBadgeCount(i + 1);
              const bRarity = evaluated.matchedBadges[i]?.badge.rarity;
              if (bRarity) {
                rollSoundEngine.playBadgeRarityJingle(bRarity);
              } else {
                rollSoundEngine.playBadgeChime(i);
              }
            }, initialBeatMs + i * stepMs);
            timersRef.current.push(t);
          }
          const doneTimer = window.setTimeout(() => {
            setPhase('done');
            rollSoundEngine.playRarityReveal(evaluated.rarity.id);
          }, initialBeatMs + badgeCount * stepMs + 350);
          timersRef.current.push(doneTimer);
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const handleRoll = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await apiFetch('/api/roll', { method: 'POST' });
      const data = await res.json();
      if (!isMountedRef.current) return;
      if (!res.ok || !data.ok) {
        if (data.error?.code === 'DAILY_ROLL_ALREADY_USED' && data.error?.evaluatedExisting) {
          setActiveEval(data.error.evaluatedExisting);
          setDisplayDigits(data.error.evaluatedExisting.formatted);
          setLockedDigitCount(9);
          setRollProgress(1);
          animatedEpRef.current = data.error.evaluatedExisting.totalEp;
          setAnimatedEp(data.error.evaluatedExisting.totalEp);
          setRevealedBadgeCount(data.error.evaluatedExisting.matchedBadges.length);
          setPhase('done');
        } else {
          setErrorMsg(data.error?.message || 'Could not complete daily roll.');
        }
        return;
      }
      onOfficialRollComplete(
        data.roll,
        data.evaluated,
        data.stats,
        data.newlyDiscoveredBadgeIds,
        data.isNewHighestEp
      );
      runChoreography(data.evaluated, data.newlyDiscoveredBadgeIds, data.isNewHighestEp);
    } catch {
      if (isMountedRef.current) {
        setErrorMsg('Network error. Please try again.');
      }
    } finally {
      inFlightRef.current = false;
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  };

  const shareText = useMemo(() => {
    if (!activeEval) return '';
    const badges = activeEval.matchedBadges
      .slice(0, 5)
      .map((m) => m.badge.name)
      .join(', ');
    return [
      `RNG Roll (${utcDate} UTC)`,
      `Number: ${activeEval.formatted} | ${activeEval.totalEp.toLocaleString('en-US')} EP (${activeEval.rarity.label})`,
      badges ? `Badges: ${badges}` : 'Badges: None',
    ].join('\n');
  }, [activeEval, utcDate]);

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      rollSoundEngine.playCopyConfirm();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setShareStatus('Clipboard unavailable');
    }
  };

  const handlePostComment = async () => {
    setShareStatus('Posting...');
    const res = await onShareComment(shareNote);
    if (res.ok) {
      setShareStatus('Posted to Reddit thread!');
      setShareOpen(false);
    } else {
      setShareStatus(res.error || 'Could not post comment.');
    }
  };

  const isAnimating = phase === 'rolling' || phase === 'revealing';
  const showResultStage = phase === 'done' || phase === 'revealing';
  const displayRarity =
    phase === 'done' && activeEval
      ? activeEval.rarity
      : phase === 'revealing' && revealedBadgeCount > 0
        ? liveRarity
        : null;
  const rarityGlow = displayRarity ? hexWithAlpha(displayRarity.borderColor, 0.42) : undefined;
  const stageBoxShadow = displayRarity
    ? `0 0 28px ${rarityGlow}, inset 0 0 18px ${displayRarity.tintColor}`
    : undefined;
  const rarityCssVars: React.CSSProperties = displayRarity
    ? ({
        '--rarity-color': displayRarity.color,
        '--rarity-border': displayRarity.borderColor,
        '--rarity-glow': rarityGlow,
      } as React.CSSProperties)
    : {};
  const heroStageClass = [
    'hero-stage',
    phase === 'idle' && displayDigits === '000,000,000' && !isHistorical ? 'splash-ready' : '',
    displayRarity ? 'rarity-border-persistent' : '',
    phase === 'revealing' ? 'number-flash' : '',
    displayRarity?.id === 'mythic'
      ? 'animate-mythic-glow'
      : displayRarity?.id === 'anomaly'
        ? 'animate-anomaly-jitter'
        : '',
  ]
    .filter(Boolean)
    .join(' ');
  const isIdleUnrolled = phase === 'idle' && displayDigits === '000,000,000';
  const canRoll = authenticated && !isSubmitting && !isHistorical;
  const rollingStageLabel =
    rollProgress < 0.18 && lockedDigitCount === 0
      ? 'Scanning 1,000,000,000 possibilities...'
      : rollProgress < 0.58 && lockedDigitCount < 6
        ? 'Locking digits...'
        : 'Final digit tension...';

  return (
    <div className={`daily-roll${isIdleUnrolled && !isHistorical ? ' daily-roll-splash' : ''}`} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Context Strip */}
      <div className="daily-context-strip"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '999px',
              padding: '4px 10px',
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--text-secondary)',
            }}
          >
            {utcDate} UTC
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '999px',
              padding: '4px 10px',
              fontSize: '12px',
              fontWeight: 600,
              color: stats.currentStreak > 0 ? '#F59E0B' : 'var(--text-secondary)',
            }}
          >
            <BadgeIcon kind="flame" size={14} color={stats.currentStreak > 0 ? '#F59E0B' : '#64748B'} />
            <span className={`tabular-nums ${showResultStage ? 'number-radiant' : ''}`}>{stats.currentStreak}d Streak</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute roll sound' : 'Mute roll sound'}
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '8px',
              padding: '6px 8px',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            <BadgeIcon kind={muted ? 'sound-off' : 'sound-on'} size={16} />
          </button>

        </div>
      </div>

      {/* Hero Number Stage */}
      <div
        onClick={() => {
          // On the first-run splash, only the explicit button rolls the number.
          if (phase === 'idle' && canRoll && !isIdleUnrolled) {
            handleRoll();
          }
        }}
        className={heroStageClass}
        style={{
          ...rarityCssVars,
          background: 'var(--bg-surface)',
          border: `2px solid ${
            displayRarity ? displayRarity.borderColor : 'var(--border-subtle)'
          }`,
          boxShadow: stageBoxShadow,
          transition: 'border-color 260ms ease, box-shadow 260ms ease',
          borderRadius: '16px',
          padding: '28px 16px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '14px',
          cursor: phase === 'idle' && canRoll ? 'pointer' : 'default',
        }}
      >
        <div
          className="splash-stage-kicker"
          style={{
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
          }}
        >
          {phase === 'rolling'
              ? 'Generating 0 – 999,999,999...'
              : isHistorical
                ? 'Archived Daily Roll'
                : hasRolledToday
                  ? 'Official Daily Result'
                  : 'Today’s Daily Challenge'}
        </div>

        {isIdleUnrolled && !isHistorical && (
          <div className="splash-copy">
            <h1 className="splash-brand-title">RNG Roll</h1>
            <p className="splash-range-copy">roll a number from 0–999,999,999</p>
          </div>
        )}

        {phase === 'rolling' ? (
          <div className="digit-slots-row tabular-nums" aria-label={displayDigits}>
            {displayDigits
              .replace(/,/g, '')
              .padStart(9, '0')
              .slice(0, 9)
              .split('')
              .map((ch, idx) => {
                const isLocked = idx < lockedDigitCount;
                const isNextToLock = idx === lockedDigitCount && lockedDigitCount < 9;
                const slotClass = isLocked
                  ? 'locked'
                  : isNextToLock
                    ? 'spinning next-lock'
                    : 'spinning';
                return (
                  <React.Fragment key={idx}>
                    {idx > 0 && idx % 3 === 0 && (
                      <span className="digit-separator" aria-hidden="true">
                        ,
                      </span>
                    )}
                    <span className={`digit-slot ${slotClass}`}>
                      {ch}
                    </span>
                  </React.Fragment>
                );
              })}
          </div>
        ) : isIdleUnrolled && !isHistorical ? (
          <div className="splash-number-window" role="img" aria-label="Nine slowly rolling rainbow digits">
            <div className="splash-number-row tabular-nums">
              {Array.from({ length: 9 }, (_, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && idx % 3 === 0 && (
                    <span className="splash-number-comma" aria-hidden="true">,</span>
                  )}
                  <span className="splash-wheel" aria-hidden="true">
                    <span
                      className="splash-wheel-track"
                      style={{
                        color: SPLASH_DIGIT_COLORS[idx],
                        animationDuration: `${6.2 + idx * 0.24}s`,
                        animationDelay: `${-idx * 0.31}s`,
                      }}
                    >
                      {Array.from({ length: 11 }, (_, digitIndex) => (
                        <span key={digitIndex}>{digitIndex % 10}</span>
                      ))}
                    </span>
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>
        ) : (
          <div
            className="result-number tabular-nums"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(2rem, 8.5vw, 3.25rem)',
              fontWeight: 800,
              letterSpacing: '0.04em',
              color:
                phase === 'idle'
                  ? 'var(--text-muted)'
                  : phase === 'done' && activeEval
                    ? activeEval.rarity.color
                    : phase === 'revealing'
                      ? liveRarity.id === 'trash'
                        ? 'var(--text-primary)'
                        : liveRarity.color
                      : 'var(--text-primary)',
              transition: 'color 240ms ease',
              lineHeight: 1.1,
            }}
          >
            {isIdleUnrolled ? (isHistorical ? 'NO ROLL' : '???,???,???') : displayDigits}
          </div>
        )}
        {phase === 'rolling' && (
          <>
            <div className="roll-stage-label" aria-live="polite">
              {rollingStageLabel}
            </div>
            <div
              className="roll-progress-bar"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(rollProgress * 100)}
            >
              <div
                className="roll-progress-fill"
                style={{ width: `${Math.min(100, Math.max(0, rollProgress * 100))}%` }}
              />
            </div>
          </>
        )}



        {/* Live Rarity Pill & EP Counter during Revealing */}
        {phase === 'revealing' && activeEval && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span
              key={rarityUpgradeCount}
              className={rarityUpgradeCount > 0 ? 'rarity-pill-upgrade' : undefined}
              style={{
                background: liveRarity.tintColor,
                border: `1px solid ${liveRarity.borderColor}`,
                color: liveRarity.color,
                borderRadius: '999px',
                padding: '4px 14px',
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                transition: 'background-color 220ms ease, border-color 220ms ease, color 220ms ease',
              }}
            >
              {liveRarity.label}
            </span>
            <span
              className={`tabular-nums ${showResultStage ? 'number-radiant' : ''}`}
              style={{
                fontSize: '18px',
                fontWeight: 700,
                color: 'var(--accent-soft)',
                whiteSpace: 'nowrap',
              }}
            >
              +{animatedEp.toLocaleString('en-US')} EP
            </span>
          </div>
        )}

        {/* Rarity Pill & New Record */}
        {phase === 'done' && activeEval && (
          <div
            className="rarity-burst"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}
          >
            <span
              style={{
                background: activeEval.rarity.tintColor,
                border: `1px solid ${activeEval.rarity.borderColor}`,
                color: activeEval.rarity.color,
                borderRadius: '999px',
                padding: '4px 14px',
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              {activeEval.rarity.label}
            </span>
            <span
              className={`tabular-nums ${showResultStage ? 'number-radiant' : ''}`}
              style={{
                fontSize: '18px',
                fontWeight: 700,
                color: 'var(--accent-soft)',
                whiteSpace: 'nowrap',
              }}
            >
              +{animatedEp.toLocaleString('en-US')} EP
            </span>
            {isNewRecord && (
              <span
                style={{
                  background: 'rgba(34, 197, 94, 0.16)',
                  border: '1px solid rgba(34, 197, 94, 0.5)',
                  color: '#4ADE80',
                  borderRadius: '999px',
                  padding: '3px 10px',
                  fontSize: '11px',
                  fontWeight: 700,
                }}
              >
                NEW BEST EP
              </span>
            )}
          </div>
        )}

        {/* Primary CTA or Skip */}
        {phase === 'idle' && (
          isHistorical ? (
            <div className="archived-roll-note" role="status">
              <strong>ARCHIVED · READ ONLY</strong>
              <span>
                {hasRolledToday
                  ? 'Your recorded result for this date is preserved above.'
                  : 'No official roll was recorded for your account on this date.'}
              </span>
            </div>
          ) : (
          <button
            type="button"
            className="roll-button splash-roll-button"
            onClick={(e) => {
              e.stopPropagation();
              handleRoll();
            }}
            disabled={!canRoll}
            style={{
              width: '100%',
              maxWidth: '280px',
              height: '48px',
              borderRadius: '10px',
              border: '1px solid rgba(165, 243, 252, 0.65)',
              background: 'linear-gradient(135deg, #67E8F9 0%, #22D3EE 45%, #0EA5E9 100%)',
              boxShadow: '0 6px 24px rgba(34, 211, 238, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.55)',
              color: '#04070D',
              fontFamily: 'var(--font-mono)',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              fontSize: '14px',
              fontWeight: 800,
              cursor: !authenticated ? 'not-allowed' : 'pointer',
              opacity: !authenticated ? 0.55 : 1,
            }}
          >
            <span className="splash-button-label">{authenticated ? 'Click to roll' : 'Sign in to roll'}</span>
          </button>
          )
        )}


        {isAnimating && (
          <button
            type="button"
            onClick={skipAnimation}
            style={{
              minHeight: '40px',
              padding: '6px 16px',
              borderRadius: '999px',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-elevated)',
              color: 'var(--text-secondary)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Skip Animation ⏭
          </button>
        )}

        {errorMsg && (
          <div style={{ color: '#F87171', fontSize: '13px', fontWeight: 500 }}>{errorMsg}</div>
        )}
      </div>

      {/* Pre-roll Summary Cards */}
      {phase === 'idle' && (
        <div className="pre-roll-summary" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '12px',
              padding: '14px',
              minWidth: 0,
            }}
          >
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
              Best Previous EP
            </div>
            <div className={`tabular-nums ${showResultStage ? 'number-radiant' : ''}`} style={{ fontSize: 'clamp(16px, 4.2vw, 20px)', fontWeight: 700, marginTop: '4px', whiteSpace: 'nowrap' }}>
              {stats.highestEp.toLocaleString('en-US')} EP
            </div>
            <div className={`tabular-nums ${showResultStage ? 'number-radiant' : ''}`} style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {stats.bestRollValue !== null ? `#${stats.bestRollValue.toLocaleString('en-US')}` : 'No rolls yet'}
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '12px',
              padding: '14px',
              minWidth: 0,
            }}
          >
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
              Lifetime EP
            </div>
            <div className={`tabular-nums ${showResultStage ? 'number-radiant' : ''}`} style={{ fontSize: 'clamp(16px, 4.2vw, 20px)', fontWeight: 700, marginTop: '4px', color: 'var(--accent-soft)', whiteSpace: 'nowrap' }}>
              {stats.lifetimeEp.toLocaleString('en-US')}
            </div>
            <div className={`tabular-nums ${showResultStage ? 'number-radiant' : ''}`} style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {stats.totalBadgesDiscovered} badges unlocked
            </div>
          </div>
        </div>
      )}

      {/* Badge Discoveries & EP Breakdown */}
      {showResultStage && activeEval && (
        <div
          style={{
            '--rarity-border': displayRarity ? displayRarity.borderColor : 'var(--border-subtle)',
            '--rarity-glow': displayRarity ? hexWithAlpha(displayRarity.borderColor, 0.28) : undefined,
            background: 'var(--bg-surface)',
            border: `2px solid ${displayRarity ? displayRarity.borderColor : 'var(--border-subtle)'}`,
            boxShadow: displayRarity ? `0 0 22px ${hexWithAlpha(displayRarity.borderColor, 0.28)}` : undefined,
            transition: 'border-color 260ms ease, box-shadow 260ms ease',
            borderRadius: '14px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          } as React.CSSProperties}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>
              Discovered Badges ({activeEval.matchedBadges.length})
            </span>
            <span className={`tabular-nums ${showResultStage ? 'number-radiant' : ''}`} style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {activeEval.analysis.digitCount} digits · Sum {activeEval.analysis.digitSum}
            </span>
          </div>

          {activeEval.matchedBadges.length === 0 ? (
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '8px 0' }}>
              No special mathematical badges matched this number.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {activeEval.matchedBadges.slice(0, revealedBadgeCount).slice().reverse().map((m, idx) => {
                const isNew =
                  newlyDiscovered.includes(m.badge.id) || !discoveredBadgeIds.has(m.badge.id);
                const bTier = getRarityTierById(m.badge.rarity);
                const hlSet = new Set(m.highlightIndices ?? []);
                return (
                  <div
                    key={m.badge.id}
                    className={phase === 'revealing' && idx === 0 ? 'animate-badge-pop' : undefined}
                    style={{
                      '--rarity-color': bTier.color,
                      '--rarity-border': bTier.borderColor,
                      '--rarity-glow': hexWithAlpha(bTier.borderColor, 0.38),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      background: 'var(--bg-elevated)',
                      border: `2px solid ${bTier.borderColor}`,
                      boxShadow: `inset 4px 0 0 ${bTier.color}, 0 0 14px ${hexWithAlpha(bTier.borderColor, 0.38)}`,
                      borderRadius: '10px',
                      padding: '10px 12px',
                      opacity: m.awardsEp ? 1 : 0.78,
                    } as React.CSSProperties}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <div
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '8px',
                          background: 'var(--accent-tint)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <BadgeIcon kind={m.badge.icon} size={18} color="#60A5FA" />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '14px', fontWeight: 600 }}>{m.badge.name}</span>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              letterSpacing: '0.04em',
                              background: bTier.tintColor,
                              color: bTier.color,
                              border: `1px solid ${bTier.borderColor}`,
                              padding: '1px 6px',
                              borderRadius: '999px',
                            }}
                          >
                            {bTier.label.toUpperCase()}
                          </span>
                          {isNew && (
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 700,
                                background: 'rgba(34, 197, 94, 0.18)',
                                color: '#4ADE80',
                                padding: '2px 6px',
                                borderRadius: '999px',
                              }}
                            >
                              NEW
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          {m.badge.description}
                        </div>
                        <div
                          className={`tabular-nums ${showResultStage ? 'number-radiant' : ''}`}
                          style={{
                            marginTop: '4px',
                            fontSize: '12px',
                            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                            letterSpacing: '0.06em',
                          }}
                        >
                          {activeEval.analysis.digits.split('').map((ch, idx) => {
                            const hit = hlSet.size === 0 || hlSet.has(idx);
                            return (
                              <span
                                key={idx}
                                style={{
                                  color: hit ? bTier.color : 'var(--text-muted)',
                                  opacity: hit ? 1 : 0.45,
                                  fontWeight: hit ? 800 : 400,
                                  background: hit && hlSet.size < activeEval.analysis.digits.length ? bTier.tintColor : 'transparent',
                                  borderRadius: '3px',
                                  padding: hit && hlSet.size < activeEval.analysis.digits.length ? '0 1px' : '0',
                                }}
                              >
                                {ch}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`tabular-nums ${showResultStage ? 'number-radiant' : ''}`}
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: m.awardsEp ? 'var(--accent-soft)' : 'var(--text-muted)',
                        flexShrink: 0,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {m.awardsEp ? `+${m.epAwarded.toLocaleString('en-US')} EP` : '+0 EP'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Share Actions */}
          {phase === 'done' && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '6px' }}>
              <button
                type="button"
                onClick={handleCopyShare}
                style={{
                  flex: 1,
                  minWidth: '130px',
                  height: '40px',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-elevated)',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {copied ? 'Copied Summary!' : 'Copy Result'}
              </button>


              {authenticated && !demoMode && (
                <button
                  type="button"
                  onClick={() => setShareOpen((v) => !v)}
                  style={{
                    flex: 1,
                    minWidth: '150px',
                    height: '40px',
                    borderRadius: '10px',
                    border: 'none',
                    background: 'var(--accent-primary)',
                    color: '#0B0F17',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <BadgeIcon kind="share" size={15} color="#0B0F17" />
                  Share to Reddit
                </button>
              )}
            </div>
          )}

          {shareOpen && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
              <input
                type="text"
                maxLength={140}
                placeholder="Optional note for your Reddit comment..."
                value={shareNote}
                onChange={(e) => setShareNote(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-canvas)',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                }}
              />
              <button
                type="button"
                onClick={handlePostComment}
                style={{
                  height: '38px',
                  borderRadius: '8px',
                  border: 'none',
                  background: 'var(--accent-soft)',
                  color: '#0B0F17',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Post Comment on Thread
              </button>
            </div>
          )}

          {shareStatus && (
            <div style={{ fontSize: '12px', color: 'var(--accent-soft)' }}>{shareStatus}</div>
          )}
        </div>
      )}

      {/* Archived posts retain their original day and do not show today's reset countdown. */}
      {!isHistorical && (
        <div
          className={`tabular-nums ${showResultStage ? 'number-radiant' : ''}`}
          style={{
            textAlign: 'center',
            fontSize: '12px',
            color: 'var(--text-muted)',
          }}
        >
          Next Official Daily Roll in {countdown} (00:00 UTC)
        </div>
      )}
    </div>
  );
};
