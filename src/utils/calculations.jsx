/**
 * Calculation Engine — EcoTrack India
 * All emission math: per-entry, totals, category breakdown,
 * daily averages, projections, equivalences, scoring.
 */

import { EMISSION_FACTORS, INDIA_AVERAGES, EQUIVALENCES } from '../data/emissionFactors.jsx';

/**
 * Calculate emission for a single entry.
 * @param {string} category
 * @param {string} subcategory
 * @param {number} value - amount in the subcategory's unit
 * @returns {number} kg CO₂e
 */
export function calculateEmission(category, subcategory, value) {
  if (!value || value < 0) return 0;
  const factor = EMISSION_FACTORS[category]?.[subcategory]?.factor;
  if (factor === undefined) return 0;
  return Math.round(value * factor * 100) / 100;
}

/**
 * Calculate total emissions from an array of entries.
 * @param {Array} entries
 * @returns {number} Total kg CO₂e
 */
export function calculateTotal(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return 0;
  return Math.round(entries.reduce((sum, e) => sum + (e.emissionKg || 0), 0) * 100) / 100;
}

/**
 * Break down emissions by category.
 * @param {Array} entries
 * @returns {Object} { transport: number, energy: number, diet: number, waste: number }
 */
export function calculateByCategory(entries) {
  if (!Array.isArray(entries)) return { transport: 0, energy: 0, diet: 0, waste: 0 };
  const breakdown = { transport: 0, energy: 0, diet: 0, waste: 0 };
  entries.forEach(e => {
    if (breakdown[e.category] !== undefined) {
      breakdown[e.category] += e.emissionKg || 0;
    }
  });
  Object.keys(breakdown).forEach(k => {
    breakdown[k] = Math.round(breakdown[k] * 100) / 100;
  });
  return breakdown;
}

/**
 * Calculate daily average emission.
 * @param {Array} entries
 * @param {number} days - number of days in the period
 * @returns {number} Average kg CO₂e per day
 */
export function calculateDailyAverage(entries, days) {
  if (!Array.isArray(entries) || entries.length === 0 || !days || days <= 0) return 0;
  return Math.round((calculateTotal(entries) / days) * 100) / 100;
}

/**
 * Project monthly emissions from daily average.
 * @param {number} dailyAvg - kg CO₂e per day
 * @returns {number} Projected monthly kg CO₂e
 */
export function projectMonthly(dailyAvg) {
  if (!dailyAvg || dailyAvg < 0) return 0;
  return Math.round(dailyAvg * 30 * 100) / 100;
}

/**
 * Get entries for the current month only.
 * @param {Array} entries
 * @returns {Array}
 */
