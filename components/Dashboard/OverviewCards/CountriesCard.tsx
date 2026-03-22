import { StatCard } from './StatCard';

type CountriesCardProps = {
  visited: number;
  total: number;
  recentCount: number;
};

export function CountriesCard({ visited, total, recentCount }: CountriesCardProps) {
  const percentage = total > 0 ? Math.round((visited / total) * 100) : 0;

  return (
    <StatCard icon="🌍" title="Countries Discovered">
      <div className="space-y-3">
        <div>
          <p className="text-4xl font-bold text-white">
            {visited}
            <span className="ml-2 text-xl text-white/50">/{total}</span>
          </p>
          <p className="mt-1 text-sm text-white/60">{percentage}% explored</p>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${percentage}%` }} />
        </div>

        {recentCount > 0 ? <p className="text-xs font-medium text-green-400">+{recentCount} this week</p> : null}
      </div>
    </StatCard>
  );
}
