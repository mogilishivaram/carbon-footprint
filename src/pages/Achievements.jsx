/**
 * Achievements Page — Badges, XP, Level, Streaks
 * Displays gamification progress and badge collection.
 */

import { useMemo } from 'react';
import { useEmissions } from '../context/EmissionContext.jsx';
import { useBadges } from '../hooks/useBadges.jsx';
import { useStreaks } from '../hooks/useStreaks.jsx';
import { getLevelInfo, getRarityColor } from '../data/badges.jsx';
import { formatStreak, formatXP, formatCompact } from '../utils/formatters.jsx';
import { Card, ProgressBar, BadgeIcon, StatCard, EmptyState } from '../components/common/Common.jsx';
import './Achievements.css';

export default function Achievements() {
  const { gamification } = useEmissions();
  const { allBadgeProgress, levelInfo } = useBadges();
  const { currentStreak, longestStreak, streakFreezes, loggedToday, getStreakInfo } = useStreaks();

  const streakInfo = useMemo(() => getStreakInfo(), [getStreakInfo]);

  const unlockedBadges = useMemo(
    () => allBadgeProgress.filter(bp => bp.unlocked),
    [allBadgeProgress]
  );
  const lockedBadges = useMemo(
    () => allBadgeProgress.filter(bp => !bp.unlocked),
    [allBadgeProgress]
  );

  return (
    <div className="achievements animate-fade-in">
      <div className="achievements-header">
        <h1 className="page-title">Achievements</h1>
        <p className="page-subtitle">Track your progress and earn badges</p>
      </div>

      {/* Level & XP Section */}
      <section className="level-section" aria-label="Level progress">
        <Card variant="gradient">
          <div className="level-display">
            <div className="level-icon-large" aria-hidden="true">{levelInfo.icon}</div>
            <div className="level-info">
              <h2 className="level-title">Level {levelInfo.level} — {levelInfo.title}</h2>
              <p className="level-xp font-mono">{formatXP(gamification.xp)}</p>
              <ProgressBar
                value={levelInfo.progress}
                max={100}
                color="primary"
                label={`${levelInfo.xpToNext > 0 ? formatXP(levelInfo.xpToNext) + ' to next level' : 'Max level reached!'}`}
                size="lg"
                id="level-progress"
              />
            </div>
          </div>
        </Card>
      </section>

      {/* Streak Section */}
      <section className="streak-section" aria-label="Streak information">
        <div className="streak-grid">
          <StatCard icon="🔥" label="Current Streak" value={formatStreak(currentStreak)} color="var(--color-warning)" id="stat-streak" />
          <StatCard icon="🏆" label="Longest Streak" value={formatStreak(longestStreak)} color="var(--color-primary-400)" id="stat-longest" />
          <StatCard icon="❄️" label="Streak Freezes" value={`${streakFreezes} left`} color="var(--color-info)" id="stat-freezes" />
          <StatCard icon={loggedToday ? '✅' : '⚠️'} label="Today" value={loggedToday ? 'Logged!' : 'Not yet'} color={loggedToday ? 'var(--color-success)' : 'var(--color-error)'} id="stat-today" />
        </div>

        {/* Next Milestone */}
        {streakInfo.nextMilestone && (
          <Card variant="glass" className="milestone-card">
            <div className="milestone-content">
              <h3>Next Milestone: {streakInfo.nextMilestone.label}</h3>
              <p>{streakInfo.nextMilestone.daysRemaining} days remaining — {streakInfo.nextMilestone.reward}</p>
              <ProgressBar
                value={currentStreak}
                max={streakInfo.nextMilestone.days}
                color="primary"
                label="Streak progress"
                size="sm"
                id="milestone-progress"
              />
            </div>
          </Card>
        )}
      </section>

      {/* Badge Collection */}
      <section className="badges-section" aria-label="Badge collection">
        <h2 className="section-title">
          🏅 Badges ({unlockedBadges.length}/{allBadgeProgress.length})
        </h2>

        {unlockedBadges.length > 0 && (
          <>
            <h3 className="badge-group-title">Unlocked</h3>
            <div className="badge-grid">
              {unlockedBadges.map(bp => (
                <Card key={bp.badge.id} variant="glass" hover className="badge-card badge-card-unlocked" padding="sm">
                  <BadgeIcon badge={bp.badge} unlocked size="lg" />
                  <p className="badge-description">{bp.badge.description}</p>
                  <span
                    className="badge-rarity"
                    style={{ color: getRarityColor(bp.badge.rarity) }}
                  >
                    {bp.badge.rarity}
                  </span>
                </Card>
              ))}
            </div>
          </>
        )}

        {lockedBadges.length > 0 && (
          <>
            <h3 className="badge-group-title">Locked</h3>
            <div className="badge-grid">
              {lockedBadges.map(bp => (
                <Card key={bp.badge.id} variant="outlined" className="badge-card badge-card-locked" padding="sm">
                  <BadgeIcon badge={bp.badge} unlocked={false} size="lg" />
                  <p className="badge-description">{bp.badge.description}</p>
                  <span className="badge-rarity badge-rarity-locked">{bp.badge.rarity}</span>
                </Card>
              ))}
            </div>
          </>
        )}

        {allBadgeProgress.length === 0 && (
          <EmptyState
            icon="🏅"
            title="No Badges Yet"
            description="Start logging emissions to earn your first badge!"
          />
        )}
      </section>

      {/* Stats Summary */}
      <section className="stats-summary" aria-label="Gamification stats">
        <Card variant="glass">
          <h2 className="card-title">📈 Stats Summary</h2>
          <div className="stats-detail-grid">
            <div className="stat-detail"><span>Total Entries</span><span className="font-mono">{formatCompact(gamification.stats?.totalEntries || 0)}</span></div>
            <div className="stat-detail"><span>Total Tracked</span><span className="font-mono">{formatCompact(gamification.stats?.totalEmissionsTracked || 0)} kg</span></div>
            <div className="stat-detail"><span>Green Commutes</span><span className="font-mono">{gamification.stats?.greenCommuteCount || 0}</span></div>
            <div className="stat-detail"><span>Veg Meals</span><span className="font-mono">{gamification.stats?.vegetarianMeals || 0}</span></div>
          </div>
        </Card>
      </section>
    </div>
  );
}
