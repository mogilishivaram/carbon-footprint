/**
 * useSimulation Hook
 * Manages what-if simulation state: preset scenarios, active simulations,
 * parameter adjustment, and result calculation.
 */

import { useState, useCallback, useMemo } from 'react';
import { useEmissions } from '../context/EmissionContext.jsx';
import { calculateByCategory, getCurrentMonthEntries, toEquivalences } from '../utils/calculations.jsx';
import { EMISSION_FACTORS, CATEGORIES } from '../data/emissionFactors.jsx';

/** Pre-built simulation presets with India-specific context */
export const SIMULATION_PRESETS = [
  {
    id: 'car_to_metro',
    title: 'Car → Metro Rail',
    description: 'Switch your daily commute from a petrol car to metro rail',
    category: 'transport',
    from: 'petrol_car',
    to: 'metro_rail',
    defaultValue: 20,
    defaultFrequency: 22,
  },
  {
    id: 'meat_to_veg',
    title: 'Non-Veg → Vegetarian',
    description: 'Replace chicken meals with vegetarian meals',
    category: 'diet',
    from: 'non_veg_chicken',
    to: 'vegetarian_meal',
    defaultValue: 2,
    defaultFrequency: 15,
  },
  {
    id: 'lpg_to_induction',
    title: 'LPG → Induction Cooking',
    description: 'Switch from LPG gas stove to induction cooktop',
    category: 'energy',
    from: 'lpg_cylinder',
    to: 'induction_cooker',
    defaultValue: 1,
    defaultFrequency: 30,
  },
  {
    id: 'landfill_to_compost',
    title: 'Landfill → Compost',
    description: 'Compost wet waste instead of sending to landfill',
    category: 'waste',
    from: 'landfill_mixed',
    to: 'wet_waste_compost',
    defaultValue: 2,
    defaultFrequency: 30,
  },
  {
    id: 'bike_to_ev',
    title: 'Petrol Bike → EV Scooter',
    description: 'Switch from petrol two-wheeler to electric scooter',
    category: 'transport',
    from: 'two_wheeler_petrol',
    to: 'ev_two_wheeler',
    defaultValue: 15,
    defaultFrequency: 25,
  },
  {
    id: 'grid_to_solar',
    title: 'Grid → Solar Rooftop',
    description: 'Install rooftop solar and offset grid electricity',
    category: 'energy',
    from: 'grid_electricity',
    to: 'solar_rooftop',
    defaultValue: 8,
    defaultFrequency: 30,
  },
];

/**
 * Custom hook for what-if simulations.
 * @returns {Object} Simulation state and controls
 */
export function useSimulation() {
  const [activeSimulations, setActiveSimulations] = useState([]);
  const [results, setResults] = useState(null);

  const presets = SIMULATION_PRESETS;

  /** Add a preset to active simulations */
  const addSimulation = useCallback((preset) => {
    setActiveSimulations(prev => {
      if (prev.find(s => s.id === preset.id)) return prev;
      return [...prev, {
        ...preset,
        value: preset.defaultValue,
        frequency: preset.defaultFrequency,
      }];
    });
  }, []);

  /** Remove a simulation by ID */
  const removeSimulation = useCallback((id) => {
    setActiveSimulations(prev => prev.filter(s => s.id !== id));
  }, []);

  /** Update simulation parameters */
  const updateSimulation = useCallback((id, updates) => {
    setActiveSimulations(prev => prev.map(s =>
      s.id === id ? { ...s, ...updates } : s
    ));
  }, []);

  /** Run all active simulations and compute results */
  const runSimulation = useCallback(() => {
    if (activeSimulations.length === 0) return null;

    const details = activeSimulations.map(sim => {
      const fromFactor = EMISSION_FACTORS[sim.category]?.[sim.from]?.factor || 0;
      const toFactor = EMISSION_FACTORS[sim.category]?.[sim.to]?.factor || 0;
      const monthlyFrom = sim.value * sim.frequency * fromFactor;
      const monthlyTo = sim.value * sim.frequency * toFactor;
      const savingKg = Math.round((monthlyFrom - monthlyTo) * 100) / 100;
      const savingPercent = monthlyFrom > 0 ? Math.round((savingKg / monthlyFrom) * 100) : 0;

      return {
        id: sim.id,
        title: sim.title,
        category: sim.category,
        from: EMISSION_FACTORS[sim.category]?.[sim.from]?.label || sim.from,
        to: EMISSION_FACTORS[sim.category]?.[sim.to]?.label || sim.to,
        monthlyFrom: Math.round(monthlyFrom * 100) / 100,
        monthlyTo: Math.round(monthlyTo * 100) / 100,
        savingKg,
        savingPercent,
      };
    });

    const totalMonthlySavingKg = details.reduce((sum, d) => sum + d.savingKg, 0);
    const annualSavingKg = Math.round(totalMonthlySavingKg * 12 * 100) / 100;
    const equivalences = toEquivalences(annualSavingKg);

    const result = {
      details,
      totalMonthlySavingKg: Math.round(totalMonthlySavingKg * 100) / 100,
      annualSavingKg,
      equivalences,
      originalTotalKg: details.reduce((sum, d) => sum + d.monthlyFrom, 0),
      newTotalKg: details.reduce((sum, d) => sum + d.monthlyTo, 0),
    };

    setResults(result);
    return result;
  }, [activeSimulations]);

  /** Clear all simulations and results */
  const clearSimulations = useCallback(() => {
    setActiveSimulations([]);
    setResults(null);
  }, []);

  return {
    activeSimulations,
    results,
    presets,
    addSimulation,
    removeSimulation,
    updateSimulation,
    runSimulation,
    clearSimulations,
  };
}

export default useSimulation;
