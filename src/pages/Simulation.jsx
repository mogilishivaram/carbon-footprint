/**
 * Simulation Page — "What If" Scenario Explorer
 * Interactive sliders to simulate lifestyle changes and their carbon impact.
 */

import { useState, useCallback, useMemo } from 'react';
import { useSimulation, SIMULATION_PRESETS } from '../hooks/useSimulation.jsx';
import { useGemini } from '../hooks/useGemini.jsx';
import { useEmissions } from '../context/EmissionContext.jsx';
import { calculateByCategory, getCurrentMonthEntries } from '../utils/calculations.jsx';
import { formatEmission } from '../utils/formatters.jsx';
import { CATEGORIES } from '../data/emissionFactors.jsx';
import { Button, Card, EmptyState } from '../components/common/Common.jsx';
import { ComparisonBarChart } from '../components/charts/Charts.jsx';
import './Simulation.css';

export default function Simulation() {
  const { entries } = useEmissions();
  const { activeSimulations, results, presets, addSimulation, removeSimulation, updateSimulation, runSimulation, clearSimulations } = useSimulation();
  const { fetchWhatIfAnalysis, loading: aiLoading } = useGemini();
  const [aiNarrative, setAiNarrative] = useState(null);

  // Memoized so these don't recompute on every slider drag or AI update
  const monthEntries = useMemo(() => getCurrentMonthEntries(entries), [entries]);
  const currentBreakdown = useMemo(() => calculateByCategory(monthEntries), [monthEntries]);

  // Chart data for comparison — memoized so Recharts doesn't re-render on every slider drag
  const comparisonData = useMemo(() => {
    if (!results) return [];
    return Object.keys(CATEGORIES).map(cat => {
      const currentVal = currentBreakdown[cat] || 0;
      const saving = results.details
        .filter(d => d.category === cat)
        .reduce((sum, d) => sum + d.savingKg, 0);
      return {
        name: CATEGORIES[cat].label,
        current: Math.round(currentVal * 10) / 10,
        projected: Math.round(Math.max(0, currentVal - saving) * 10) / 10,
      };
    });
  }, [results, currentBreakdown]);

  const handleRunSimulation = useCallback(async () => {
    const result = runSimulation();
    if (result) {
      const aiResult = await fetchWhatIfAnalysis(currentBreakdown, activeSimulations, {
        newMonthlyKg: Math.max(0, Object.values(currentBreakdown).reduce((a, b) => a + b, 0) - result.totalMonthlySavingKg),
        savingKg: result.totalMonthlySavingKg,
        savingPercent: Math.round((result.totalMonthlySavingKg / Math.max(1, Object.values(currentBreakdown).reduce((a, b) => a + b, 0))) * 100),
        annualSavingKg: result.annualSavingKg,
      });
      setAiNarrative(aiResult);
    }
  }, [runSimulation, fetchWhatIfAnalysis, currentBreakdown, activeSimulations]);

  return (
    <div className="simulation animate-fade-in">
      <div className="simulation-header">
        <div>
          <h1 className="page-title">What-If Simulator</h1>
          <p className="page-subtitle">Explore how lifestyle changes could reduce your footprint</p>
        </div>
      </div>

      {/* Preset Scenarios */}
      <section aria-label="Available scenarios">
        <h2 className="section-title">Choose Scenarios</h2>
        <div className="preset-grid">
          {presets.map((preset) => {
            const isActive = activeSimulations.find(s => s.id === preset.id);
            return (
              <Card
                key={preset.id}
                variant={isActive ? 'default' : 'glass'}
                hover={!isActive}
                className={`preset-card ${isActive ? 'preset-active' : ''}`}
                onClick={() => isActive ? removeSimulation(preset.id) : addSimulation(preset)}
                id={`preset-${preset.id}`}
                ariaLabel={`${isActive ? 'Remove' : 'Add'} scenario: ${preset.title}`}
              >
                <div className="preset-header">
                  <span className="preset-category-dot" style={{ background: CATEGORIES[preset.category]?.color }} aria-hidden="true"></span>
                  <span className="preset-category">{CATEGORIES[preset.category]?.label}</span>
                  {isActive && <span className="preset-check" aria-hidden="true">✓</span>}
                </div>
                <h3 className="preset-title">{preset.title}</h3>
                <p className="preset-desc">{preset.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Active Simulations */}
      {activeSimulations.length > 0 && (
        <section aria-label="Active simulation parameters">
          <h2 className="section-title">Adjust Parameters</h2>
          <div className="sim-params">
            {activeSimulations.map(sim => (
              <Card key={sim.id} variant="glass" className="sim-param-card">
                <div className="param-header">
                  <h3 className="param-title">{sim.title}</h3>
                  <button
                    className="param-remove"
                    onClick={() => removeSimulation(sim.id)}
                    aria-label={`Remove ${sim.title}`}
                  >
                    ✕
                  </button>
                </div>
                <div className="param-sliders">
                  <div className="param-slider-group">
                    <label htmlFor={`value-${sim.id}`} className="param-label">
                      Daily amount: <span className="font-mono">{sim.value}</span>
                    </label>
                    <input
                      type="range"
                      id={`value-${sim.id}`}
                      min="1"
                      max={sim.defaultValue * 3}
                      value={sim.value}
                      onChange={(e) => updateSimulation(sim.id, { value: parseInt(e.target.value) })}
                      className="slider"
                      aria-label={`${sim.title} daily amount`}
                    />
                  </div>
                  <div className="param-slider-group">
                    <label htmlFor={`freq-${sim.id}`} className="param-label">
                      Days/month: <span className="font-mono">{sim.frequency}</span>
                    </label>
                    <input
                      type="range"
                      id={`freq-${sim.id}`}
                      min="1"
                      max="30"
                      value={sim.frequency}
                      onChange={(e) => updateSimulation(sim.id, { frequency: parseInt(e.target.value) })}
                      className="slider"
                      aria-label={`${sim.title} frequency per month`}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="sim-actions">
            <Button variant="primary" size="lg" icon="🔮" onClick={handleRunSimulation} loading={aiLoading} id="run-simulation-btn">
              Run Simulation
            </Button>
            <Button variant="ghost" onClick={() => { clearSimulations(); setAiNarrative(null); }}>
              Clear All
            </Button>
          </div>
        </section>
      )}

      {/* Results */}
      {results && (
        <section className="sim-results animate-fade-in-up" aria-label="Simulation results">
          <h2 className="section-title">Results</h2>

          <div className="results-summary">
            <Card variant="glass" className="result-card result-saving">
              <span className="result-icon" aria-hidden="true">📉</span>
              <div>
                <p className="result-label">Monthly Saving</p>
                <p className="result-value font-mono gradient-text">{formatEmission(results.totalMonthlySavingKg)}</p>
              </div>
            </Card>
            <Card variant="glass" className="result-card">
              <span className="result-icon" aria-hidden="true">📅</span>
              <div>
                <p className="result-label">Annual Saving</p>
                <p className="result-value font-mono">{formatEmission(results.annualSavingKg)}</p>
              </div>
            </Card>
            <Card variant="glass" className="result-card">
              <span className="result-icon" aria-hidden="true">🌳</span>
              <div>
                <p className="result-label">Trees Equivalent</p>
                <p className="result-value font-mono">{results.equivalences.trees.toFixed(1)}</p>
              </div>
            </Card>
          </div>

          {/* Comparison Chart */}
          <Card variant="glass">
            <h3 className="card-title">Before vs After</h3>
            <ComparisonBarChart data={comparisonData} id="sim-comparison-chart" />
          </Card>

          {/* Detail breakdown */}
          <Card variant="glass">
            <h3 className="card-title">Change Breakdown</h3>
            <div className="detail-list">
              {results.details.map(detail => (
                <div key={detail.id} className="detail-item">
                  <div className="detail-left">
                    <span className="detail-title">{detail.title}</span>
                    <span className="detail-change">{detail.from} → {detail.to}</span>
                  </div>
                  <div className="detail-right">
                    <span className="detail-saving font-mono gradient-text">-{formatEmission(detail.savingKg)}</span>
                    <span className="detail-percent">({detail.savingPercent}% reduction)</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* AI Narrative */}
          {aiNarrative && (
            <Card variant="glass" className="ai-narrative">
              <h3 className="card-title">🧠 AI Analysis</h3>
              <p className="narrative-text">{aiNarrative.narrative}</p>
              {aiNarrative.implementationTips && (
                <div className="narrative-tips">
                  <h4>How to get started:</h4>
                  <ul>
                    {aiNarrative.implementationTips.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
              {aiNarrative.motivationalFact && (
                <p className="narrative-fact">💡 {aiNarrative.motivationalFact}</p>
              )}
              {aiNarrative.isFallback && (
                <p className="fallback-note">ℹ️ AI-generated analysis unavailable. Showing general insights.</p>
              )}
            </Card>
          )}
        </section>
      )}

      {activeSimulations.length === 0 && !results && (
        <EmptyState
          icon="🔮"
          title="Select scenarios above"
          description="Choose one or more lifestyle changes to see how they'd impact your carbon footprint."
        />
      )}
    </div>
  );
}
