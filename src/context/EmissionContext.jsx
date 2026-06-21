/**
 * Emission Context & Provider
 * Global state management for emission entries, profile, and gamification.
 * Uses a single reducer for atomic state updates — avoids cascading re-renders
 * from multiple sequential dispatches.
 */

import { createContext, useContext, useReducer, useCallback, useEffect, useMemo } from 'react';
import { calculateEmission } from '../utils/calculations.jsx';
import { toISODate } from '../utils/formatters.jsx';

const EmissionContext = createContext(null);

/** Action Types */
const ACTIONS = {
  ADD_ENTRY: 'ADD_ENTRY',
  UPDATE_ENTRY: 'UPDATE_ENTRY',
  DELETE_ENTRY: 'DELETE_ENTRY',
  SET_ENTRIES: 'SET_ENTRIES',
  SET_PROFILE: 'SET_PROFILE',
  UPDATE_GAMIFICATION: 'UPDATE_GAMIFICATION',
  ADD_XP: 'ADD_XP',
  UNLOCK_BADGE: 'UNLOCK_BADGE',
  INCREMENT_STAT: 'INCREMENT_STAT',
  // Batched action: ADD_ENTRY + INCREMENT_STAT + ADD_XP in a single state update
  ADD_ENTRY_BATCH: 'ADD_ENTRY_BATCH',
};

/** Initial state */
const initialState = {
  entries: [],
  profile: {
    name: '',
    city: '',
    householdSize: 1,
    dietType: 'vegetarian',
    primaryTransport: 'two_wheeler_petrol',
    createdAt: toISODate(),
    onboarded: false,
    settings: { theme: 'dark', reducedMotion: false, highContrast: false },
  },
  gamification: {
    totalCO2SavedKg: 0,
    currentStreak: 0,
    longestStreak: 0,
    level: 1,
    xp: 0,
    badges: [],
    streakFreezes: 2,
    lastLogDate: null,
    stats: {
      totalEntries: 0,
      totalEmissionsTracked: 0,
      greenCommuteCount: 0,
      vegetarianMeals: 0,
      wasteReduced: 0,
      aiInsightRequests: 0,
      simulationsRun: 0,
    },
  },
};

/** Storage keys */
const STORAGE_KEYS = {
  ENTRIES: 'ecotrack_entries',
  PROFILE: 'ecotrack_profile',
  GAMIFICATION: 'ecotrack_gamification',
};

/** Safe localStorage helpers */
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage may be full or unavailable — fail silently
  }
}

/** Reducer */
function emissionReducer(state, action) {
  switch (action.type) {
    case ACTIONS.ADD_ENTRY:
      return { ...state, entries: [...state.entries, action.payload] };

    case ACTIONS.UPDATE_ENTRY:
      return {
        ...state,
        entries: state.entries.map(e => e.id === action.payload.id ? { ...e, ...action.payload } : e),
      };

    case ACTIONS.DELETE_ENTRY:
      return { ...state, entries: state.entries.filter(e => e.id !== action.payload) };

    case ACTIONS.SET_ENTRIES:
      return { ...state, entries: action.payload };

    case ACTIONS.SET_PROFILE:
      return { ...state, profile: { ...state.profile, ...action.payload } };

    case ACTIONS.UPDATE_GAMIFICATION:
      return { ...state, gamification: { ...state.gamification, ...action.payload } };

    case ACTIONS.ADD_XP:
      return {
        ...state,
        gamification: { ...state.gamification, xp: state.gamification.xp + action.payload },
      };

    case ACTIONS.UNLOCK_BADGE: {
      const alreadyUnlocked = state.gamification.badges.some(b => b.id === action.payload);
      if (alreadyUnlocked) return state;
      return {
        ...state,
        gamification: {
          ...state.gamification,
          badges: [...state.gamification.badges, { id: action.payload, unlockedAt: toISODate() }],
        },
      };
    }

    case ACTIONS.INCREMENT_STAT: {
      const { key, amount = 1 } = action.payload;
      return {
        ...state,
        gamification: {
          ...state.gamification,
          stats: {
            ...state.gamification.stats,
            [key]: (state.gamification.stats[key] || 0) + amount,
          },
        },
      };
    }

    /**
     * ADD_ENTRY_BATCH — replaces up to 5 sequential dispatches with one atomic update.
     * payload: { entry, statUpdates: { key: delta }, xp, greenCommute }
     * Eliminates 4 extra re-renders + 4 extra localStorage writes per entry submission.
     */
    case ACTIONS.ADD_ENTRY_BATCH: {
      const { entry, statUpdates = {}, xp = 0 } = action.payload;
      const currentStats = state.gamification.stats;
      const mergedStats = Object.entries(statUpdates).reduce((acc, [key, delta]) => {
        acc[key] = (acc[key] || 0) + delta;
        return acc;
      }, { ...currentStats });

      return {
        ...state,
        entries: [...state.entries, entry],
        gamification: {
          ...state.gamification,
          xp: state.gamification.xp + xp,
          stats: mergedStats,
        },
      };
    }

    default:
      return state;
  }
}

