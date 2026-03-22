import { StatCard } from './StatCard';

type ContinentsCardProps = {
  visitedCount: number;
  visitedContinents: string[];
};

const CONTINENT_EMOJI: Record<string, string> = {
  Africa: '🌍',
  Americas: '🌎',
  Asia: '🌏',
  Europe: '🇪🇺',
  Oceania: '🏝️',
  Antarctica: '🧊',
};

export function ContinentsCard({ visitedCount, visitedContinents }: ContinentsCardProps) {
  const totalContinents = 7;
  const percentage = Math.round((visitedCount / totalContinents) * 100);

  return (
    <StatCard icon="🗺️" title="Continents Explored">
      <div className="space-y-3">
        <div>
          <p className="text-4xl font-bold text-white">
            {visitedCount}
            <span className="ml-2 text-xl text-white/50">/{totalContinents}</span>
          </p>
          <p className="mt-1 text-sm text-white/60">{percentage}% complete</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {visitedContinents.length === 0 ? (
            <span className="text-xs text-white/50">No continents visited yet</span>
          ) : (
            visitedContinents.map((continent) => (
              <div
                key={continent}
                className="flex items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-xs text-white/80"
              >
                <span aria-hidden>{CONTINENT_EMOJI[continent] ?? '🌐'}</span>
                <span>{continent}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </StatCard>
  );
}
