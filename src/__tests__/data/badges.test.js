/**
 * Unit Tests — Badge & Gamification System
 * Tests badge unlock logic, level progression, and XP calculations.
 */

import { describe, it, expect } from 'vitest';
import {
  BADGES,
  LEVELS,
  getLevelInfo,
  checkNewBadges,
  getBadgeById,
  getRarityColor,
  XP_AWARDS,
} from '../../data/badges';

describe('BADGES data integrity', () => {
  it('has unique IDs', () => {
    const ids = BADGES.map(b => b.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all badges have required fields', () => {
    BADGES.forEach(badge => {
      expect(badge.id).toBeTruthy();
      expect(badge.name).toBeTruthy();
      expect(badge.icon).toBeTruthy();
      expect(badge.description).toBeTruthy();
      expect(typeof badge.criteria).toBe('function');
      expect(badge.rarity).toMatch(/^(common|uncommon|rare|legendary)$/);
    });
  });
});

describe('LEVELS data integrity', () => {
  it('has 10 levels', () => {
    expect(LEVELS).toHaveLength(10);
  });

  it('levels are in ascending XP order', () => {
    for (let i = 1; i < LEVELS.length; i++) {
      expect(LEVELS[i].xpRequired).toBeGreaterThan(LEVELS[i - 1].xpRequired);
    }
  });

  it('level 1 starts at 0 XP', () => {
    expect(LEVELS[0].xpRequired).toBe(0);
  });
});

describe('getLevelInfo', () => {
  it('returns level 1 for 0 XP', () => {
    const info = getLevelInfo(0);
    expect(info.level).toBe(1);
    expect(info.title).toBe('Seedling');
  });

  it('returns level 2 for 50 XP', () => {
    const info = getLevelInfo(50);
    expect(info.level).toBe(2);
  });

  it('returns correct progress percentage', () => {
    const info = getLevelInfo(25);
    expect(info.level).toBe(1);
    expect(info.progress).toBe(50); // 25/50 = 50%
  });

  it('handles very high XP', () => {
    const info = getLevelInfo(10000);
    expect(info.level).toBe(10);
    expect(info.progress).toBe(100);
  });

  it('handles negative/NaN', () => {
    const info = getLevelInfo(-10);
    expect(info.level).toBe(1);
    const infoNaN = getLevelInfo(NaN);
    expect(infoNaN.level).toBe(1);
  });
});

describe('checkNewBadges', () => {
  it('unlocks first_log badge at 1 entry', () => {
    const stats = { totalEntries: 1 };
    const newBadges = checkNewBadges(stats, []);
    expect(newBadges.some(b => b.id === 'first_log')).toBe(true);
  });

  it('does not re-unlock already unlocked badges', () => {
    const stats = { totalEntries: 1 };
    const newBadges = checkNewBadges(stats, ['first_log']);
    expect(newBadges.some(b => b.id === 'first_log')).toBe(false);
  });

  it('unlocks eco_champion at 500+ emissions tracked', () => {
    const stats = { totalEmissionsTracked: 600 };
    const newBadges = checkNewBadges(stats, []);
    expect(newBadges.some(b => b.id === 'eco_champion')).toBe(true);
  });

  it('handles undefined stats gracefully', () => {
    const stats = {};
    const newBadges = checkNewBadges(stats, []);
    // Should not throw, and first_log should not be unlocked (totalEntries undefined)
    expect(newBadges.some(b => b.id === 'first_log')).toBe(false);
  });

  it('handles empty alreadyUnlocked', () => {
    const stats = { totalEntries: 100, currentStreak: 30 };
    const newBadges = checkNewBadges(stats);
    expect(newBadges.length).toBeGreaterThan(0);
  });
});

describe('getBadgeById', () => {
  it('returns correct badge', () => {
    const badge = getBadgeById('first_log');
    expect(badge).toBeTruthy();
    expect(badge.name).toBe('First Step');
  });

  it('returns null for unknown ID', () => {
    expect(getBadgeById('nonexistent')).toBeNull();
  });
});

describe('getRarityColor', () => {
  it('returns correct colors for each rarity', () => {
    expect(getRarityColor('common')).toBe('#94a3b8');
    expect(getRarityColor('uncommon')).toBe('#22c55e');
    expect(getRarityColor('rare')).toBe('#6366f1');
    expect(getRarityColor('legendary')).toBe('#f59e0b');
  });

  it('returns common color for unknown rarity', () => {
    expect(getRarityColor('mythic')).toBe('#94a3b8');
  });
});

describe('XP_AWARDS', () => {
  it('has positive values for all awards', () => {
    Object.values(XP_AWARDS).forEach(value => {
      expect(value).toBeGreaterThan(0);
    });
  });

  it('LOG_ENTRY is defined', () => {
    expect(XP_AWARDS.LOG_ENTRY).toBeDefined();
    expect(XP_AWARDS.LOG_ENTRY).toBe(10);
  });
});
