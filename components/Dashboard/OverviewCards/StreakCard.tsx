import { StatCard } from './StatCard';

type StreakCardProps = {
  currentStreak: number;
  longestStreak: number;
  lastActivity: Date | null;
};

function formatLastActivity(date: Date | null): string {
  if (!date) {
    return 'Never';
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) {
    return 'Just now';
  }
  if (diffMins < 60) {
    return `${diffMins}m ago`;
  }
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }
  if (diffDays === 1) {
    return 'Yesterday';
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function StreakCard({ currentStreak, longestStreak, lastActivity }: StreakCardProps) {
  return (
    <StatCard icon="🔥" title="Learning Streak">
      <div className="space-y-3">
        <div>
          <p className="text-4xl font-bold text-white">
            {currentStreak}
            <span className="ml-2 text-xl text-white/50">{currentStreak === 1 ? 'day' : 'days'}</span>
          </p>
          <p className="mt-1 text-sm text-white/60">
            {currentStreak > 0 ? 'Keep it up!' : 'Start your streak!'}
          </p>
        </div>

        {lastActivity ? (
          <div>
            <p className="text-xs text-white/50">Last activity:</p>
            <p className="text-sm font-medium text-white/80">{formatLastActivity(lastActivity)}</p>
          </div>
        ) : null}

        {longestStreak > 0 ? (
          <p className="text-xs text-white/50">Longest: {longestStreak} days</p>
        ) : null}
      </div>
    </StatCard>
  );
}
