/**
 * Unit Tests — Formatters
 * Tests all formatting utility functions.
 */

import { describe, it, expect } from 'vitest';
import {
  formatEmission,
  formatCompact,
  formatDate,
  toISODate,
  formatPercent,
  formatXP,
  formatStreak,
  getMonthName,
  formatIndianNumber,
} from '../../utils/formatters';

describe('formatEmission', () => {
  it('formats small values in kg', () => {
    expect(formatEmission(5.5)).toBe('5.5 kg CO₂e');
  });

  it('formats large values in tonnes', () => {
    expect(formatEmission(1500)).toBe('1.5 tonnes CO₂e');
  });

  it('handles zero', () => {
    expect(formatEmission(0)).toBe('0.0 kg CO₂e');
  });

  it('handles NaN', () => {
    expect(formatEmission(NaN)).toBe('0 kg CO₂e');
  });

  it('respects decimal places', () => {
    expect(formatEmission(5.567, 2)).toBe('5.57 kg CO₂e');
  });
});

describe('formatCompact', () => {
  it('formats thousands as k', () => {
    expect(formatCompact(1200)).toBe('1.2k');
  });

  it('formats millions as M', () => {
    expect(formatCompact(1500000)).toBe('1.5M');
  });

  it('formats small numbers as-is', () => {
    expect(formatCompact(42)).toBe('42');
  });

  it('handles NaN', () => {
    expect(formatCompact(NaN)).toBe('0');
  });
});

describe('formatDate', () => {
  it('formats short date', () => {
    const result = formatDate('2026-06-15', 'short');
    expect(result).toBeTruthy();
    expect(result.length).toBeGreaterThan(3);
  });

  it('formats long date', () => {
    const result = formatDate('2026-06-15', 'long');
    expect(result).toContain('2026');
  });

  it('formats relative date for today', () => {
    const today = toISODate();
    expect(formatDate(today, 'relative')).toBe('Today');
  });

  it('handles empty input', () => {
    expect(formatDate('')).toBe('');
    expect(formatDate(null)).toBe('');
  });
});

describe('toISODate', () => {
  it('returns YYYY-MM-DD format', () => {
    const result = toISODate();
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it('converts a given date', () => {
    const date = new Date('2026-01-15T12:00:00Z');
    expect(toISODate(date)).toBe('2026-01-15');
  });
});

describe('formatPercent', () => {
  it('adds + for positive values', () => {
    expect(formatPercent(15)).toBe('+15%');
  });

  it('shows negative values with -', () => {
    expect(formatPercent(-10)).toBe('-10%');
  });

  it('shows 0% for zero', () => {
    expect(formatPercent(0)).toBe('0%');
  });

  it('handles NaN', () => {
    expect(formatPercent(NaN)).toBe('0%');
  });
});

describe('formatXP', () => {
  it('formats with XP suffix', () => {
    expect(formatXP(100)).toBe('100 XP');
  });

  it('formats large values compactly', () => {
    expect(formatXP(1500)).toBe('1.5k XP');
  });
});

describe('formatStreak', () => {
  it('formats single day', () => {
    expect(formatStreak(1)).toBe('1 day');
  });

  it('formats multiple days', () => {
    expect(formatStreak(7)).toBe('7 days');
  });

  it('handles zero/negative', () => {
    expect(formatStreak(0)).toBe('No streak');
    expect(formatStreak(-1)).toBe('No streak');
  });
});

describe('getMonthName', () => {
  it('returns correct month names', () => {
    expect(getMonthName(0)).toBe('Jan');
    expect(getMonthName(5)).toBe('Jun');
    expect(getMonthName(11)).toBe('Dec');
  });

  it('returns empty for invalid index', () => {
    expect(getMonthName(12)).toBe('');
    expect(getMonthName(-1)).toBe('');
  });
});

describe('formatIndianNumber', () => {
  it('formats with Indian separators', () => {
    const result = formatIndianNumber(1234567);
    expect(result).toContain('12');
    expect(result.length).toBeGreaterThan(5);
  });

  it('handles NaN', () => {
    expect(formatIndianNumber(NaN)).toBe('0');
  });
});
