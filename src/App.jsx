/**
 * App Root — EcoTrack India
 * Main layout with routing, providers, sidebar, and error boundary.
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { EmissionProvider, useEmissions } from './context/EmissionContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import Header from './components/layout/Header.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Calculator from './pages/Calculator.jsx';
import Simulation from './pages/Simulation.jsx';
import Insights from './pages/Insights.jsx';
import Achievements from './pages/Achievements.jsx';
import Onboarding from './pages/Onboarding.jsx';
import { useState } from 'react';
import './App.css';

function AppContent() {
  const { profile } = useEmissions();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Redirect to onboarding if not yet completed
  if (!profile?.onboarded) {
    return (
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <Header onMenuToggle={() => setSidebarOpen(prev => !prev)} />
        <main className="page-content" id="main-content">
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/calculator" element={<Calculator />} />
              <Route path="/simulation" element={<Simulation />} />
              <Route path="/insights" element={<Insights />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/onboarding" element={<Navigate to="/" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <EmissionProvider>
          <AppContent />
        </EmissionProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
