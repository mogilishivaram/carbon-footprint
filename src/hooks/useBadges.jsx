/**
 * useBadges Hook
 * Evaluates badge criteria against current stats, tracks unlocks,
 * and awards XP for new achievements.
 */

import { useCallback, useRef, useEffect } from 'react';
import { useEmissions } from '../context/EmissionContext.jsx';
import { BADGES, checkNewBadges, getLevelInfo, XP_AWARDS } from '../data/badges.jsx';

/**
 * Custom hook for badge management.
 * @returns {Object} Badge utilities and state
 */
export function useBadges() {
  const {
    entries,
    gamification,
    unlockBadge,
    addXP,
    updateGamification,
  } = useEmissions();

  const recentlyUnlocked = useRef([]);

  /**
   * Build a combined stats object for badge criteria evaluation.
   * Merges gamification.stats with computed fields.
   * @returns {Object}
   */
  const buildStats = useCallback(() => {
    return {
      ...gamification.stats,
      currentStreak: gamification.currentStreak,
      longestStreak: gamification.longestStreak,
      level: getLevelInfo(gamification.xp).level,
      totalXP: gamification.xp,
      totalEntries: gamification.stats?.totalEntries || 0,
      totalEmissionsTracked: gamification.stats?.totalEmissionsTracked || 0,
      greenCommuteCount: gamification.stats?.greenCommuteCount || 0,
      vegetarianMeals: gamification.stats?.vegetarianMeals || 0,
      wasteReduced: gamification.stats?.wasteReduced || 0,
      simulationsRun: gamification.stats?.simulationsRun || 0,
      aiInsightRequests: gamification.stats?.aiInsightRequests || 0,
    };
  }, [gamification]);

  /**
   * Get progress for a specific badge.
   * @param {Object} badge
   * @returns {{ badge: Object, unlocked: boolean, progress: number }}
   */
  const getBadgeProgress = useCallback((badge) => {
    const stats = buildStats();
    const unlocked = gamification.badges.some(b => b.id === badge.id);
    const met = badge.criteria(stats);
    return {
      badge,
      unlocked,
      progress: unlocked || met ? 100 : 0, // Simplified — real progress would need badge-specific logic
    };
  }, [buildStats, gamification.badges]);

  /**
   * Check and unlock any newly earned badges.
   * Awards XP for each new unlock.
   * @returns {Array} Newly unlocked badge objects
   */
  const checkAndUnlockBadges = useCallback(() => {
    const stats = buildStats();
    const alreadyUnlocked = gamification.badges.map(b => b.id);
    const newBadges = checkNewBadges(stats, alreadyUnlocked);

    if (newBadges.length > 0) {
      newBadges.forEach(badge => {
        unlockBadge(badge.id);
        addXP(XP_AWARDS.BADGE_UNLOCK);
      });
      recentlyUnlocked.current = newBadges;
    }

    return newBadges;
  }, [buildStats, gamification.badges, unlockBadge, addXP]);

  /**
   * Get progress for all badges.
   * @returns {Array}
   */
  const getAllBadgeProgress = useCallback(() => {
    return BADGES.map(badge => getBadgeProgress(badge));
  }, [getBadgeProgress]);

  /**
   * Get recently unlocked badges (since last check).
   * @returns {Array}
   */
  const getRecentlyUnlocked = useCallback(() => {
    return recentlyUnlocked.current;
  }, []);

  /**
   * Clear recently unlocked badges (after showing notification).
   */
  const clearRecentlyUnlocked = useCallback(() => {
    recentlyUnlocked.current = [];
  }, []);

  // Auto-check badges when entries or gamification change
  useEffect(() => {
    if (entries.length > 0) {
      checkAndUnlockBadges();
    }
  }, [entries.length, gamification.stats, checkAndUnlockBadges]);

  return {
    badges: gamification.badges,
    allBadgeProgress: getAllBadgeProgress(),
    levelInfo: getLevelInfo(gamification.xp),
    checkAndUnlockBadges,
    getBadgeProgress,
    getAllBadgeProgress,
    getRecentlyUnlocked,
    clearRecentlyUnlocked,
  };
}

export default useBadges;
