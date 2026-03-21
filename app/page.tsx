'use client';

import CountryCard from '@/components/CountryCard';
import Globe from '@/components/Globe';
import { useVisitedCountries } from '@/hooks/useVisitedCountries';
import { useCountries } from '@/hooks/useCountries';
import { useGeoJson } from '@/hooks/useGeoJson';
import type { CountryData } from '@/lib/data';
import { useState } from 'react';

export default function Home() {
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);

  // Hooks
  const { visited, visitedCount, markAsVisited, isVisited } = useVisitedCountries();
  
  const { 
    countries: allCountries, 
    isLoading: countriesLoading, 
    error: countriesError 
  } = useCountries();
  
  const { 
    features: geoFeatures, 
    isLoading: geoLoading, 
    error: geoError 
  } = useGeoJson();

  // Combined loading/error states
  const isLoading = countriesLoading || geoLoading;
  const error = countriesError || geoError;

  // Loading state
  if (isLoading) {
    return (
      <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-pulse">🌍</div>
          <p className="text-xl text-white">Loading WorldSpin...</p>
        </div>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-white mb-2">Error Loading Data</h2>
          <p className="text-red-400 mb-4">{error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black">
      {/* Discovery Counter */}
      <div className="absolute left-6 top-6 z-10">
        <div className="rounded-xl border border-white/20 bg-white/10 px-6 py-3 shadow-xl backdrop-blur-md">
          <p className="mb-1 text-sm uppercase tracking-widest text-white/60">
            Countries Discovered
          </p>
          <p className="text-3xl font-bold text-white">
            {visitedCount}
            <span className="ml-1 text-xl text-white/50">/195</span>
          </p>
        </div>
      </div>

      {/* Globe - Now receives data as props */}
      <Globe
        countries={allCountries}
        geoFeatures={geoFeatures}
        visitedCountries={visited}
        onSelectCountry={setSelectedCountry}
      />

      {/* Country Card */}
      {selectedCountry && (
        <CountryCard
          country={selectedCountry}
          onClose={() => setSelectedCountry(null)}
          onMarkVisited={markAsVisited}
          isVisited={isVisited(selectedCountry.code)}
        />
      )}
    </main>
  );
}