'use client';

import { useState } from 'react';
import Globe from '@/components/Globe';
import CountryCard from '@/components/CountryCard';
import DiscoveryCounter from '@/components/DiscoveryCounter';
import RecommendationPanel from '@/components/RecommendationPanel';
import RoadmapPanel from '@/components/ExploreJourney/RoadmapPanel';
import RoadmapToggle from '@/components/ExploreJourney/RoadmapToggle';
import { useVisitedCountries } from '@/hooks/useVisitedCountries';
import { useCountries } from '@/hooks/useCountries';
import { useGeoJson } from '@/hooks/useGeoJson';
import { useJourneyData } from '@/hooks/useJourneyData';
import { useQuizResults } from '@/hooks/useQuizResults';
import { useRecommendations } from '@/hooks/useRecommendations';
import type { CountryData } from '@/lib/data';

export default function Home() {
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);
  const [roadmapOpen, setRoadmapOpen] = useState(false);

  const { visited, visitedCountries, visitedCount, markAsVisited, isVisited } =
    useVisitedCountries();
  const { results: quizResults } = useQuizResults();

  const {
    countries: allCountries,
    isLoading: countriesLoading,
    error: countriesError,
  } = useCountries();

  const {
    features: geoFeatures,
    isLoading: geoLoading,
    error: geoError,
  } = useGeoJson();

  const { entries: journeyEntries } = useJourneyData({
    visitedCountries,
    allCountries,
  });

  const isLoading = countriesLoading || geoLoading;
  const error = countriesError || geoError;

  const recommendations = useRecommendations({
    visitedCodes: visited,
    visitedHistory: visitedCountries,
    allCountries,
    quizResults,
    enabled: !isLoading && !error,
  });

  if (isLoading) {
    return (
      <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-transparent">
        <div className="text-center">
          <div className="mb-4 text-6xl animate-pulse">🌍</div>
          <p className="text-xl text-white">Loading WorldSpin...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-transparent">
        <div className="text-center">
          <div className="mb-4 text-6xl">⚠️</div>
          <h2 className="mb-2 text-2xl font-bold text-white">Error Loading Data</h2>
          <p className="mb-4 text-red-400">{error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white transition-colors hover:bg-white/20"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-transparent">
      <header className="pointer-events-none absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 pt-4 md:px-6 md:pt-5">
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="flex h-[34px] w-[34px] items-center justify-center rounded-xl border border-blue-400/30 bg-blue-400/15">
            <span className="text-sm font-bold text-blue-400">W</span>
          </div>
          <span className="font-[Nunito,system-ui,sans-serif] text-[17px] font-extrabold tracking-[-0.01em] text-[#F0F6FF]">
            WorldSpin
          </span>
        </div>

        <div className="pointer-events-auto hidden sm:block">
          <DiscoveryCounter visited={visitedCount} total={195} />
        </div>
      </header>

      <Globe
        countries={allCountries}
        geoFeatures={geoFeatures}
        visitedCountries={visited}
        onSelectCountry={setSelectedCountry}
      />

      {selectedCountry && (
        <CountryCard
          country={selectedCountry}
          onClose={() => setSelectedCountry(null)}
          onMarkVisited={(code) => {
            markAsVisited(code);
            recommendations.onVisitCountry(code);
          }}
          isVisited={isVisited(selectedCountry.code)}
        />
      )}

      <div className="pointer-events-none absolute top-[78px] left-4 z-20 hidden max-w-md md:block">
        <div className="pointer-events-auto">
          <RecommendationPanel
            sections={recommendations.sections}
            hasRecommendations={recommendations.hasRecommendations}
            surpriseRecommendation={recommendations.surpriseRecommendation}
            onSelectRecommendation={recommendations.onSelectRecommendation}
            onDismissRecommendation={recommendations.onDismissRecommendation}
            onSelectCountry={(code) => {
              const country = allCountries.find((item) => item.code === code) ?? null;
              setSelectedCountry(country);
            }}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute right-4 bottom-4 left-4 z-20 md:hidden">
        <div className="pointer-events-auto max-h-[44vh] overflow-hidden">
          <RecommendationPanel
            sections={recommendations.sections}
            hasRecommendations={recommendations.hasRecommendations}
            surpriseRecommendation={recommendations.surpriseRecommendation}
            onSelectRecommendation={recommendations.onSelectRecommendation}
            onDismissRecommendation={recommendations.onDismissRecommendation}
            onSelectCountry={(code) => {
              const country = allCountries.find((item) => item.code === code) ?? null;
              setSelectedCountry(country);
            }}
          />
        </div>
      </div>

      <button
        onClick={() => setRoadmapOpen(true)}
        className="absolute right-4 bottom-[90px] z-20 flex items-center gap-2 rounded-2xl px-3 py-2 md:hidden"
        style={{
          background: 'rgba(255,255,255,0.08)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,0.12)',
        }}
        aria-label="Open journey panel"
      >
        <span
          className="flex items-center justify-center rounded-full"
          style={{
            width: 18,
            height: 18,
            background: '#34D399',
            fontSize: 9,
            fontWeight: 700,
            color: '#fff',
          }}
        >
          {journeyEntries.length}
        </span>
        <span className="text-xs font-semibold text-[rgba(200,225,255,0.75)]">
          Journey
        </span>
      </button>

      <RoadmapToggle
        isOpen={roadmapOpen}
        count={journeyEntries.length}
        onClick={() => setRoadmapOpen((prev) => !prev)}
      />

      <RoadmapPanel
        isOpen={roadmapOpen}
        entries={journeyEntries}
        onClose={() => setRoadmapOpen(false)}
      />
    </main>
  );
}