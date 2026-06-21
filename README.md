# 🌍 EcoTrack India — Carbon Footprint Awareness Platform

A comprehensive, India-specific carbon footprint tracking platform built with **React 19** and **Vite 8**. Track your daily emissions across Transport, Energy, Diet, and Waste — get AI-powered insights from **Google Gemini**, run what-if simulations, and stay motivated with gamification.

![EcoTrack Dashboard](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-160%20passing-22c55e)
![License](https://img.shields.io/badge/License-MIT-f59e0b)

---

## ✨ Features

### 📊 Emission Tracking
- **41 India-specific emission factors** sourced from CEA, IPCC AR6, and MoEFCC BUR-3
- **4 categories**: Transport (14 modes), Energy (7 sources), Diet (10 types), Waste (6 types)
- Real-time emission calculation with live preview
- Daily, weekly, and monthly trend charts (Recharts)
- Comparison against **India per-capita averages** (177 kg CO₂e/month)

### 🔮 What-If Simulator
- **6 pre-built scenarios**: Car→Metro, Meat→Veg, LPG→Induction, Landfill→Compost, Bike→EV, Grid→Solar
- Custom parameter adjustment (distance, frequency)
- Annual projection with tangible equivalences (trees, driving km, phone charges)

### 🤖 AI-Powered Insights (Google Gemini)
- Personalized reduction tips based on your emission profile
- Category-specific advice with India context (FAME-II, PM Surya Ghar, UJALA schemes)
- **16 curated fallback tips** when API is unavailable
- Client-side rate limiting (10 req/hour) and 2s debounce

### 🏆 Gamification
- **15 badges** across 9 categories (logging, streaks, transport, diet, waste, simulation, AI, overall)
- **10-level XP progression** (Seedling → Net Zero Hero)
- **Streak tracking** with freeze mechanics and milestone rewards
- Badge rarity tiers: Common, Uncommon, Rare, Legendary

### ♿ Accessibility (WCAG 2.1 AA)
- Focus trap in modals with Tab/Shift+Tab cycling
- Screen-reader data tables for all charts
- `prefers-reduced-motion` and `forced-colors` support
- Skip-to-content link, ARIA landmarks, 44px touch targets

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, React Router 7 |
| **Build** | Vite 8 |
| **Charts** | Recharts 2 |
| **AI** | Google Gemini API (gemini-2.0-flash) |
| **Testing** | Vitest 4, React Testing Library |
| **Styling** | Vanilla CSS with CSS Custom Properties (dark/light themes, glassmorphism) |
| **State** | React Context + localStorage persistence |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** ≥ 18
- **npm** ≥ 9

### Installation

```bash
# Clone the repository
git clone https://github.com/mogilishivaram/carbon-footprint.git
cd carbon-footprint

# Install dependencies
npm install --legacy-peer-deps

# Create environment file
cp .env.example .env
```

### Configure Gemini API (Optional)

Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey), then add it to `.env`:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

> **Note:** The app works fully without an API key — it falls back to 16 curated India-specific tips.

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Run Tests

```bash
npx vitest run --reporter=verbose
```

### Production Build

```bash
npx vite build
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── charts/          # Recharts: Pie, Area, Bar charts with sr-only tables
│   ├── common/          # Button, Card, Input, Select, Modal, ProgressBar, ErrorBoundary
│   └── layout/          # Header, Sidebar (desktop + mobile bottom nav)
├── context/
│   ├── EmissionContext   # Global state: entries, profile, gamification, localStorage
│   └── ThemeContext      # Dark/light theme toggle
├── data/
│   ├── emissionFactors   # 41 India-specific CO₂e factors with sources
│   ├── badges            # 15 badges, 10 XP levels, unlock criteria
│   └── tips              # 16 fallback tips (Fisher-Yates shuffled)
├── hooks/
│   ├── useGemini         # API calls with debounce, rate limiting, fallback
│   ├── useStreaks         # O(1) date lookups via memoized Set
│   ├── useBadges         # Badge evaluation and XP awards
│   └── useSimulation     # What-if scenario engine
├── pages/
│   ├── Dashboard         # Stats, pie chart, trends, equivalences
│   ├── Calculator        # Emission entry form with live preview
│   ├── Simulation        # What-if simulator with presets
│   ├── Insights          # AI insights + fallback tips
│   ├── Achievements      # Badges, XP, streaks, stats
│   └── Onboarding        # 4-step profile setup wizard
├── services/
│   └── geminiService     # Gemini API with cache, retry, header-based auth
├── styles/
│   ├── variables.css     # Design tokens (colors, spacing, glass, gradients)
│   ├── global.css        # CSS reset, typography, animations, utilities
│   └── accessibility.css # Focus indicators, skip links, reduced motion
└── utils/
    ├── calculations      # 12 functions: totals, averages, scoring, what-if
    ├── formatters         # 9 functions: emissions, dates, XP, Indian numbers
    └── validators         # 7 functions: HTML sanitization, entry/profile validation
```

