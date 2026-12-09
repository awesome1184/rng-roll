import { UtcDateString } from './types';

export interface UtcDayWindow {
  utcDate: UtcDateString;
  yesterdayUtcDate: UtcDateString;
  nextResetAt: string;
  secondsUntilReset: number;
  serverTime: string;
}

export function isUtcDateString(value: unknown): value is UtcDateString {
  if (typeof value !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) {
    return false;
  }
  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

export function getPreviousUtcDate(utcDate: UtcDateString): UtcDateString {
  const date = new Date(`${utcDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

export function getUtcDayWindow(nowMs = Date.now()): UtcDayWindow {
  const now = new Date(nowMs);
  const utcDate = now.toISOString().slice(0, 10);

  const yesterday = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1)
  );
  const yesterdayUtcDate = yesterday.toISOString().slice(0, 10);

  const nextMidnightMs = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0,
    0
  );
  const secondsUntilReset = Math.max(1, Math.ceil((nextMidnightMs - nowMs) / 1000));

  return {
    utcDate,
    yesterdayUtcDate,
    nextResetAt: new Date(nextMidnightMs).toISOString(),
    secondsUntilReset,
    serverTime: now.toISOString(),
  };
}

export function computeUpdatedStreak(
  lastRollDate: UtcDateString | null,
  currentStreak: number,
  longestStreak: number,
  todayUtcDate: UtcDateString,
  yesterdayUtcDate: UtcDateString
): { currentStreak: number; longestStreak: number } {
  if (lastRollDate === todayUtcDate) {
    return { currentStreak, longestStreak };
  }
  const nextCurrent = lastRollDate === yesterdayUtcDate ? currentStreak + 1 : 1;
  return {
    currentStreak: nextCurrent,
    longestStreak: Math.max(longestStreak, nextCurrent),
  };
}

export function getEffectiveStreak(
  lastRollDate: UtcDateString | null,
  currentStreak: number,
  todayUtcDate: UtcDateString,
  yesterdayUtcDate: UtcDateString
): number {
  if (lastRollDate === todayUtcDate || lastRollDate === yesterdayUtcDate) {
    return currentStreak;
  }
  return 0;
}
