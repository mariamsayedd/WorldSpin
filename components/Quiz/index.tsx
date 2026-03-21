import React from 'react';

interface QuizModeProps {
  visitedCount: number;
}

export function QuizMode({ visitedCount }: QuizModeProps) {
  return (
    <section
      id="panel-quiz"
      role="tabpanel"
      aria-labelledby="tab-quiz"
      className="w-full max-w-4xl rounded-2xl border border-white/20 bg-white/10 p-6 shadow-xl backdrop-blur-md"
    >
      <h2 className="text-2xl font-bold text-white">Quiz Mode</h2>
      <p className="mt-2 text-sm text-white/70">
        Quiz gameplay is the next phase. Your progress is already tracked and ready for challenge sessions.
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/20 bg-white/10 p-4">
          <p className="text-xs uppercase tracking-widest text-white/60">Visited Countries</p>
          <p className="mt-1 text-2xl font-bold text-white">{visitedCount}</p>
          <p className="mt-1 text-xs text-white/60">Question pool source for future quizzes</p>
        </div>

        <div className="rounded-xl border border-white/20 bg-white/10 p-4">
          <p className="text-xs uppercase tracking-widest text-white/60">Quiz Readiness</p>
          <p className="mt-1 text-2xl font-bold text-white">{visitedCount >= 4 ? 'Ready' : 'Keep Exploring'}</p>
          <p className="mt-1 text-xs text-white/60">Recommended minimum is 4 countries</p>
        </div>
      </div>
    </section>
  );
}
