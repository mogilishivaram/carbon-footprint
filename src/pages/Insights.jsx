/**
 * Insights Page — AI-Powered Sustainability Insights
 * Shows personalized tips from Gemini API or fallback curated tips.
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useEmissions } from '../context/EmissionContext.jsx';
import { useGemini } from '../hooks/useGemini.jsx';
import { calculateByCategory, getCurrentMonthEntries, getTopContributors } from '../utils/calculations.jsx';
import { formatEmission } from '../utils/formatters.jsx';
import { CATEGORIES } from '../data/emissionFactors.jsx';
import { getRandomTips } from '../data/tips.jsx';
import { Button, Card, EmptyState, Skeleton } from '../components/common/Common.jsx';
import './Insights.css';

export default function Insights() {
  const { entries, profile } = useEmissions();
  const { loading, error, lastResponse, fetchInsights, fetchCategoryAdvice } = useGemini();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [fallbackTips, setFallbackTips] = useState(() => getRandomTips(4));

  const monthEntries = useMemo(() => getCurrentMonthEntries(entries), [entries]);
  const breakdown = useMemo(() => calculateByCategory(monthEntries), [monthEntries]);
  const topContributors = useMemo(() => getTopContributors(monthEntries, 5), [monthEntries]);

  const handleFetchInsights = useCallback(async () => {
    await fetchInsights(profile, breakdown, topContributors);
  }, [profile, breakdown, topContributors, fetchInsights]);

  const handleCategoryAdvice = useCallback(async (category) => {
    setSelectedCategory(category);
    await fetchCategoryAdvice(category, breakdown[category], profile.city);
  }, [breakdown, profile.city, fetchCategoryAdvice]);

  const handleRefreshTips = useCallback(() => {
    setFallbackTips(getRandomTips(4));
  }, []);

  if (entries.length === 0) {
    return (
      <div className="insights animate-fade-in">
        <EmptyState
          icon="💡"
          title="No Data Yet"
          description="Log some emissions first to get personalized AI insights and tips."
        />
      </div>
    );
  }

  const insights = lastResponse?.insights || lastResponse?.tips || [];
  const isFallback = lastResponse?.isFallback;

  return (
    <div className="insights animate-fade-in">
      <div className="insights-header">
        <div>
          <h1 className="page-title">AI Insights</h1>
          <p className="page-subtitle">Personalized tips to reduce your carbon footprint</p>
        </div>
        <Button onClick={handleFetchInsights} loading={loading} variant="primary" icon="🤖" id="fetch-insights-btn">
          Get AI Insights
        </Button>
      </div>

      {error && (
        <Card variant="outlined" className="error-card">
          <p className="error-text">⚠️ {error}</p>
        </Card>
      )}

      {/* Category Quick Actions */}
      <section aria-label="Category-specific advice">
        <h2 className="section-title">Get Advice by Category</h2>
        <div className="category-chips">
          {Object.entries(CATEGORIES).map(([key, cat]) => (
            <button
              key={key}
              className={`category-chip ${selectedCategory === key ? 'chip-active' : ''}`}
              onClick={() => handleCategoryAdvice(key)}
              disabled={loading}
              style={selectedCategory === key ? { borderColor: cat.color, background: cat.color + '20' } : {}}
            >
              <span aria-hidden="true">{cat.icon}</span>
              <span>{cat.label}</span>
              <span className="chip-value font-mono">{formatEmission(breakdown[key])}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Loading State */}
      {loading && (
        <div className="insights-loading">
          <Skeleton height="120px" count={3} />
        </div>
      )}

      {/* AI Insights */}
      {!loading && insights.length > 0 && (
        <section aria-label="Insights and tips">
          <h2 className="section-title">
            {isFallback ? '🌿 Curated Tips for India' : '🤖 AI-Powered Insights'}
          </h2>
          <div className="insights-grid">
            {insights.map((insight, i) => (
              <Card key={i} variant="glass" hover className="insight-card">
                <div className="insight-header">
                  <h3 className="insight-title">{insight.title}</h3>
                  {insight.difficulty && (
                    <span className={`difficulty-badge difficulty-${insight.difficulty}`}>
                      {insight.difficulty}
                    </span>
                  )}
                </div>
                <p className="insight-description">{insight.description}</p>
                {insight.potentialSavingKg && (
                  <div className="insight-saving">
                    <span>💚 Potential saving: </span>
                    <span className="font-mono">{formatEmission(insight.potentialSavingKg)}/month</span>
                  </div>
                )}
                {insight.indianContext && (
                  <p className="insight-context">🇮🇳 {insight.indianContext}</p>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Overall Assessment */}
      {!loading && lastResponse?.overallAssessment && (
        <Card variant="glass" className="assessment-card">
          <h2 className="card-title">Overall Assessment</h2>
          <p>{lastResponse.overallAssessment}</p>
        </Card>
      )}

      {/* Weekly Challenge */}
      {!loading && lastResponse?.weeklyChallenge && (
        <Card variant="gradient" className="challenge-card">
          <h2 className="card-title">🎯 Weekly Challenge</h2>
          <h3>{lastResponse.weeklyChallenge.title}</h3>
          <p>{lastResponse.weeklyChallenge.description}</p>
          {lastResponse.weeklyChallenge.targetReductionKg && (
            <p className="challenge-target font-mono">
              Target: {formatEmission(lastResponse.weeklyChallenge.targetReductionKg)} reduction
            </p>
          )}
        </Card>
      )}

      {/* Fallback Tips Section */}
      {!loading && insights.length === 0 && (
        <section aria-label="Sustainability tips">
          <div className="tips-header">
            <h2 className="section-title">🌿 Quick Tips</h2>
            <Button variant="ghost" onClick={handleRefreshTips} icon="🔄" id="refresh-tips-btn">
              Refresh
            </Button>
          </div>
          <div className="insights-grid">
            {fallbackTips.map((tip, i) => (
              <Card key={i} variant="glass" hover className="insight-card">
                <h3 className="insight-title">{tip.title}</h3>
                <p className="insight-description">{tip.description}</p>
                <div className="insight-saving">
                  <span>💚 Save up to: </span>
                  <span className="font-mono">{formatEmission(tip.potentialSavingKg)}/month</span>
                </div>
                <p className="insight-context">🇮🇳 {tip.indianContext}</p>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
