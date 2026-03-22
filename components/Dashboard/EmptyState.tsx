import React from 'react';

type EmptyStateProps = {
  onStartExploring?: () => void;
};

export function EmptyState({ onStartExploring }: EmptyStateProps) {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-16">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center backdrop-blur-sm">
        <span className="mb-6 block text-8xl" aria-hidden>
          📊
        </span>

        <h2 className="mb-3 text-3xl font-bold text-white">Your Stats Await!</h2>

        <p className="mx-auto mb-8 max-w-md text-white/60">
          Start exploring the globe and marking countries as visited to unlock your journey analytics.
        </p>

        {onStartExploring ? (
          <button
            onClick={onStartExploring}
            className="rounded-lg bg-blue-500 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-600"
          >
            Start Exploring →
          </button>
        ) : null}
      </div>
    </div>
  );
}
