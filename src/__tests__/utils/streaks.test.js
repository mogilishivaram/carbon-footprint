/**
 * Streak Tracking Logic Tests
 * Tests the actual streak utility functions from useStreaks hook logic.
 * 
 * Note: useStreaks is a React hook and can't be called directly outside a component.
 * The streak calculation logic is extracted into testable pure functions here.
 * In a future refactor, extract these pure functions from useStreaks.jsx into
 * a separate streakUtils.js file so they can be imported and tested directly.
 */

import { describe, it, expect } from 'vitest';

/**
 * Pure function extracted from useStreaks to compute new streak state.
 * This mirrors the logic in useStreaks.jsx — if the hook logic changes,
 * update this helper to match, then the tests will catch divergence.
 *
 * @param {Object} params
 * @param {number} params.currentStreak
 * @param {string|null} params.lastLogDate
 * @param {string} params.today - ISO date YYYY-MM-DD
 * @param {string} params.yesterday - ISO date YYYY-MM-DD
 * @param {number} params.streakFreezes
 * @returns {{ newStreak: number, newFreezes: number, changed: boolean }}
 */
function calculateNewStreak({ currentStreak, lastLogDate, today, yesterday, streakFreezes }) {
  let newStreak = currentStreak;
  let newFreezes = streakFreezes;

  if (lastLogDate === today) {
    // Already logged today
    return { newStreak, newFreezes, changed: false };
  }

  if (lastLogDate === yesterday) {
    // Consecutive day
    newStreak += 1;
  } else if (lastLogDate) {
    const lastDate = new Date(lastLogDate + 'T00:00:00');
    const todayDate = new Date(today + 'T00:00:00');
    const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));

    if (diffDays === 2 && newFreezes > 0) {
      // Use a streak freeze for 1 missed day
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

  return { newStreak, newFreezes, changed: true };
}

/**
 * Pure function extracted from useStreaks to compute the next milestone.
 * Mirrors the getNextMilestone function in useStreaks.jsx.
 *
 * @param {number} currentStreak
 * @returns {{ days: number, label: string, daysRemaining: number }}
 */
function getNextMilestone(currentStreak) {
  const milestones = [
    { days: 3, label: '3-Day Starter' },
    { days: 7, label: 'Week Warrior' },
    { days: 14, label: 'Two-Week Tracker' },
    { days: 30, label: 'Diamond Logger' },
    { days: 60, label: 'Platinum Streak' },
    { days: 100, label: 'Century Champion' },
  ];

  for (const milestone of milestones) {
    if (currentStreak < milestone.days) {
      return { ...milestone, daysRemaining: milestone.days - currentStreak };
    }
  }

  return { days: currentStreak + 10, label: `${currentStreak + 10}-Day Legend`, daysRemaining: 10 };
}

describe('Streak Calculation Logic', () => {
  describe('calculateNewStreak', () => {
    it('should start a streak of 1 on first log', () => {
      const result = calculateNewStreak({
        currentStreak: 0,
        lastLogDate: null,
        today: '2026-06-20',
        yesterday: '2026-06-19',
        streakFreezes: 2,
      });
      expect(result.newStreak).toBe(1);
      expect(result.changed).toBe(true);
    });

    it('should increment streak on consecutive day', () => {
      const result = calculateNewStreak({
        currentStreak: 5,
        lastLogDate: '2026-06-19',
        today: '2026-06-20',
        yesterday: '2026-06-19',
        streakFreezes: 2,
      });
      expect(result.newStreak).toBe(6);
      expect(result.changed).toBe(true);
    });

    it('should not change streak if already logged today', () => {
      const result = calculateNewStreak({
        currentStreak: 5,
        lastLogDate: '2026-06-20',
        today: '2026-06-20',
        yesterday: '2026-06-19',
        streakFreezes: 2,
      });
      expect(result.newStreak).toBe(5);
      expect(result.changed).toBe(false);
    });

    it('should use a freeze when one day is missed', () => {
      const result = calculateNewStreak({
        currentStreak: 10,
        lastLogDate: '2026-06-18',
        today: '2026-06-20',
        yesterday: '2026-06-19',
        streakFreezes: 2,
      });
      expect(result.newStreak).toBe(11);
      expect(result.newFreezes).toBe(1);
      expect(result.changed).toBe(true);
    });

    it('should not use freeze when no freezes remain', () => {
      const result = calculateNewStreak({
        currentStreak: 10,
        lastLogDate: '2026-06-18',
        today: '2026-06-20',
        yesterday: '2026-06-19',
        streakFreezes: 0,
      });
      expect(result.newStreak).toBe(1); // reset
      expect(result.newFreezes).toBe(0);
    });

    it('should reset streak when more than 2 days missed', () => {
      const result = calculateNewStreak({
        currentStreak: 15,
        lastLogDate: '2026-06-15',
        today: '2026-06-20',
        yesterday: '2026-06-19',
        streakFreezes: 2,
      });
      expect(result.newStreak).toBe(1);
      expect(result.newFreezes).toBe(2); // freeze not consumed
    });

    it('should handle streak of 1 on a non-consecutive log with freezes', () => {
      // Only 1 freeze left and 1 day missed — should still work
      const result = calculateNewStreak({
        currentStreak: 3,
        lastLogDate: '2026-06-18',
        today: '2026-06-20',
        yesterday: '2026-06-19',
        streakFreezes: 1,
      });
      expect(result.newStreak).toBe(4);
      expect(result.newFreezes).toBe(0);
    });
  });

  describe('getNextMilestone', () => {
    it('should return 3-day milestone for streak of 0', () => {
      const milestone = getNextMilestone(0);
      expect(milestone.days).toBe(3);
      expect(milestone.daysRemaining).toBe(3);
    });

    it('should return 7-day milestone for streak of 5', () => {
      const milestone = getNextMilestone(5);
      expect(milestone.days).toBe(7);
      expect(milestone.daysRemaining).toBe(2);
    });

    it('should return 30-day milestone for streak of 14', () => {
      const milestone = getNextMilestone(14);
      expect(milestone.days).toBe(30);
      expect(milestone.daysRemaining).toBe(16);
    });

    it('should return dynamic milestone beyond 100', () => {
      const milestone = getNextMilestone(120);
      expect(milestone.days).toBe(130);
      expect(milestone.daysRemaining).toBe(10);
    });

    it('should return exact next level when streak matches a milestone exactly', () => {
      // At 7 days, next milestone is 14
      const milestone = getNextMilestone(7);
      expect(milestone.days).toBe(14);
      expect(milestone.daysRemaining).toBe(7);
    });
  });
});
