'use client';

import { useRouter } from 'next/navigation';
import { StatsDashboard } from '@/components/Dashboard';
import { useCountries } from '@/hooks/useCountries';
import { useJourneyData } from '@/hooks/useJourneyData';
import { useVisitedCountries } from '@/hooks/useVisitedCountries';

export default function DashboardPage() {
  const router = useRouter();
  const { visitedCountries, visitedCount } = useVisitedCountries();
  const { countries: allCountries, isLoading, error } = useCountries();
  const { entries: journeyEntries, continentCount } = useJourneyData({
    visitedCountries,
    allCountries,
  });

  if (isLoading) {
    return (
      <main className="relative flex h-screen w-screen items-center justify-center px-4">
        <div className="rounded-2xl border border-white/20 bg-white/10 p-8 text-center text-white backdrop-blur-md">
          <div className="mb-3 text-5xl animate-pulse" aria-hidden>
            📈
          </div>
          <p className="text-lg">Building your dashboard...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="relative flex h-screen w-screen items-center justify-center px-4">
        <div className="max-w-md rounded-2xl border border-red-500/30 bg-red-500/10 p-8 text-center text-white backdrop-blur-md">
          <h1 className="mb-2 text-xl font-bold">Unable to Load Dashboard</h1>
          <p className="mb-4 text-sm text-red-100/90">{error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold transition-colors hover:bg-white/20"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="relative h-screen w-screen overflow-y-auto pb-24 pt-4">
      <StatsDashboard
        visitedCount={visitedCount}
        continentCount={continentCount}
        visitedCountries={visitedCountries}
        allCountries={allCountries}
        journeyEntries={journeyEntries}
        onStartExploring={() => router.push('/')}
      />
    </main>
  );
}