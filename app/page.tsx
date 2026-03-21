'use client';

import CountryCard from '@/components/CountryCard';
import Globe from '@/components/Globe';
import { JourneyRoadmap } from '@/components/JourneyRoadmap';
import type { JourneyEntry } from '@/app/types/JourneyNode';
import { useVisitedCountries } from '@/hooks/useVisitedCountries';
import type { CountryData } from '@/lib/data';
import { fetchCountries } from '@/lib/data';
import { useEffect, useMemo, useState } from 'react';

export default function Home() {
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);
  const [allCountries, setAllCountries] = useState<CountryData[]>([]);

  const {
    visited,
    visitedCountries,
    visitedCount,
    markAsVisited,
    isVisited,
  } = useVisitedCountries();

  useEffect(() => {
    fetchCountries()
      .then(setAllCountries)
      .catch((err) => console.error('Failed to fetch countries:', err));
  }, []);

  const journeyEntries = useMemo<JourneyEntry[]>(() => {
    const sorted = [...visitedCountries].sort(
      (a, b) => a.visitedAt.getTime() - b.visitedAt.getTime()
    );

    return sorted.map((visitedCountry, index) => {
      const country = allCountries.find((c) => c.code === visitedCountry.code);

      return {
        id: `${visitedCountry.code}-${visitedCountry.visitedAt.toISOString()}`,
        countryCode: visitedCountry.code,
        countryName: country?.name ?? visitedCountry.code,
        flagUrl: country?.flag ?? '',
        visitedAt: visitedCountry.visitedAt,
        visitNumber: index + 1,
        isRecent: index === sorted.length - 1,
      };
    });
  }, [visitedCountries, allCountries]);

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black">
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

      <div className="absolute right-6 top-6 z-10 w-[420px] max-w-[calc(100vw-3rem)]">
        <JourneyRoadmap entries={journeyEntries} title="Your Journey Roadmap" />
      </div>

      <Globe onSelectCountry={setSelectedCountry} visitedCountries={visited} />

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