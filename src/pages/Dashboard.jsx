/**
 * Dashboard Page — Overview of carbon footprint
 * Stats cards, category breakdown, daily trends, carbon score.
 */

import { useMemo } from 'react';
import { useEmissions } from '../context/EmissionContext.jsx';
import { calculateTotal, calculateByCategory, getCurrentMonthEntries, groupByDate, calculateDailyAverage, compareToAverage, toEquivalences, calculateCarbonScore, getTopContributors } from '../utils/calculations.jsx';
import { formatEmission, formatStreak } from '../utils/formatters.jsx';
import { CATEGORIES } from '../data/emissionFactors.jsx';
import { useBadges } from '../hooks/useBadges.jsx';
import { useStreaks } from '../hooks/useStreaks.jsx';
import { Card, StatCard, ProgressBar, EmptyState } from '../components/common/Common.jsx';
import { CategoryPieChart, DailyTrendChart } from '../components/charts/Charts.jsx';
import './Dashboard.css';

export default function Dashboard() {
  const { entries, profile, gamification } = useEmissions();
  const { levelInfo } = useBadges();
  const { currentStreak, loggedToday } = useStreaks();

  // All computations memoized — won't recalculate unless entries change
  const monthEntries = useMemo(() => getCurrentMonthEntries(entries), [entries]);
  const totalKg = useMemo(() => calculateTotal(monthEntries), [monthEntries]);
  const breakdown = useMemo(() => calculateByCategory(monthEntries), [monthEntries]);
  const dailyData = useMemo(() => groupByDate(monthEntries), [monthEntries]);
  const dailyAvg = useMemo(() => calculateDailyAverage(monthEntries, new Date().getDate()), [monthEntries]);
  const comparison = useMemo(() => compareToAverage(totalKg), [totalKg]);
  const carbonScore = useMemo(() => calculateCarbonScore(totalKg), [totalKg]);

  const pieData = useMemo(() =>
    Object.entries(breakdown)
      .filter(([, val]) => val > 0)
      .map(([cat, val]) => ({
        name: CATEGORIES[cat].label,
        category: cat,
        value: Math.round(val * 10) / 10,
      })),
    [breakdown]
  );

  const topContributors = useMemo(() => getTopContributors(monthEntries, 3), [monthEntries]);

  if (entries.length === 0) {
    return (
      <div className="dashboard animate-fade-in">
        <EmptyState
          icon="🌱"
          title="Welcome to EcoTrack India!"
          description="Start by logging your first emission entry to see your carbon footprint dashboard."
        />
      </div>
    );
  }

  return (
    <div className="dashboard animate-fade-in">
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Your carbon footprint at a glance</p>
        </div>
        <div className="header-badges">
          <span className="level-badge">{levelInfo.icon} Lv.{levelInfo.level}</span>
          {currentStreak > 0 && (
            <span className="streak-badge">🔥 {formatStreak(currentStreak)}</span>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <section className="stats-grid" aria-label="Emission statistics">
        <StatCard icon="📊" label="This Month" value={formatEmission(totalKg)} color="var(--color-primary-400)" id="stat-monthly" />
        <StatCard icon="📅" label="Daily Average" value={formatEmission(dailyAvg)} color="var(--color-accent-400)" id="stat-daily" />
        <StatCard icon="🎯" label="Carbon Score" value={`${carbonScore}/100`} color={carbonScore >= 70 ? 'var(--color-success)' : 'var(--color-warning)'} id="stat-score" />
        <StatCard icon="🇮🇳" label="vs India Avg" value={comparison.message.split('—')[0]} color={comparison.status === 'excellent' || comparison.status === 'good' ? 'var(--color-success)' : 'var(--color-error)'} id="stat-comparison" />
      </section>

      {/* Charts Row */}
      <section className="charts-grid" aria-label="Emission charts">
        <Card variant="glass">
          <h2 className="card-title">Category Breakdown</h2>
          <CategoryPieChart data={pieData} id="chart-pie" />
        </Card>
        <Card variant="glass">
          <h2 className="card-title">Daily Trends</h2>
          <DailyTrendChart data={dailyData} id="chart-trend" />
        </Card>
      </section>

      {/* Top Contributors */}
      {topContributors.length > 0 && (
        <section aria-label="Top emission sources">
          <Card variant="glass">
            <h2 className="card-title">Top Contributors</h2>
            <div className="contributors-list">
              {topContributors.map((item, i) => (
                <div key={i} className="contributor-item">
                  <span className="contributor-rank">{i + 1}</span>
                  <span className="contributor-name">{CATEGORIES[item.category]?.icon} {item.subcategory.replace(/_/g, ' ')}</span>
                  <span className="contributor-value font-mono">{formatEmission(item.totalKg)}</span>
                </div>
              ))}
            </div>
          </Card>
        </section>
      )}

      {/* Equivalences */}
      <section className="equivalences" aria-label="Emission equivalences">
        <Card variant="glass">
          <h2 className="card-title">What Your Emissions Equal</h2>
          <div className="equiv-grid">
            <div className="equiv-item">
              <span className="equiv-icon" aria-hidden="true">🌳</span>
              <span className="equiv-value font-mono">{toEquivalences(totalKg).trees.toFixed(1)}</span>
              <span className="equiv-label">Trees needed/year</span>
            </div>
            <div className="equiv-item">
              <span className="equiv-icon" aria-hidden="true">🚗</span>
              <span className="equiv-value font-mono">{toEquivalences(totalKg).drivingKm}</span>
              <span className="equiv-label">km of driving</span>
            </div>
            <div className="equiv-item">
              <span className="equiv-icon" aria-hidden="true">📱</span>
              <span className="equiv-value font-mono">{toEquivalences(totalKg).phoneCharges}</span>
              <span className="equiv-label">Phone charges</span>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
