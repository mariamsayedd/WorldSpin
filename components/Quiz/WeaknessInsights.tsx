import type { WeaknessInsights as WeaknessInsightsType } from '@/lib/ai/types';

type WeaknessInsightsProps = {
  insights: WeaknessInsightsType;
};

export function WeaknessInsights({ insights }: WeaknessInsightsProps) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
      <div className="mb-4 flex items-center gap-2">
        <span className="text-2xl">📊</span>
        <h3 className="font-semibold text-white">Learning Insights</h3>
      </div>

      <p className="mb-4 text-white/90">{insights.overallInsight}</p>

      {insights.weakRegions.length > 0 && (
        <div className="mb-4 space-y-3">
          {insights.weakRegions.map((region) => (
            <div key={region.region} className="rounded-lg border border-white/10 bg-white/5 p-3">
              <div className="flex items-center justify-between">
                <p className="font-medium text-white">{region.region}</p>
                <p className="text-sm text-red-300">{region.accuracy}%</p>
              </div>
              <p className="mt-1 text-sm text-white/70">{region.suggestion}</p>
            </div>
          ))}
        </div>
      )}

      {insights.recommendedFocus.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-medium text-white/80">Recommended Focus</p>
          <div className="flex flex-wrap gap-2">
            {insights.recommendedFocus.map((code) => (
              <span
                key={code}
                className="rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-1 text-xs text-blue-300"
              >
                {code}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}