/**
 * Input Validators — EcoTrack India
 * Validation for emission entries, profile data, dates, and notes.
 * Includes sanitization (HTML stripping) and max-value guards (anti-typo).
 */

import { EMISSION_FACTORS, CATEGORIES } from '../data/emissionFactors.jsx';

const VALID_DIET_TYPES = ['vegetarian', 'vegan', 'non_vegetarian', 'eggetarian', 'mixed'];

/**
 * Strip HTML tags from a string (prevent XSS).
 * @param {string} str
 * @returns {string}
 */
function stripHtml(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/<[^>]*>/g, '').trim();
}

/**
 * Validate an emission value (amount).
 * @param {*} value - raw input
 * @param {string} unit - unit label for context
 * @returns {{ valid: boolean, sanitized?: number, error?: string }}
 */
export function validateEmissionValue(value, unit = '') {
  if (value === null || value === undefined || value === '') {
    return { valid: false, error: 'Value is required' };
  }
  const num = Number(value);
  if (isNaN(num)) {
    return { valid: false, error: 'Value must be a number' };
  }
  if (num < 0) {
    return { valid: false, error: 'Value cannot be negative' };
  }
  if (num === 0) {
    return { valid: false, error: 'Value must be greater than zero' };
  }
  // Max-value guard — catch typos (e.g., 10000 km in a day)
  const maxValues = { km: 2000, kWh: 5000, meals: 50, kg: 500, litres: 500, pieces: 100, SCM: 500 };
  const max = maxValues[unit] || 10000;
  if (num > max) {
    return { valid: false, error: `Value seems too high (max ${max} ${unit})` };
  }
  return { valid: true, sanitized: num };
}

/**
 * Validate category selection.
 * @param {string} category
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateCategory(category) {
  if (!category || !CATEGORIES[category]) {
    return { valid: false, error: 'Please select a valid category' };
  }
  return { valid: true };
}

/**
 * Validate subcategory selection.
 * @param {string} category
 * @param {string} subcategory
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateSubcategory(category, subcategory) {
  if (!category || !subcategory) {
    return { valid: false, error: 'Please select a subcategory' };
  }
  if (!EMISSION_FACTORS[category]?.[subcategory]) {
    return { valid: false, error: 'Invalid subcategory for this category' };
  }
  return { valid: true };
}

/**
 * Validate a date string.
 * @param {string} dateStr - YYYY-MM-DD
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateDate(dateStr) {
  if (!dateStr) {
    return { valid: false, error: 'Date is required' };
  }
  const date = new Date(dateStr + 'T00:00:00');
  if (isNaN(date.getTime())) {
    return { valid: false, error: 'Invalid date format' };
  }
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (date > today) {
    return { valid: false, error: 'Date cannot be in the future' };
  }
  // No entries older than 1 year
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  if (date < oneYearAgo) {
    return { valid: false, error: 'Date cannot be more than 1 year ago' };
  }
  return { valid: true };
}

/**
 * Validate notes text.
 * @param {string} notes
 * @param {number} maxLength
 * @returns {{ valid: boolean, sanitized?: string, error?: string }}
 */
export function validateNotes(notes, maxLength = 200) {
  if (!notes) return { valid: true, sanitized: '' };
  const sanitized = stripHtml(notes);
  if (sanitized.length > maxLength) {
    return { valid: false, error: `Notes cannot exceed ${maxLength} characters` };
  }
  return { valid: true, sanitized };
}

/**
 * Validate a complete emission entry.
 * @param {Object} entry - { category, subcategory, value, date, notes }
 * @returns {{ valid: boolean, errors: Object, sanitized?: Object }}
 */
export function validateEntry(entry) {
  const errors = {};
  const catResult = validateCategory(entry?.category);
  if (!catResult.valid) errors.category = catResult.error;

  const subResult = validateSubcategory(entry?.category, entry?.subcategory);
  if (!subResult.valid) errors.subcategory = subResult.error;

  const unit = EMISSION_FACTORS[entry?.category]?.[entry?.subcategory]?.unit || '';
  const valResult = validateEmissionValue(entry?.value, unit);
  if (!valResult.valid) errors.value = valResult.error;

  const dateResult = validateDate(entry?.date);
  if (!dateResult.valid) errors.date = dateResult.error;

  const notesResult = validateNotes(entry?.notes);
  if (!notesResult.valid) errors.notes = notesResult.error;

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    ...(valid ? {
      sanitized: {
        category: entry.category,
        subcategory: entry.subcategory,
        value: valResult.sanitized,
        date: entry.date,
        notes: notesResult.sanitized || '',
      },
    } : {}),
  };
}

/**
 * Validate user profile data.
 * @param {Object} profile - { name, householdSize, dietType, ... }
 * @returns {{ valid: boolean, errors: Object }}
 */
export function validateProfile(profile) {
  const errors = {};

  if (!profile?.name || stripHtml(profile.name).length === 0) {
    errors.name = 'Name is required';
  } else if (profile.name.length > 50) {
    errors.name = 'Name cannot exceed 50 characters';
  }

  if (profile?.householdSize !== undefined) {
    const size = Number(profile.householdSize);
    if (isNaN(size) || size < 1 || size > 20) {
      errors.householdSize = 'Household size must be between 1 and 20';
    }
  }

  if (profile?.dietType && !VALID_DIET_TYPES.includes(profile.dietType)) {
    errors.dietType = 'Invalid diet type';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
