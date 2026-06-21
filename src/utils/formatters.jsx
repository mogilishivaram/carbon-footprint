/**
 * Formatters — EcoTrack India
 * Display formatting for emissions, dates, numbers, XP, and streaks.
 */

/**
 * Format emission value with unit (kg or tonnes).
 * @param {number} kg - emission in kg CO₂e
 * @param {number} decimals - decimal places (default 1)
 * @returns {string}
 */
export function formatEmission(kg, decimals = 1) {
  if (kg === null || kg === undefined || isNaN(kg)) return '0 kg CO₂e';
  if (kg >= 1000) {
    return `${(kg / 1000).toFixed(decimals)} tonnes CO₂e`;
  }
  return `${kg.toFixed(decimals)} kg CO₂e`;
}

/**
 * Format number compactly (1200 → "1.2k", 1500000 → "1.5M").
 * @param {number} num
 * @returns {string}
 */
export function formatCompact(num) {
  if (num === null || num === undefined || isNaN(num)) return '0';
  if (Math.abs(num) >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (Math.abs(num) >= 1_000) return `${(num / 1_000).toFixed(1)}k`;
  return String(Math.round(num));
}

/**
 * Format a date string for display.
 * @param {string} dateStr - ISO date string (YYYY-MM-DD or full ISO)
 * @param {string} mode - 'short' | 'long' | 'relative'
 * @returns {string}
 */
export function formatDate(dateStr, mode = 'short') {
  if (!dateStr) return '';
  const date = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));

  if (mode === 'relative') {
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
  }

  if (mode === 'long') {
    return date.toLocaleDateString('en-IN', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  }

  // short (default)
  return date.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

/**
 * Get today's date as ISO string (YYYY-MM-DD).
 * @param {Date} date - optional date to convert
 * @returns {string}
 */
export function toISODate(date) {
  const d = date || new Date();
  return d.toISOString().split('T')[0];
}

/**
 * Format percentage with sign (+/-).
 * @param {number} value
 * @returns {string}
 */
export function formatPercent(value) {
  if (value === null || value === undefined || isNaN(value)) return '0%';
  if (value === 0) return '0%';
  return `${value > 0 ? '+' : ''}${Math.round(value)}%`;
}

/**
 * Format XP value.
 * @param {number} xp
 * @returns {string}
 */
export function formatXP(xp) {
  if (!xp || isNaN(xp)) return '0 XP';
  if (xp >= 1000) return `${(xp / 1000).toFixed(1)}k XP`;
  return `${xp} XP`;
}

/**
 * Format streak count.
 * @param {number} days
 * @returns {string}
 */
export function formatStreak(days) {
  if (!days || days <= 0) return 'No streak';
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

/**
 * Get abbreviated month name by index (0-11).
 * @param {number} index
 * @returns {string}
 */
export function getMonthName(index) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[index] || '';
}

/**
 * Format number with Indian separators (12,34,567).
 * @param {number} num
 * @returns {string}
 */
export function formatIndianNumber(num) {
  if (num === null || num === undefined || isNaN(num)) return '0';
  return num.toLocaleString('en-IN');
}