---

## 🧪 Testing

**160 tests across 9 test suites** — all passing.

| Suite | Tests | What's Covered |
|-------|-------|---------------|
| `calculations.test.js` | 22 | Emission math, totals, scores, what-if, date filtering |
| `formatters.test.js` | 17 | kg/tonnes, compact, dates, %, XP, streaks, Indian numbers |
| `validators.test.js` | 17 | Input validation, HTML stripping, max-value guards, entry/profile |
| `emissionFactors.test.js` | 10 | Data integrity, all factors have required fields, helpers |
| `badges.test.js` | 14 | Badge unlock logic, XP levels, rarity colors, data integrity |
| `streaks.test.js` | 8 | Streak calculation, freeze mechanics, milestone detection |
| `geminiService.test.js` | 6 | API mocking, error handling, cache management |
| `components.test.jsx` | 12 | Button, Card, Input, ProgressBar, EmptyState, Skeleton |
| `a11y.test.jsx` | 12 | ARIA attributes, roles, focus management, screen reader compat |

---

## 🔒 Security

- **API key in HTTP header** (`x-goog-api-key`), not in URL query string
- **`.env` excluded** from version control via `.gitignore`
- **HTML stripping** on all user text inputs (XSS prevention)
- **Max-value guards** prevent typo-based data corruption (e.g., 10000 km cap)
- **Client-side rate limiting** prevents API abuse (10 requests/hour)

---

## ⚡ Performance

- **`useMemo`** on all expensive derived computations (12 instances across pages)
- **Batched state updates** — 5 dispatches → 1 per entry submission
- **O(1) streak date lookups** via memoized `Set` (was O(n) per call)
- **Memoized context value** prevents unnecessary re-renders
- **Fisher-Yates shuffle** for unbiased random tip selection

---

## 🇮🇳 India-Specific Features

- **Emission factors** from Central Electricity Authority (CEA) and IPCC AR6
- **Transport modes**: Auto rickshaw, CNG auto, metro rail, local train, two-wheeler
- **Energy sources**: Grid electricity (0.82 kg/kWh), LPG cylinder, piped natural gas, diesel generator
- **Diet options**: Vegetarian, vegan, chicken, mutton, fish, paneer, rice, millet (Shree Anna)
- **Government schemes**: FAME-II (EVs), PM Surya Ghar (solar), UJALA (LEDs), BEE star ratings
- **Indian number formatting** (`12,34,567` — `en-IN` locale)
- **City presets**: Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Kolkata, Pune, Ahmedabad, Jaipur

---

## 📝 Emission Factor Sources

| Source | Used For |
|--------|----------|
| [CEA India](https://cea.nic.in/) — Grid emission factor 2023 | Grid electricity (0.82 kg CO₂e/kWh) |
| [IPCC AR6, WG3](https://www.ipcc.ch/report/ar6/wg3/) | Transport & diet emission factors |
| [India GHG Program](https://www.ghgprotocol.org/) | Scope 2 guidance |
| [MoEFCC BUR-3](https://unfccc.int/BURs) | India's national GHG inventory |

> **Disclaimer:** These are representative averages. Actual values vary by region, season, vehicle model, fuel quality, and cooking practices.

---

## 📄 License

This project is licensed under the MIT License.

---

<p align="center">
  Built with 💚 for a greener India 🇮🇳
</p>
