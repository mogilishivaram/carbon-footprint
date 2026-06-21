/**
 * Badge & Gamification System — EcoTrack India
 * 15 badges across 9 categories, 10-level XP system,
 * and streak milestone tracking.
 */

/** XP Awards for various actions */
export const XP_AWARDS = {
  LOG_ENTRY: 10,
  STREAK_3: 25,
  STREAK_7: 50,
  STREAK_14: 75,
  STREAK_30: 150,
  BADGE_UNLOCK: 30,
  SIMULATION_RUN: 15,
  AI_INSIGHT: 5,
};

/** 10-level progression system (ascending XP) */
export const LEVELS = [
  { level: 1,  title: 'Seedling',           xpRequired: 0,    icon: '🌱' },
  { level: 2,  title: 'Sprout',             xpRequired: 50,   icon: '🌿' },
  { level: 3,  title: 'Sapling',            xpRequired: 150,  icon: '🌳' },
  { level: 4,  title: 'Green Warrior',      xpRequired: 350,  icon: '🛡️' },
  { level: 5,  title: 'Eco Champion',       xpRequired: 600,  icon: '🏆' },
  { level: 6,  title: 'Planet Protector',    xpRequired: 1000, icon: '🌍' },
  { level: 7,  title: 'Climate Advocate',    xpRequired: 1500, icon: '📢' },
  { level: 8,  title: 'Sustainability Sage', xpRequired: 2200, icon: '🧙' },
  { level: 9,  title: 'Carbon Crusher',      xpRequired: 3000, icon: '💎' },
  { level: 10, title: 'Net Zero Hero',       xpRequired: 4000, icon: '🌟' },
];

/** 15 badges across 9 categories */
export const BADGES = [
  // --- Logging milestones ---
  { id: 'first_log',       name: 'First Step',       icon: '👣', rarity: 'common',    category: 'logging', description: 'Log your first emission entry',               criteria: (s) => (s.totalEntries || 0) >= 1 },
  { id: 'ten_logs',        name: 'Tracker',          icon: '📊', rarity: 'common',    category: 'logging', description: 'Log 10 emission entries',                     criteria: (s) => (s.totalEntries || 0) >= 10 },
  { id: 'fifty_logs',      name: 'Data Champion',    icon: '🏅', rarity: 'uncommon',  category: 'logging', description: 'Log 50 emission entries',                     criteria: (s) => (s.totalEntries || 0) >= 50 },
  { id: 'century_logs',    name: 'Century Logger',   icon: '💯', rarity: 'rare',      category: 'logging', description: 'Log 100 emission entries',                    criteria: (s) => (s.totalEntries || 0) >= 100 },

  // --- Streak milestones ---
  { id: 'streak_3',        name: 'Consistent',       icon: '🔥', rarity: 'common',    category: 'streak',  description: 'Maintain a 3-day logging streak',             criteria: (s) => (s.currentStreak || 0) >= 3 },
  { id: 'streak_7',        name: 'Week Warrior',     icon: '⚡', rarity: 'uncommon',  category: 'streak',  description: 'Maintain a 7-day logging streak',             criteria: (s) => (s.currentStreak || 0) >= 7 },
  { id: 'streak_30',       name: 'Diamond Logger',   icon: '💎', rarity: 'legendary', category: 'streak',  description: 'Maintain a 30-day logging streak',            criteria: (s) => (s.currentStreak || 0) >= 30 },

  // --- Transport ---
  { id: 'green_commuter',  name: 'Green Commuter',   icon: '🚲', rarity: 'uncommon',  category: 'transport', description: 'Log 10 green commutes (bicycle, walking, metro, train)', criteria: (s) => (s.greenCommuteCount || 0) >= 10 },

  // --- Diet ---
  { id: 'veg_champion',    name: 'Veg Champion',     icon: '🥗', rarity: 'uncommon',  category: 'diet',    description: 'Log 20 vegetarian or vegan meals',            criteria: (s) => (s.vegetarianMeals || 0) >= 20 },

  // --- Waste ---
  { id: 'waste_warrior',   name: 'Waste Warrior',    icon: '♻️', rarity: 'uncommon',  category: 'waste',   description: 'Log 10 recycled or composted waste entries',   criteria: (s) => (s.wasteReduced || 0) >= 10 },

  // --- Simulation ---
  { id: 'simulator',       name: 'What-If Explorer', icon: '🔮', rarity: 'common',    category: 'simulation', description: 'Run your first what-if simulation',        criteria: (s) => (s.simulationsRun || 0) >= 1 },
  { id: 'sim_expert',      name: 'Simulation Expert',icon: '🧪', rarity: 'rare',      category: 'simulation', description: 'Run 10 simulations',                       criteria: (s) => (s.simulationsRun || 0) >= 10 },

  // --- AI Insights ---
  { id: 'ai_curious',      name: 'AI Curious',       icon: '🤖', rarity: 'common',    category: 'ai',      description: 'Request your first AI insight',               criteria: (s) => (s.aiInsightRequests || 0) >= 1 },

  // --- Overall ---
  { id: 'eco_champion',    name: 'Eco Champion',     icon: '🌍', rarity: 'rare',      category: 'overall', description: 'Track over 500 kg CO₂e total',                criteria: (s) => (s.totalEmissionsTracked || 0) >= 500 },
  { id: 'net_zero_hero',   name: 'Net Zero Hero',    icon: '🌟', rarity: 'legendary', category: 'overall', description: 'Reach Level 10 and 30-day streak',            criteria: (s) => (s.level || 0) >= 10 && (s.currentStreak || 0) >= 30 },
];

// ---- Helpers ----

/**
 * Get level info for a given XP amount.
 * @param {number} xp
 * @returns {{ level: number, title: string, icon: string, xpRequired: number, xpToNext: number, progress: number }}
 */
export function getLevelInfo(xp) {
  const safeXP = Math.max(0, xp || 0);
  let current = LEVELS[0];

  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (safeXP >= LEVELS[i].xpRequired) {
      current = LEVELS[i];
      break;
    }
  }

  const nextLevel = LEVELS[current.level] || null; // next index = current.level (since levels are 1-indexed)
  const xpToNext = nextLevel ? nextLevel.xpRequired - safeXP : 0;
  const xpRange = nextLevel ? nextLevel.xpRequired - current.xpRequired : 1;
  const progress = nextLevel ? Math.min(100, Math.round(((safeXP - current.xpRequired) / xpRange) * 100)) : 100;

  return { ...current, xpToNext: Math.max(0, xpToNext), progress };
}

/**
 * Check which new badges should be unlocked given current stats.
 * @param {Object} stats - Combined gamification stats
 * @param {Array} alreadyUnlocked - Array of badge IDs already unlocked
 * @returns {Array} Newly unlocked badge objects
 */
export function checkNewBadges(stats = {}, alreadyUnlocked = []) {
  const unlockedIds = new Set(Array.isArray(alreadyUnlocked) ? alreadyUnlocked : []);
  return BADGES.filter(badge => !unlockedIds.has(badge.id) && badge.criteria(stats));
}

/**
 * Find a badge by its ID.
 * @param {string} id
 * @returns {Object|null}
 */
export function getBadgeById(id) {
  return BADGES.find(b => b.id === id) || null;
}

/**
 * Get the CSS color for a rarity tier.
 * @param {string} rarity
 * @returns {string} Hex color
 */
export function getRarityColor(rarity) {
  const colors = {
    common: '#94a3b8',
    uncommon: '#22c55e',
    rare: '#6366f1',
    legendary: '#f59e0b',
  };
  return colors[rarity] || colors.common;
}
