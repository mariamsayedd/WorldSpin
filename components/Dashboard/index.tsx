import React from 'react';

interface StatsDashboardProps {
  visitedCount: number;
  continentCount: number;
}

export function StatsDashboard({ visitedCount, continentCount }: StatsDashboardProps) {
  const completion = Math.round((visitedCount / 195) * 100);

  return (
    <section
      id="panel-stats"
      role="tabpanel"
      aria-labelledby="tab-stats"
      className="w-full max-w-5xl rounded-2xl border border-white/20 bg-white/10 p-6 shadow-xl backdrop-blur-md"
    >
      <h2 className="text-2xl font-bold text-white">Stats Dashboard</h2>
      <p className="mt-2 text-sm text-white/70">Track your momentum and global coverage over time.</p>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border border-white/20 bg-white/10 p-4">
          <p className="text-xs uppercase tracking-widest text-white/60">Countries Visited</p>
          <p className="mt-1 text-3xl font-bold text-white">{visitedCount}</p>
          <p className="text-sm text-white/60">out of 195</p>
        </article>

        <article className="rounded-xl border border-white/20 bg-white/10 p-4">
          <p className="text-xs uppercase tracking-widest text-white/60">Continents Explored</p>
          <p className="mt-1 text-3xl font-bold text-white">{continentCount}</p>
          <p className="text-sm text-white/60">unique regions discovered</p>
        </article>

        <article className="rounded-xl border border-white/20 bg-white/10 p-4">
          <p className="text-xs uppercase tracking-widest text-white/60">Completion</p>
          <p className="mt-1 text-3xl font-bold text-white">{completion}%</p>
          <p className="text-sm text-white/60">global discovery progress</p>
        </article>
      </div>
    </section>
  );
}