/**
 * Emission Provider
 * Loads persisted state from localStorage on mount. Persists back on change
 * via a single useEffect per slice — avoiding the double-write bug of using
 * both useLocalStorage hook AND a separate useEffect.
 */
export function EmissionProvider({ children }) {
  const [state, dispatch] = useReducer(emissionReducer, undefined, () => ({
    entries: loadFromStorage(STORAGE_KEYS.ENTRIES, initialState.entries),
    profile: { ...initialState.profile, ...loadFromStorage(STORAGE_KEYS.PROFILE, {}) },
    gamification: {
      ...initialState.gamification,
      ...loadFromStorage(STORAGE_KEYS.GAMIFICATION, {}),
      stats: {
        ...initialState.gamification.stats,
        ...(loadFromStorage(STORAGE_KEYS.GAMIFICATION, {})?.stats || {}),
      },
    },
  }));

  // Single write per slice — replaces the double-write that happened when
  // useLocalStorage AND a separate useEffect were both active.
  useEffect(() => { saveToStorage(STORAGE_KEYS.ENTRIES, state.entries); }, [state.entries]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.PROFILE, state.profile); }, [state.profile]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.GAMIFICATION, state.gamification); }, [state.gamification]);

  // --- Entries ---
  const addEntry = useCallback((entryData) => {
    const emissionKg = calculateEmission(entryData.category, entryData.subcategory, entryData.value);
    const entry = {
      ...entryData,
      id: crypto.randomUUID(),
      emissionKg,
      createdAt: new Date().toISOString(),
    };

    // Compute stat deltas for the batch
    const statUpdates = {
      totalEntries: 1,
      totalEmissionsTracked: emissionKg,
    };
    const isGreenCommute = entryData.category === 'transport' &&
      ['bicycle', 'walking', 'metro_rail', 'local_train'].includes(entryData.subcategory);
    if (isGreenCommute) statUpdates.greenCommuteCount = 1;

    const isVegetarianMeal = entryData.category === 'diet' &&
      ['vegetarian_meal', 'vegan_meal'].includes(entryData.subcategory);
    if (isVegetarianMeal) statUpdates.vegetarianMeals = 1;

    // Single dispatch replaces 5 sequential ones — 1 re-render instead of 5
    dispatch({
      type: ACTIONS.ADD_ENTRY_BATCH,
      payload: { entry, statUpdates },
    });
  }, []);

  const updateEntry = useCallback((entryData) => {
    const emissionKg = calculateEmission(entryData.category, entryData.subcategory, entryData.value);
    dispatch({ type: ACTIONS.UPDATE_ENTRY, payload: { ...entryData, emissionKg } });
  }, []);

  const deleteEntry = useCallback((id) => {
    dispatch({ type: ACTIONS.DELETE_ENTRY, payload: id });
  }, []);

  // --- Profile ---
  const updateProfile = useCallback((updates) => {
    dispatch({ type: ACTIONS.SET_PROFILE, payload: updates });
  }, []);

  // --- Gamification ---
  const addXP = useCallback((amount) => {
    dispatch({ type: ACTIONS.ADD_XP, payload: amount });
  }, []);

  const unlockBadge = useCallback((badgeId) => {
    dispatch({ type: ACTIONS.UNLOCK_BADGE, payload: badgeId });
  }, []);

  const updateGamification = useCallback((updates) => {
    dispatch({ type: ACTIONS.UPDATE_GAMIFICATION, payload: updates });
  }, []);

  const incrementStat = useCallback((key, amount = 1) => {
    dispatch({ type: ACTIONS.INCREMENT_STAT, payload: { key, amount } });
  }, []);

  // Memoize the context value so consumers don't re-render when unrelated slices change
  const value = useMemo(() => ({
    entries: state.entries,
    profile: state.profile,
    gamification: state.gamification,
    addEntry,
    updateEntry,
    deleteEntry,
    updateProfile,
    addXP,
    unlockBadge,
    updateGamification,
    incrementStat,
  }), [
    state.entries,
    state.profile,
    state.gamification,
    addEntry,
    updateEntry,
    deleteEntry,
    updateProfile,
    addXP,
    unlockBadge,
    updateGamification,
    incrementStat,
  ]);

  return (
    <EmissionContext.Provider value={value}>
      {children}
    </EmissionContext.Provider>
  );
}

/**
 * Hook to access emission context
 * @returns {Object} Context value
 */
export function useEmissions() {
  const context = useContext(EmissionContext);
  if (!context) {
    throw new Error('useEmissions must be used within an EmissionProvider');
  }
  return context;
}

export default EmissionContext;
