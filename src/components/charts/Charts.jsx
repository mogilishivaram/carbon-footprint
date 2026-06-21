/**
 * Charts — Reusable Recharts-based chart components
 * CategoryPieChart, DailyTrendChart, ComparisonBarChart
 * Each chart includes a screen-reader accessible data table.
 */

import { PieChart, Pie, Cell, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { CATEGORIES } from '../../data/emissionFactors.jsx';
import { formatEmission } from '../../utils/formatters.jsx';
import './Charts.css';

const CATEGORY_COLORS = {
  transport: '#818cf8',
  energy: '#fbbf24',
  diet: '#34d399',
  waste: '#f87171',
};

/**
 * Pie chart showing emission breakdown by category.
 */
export function CategoryPieChart({ data, id }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="chart-container">
      <div role="img" aria-label="Pie chart showing emission breakdown by category" id={id}>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius={100}
              innerRadius={50}
              paddingAngle={3}
              dataKey="value"
              nameKey="name"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={CATEGORY_COLORS[entry.category] || '#94a3b8'} />
              ))}
            </Pie>
            <Tooltip formatter={(val) => formatEmission(val)} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {/* Screen reader data table */}
      <table className="sr-only" aria-label="Emission breakdown data">
        <thead>
          <tr><th>Category</th><th>Emissions (kg CO₂e)</th></tr>
        </thead>
        <tbody>
          {data.map((item, i) => (
            <tr key={i}><td>{item.name}</td><td>{item.value?.toFixed(1)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Area chart showing daily emission trends.
 */
export function DailyTrendChart({ data, id }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="chart-container">
      <div role="img" aria-label="Area chart showing daily emission trends" id={id}>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
            <XAxis dataKey="date" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-primary)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
              }}
              formatter={(val) => [formatEmission(val), 'Emissions']}
            />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#10b981"
              fill="url(#trendGradient)"
              strokeWidth={2}
            />
            <defs>
              <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only" aria-label="Daily emission data">
        <thead>
          <tr><th>Date</th><th>Emissions (kg CO₂e)</th></tr>
        </thead>
        <tbody>
          {data.map((item, i) => (
            <tr key={i}><td>{item.date}</td><td>{item.total?.toFixed(1)}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Grouped bar chart for before/after comparisons.
 */
export function ComparisonBarChart({ data, id }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="chart-container">
      <div role="img" aria-label="Bar chart comparing current vs projected emissions" id={id}>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" />
            <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-primary)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
              }}
              formatter={(val) => formatEmission(val)}
            />
            <Legend />
            <Bar dataKey="current" name="Current" fill="#f87171" radius={[4, 4, 0, 0]} />
            <Bar dataKey="projected" name="Projected" fill="#34d399" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only" aria-label="Current vs projected comparison data">
        <thead>
          <tr><th>Category</th><th>Current (kg CO₂e)</th><th>Projected (kg CO₂e)</th></tr>
        </thead>
        <tbody>
          {data.map((item, i) => (
            <tr key={i}>
              <td>{item.name}</td>
              <td>{item.current?.toFixed(1)}</td>
              <td>{item.projected?.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
