import RecommendationCard from './RecommendationCard';
import type { RankedRecommendation } from '@/lib/recommendations';

type RecommendationSectionProps = {
  title: string;
  description: string;
  recommendations: RankedRecommendation[];
  onSelect: (recommendation: RankedRecommendation) => void;
  onDismiss: (recommendation: RankedRecommendation) => void;
};

export default function RecommendationSection({
  title,
  description,
  recommendations,
  onSelect,
  onDismiss,
}: RecommendationSectionProps) {
  if (recommendations.length === 0) {
    return null;
  }

  return (
    <section className="space-y-2">
      <header>
        <h3 className="text-sm font-bold text-white">{title}</h3>
        <p className="text-xs text-white/60">{description}</p>
      </header>

      <div className="space-y-2">
        {recommendations.map((recommendation) => (
          <RecommendationCard
            key={recommendation.recommendationId}
            recommendation={recommendation}
            onSelect={onSelect}
            onDismiss={onDismiss}
          />
        ))}
      </div>
    </section>
  );
}
