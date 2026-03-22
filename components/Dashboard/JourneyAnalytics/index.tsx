'use client';

import { useMemo, useState } from 'react';
import { FullJourneyPanel } from '@/components/JourneyRoadmap/FullJourneyPanel';
import type { JourneyEntry } from '@/app/types/JourneyNode';
import type { CountryData } from '@/lib/data';

type JourneyAnalyticsProps = {
  entries: JourneyEntry[];
  allCountries: CountryData[];
};

export function JourneyAnalytics({ entries }: JourneyAnalyticsProps) {
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const groupedByMonth = useMemo(() => {
    const groups = new Map<string, JourneyEntry[]>();

    entries.forEach((entry) => {
      const monthKey = entry.visitedAt.toLocaleString('en-US', {
        month: 'long',
        year: 'numeric',
      });

      const existing = groups.get(monthKey) ?? [];
      groups.set(monthKey, [...existing, entry]);
    });

    return Array.from(groups.entries())
      .sort((a, b) => {
        const dateA = new Date(`${a[0]} 1`);
        const dateB = new Date(`${b[0]} 1`);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 3);
  }, [entries]);

  const totalShown = groupedByMonth.reduce((sum, [, monthEntries]) => sum + monthEntries.length, 0);
  const hiddenCount = entries.length - totalShown;

  if (entries.length === 0) {
    return (
      <section className="rounded-xl border border-white/10 bg-white/5 p-12 text-center backdrop-blur-sm">
        <span className="mb-4 block text-6xl" aria-hidden>
          🗺️
        </span>
        <p className="mb-2 text-lg font-semibold text-white">No Journey Yet</p>
        <p className="text-sm text-white/60">Start exploring countries to see your journey timeline.</p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm" aria-label="Journey analytics">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Journey Timeline</h2>
          <p className="text-sm text-white/60">{entries.length} countries explored</p>
        </div>

        <button
          onClick={() => setIsPanelOpen(true)}
          className="rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/15"
        >
          View All →
        </button>
      </div>

      <div className="max-h-[500px] space-y-6 overflow-y-auto pr-2">
        {groupedByMonth.map(([month, monthEntries]) => (
          <div key={month}>
            <div className="mb-3 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white/80">{month}</h3>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="space-y-2">
              {monthEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-3 rounded-lg bg-white/5 p-3 transition-colors hover:bg-white/10"
                >
                  {entry.flagUrl ? (
                    <img
                      src={entry.flagUrl}
                      alt={`${entry.countryName} flag`}
                      className="h-7 w-10 flex-shrink-0 rounded object-cover shadow-sm"
                    />
                  ) : (
                    <div className="h-7 w-10 flex-shrink-0 rounded bg-white/10" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">{entry.countryName}</p>
                    <p className="text-xs text-white/50">
                      {entry.visitedAt.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>

                  <div className="flex-shrink-0">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-yellow-400/40 bg-yellow-400/20 text-xs font-bold text-yellow-400">
                      #{entry.visitNumber}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {hiddenCount > 0 ? (
          <div className="py-4 text-center">
            <button onClick={() => setIsPanelOpen(true)} className="text-sm font-medium text-blue-400 hover:text-blue-300">
              + {hiddenCount} more {hiddenCount === 1 ? 'country' : 'countries'}
            </button>
          </div>
        ) : null}
      </div>

      <FullJourneyPanel
        isOpen={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        nodes={entries}
        title="Complete Journey Timeline"
      />
    </section>
  );
}
