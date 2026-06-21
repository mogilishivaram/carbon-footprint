/**
 * Onboarding Page — 4-step setup wizard
 * Collects name, city, household size, diet type, and primary transport.
 */

import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmissions } from '../context/EmissionContext.jsx';
import { validateProfile } from '../utils/validators.jsx';
import { EMISSION_FACTORS, CATEGORIES } from '../data/emissionFactors.jsx';
import { Button, Card, Input, Select } from '../components/common/Common.jsx';
import './Onboarding.css';

const STEPS = [
  { title: 'Welcome', icon: '🌿', subtitle: 'Let\'s set up your profile' },
  { title: 'About You', icon: '👤', subtitle: 'Tell us about yourself' },
  { title: 'Lifestyle', icon: '🏠', subtitle: 'Your daily habits' },
  { title: 'Ready!', icon: '🚀', subtitle: 'You\'re all set' },
];

const DIET_OPTIONS = [
  { value: 'vegetarian',     label: '🥗 Vegetarian' },
  { value: 'vegan',          label: '🌱 Vegan' },
  { value: 'eggetarian',     label: '🥚 Eggetarian' },
  { value: 'non_vegetarian', label: '🍗 Non-Vegetarian' },
  { value: 'mixed',          label: '🍽️ Mixed / Flexitarian' },
];

const TRANSPORT_OPTIONS = Object.entries(EMISSION_FACTORS.transport).map(([key, data]) => ({
  value: key,
  label: `${data.icon} ${data.label}`,
}));

const CITY_OPTIONS = [
  { value: 'Mumbai',     label: '🏙️ Mumbai' },
  { value: 'Delhi',      label: '🏛️ Delhi' },
  { value: 'Bangalore',  label: '💻 Bengaluru' },
  { value: 'Hyderabad',  label: '🕌 Hyderabad' },
  { value: 'Chennai',    label: '🌊 Chennai' },
  { value: 'Kolkata',    label: '🌉 Kolkata' },
  { value: 'Pune',       label: '🎓 Pune' },
  { value: 'Ahmedabad',  label: '🏭 Ahmedabad' },
  { value: 'Jaipur',     label: '🏰 Jaipur' },
  { value: 'Other',      label: '📍 Other' },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const { updateProfile } = useEmissions();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    householdSize: '3',
    dietType: 'vegetarian',
    primaryTransport: 'two_wheeler_petrol',
  });
  const [errors, setErrors] = useState({});

  const handleFieldChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => { const copy = { ...prev }; delete copy[name]; return copy; });
    }
  }, [errors]);

  const handleNext = useCallback(() => {
    if (step === 1) {
      // Validate name
      if (!formData.name.trim()) {
        setErrors({ name: 'Please enter your name' });
        return;
      }
    }
    setStep(prev => Math.min(prev + 1, STEPS.length - 1));
  }, [step, formData.name]);

  const handleBack = useCallback(() => {
    setStep(prev => Math.max(prev - 1, 0));
  }, []);

  const handleComplete = useCallback(() => {
    const validation = validateProfile(formData);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    updateProfile({
      ...formData,
      householdSize: Number(formData.householdSize),
      onboarded: true,
      createdAt: new Date().toISOString().split('T')[0],
    });
    navigate('/');
  }, [formData, updateProfile, navigate]);

  return (
    <div className="onboarding animate-fade-in">
      {/* Progress */}
      <div className="onboarding-progress">
        {STEPS.map((s, i) => (
          <div key={i} className={`progress-step ${i <= step ? 'step-active' : ''} ${i < step ? 'step-done' : ''}`}>
            <div className="step-dot" aria-hidden="true">{i < step ? '✓' : i + 1}</div>
            <span className="step-label">{s.title}</span>
          </div>
        ))}
      </div>

      {/* Step Content */}
      <Card variant="glass" className="onboarding-card animate-scale-in">
        <div className="step-header">
          <span className="step-icon" aria-hidden="true">{STEPS[step].icon}</span>
          <h1 className="step-title">{STEPS[step].title}</h1>
          <p className="step-subtitle">{STEPS[step].subtitle}</p>
        </div>

        {step === 0 && (
          <div className="step-content">
            <div className="welcome-text">
              <h2>🇮🇳 Track Your Carbon Footprint</h2>
              <p>EcoTrack helps you understand and reduce your environmental impact with India-specific emission factors, AI-powered insights, and gamification to keep you motivated.</p>
              <div className="feature-list">
                <div className="feature-item"><span aria-hidden="true">📊</span> Track daily emissions across 4 categories</div>
                <div className="feature-item"><span aria-hidden="true">🔮</span> Run what-if simulations</div>
                <div className="feature-item"><span aria-hidden="true">🤖</span> Get AI-powered reduction tips</div>
                <div className="feature-item"><span aria-hidden="true">🏆</span> Earn badges and maintain streaks</div>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="step-content">
            <Input
              label="Your Name"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleFieldChange}
              placeholder="Enter your name"
              required
              error={errors.name}
              icon="👤"
            />
            <Select
              label="City"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleFieldChange}
              options={CITY_OPTIONS}
              placeholder="Select your city..."
            />
            <Input
              label="Household Size"
              id="householdSize"
              name="householdSize"
              type="number"
              value={formData.householdSize}
              onChange={handleFieldChange}
              min="1"
              max="20"
              error={errors.householdSize}
            />
          </div>
        )}

        {step === 2 && (
          <div className="step-content">
            <Select
              label="Diet Type"
              id="dietType"
              name="dietType"
              value={formData.dietType}
              onChange={handleFieldChange}
              options={DIET_OPTIONS}
            />
            <Select
              label="Primary Transport"
              id="primaryTransport"
              name="primaryTransport"
              value={formData.primaryTransport}
              onChange={handleFieldChange}
              options={TRANSPORT_OPTIONS}
            />
          </div>
        )}

        {step === 3 && (
          <div className="step-content ready-step">
            <div className="ready-icon" aria-hidden="true">🎉</div>
            <h2>Welcome, {formData.name}!</h2>
            <p>Your profile is set up. You can always change these settings later.</p>
            <div className="profile-summary">
              <p>📍 {formData.city || 'India'} · 👥 Household of {formData.householdSize}</p>
              <p>{DIET_OPTIONS.find(d => d.value === formData.dietType)?.label}</p>
              <p>{TRANSPORT_OPTIONS.find(t => t.value === formData.primaryTransport)?.label}</p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="step-actions">
          {step > 0 && (
            <Button variant="ghost" onClick={handleBack} id="onboard-back-btn">
              ← Back
            </Button>
          )}
          {step < STEPS.length - 1 ? (
            <Button onClick={handleNext} id="onboard-next-btn">
              Next →
            </Button>
          ) : (
            <Button onClick={handleComplete} variant="primary" icon="🚀" id="onboard-complete-btn">
              Start Tracking!
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
