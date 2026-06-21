/**
 * Unit Tests — Emission Factors Data
 * Tests data integrity and helper functions.
 */

import { describe, it, expect } from 'vitest';
import {
  EMISSION_FACTORS,
  CATEGORIES,
  INDIA_AVERAGES,
  EQUIVALENCES,
  getSubcategories,
  getEmissionFactor,
  getUnit,
} from '../../data/emissionFactors';

describe('EMISSION_FACTORS data integrity', () => {
  it('has all 4 categories', () => {
    expect(Object.keys(EMISSION_FACTORS)).toContain('transport');
    expect(Object.keys(EMISSION_FACTORS)).toContain('energy');
    expect(Object.keys(EMISSION_FACTORS)).toContain('diet');
    expect(Object.keys(EMISSION_FACTORS)).toContain('waste');
  });

  it('all factors have required fields', () => {
    Object.entries(EMISSION_FACTORS).forEach(([category, subcategories]) => {
      Object.entries(subcategories).forEach(([key, data]) => {
        expect(data.factor, `${category}.${key} missing factor`).toBeDefined();
        expect(typeof data.factor).toBe('number');
        expect(data.factor).toBeGreaterThanOrEqual(0);
        expect(data.unit, `${category}.${key} missing unit`).toBeTruthy();
        expect(data.label, `${category}.${key} missing label`).toBeTruthy();
        expect(data.icon, `${category}.${key} missing icon`).toBeTruthy();
      });
    });
  });

  it('bicycle and walking have zero emissions', () => {
    expect(EMISSION_FACTORS.transport.bicycle.factor).toBe(0);
    expect(EMISSION_FACTORS.transport.walking.factor).toBe(0);
  });

  it('all factors are non-negative', () => {
    Object.values(EMISSION_FACTORS).forEach(subcategories => {
      Object.values(subcategories).forEach(data => {
        expect(data.factor).toBeGreaterThanOrEqual(0);
      });
    });
  });
});

describe('CATEGORIES metadata', () => {
  it('has all 4 categories', () => {
    expect(Object.keys(CATEGORIES)).toHaveLength(4);
  });

  it('all categories have label, icon, color', () => {
    Object.values(CATEGORIES).forEach(cat => {
      expect(cat.label).toBeTruthy();
      expect(cat.icon).toBeTruthy();
      expect(cat.color).toBeTruthy();
    });
  });
});

describe('INDIA_AVERAGES', () => {
  it('has all categories plus total', () => {
    expect(INDIA_AVERAGES.transport).toBeGreaterThan(0);
    expect(INDIA_AVERAGES.energy).toBeGreaterThan(0);
    expect(INDIA_AVERAGES.diet).toBeGreaterThan(0);
    expect(INDIA_AVERAGES.waste).toBeGreaterThan(0);
    expect(INDIA_AVERAGES.total).toBeGreaterThan(0);
  });

  it('total equals sum of categories', () => {
    const sum = INDIA_AVERAGES.transport + INDIA_AVERAGES.energy + INDIA_AVERAGES.diet + INDIA_AVERAGES.waste;
    expect(INDIA_AVERAGES.total).toBe(sum);
  });
});

describe('getSubcategories', () => {
  it('returns subcategories for valid category', () => {
    const subs = getSubcategories('transport');
    expect(Object.keys(subs).length).toBeGreaterThan(5);
    expect(subs.petrol_car).toBeTruthy();
  });

  it('returns empty object for invalid category', () => {
    expect(getSubcategories('invalid')).toEqual({});
  });
});

describe('getEmissionFactor', () => {
  it('returns correct factor', () => {
    expect(getEmissionFactor('transport', 'petrol_car')).toBe(0.192);
  });

  it('returns 0 for invalid entries', () => {
    expect(getEmissionFactor('invalid', 'invalid')).toBe(0);
    expect(getEmissionFactor('transport', 'invalid')).toBe(0);
  });
});

describe('getUnit', () => {
  it('returns correct unit', () => {
    expect(getUnit('transport', 'petrol_car')).toBe('km');
    expect(getUnit('energy', 'grid_electricity')).toBe('kWh');
    expect(getUnit('diet', 'vegetarian_meal')).toBe('meals');
    expect(getUnit('waste', 'landfill_mixed')).toBe('kg');
  });

  it('returns empty string for invalid entries', () => {
    expect(getUnit('invalid', 'invalid')).toBe('');
  });
});
