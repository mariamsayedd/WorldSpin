'use client';

import RecommendationSection from './RecommendationSection';
import SurpriseMeButton from './SurpriseMeButton';
import type { RankedRecommendation } from '@/lib/recommendations';
import type { RecommendationSectionData } from '@/hooks/useRecommendations';

type RecommendationPanelProps = {
  sections: RecommendationSectionData[];
  hasRecommendations: boolean;
  surpriseRecommendation: RankedRecommendation | null;
  onSelectRecommendation: (recommendation: RankedRecommendation) => void;
  onDismissRecommendation: (recommendation: RankedRecommendation) => void;
  onSelectCountry: (code: string) => void;
};

export default function RecommendationPanel({
  sections,
  hasRecommendations,
  surpriseRecommendation,
  onSelectRecommendation,
  onDismissRecommendation,
  onSelectCountry,
}: RecommendationPanelProps) {
  if (!hasRecommendations) {
    return null;
  }

  return (
    <aside className="z-20 w-full max-w-md rounded-2xl border border-white/20 bg-[#06142b]/85 p-4 text-white shadow-2xl backdrop-blur-xl">
      <header className="mb-3">
        <h2 className="text-lg font-bold">Recommended Next</h2>
        <p className="text-xs text-white/65">
          Suggestions to support exploration, practice, and discovery. You can still explore any country freely.
        </p>
      </header>

      <div className="mb-3">
        <SurpriseMeButton
          disabled={!surpriseRecommendation}
          onClick={() => {
            if (!surpriseRecommendation) {
              return;
            }

            onSelectRecommendation(surpriseRecommendation);
            onSelectCountry(surpriseRecommendation.country.code);
          }}
        />
      </div>

      <div className="max-h-[54vh] space-y-4 overflow-y-auto pr-1">
        {sections.map((section) => (
          <RecommendationSection
            key={section.mode}
            title={section.title}
            description={section.description}
            recommendations={section.recommendations}
            onDismiss={onDismissRecommendation}
            onSelect={(recommendation) => {
              onSelectRecommendation(recommendation);
              onSelectCountry(recommendation.country.code);
            }}
          />
        ))}
      </div>
    </aside>
  );
}