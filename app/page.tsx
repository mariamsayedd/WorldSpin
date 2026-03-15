'use client';

import CountryCard from '@/components/CountryCard';
import Globe from '@/components/Globe';
import { useVisitedCountries } from '@/hooks/useVisitedCountries';
import type { CountryData } from '@/lib/data';
import { useState } from 'react';

export default function Home() {
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);
  const { visited, visitedCount, markAsVisited, isVisited } = useVisitedCountries();

  return (
    <main className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black">
      <div className="absolute left-6 top-6 z-10">
        <div className="rounded-xl border border-white/20 bg-white/10 px-6 py-3 shadow-xl backdrop-blur-md">
          <p className="mb-1 text-sm uppercase tracking-widest text-white/60">Countries Discovered</p>
          <p className="text-3xl font-bold text-white">
            {visitedCount}
            <span className="ml-1 text-xl text-white/50">/195</span>
          </p>
        </div>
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