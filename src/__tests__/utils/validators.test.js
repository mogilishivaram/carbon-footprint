/**
 * Unit Tests — Input Validators
 * Tests all validation utilities with edge cases.
 */

import { describe, it, expect } from 'vitest';
import {
  validateEmissionValue,
  validateCategory,
  validateSubcategory,
  validateDate,
  validateNotes,
  validateEntry,
  validateProfile,
} from '../../utils/validators';

describe('validateEmissionValue', () => {
  it('accepts valid positive number', () => {
    const result = validateEmissionValue(10, 'km');
    expect(result.valid).toBe(true);
    expect(result.sanitized).toBe(10);
  });

  it('accepts valid string number', () => {
    const result = validateEmissionValue('25.5', 'km');
    expect(result.valid).toBe(true);
    expect(result.sanitized).toBe(25.5);
  });

  it('rejects empty value', () => {
    expect(validateEmissionValue('', 'km').valid).toBe(false);
    expect(validateEmissionValue(null, 'km').valid).toBe(false);
    expect(validateEmissionValue(undefined, 'km').valid).toBe(false);
  });

  it('rejects NaN', () => {
    expect(validateEmissionValue('abc', 'km').valid).toBe(false);
  });

  it('rejects negative values', () => {
    const result = validateEmissionValue(-5, 'km');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('negative');
  });

  it('rejects zero', () => {
    const result = validateEmissionValue(0, 'km');
    expect(result.valid).toBe(false);
  });

  it('rejects values exceeding max', () => {
    const result = validateEmissionValue(3000, 'km');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('too high');
  });
});

describe('validateCategory', () => {
  it('accepts valid categories', () => {
    expect(validateCategory('transport').valid).toBe(true);
    expect(validateCategory('energy').valid).toBe(true);
    expect(validateCategory('diet').valid).toBe(true);
    expect(validateCategory('waste').valid).toBe(true);
  });

  it('rejects invalid categories', () => {
    expect(validateCategory('invalid').valid).toBe(false);
    expect(validateCategory('').valid).toBe(false);
    expect(validateCategory(null).valid).toBe(false);
  });
});

describe('validateSubcategory', () => {
  it('accepts valid subcategory', () => {
    expect(validateSubcategory('transport', 'petrol_car').valid).toBe(true);
  });

  it('rejects invalid subcategory', () => {
    expect(validateSubcategory('transport', 'invalid').valid).toBe(false);
  });

  it('rejects empty inputs', () => {
    expect(validateSubcategory('', '').valid).toBe(false);
  });
});

describe('validateDate', () => {
  it('accepts today', () => {
    const today = new Date().toISOString().split('T')[0];
    expect(validateDate(today).valid).toBe(true);
  });

  it('rejects future date', () => {
    const future = new Date();
    future.setDate(future.getDate() + 5);
    expect(validateDate(future.toISOString().split('T')[0]).valid).toBe(false);
  });

  it('rejects empty', () => {
    expect(validateDate('').valid).toBe(false);
  });
});

describe('validateNotes', () => {
  it('accepts valid notes', () => {
    expect(validateNotes('Test note').valid).toBe(true);
  });

  it('accepts empty notes', () => {
    expect(validateNotes('').valid).toBe(true);
  });

  it('rejects notes exceeding max length', () => {
    const longNote = 'x'.repeat(201);
    expect(validateNotes(longNote, 200).valid).toBe(false);
  });
});

describe('validateEntry', () => {
  it('validates a complete valid entry', () => {
    const entry = {
      category: 'transport',
      subcategory: 'petrol_car',
      value: 25,
      date: new Date().toISOString().split('T')[0],
      notes: 'Test commute',
    };
    expect(validateEntry(entry).valid).toBe(true);
    expect(Object.keys(validateEntry(entry).errors)).toHaveLength(0);
  });

  it('collects multiple errors', () => {
    const entry = {
      category: '',
      subcategory: '',
      value: -5,
      date: '',
    };
    const result = validateEntry(entry);
    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors).length).toBeGreaterThan(1);
  });
});

describe('validateProfile', () => {
  it('validates a valid profile', () => {
    const profile = {
      name: 'Test User',
      householdSize: 3,
      dietType: 'vegetarian',
    };
    expect(validateProfile(profile).valid).toBe(true);
  });

  it('rejects empty name', () => {
    expect(validateProfile({ name: '' }).valid).toBe(false);
  });

  it('rejects name over 50 chars', () => {
    expect(validateProfile({ name: 'x'.repeat(51) }).valid).toBe(false);
  });

  it('rejects invalid household size', () => {
    expect(validateProfile({ name: 'Test', householdSize: 0 }).valid).toBe(false);
    expect(validateProfile({ name: 'Test', householdSize: 25 }).valid).toBe(false);
  });

  it('rejects invalid diet type', () => {
    expect(validateProfile({ name: 'Test', dietType: 'invalid' }).valid).toBe(false);
  });
});
