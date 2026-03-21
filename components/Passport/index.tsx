import React from 'react';
import type { JourneyEntry } from '@/app/types/JourneyNode';

interface PassportProps {
  entries: JourneyEntry[];
}

export function Passport({ entries }: PassportProps) {
  return (
    <section
      id="panel-passport"
      role="tabpanel"
      aria-labelledby="tab-passport"
      className="w-full max-w-5xl rounded-2xl border border-white/20 bg-white/10 p-6 shadow-xl backdrop-blur-md"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Digital Passport</h2>
          <p className="mt-1 text-sm text-white/70">Collect each visited country as a stamp in your travel record.</p>
        </div>
        <div className="rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-right">
          <p className="text-xs uppercase tracking-widest text-white/60">Total Stamps</p>
          <p className="text-2xl font-bold text-white">{entries.length}</p>
        </div>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-xl border border-white/20 bg-white/5 px-4 py-6 text-center text-white/70">
          No stamps yet. Visit your first country from the Explore tab.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {entries.map((entry) => (
            <article
              key={entry.id}
              className="rounded-xl border border-white/20 bg-white/10 p-3"
              aria-label={`Passport stamp ${entry.visitNumber}: ${entry.countryName}`}
            >
              <div className="mb-2 flex items-center justify-between text-xs text-white/70">
                <span>#{entry.visitNumber}</span>
                <span>{entry.visitedAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              </div>
              <p className="line-clamp-1 text-sm font-semibold text-white">{entry.countryName}</p>
              <p className="mt-1 text-xs text-white/60">{entry.countryCode}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
