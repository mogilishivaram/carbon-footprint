/**
 * Calculator Page — Emission Entry Form
 * Input forms for Transport, Energy, Diet, Waste categories.
 */

import { useState, useCallback, useMemo } from 'react';
import { useEmissions } from '../context/EmissionContext.jsx';
import { EMISSION_FACTORS, CATEGORIES, getSubcategories } from '../data/emissionFactors.jsx';
import { calculateEmission } from '../utils/calculations.jsx';
import { formatEmission, formatDate, toISODate } from '../utils/formatters.jsx';
import { validateEntry } from '../utils/validators.jsx';
import { XP_AWARDS } from '../data/badges.jsx';
import { Button, Card, Input, Select, EmptyState } from '../components/common/Common.jsx';
import './Calculator.css';

const CATEGORY_KEYS = Object.keys(CATEGORIES);

export default function Calculator() {
  const { entries, addEntry, addXP } = useEmissions();
  const [activeCategory, setActiveCategory] = useState('transport');
  const [formData, setFormData] = useState({
    subcategory: '',
    value: '',
    date: toISODate(),
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [previewEmission, setPreviewEmission] = useState(null);

  const subcategories = getSubcategories(activeCategory);
  // Memoized: only rebuilds when the active category tab changes
  const subcategoryOptions = useMemo(
    () => Object.entries(subcategories).map(([key, data]) => ({
      value: key,
      label: `${data.icon} ${data.label}`,
      icon: data.icon,
    })),
    [subcategories]
  );

  const handleCategoryChange = useCallback((cat) => {
    setActiveCategory(cat);
    setFormData(prev => ({ ...prev, subcategory: '', value: '' }));
    setPreviewEmission(null);
    setErrors({});
    setSuccess('');
  }, []);

  const handleFieldChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      // Live preview
      if ((name === 'value' || name === 'subcategory') && updated.subcategory && updated.value) {
        const kg = calculateEmission(activeCategory, updated.subcategory, Number(updated.value));
        setPreviewEmission(kg);
      }
      return updated;
    });
    // Clear field error on change
    if (errors[name]) {
      setErrors(prev => { const copy = { ...prev }; delete copy[name]; return copy; });
    }
  }, [activeCategory, errors]);

  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    const entry = { ...formData, category: activeCategory };
    const validation = validateEntry(entry);

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    addEntry(validation.sanitized);
    addXP(XP_AWARDS.LOG_ENTRY);
    setSuccess(`Logged ${formatEmission(calculateEmission(activeCategory, formData.subcategory, Number(formData.value)))}!`);
    setFormData({ subcategory: '', value: '', date: toISODate(), notes: '' });
    setPreviewEmission(null);
    setErrors({});
    setTimeout(() => setSuccess(''), 3000);
  }, [activeCategory, formData, addEntry, addXP]);

  // Recent entries for this category — memoized so filter/sort doesn't run on every form keystroke
  const recentEntries = useMemo(
    () => entries
      .filter(e => e.category === activeCategory)
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      .slice(0, 5),
    [entries, activeCategory]
  );

  const unit = EMISSION_FACTORS[activeCategory]?.[formData.subcategory]?.unit || '';

  return (
    <div className="calculator animate-fade-in">
      <div className="calculator-header">
        <h1 className="page-title">Log Emission</h1>
        <p className="page-subtitle">Track your daily carbon footprint</p>
      </div>

      {/* Category Tabs */}
      <div className="category-tabs" role="tablist" aria-label="Emission categories">
        {CATEGORY_KEYS.map(cat => (
          <button
            key={cat}
            role="tab"
            aria-selected={activeCategory === cat}
            aria-controls={`panel-${cat}`}
            className={`category-tab ${activeCategory === cat ? 'tab-active' : ''}`}
            onClick={() => handleCategoryChange(cat)}
            style={activeCategory === cat ? { borderColor: CATEGORIES[cat].color } : {}}
            id={`tab-${cat}`}
          >
            <span aria-hidden="true">{CATEGORIES[cat].icon}</span>
            <span>{CATEGORIES[cat].label}</span>
          </button>
        ))}
      </div>

      {/* Form */}
      <div role="tabpanel" id={`panel-${activeCategory}`} aria-labelledby={`tab-${activeCategory}`}>
        <Card variant="glass" className="calculator-form-card">
          <form onSubmit={handleSubmit} noValidate>
            <Select
              label="Activity"
              id="subcategory"
              name="subcategory"
              value={formData.subcategory}
              onChange={handleFieldChange}
              options={subcategoryOptions}
              placeholder="Select activity..."
              required
              error={errors.subcategory}
            />

            <Input
              label={`Amount${unit ? ` (${unit})` : ''}`}
              id="value"
              name="value"
              type="number"
              value={formData.value}
              onChange={handleFieldChange}
              placeholder={`Enter ${unit || 'amount'}...`}
              min="0"
              step="any"
              required
              error={errors.value}
              icon="📏"
            />

            <Input
              label="Date"
              id="date"
              name="date"
              type="date"
              value={formData.date}
              onChange={handleFieldChange}
              max={toISODate()}
              required
              error={errors.date}
            />

            <Input
              label="Notes (optional)"
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleFieldChange}
              placeholder="E.g., Office commute, cooking dinner..."
              error={errors.notes}
            />

            {/* Live Preview */}
            {previewEmission !== null && (
              <div className="emission-preview" aria-live="polite">
                <span className="preview-label">Estimated emission:</span>
                <span className="preview-value font-mono gradient-text">{formatEmission(previewEmission)}</span>
              </div>
            )}

            {success && (
              <div className="form-success" role="status" aria-live="polite">
                ✅ {success}
              </div>
            )}

            <Button type="submit" icon="📝" fullWidth id="submit-entry-btn">
              Log Entry
            </Button>
          </form>
        </Card>
      </div>

      {/* Recent Entries */}
      {recentEntries.length > 0 && (
        <section aria-label="Recent entries">
          <h2 className="section-title">Recent {CATEGORIES[activeCategory].label} Entries</h2>
          <div className="recent-entries">
            {recentEntries.map(entry => (
              <Card key={entry.id} variant="glass" className="recent-entry" padding="sm">
                <div className="entry-left">
                  <span className="entry-subcategory">{EMISSION_FACTORS[entry.category]?.[entry.subcategory]?.label || entry.subcategory}</span>
                  <span className="entry-date">{formatDate(entry.date, 'relative')}</span>
                </div>
                <span className="entry-emission font-mono">{formatEmission(entry.emissionKg)}</span>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
