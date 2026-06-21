/**
 * Header Component
 * Top navigation bar with branding, theme toggle, and profile.
 */

import { useTheme } from '../../context/ThemeContext.jsx';
import { useEmissions } from '../../context/EmissionContext.jsx';
import { getLevelInfo } from '../../data/badges.jsx';
import './Header.css';

export default function Header({ onMenuToggle }) {
  const { theme, toggleTheme } = useTheme();
  const { profile, gamification } = useEmissions();
  const levelInfo = getLevelInfo(gamification.xp);

  return (
    <header className="header glass" role="banner">
      <div className="header-left">
        <button
          className="menu-toggle"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
          id="menu-toggle-btn"
        >
          <span className="menu-icon" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
        <div className="header-brand">
          <span className="brand-icon" aria-hidden="true">🌍</span>
          <h1 className="brand-name">
            <span className="gradient-text">Eco</span>Track
            <span className="brand-region">India</span>
          </h1>
        </div>
      </div>

      <div className="header-right">
        <div className="header-level" aria-label={`Level ${levelInfo.level}: ${levelInfo.title}`}>
          <span className="level-icon" aria-hidden="true">{levelInfo.icon}</span>
          <span className="level-label">Lv.{levelInfo.level}</span>
        </div>

        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          id="theme-toggle-btn"
        >
          <span className="theme-icon" aria-hidden="true">
            {theme === 'dark' ? '☀️' : '🌙'}
          </span>
        </button>

        <div className="header-avatar" aria-label={`Profile: ${profile.name || 'User'}`}>
          <span className="avatar-text">
            {(profile.name || 'U').charAt(0).toUpperCase()}
          </span>
        </div>
      </div>
    </header>
  );
}
