import React from 'react';

export type AppView = 'explore' | 'passport' | 'quiz' | 'stats';

interface NavigationProps {
  view: AppView;
  onChangeView: (view: AppView) => void;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'explore', label: 'Explore' },
  { id: 'passport', label: 'Passport' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'stats', label: 'Stats' },
];

export function Navigation({ view, onChangeView }: NavigationProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="rounded-xl border border-white/20 bg-white/10 p-1.5 shadow-xl backdrop-blur-md"
    >
      <div role="tablist" aria-label="WorldSpin views" className="flex items-center gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = item.id === view;

          return (
            <button
              key={item.id}
              id={`tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${item.id}`}
              onClick={() => onChangeView(item.id)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                isActive ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white/80'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
