import React from 'react';
import type { JourneyEntry } from '@/app/types/JourneyNode';
import { JourneyTimeline } from './JourneyTimeline';

interface FullJourneyPanelProps {
  isOpen: boolean;
  onClose: () => void;
  nodes: JourneyEntry[];
  title?: string;
}

export function FullJourneyPanel({
  isOpen,
  onClose,
  nodes,
  title = 'Full Journey',
}: FullJourneyPanelProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <aside
        className="h-full w-full max-w-[420px] overflow-hidden bg-stone-100 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
          <div>
            <h2 className="text-lg font-bold text-stone-900">{title}</h2>
            <p className="text-xs text-stone-500">{nodes.length} countries visited</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-stone-600 shadow-sm transition-colors hover:text-stone-900"
            aria-label="Close full journey"
          >
            x
          </button>
        </header>

        <div className="h-[calc(100%-61px)] overflow-y-auto py-2">
          <JourneyTimeline nodes={nodes} />
        </div>
      </aside>
    </div>
  );
}