export function getCurrentMonthEntries(entries) {
  if (!Array.isArray(entries)) return [];
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  return entries.filter(e => {
    if (!e.date) return false;
    const d = new Date(e.date + 'T00:00:00');
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

/**
 * Group entries by date and sum emissions per day.
 * @param {Array} entries
 * @returns {Array<{ date: string, total: number }>} Sorted by date ascending
 */
export function groupByDate(entries) {
  if (!Array.isArray(entries) || entries.length === 0) return [];
  const map = {};
  entries.forEach(e => {
    const date = e.date || 'unknown';
    if (!map[date]) map[date] = 0;
    map[date] += e.emissionKg || 0;
  });
  return Object.entries(map)
    .map(([date, total]) => ({ date, total: Math.round(total * 100) / 100 }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Compare user emissions to India average.
 * @param {number} userMonthlyKg
 * @returns {{ percentage: number, status: string, message: string }}
 */
export function compareToAverage(userMonthlyKg) {
  const avg = INDIA_AVERAGES.total;
  if (!userMonthlyKg || userMonthlyKg <= 0) {
    return { percentage: -100, status: 'excellent', message: 'No emissions recorded' };
  }
  const percentage = Math.round(((userMonthlyKg - avg) / avg) * 100);
  let status, message;
  if (percentage <= -30) {
    status = 'excellent'; message = `${Math.abs(percentage)}% below India average — outstanding!`;
  } else if (percentage <= 0) {
    status = 'good'; message = `${Math.abs(percentage)}% below India average — great job!`;
  } else if (percentage <= 30) {
    status = 'average'; message = `${percentage}% above India average — room for improvement`;
  } else {
    status = 'high'; message = `${percentage}% above India average — consider reducing`;
  }
  return { percentage, status, message };
}

/**
 * Convert kg CO₂e to tangible equivalences.
 * @param {number} kgCO2
 * @returns {{ trees: number, drivingKm: number, phoneCharges: number }}
 */
export function toEquivalences(kgCO2) {
  const kg = Math.max(0, kgCO2 || 0);
  return {
    trees: Math.round(kg * EQUIVALENCES.treesPerKg * 10) / 10,
    drivingKm: Math.round(kg * EQUIVALENCES.drivingKmPerKg),
    phoneCharges: Math.round(kg * EQUIVALENCES.phoneChargesPerKg),
  };
}

/**
 * Calculate what-if scenario: apply reduction factors.
 * @param {Object} currentBreakdown - { transport, energy, diet, waste }
 * @param {Array} changes - [{ category, reductionPercent }]
 * @returns {Object} { newBreakdown, totalSavingKg, savingPercent }
 */
export function calculateWhatIf(currentBreakdown, changes) {
  if (!currentBreakdown || !Array.isArray(changes)) return { newBreakdown: {}, totalSavingKg: 0, savingPercent: 0 };
  const newBreakdown = { ...currentBreakdown };
  let totalSavingKg = 0;
  changes.forEach(change => {
    const current = newBreakdown[change.category] || 0;
    const saving = current * ((change.reductionPercent || 0) / 100);
    newBreakdown[change.category] = Math.max(0, current - saving);
    totalSavingKg += saving;
  });
  const originalTotal = Object.values(currentBreakdown).reduce((a, b) => a + b, 0);
  return {
    newBreakdown,
    totalSavingKg: Math.round(totalSavingKg * 100) / 100,
    savingPercent: originalTotal > 0 ? Math.round((totalSavingKg / originalTotal) * 100) : 0,
  };
}

/**
 * Get top N emission contributors (subcategory-level).
 * @param {Array} entries
 * @param {number} n - how many to return
 * @returns {Array<{ category, subcategory, totalKg }>}
 */
export function getTopContributors(entries, n = 5) {
  if (!Array.isArray(entries) || entries.length === 0) return [];
  const map = {};
  entries.forEach(entry => {
    const key = `${entry.category}:${entry.subcategory}`;
    if (!map[key]) {
      map[key] = { category: entry.category, subcategory: entry.subcategory, totalKg: 0 };
    }
    map[key].totalKg += entry.emissionKg || 0;
  });
  return Object.values(map)
    .sort((a, b) => b.totalKg - a.totalKg)
    .slice(0, n)
    .map(item => ({ ...item, totalKg: Math.round(item.totalKg * 100) / 100 }));
}

/**
 * Filter entries by date range (inclusive).
 * @param {Array} entries
 * @param {string} startDate - ISO date YYYY-MM-DD
 * @param {string} endDate - ISO date YYYY-MM-DD
 * @returns {Array}
 */
export function filterByDateRange(entries, startDate, endDate) {
  if (!Array.isArray(entries)) return [];
  return entries.filter(e => e.date >= startDate && e.date <= endDate);
}

/**
 * Calculate a 0-100 "carbon score" (higher = greener).
 * Score of 100 at 0 emissions, 0 at 2× India average.
 * @param {number} monthlyKg
 * @returns {number} 0-100
 */
export function calculateCarbonScore(monthlyKg) {
  const max = INDIA_AVERAGES.total * 2; // 354 kg
  if (!monthlyKg || monthlyKg <= 0) return 100;
  const score = Math.round(((max - monthlyKg) / max) * 100);
  return Math.max(0, Math.min(100, score));
}
