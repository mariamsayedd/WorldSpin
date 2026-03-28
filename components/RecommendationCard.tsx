import type { RankedRecommendation } from '@/lib/recommendations';

type RecommendationCardProps = {
  recommendation: RankedRecommendation;
  onSelect: (recommendation: RankedRecommendation) => void;
  onDismiss: (recommendation: RankedRecommendation) => void;
};

function badgeClass(score: number): string {
  if (score >= 75) {
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30';
  }

  if (score >= 55) {
    return 'bg-blue-500/20 text-blue-300 border-blue-400/30';
  }

  return 'bg-slate-500/20 text-slate-300 border-slate-400/30';
}

export default function RecommendationCard({
  recommendation,
  onSelect,
  onDismiss,
}: RecommendationCardProps) {
  return (
    <article className="rounded-xl border border-white/10 bg-white/5 p-3">
      <div className="mb-2 flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelect(recommendation)}
          className="flex min-w-0 flex-1 items-start gap-3 text-left"
        >
          <img
            src={recommendation.country.flag}
            alt={`${recommendation.country.name} flag`}
            className="h-8 w-12 rounded object-cover"
            loading="lazy"
          />
          <div className="min-w-0">
            <h4 className="truncate text-sm font-semibold text-white">
              {recommendation.country.name}
            </h4>
            <p className="text-xs text-white/60">
              {recommendation.country.subregion} • {recommendation.country.capital}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeClass(recommendation.score)}`}>
            {Math.round(recommendation.score)}%
          </span>
          <button
            type="button"
            onClick={() => onDismiss(recommendation)}
            aria-label={`Dismiss ${recommendation.country.name}`}
            className="rounded-md border border-white/15 px-1.5 py-0.5 text-xs text-white/65 transition-colors hover:text-white"
          >
            ×
          </button>
        </div>
      </div>

      <ul className="space-y-1">
        {recommendation.reasons.slice(0, 2).map((reason) => (
          <li key={reason} className="text-xs text-white/75">
            • {reason}
          </li>
        ))}
      </ul>

      <details className="mt-2">
        <summary className="cursor-pointer text-[11px] text-white/55 hover:text-white/70">
          Why this suggestion?
        </summary>
        <div className="mt-2 space-y-1 text-[11px] text-white/70">
          {Object.entries(recommendation.factors)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([factor, value]) => (
              <p key={factor} className="flex items-center justify-between gap-2">
                <span className="capitalize">{factor.replace(/([A-Z])/g, ' $1')}</span>
                <span>{Math.round(value * 100)}%</span>
              </p>
            ))}
        </div>
      </details>
    </article>
  );
}
