/**
 * Sidebar — Main navigation component
 * Desktop sidebar + mobile bottom navigation.
 */

import { NavLink, useLocation } from 'react-router-dom';
import { useEmissions } from '../../context/EmissionContext.jsx';
import { getLevelInfo } from '../../data/badges.jsx';
import { formatStreak, formatXP } from '../../utils/formatters.jsx';
import './Sidebar.css';

const NAV_ITEMS = [
  { to: '/',              icon: '📊', label: 'Dashboard' },
  { to: '/calculator',    icon: '🧮', label: 'Calculator' },
  { to: '/simulation',    icon: '🔮', label: 'Simulator' },
  { to: '/insights',      icon: '💡', label: 'Insights' },
  { to: '/achievements',  icon: '🏆', label: 'Achievements' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { gamification } = useEmissions();
  const levelInfo = getLevelInfo(gamification.xp);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="sidebar-content">
          <nav className="nav-list">
            {NAV_ITEMS.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
                onClick={onClose}
                end={item.to === '/'}
              >
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-footer">
            <div className="sidebar-level-card">
              <div className="level-header">
                <span className="level-emoji" aria-hidden="true">{levelInfo.icon}</span>
                <div>
                  <div className="level-title">Lv.{levelInfo.level} {levelInfo.title}</div>
                  <div className="level-xp">{formatXP(gamification.xp)}</div>
                </div>
              </div>
              <div className="level-progress-bar">
                <div
                  className="level-progress-fill"
                  style={{ width: `${levelInfo.progress}%` }}
                />
              </div>
            </div>
            {gamification.currentStreak > 0 && (
              <div className="sidebar-streak">
                <span className="streak-fire" aria-hidden="true">🔥</span>
                <span>{formatStreak(gamification.currentStreak)}</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {isOpen && (
        <div className="sidebar-overlay" onClick={onClose} aria-hidden="true" />
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav" role="navigation" aria-label="Mobile navigation">
        <div className="mobile-nav-list">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `mobile-nav-item ${isActive ? 'mobile-nav-active' : ''}`}
              end={item.to === '/'}
            >
              <span className="mobile-nav-icon" aria-hidden="true">{item.icon}</span>
              <span className="mobile-nav-label">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
