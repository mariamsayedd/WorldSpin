import type { TypePerformanceData } from '@/app/types/quiz';

type TypePerformanceProps = {
  typePerformance: TypePerformanceData;
};

function percentage(correct: number, total: number): number {
  return total > 0 ? Math.round((correct / total) * 100) : 0;
}

function progressColor(value: number): string {
  if (value >= 90) {
    return 'bg-green-500';
  }
  if (value >= 75) {
    return 'bg-blue-500';
  }
  if (value >= 60) {
    return 'bg-yellow-500';
  }
  return 'bg-orange-500';
}

export function TypePerformance({ typePerformance }: TypePerformanceProps) {
  const types = [
    { emoji: '🚩', label: 'Flags', ...typePerformance.flag },
    { emoji: '🏛️', label: 'Capitals', ...typePerformance.capital },
    { emoji: '🌍', label: 'Regions', ...typePerformance.region },
  ];

  return (
    <article className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/60">Performance by Type</h3>

      <div className="space-y-4">
        {types.map((type) => {
          const value = percentage(type.correct, type.total);

          return (
            <div key={type.label} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl" aria-hidden>
                    {type.emoji}
                  </span>
                  <span className="text-sm text-white/80">{type.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-white">
                    {type.correct}/{type.total}
                  </span>
                  <span className="text-sm text-white/50">({value}%)</span>
                </div>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full transition-all duration-500 ${progressColor(value)}`}
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
}
