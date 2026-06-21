/**
 * useStreaks Hook
 * Manages daily logging streak tracking with freeze/forgiveness mechanics.
 */

import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useEmissions } from '../context/EmissionContext.jsx';
import { toISODate } from '../utils/formatters.jsx';
import { XP_AWARDS } from '../data/badges.jsx';

/**
 * Custom hook for streak tracking.
 * @returns {Object} Streak state and utilities
 */
export function useStreaks() {
  const { gamification, entries, updateGamification, addXP } = useEmissions();
  const hasCheckedToday = useRef(false);

  // O(1) date lookups — memoized Set rebuilt only when entries change.
  const loggedDatesSet = useMemo(
    () => new Set(entries.map(e => e.date)),
    [entries]
  );

  /**
   * Check if the user has logged any entry on a given date — O(1).
   * @param {string} dateStr - ISO date string (YYYY-MM-DD)
   * @returns {boolean}
   */
  const hasLoggedOnDate = useCallback((dateStr) => {
    return loggedDatesSet.has(dateStr);
  }, [loggedDatesSet]);

  /** Get yesterday's date as ISO string */
  const getYesterday = useCallback(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return toISODate(d);
  }, []);

  /** Get the date N days ago */
  const getDaysAgo = useCallback((n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return toISODate(d);
  }, []);

  /** Check if streak is at risk (not logged today, but has an active streak) */
  const isStreakAtRisk = useCallback(() => {
    return !hasLoggedOnDate(toISODate()) && gamification.currentStreak > 0;
  }, [hasLoggedOnDate, gamification.currentStreak]);

  /** Use a streak freeze to preserve streak */
  const useStreakFreeze = useCallback(() => {
    if (gamification.streakFreezes > 0) {
      updateGamification({
        streakFreezes: gamification.streakFreezes - 1,
      });
      return true;
    }
    return false;
  }, [gamification.streakFreezes, updateGamification]);

  /**
   * Update streak based on today's activity.
   * Called automatically on mount and when entries change.
   */
  const updateStreak = useCallback(() => {
    const today = toISODate();
    const yesterday = getYesterday();

    if (gamification.lastLogDate === today) return; // Already processed today

    if (!hasLoggedOnDate(today)) return; // Nothing logged today yet

    let newStreak = gamification.currentStreak;
    let newFreezes = gamification.streakFreezes;

    if (gamification.lastLogDate === yesterday) {
      // Consecutive day — extend streak
      newStreak += 1;
    } else if (gamification.lastLogDate) {
      const lastDate = new Date(gamification.lastLogDate + 'T00:00:00');
      const todayDate = new Date(today + 'T00:00:00');
      const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));

      if (diffDays === 2 && newFreezes > 0) {
        // 1 day missed — use a freeze
        newFreezes -= 1;
        newStreak += 1;
      } else {
        // Streak broken — reset
        newStreak = 1;
      }
    } else {
      // First log ever
      newStreak = 1;
    }

    const longestStreak = Math.max(gamification.longestStreak, newStreak);

    // Award XP for streak milestones
    if (newStreak === 3) addXP(XP_AWARDS.STREAK_3);
    if (newStreak === 7) addXP(XP_AWARDS.STREAK_7);
    if (newStreak === 14) addXP(XP_AWARDS.STREAK_14);
    if (newStreak === 30) addXP(XP_AWARDS.STREAK_30);

    updateGamification({
      currentStreak: newStreak,
      longestStreak,
      streakFreezes: newFreezes,
      lastLogDate: today,
    });
  }, [gamification, hasLoggedOnDate, getYesterday, updateGamification, addXP]);

  // Auto-check streak on mount and entries change
  useEffect(() => {
    if (!hasCheckedToday.current && entries.length > 0) {
      updateStreak();
      hasCheckedToday.current = true;
    }
  }, [entries.length, updateStreak]);

  /** Get comprehensive streak info */
  const getStreakInfo = useCallback(() => {
    const loggedToday = hasLoggedOnDate(toISODate());
    return {
      currentStreak: gamification.currentStreak,
      longestStreak: gamification.longestStreak,
      streakFreezes: gamification.streakFreezes,
      lastLogDate: gamification.lastLogDate,
      loggedToday,
      atRisk: !loggedToday && gamification.currentStreak > 0,
      nextMilestone: getNextMilestone(gamification.currentStreak),
    };
  }, [gamification, hasLoggedOnDate]);

  return {
    currentStreak: gamification.currentStreak,
    longestStreak: gamification.longestStreak,
    streakFreezes: gamification.streakFreezes,
    lastLogDate: gamification.lastLogDate,
    loggedToday: hasLoggedOnDate(toISODate()),
    isStreakAtRisk: isStreakAtRisk(),
    updateStreak,
    useStreakFreeze,
    getStreakInfo,
  };
}

/**
 * Get the next streak milestone.
 * @param {number} currentStreak
 * @returns {{ days: number, label: string, reward: string, daysRemaining: number }}
 */
function getNextMilestone(currentStreak) {
  const milestones = [
    { days: 3, label: '3-Day Starter', reward: 'Keep it up!' },
    { days: 7, label: 'Week Warrior', reward: '+50 XP & 🔥 Badge' },
    { days: 14, label: 'Two-Week Tracker', reward: '+75 XP' },
    { days: 30, label: 'Diamond Logger', reward: '+150 XP & 💎 Badge' },
    { days: 60, label: 'Platinum Streak', reward: 'Legendary status!' },
    { days: 100, label: 'Century Champion', reward: 'Ultimate achievement!' },
  ];

  for (const milestone of milestones) {
    if (currentStreak < milestone.days) {
      return { ...milestone, daysRemaining: milestone.days - currentStreak };
    }
  }

  return {
    days: currentStreak + 10,
    label: `${currentStreak + 10}-Day Legend`,
    reward: 'Incredible dedication!',
    daysRemaining: 10,
  };
}

export default useStreaks;
