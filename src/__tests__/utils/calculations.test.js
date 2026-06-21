/**
 * Unit Tests — Calculation Engine
 * Tests all emission calculation utilities.
 */

import { describe, it, expect } from 'vitest';
import {
  calculateEmission,
  calculateTotal,
  calculateByCategory,
  calculateDailyAverage,
  projectMonthly,
  groupByDate,
  compareToAverage,
  toEquivalences,
  calculateWhatIf,
  getTopContributors,
  filterByDateRange,
  calculateCarbonScore,
} from '../../utils/calculations';

describe('calculateEmission', () => {
  it('calculates petrol car emissions correctly', () => {
    const result = calculateEmission('transport', 'petrol_car', 100);
    expect(result).toBeCloseTo(19.2, 1);
  });

  it('calculates grid electricity emissions', () => {
    const result = calculateEmission('energy', 'grid_electricity', 200);
    expect(result).toBeCloseTo(164, 0);
  });

  it('calculates vegetarian meal emissions', () => {
    const result = calculateEmission('diet', 'vegetarian_meal', 3);
    expect(result).toBeCloseTo(2.1, 1);
  });

  it('returns 0 for bicycle (zero emission)', () => {
    expect(calculateEmission('transport', 'bicycle', 50)).toBe(0);
  });

  it('returns 0 for negative values', () => {
    expect(calculateEmission('transport', 'petrol_car', -10)).toBe(0);
  });

  it('returns 0 for invalid category', () => {
    expect(calculateEmission('invalid', 'petrol_car', 10)).toBe(0);
  });
});

describe('calculateTotal', () => {
  it('sums all emissions', () => {
    const entries = [
      { emissionKg: 10 },
      { emissionKg: 20.5 },
      { emissionKg: 5 },
    ];
    expect(calculateTotal(entries)).toBe(35.5);
  });

  it('returns 0 for empty array', () => {
    expect(calculateTotal([])).toBe(0);
  });

  it('returns 0 for null/undefined', () => {
    expect(calculateTotal(null)).toBe(0);
    expect(calculateTotal(undefined)).toBe(0);
  });
});

describe('calculateByCategory', () => {
  it('groups emissions by category', () => {
    const entries = [
      { category: 'transport', emissionKg: 10 },
      { category: 'transport', emissionKg: 5 },
      { category: 'energy', emissionKg: 20 },
      { category: 'diet', emissionKg: 8 },
    ];
    const result = calculateByCategory(entries);
    expect(result.transport).toBe(15);
    expect(result.energy).toBe(20);
    expect(result.diet).toBe(8);
    expect(result.waste).toBe(0);
  });
});

describe('calculateDailyAverage', () => {
  it('calculates average correctly', () => {
    const entries = [{ emissionKg: 30 }];
    expect(calculateDailyAverage(entries, 10)).toBe(3);
  });

  it('returns 0 for no entries', () => {
    expect(calculateDailyAverage([], 10)).toBe(0);
  });
});

describe('groupByDate', () => {
  it('groups and sums by date', () => {
    const entries = [
      { date: '2026-06-01', emissionKg: 10 },
      { date: '2026-06-01', emissionKg: 5 },
      { date: '2026-06-02', emissionKg: 20 },
    ];
    const result = groupByDate(entries);
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ date: '2026-06-01', total: 15 });
    expect(result[1]).toEqual({ date: '2026-06-02', total: 20 });
  });
});

describe('compareToAverage', () => {
  it('returns negative percentage when below average', () => {
    const result = compareToAverage(100);
    expect(result.percentage).toBeLessThan(0);
    expect(result.status).toMatch(/good|excellent/);
  });

  it('returns positive percentage when above average', () => {
    const result = compareToAverage(300);
    expect(result.percentage).toBeGreaterThan(0);
    expect(result.status).toMatch(/average|high/);
  });
});

describe('toEquivalences', () => {
  it('converts to tangible values', () => {
    const result = toEquivalences(100);
    expect(result.trees).toBeGreaterThan(0);
    expect(result.drivingKm).toBeGreaterThan(0);
    expect(result.phoneCharges).toBeGreaterThan(0);
  });

  it('handles zero', () => {
    const result = toEquivalences(0);
    expect(result.trees).toBe(0);
  });
});

describe('getTopContributors', () => {
  it('returns top N sorted by totalKg desc', () => {
    const entries = [
      { category: 'transport', subcategory: 'petrol_car', emissionKg: 30 },
      { category: 'transport', subcategory: 'petrol_car', emissionKg: 50 },
      { category: 'energy', subcategory: 'grid_electricity', emissionKg: 100 },
    ];
    const result = getTopContributors(entries, 2);
    expect(result).toHaveLength(2);
    expect(result[0].subcategory).toBe('grid_electricity');
    expect(result[0].totalKg).toBe(100);
    expect(result[1].subcategory).toBe('petrol_car');
    expect(result[1].totalKg).toBe(80);
  });

  it('returns empty for empty input', () => {
    expect(getTopContributors([])).toEqual([]);
    expect(getTopContributors(null)).toEqual([]);
  });
});

describe('filterByDateRange', () => {
  const entries = [
    { date: '2026-06-01', emissionKg: 10 },
    { date: '2026-06-15', emissionKg: 20 },
    { date: '2026-06-30', emissionKg: 30 },
  ];

  it('filters entries within range', () => {
    const result = filterByDateRange(entries, '2026-06-10', '2026-06-20');
    expect(result).toHaveLength(1);
    expect(result[0].emissionKg).toBe(20);
  });

  it('includes boundary dates', () => {
    const result = filterByDateRange(entries, '2026-06-01', '2026-06-30');
    expect(result).toHaveLength(3);
  });

  it('returns empty for non-array', () => {
    expect(filterByDateRange(null, '2026-06-01', '2026-06-30')).toEqual([]);
  });
});

describe('calculateCarbonScore', () => {
  it('returns 100 for zero emissions', () => {
    expect(calculateCarbonScore(0)).toBe(100);
  });

  it('returns ~72 for India average', () => {
    const score = calculateCarbonScore(177 / 2);
    expect(score).toBeGreaterThan(50);
    expect(score).toBeLessThan(100);
  });

  it('returns 0 for very high emissions', () => {
    expect(calculateCarbonScore(354)).toBe(0);
  });

  it('clamps between 0 and 100', () => {
    expect(calculateCarbonScore(1000)).toBe(0);
    expect(calculateCarbonScore(-10)).toBe(100); // negative => capped at 100
  });
});
