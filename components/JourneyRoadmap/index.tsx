import React, { useEffect, useMemo, useState } from 'react';
import { JourneyNode } from './JourneyNode';
import { JourneyTimeline } from './JourneyTimeline';
import { FullJourneyPanel } from './FullJourneyPanel';
import type { JourneyEntry } from '@/app/types/JourneyNode';
import {
  DEFAULT_ROADMAP_VISIBLE_COUNT,
  getHiddenJourneyCount,
  getRoadmapNodes,
} from './model';

const ROAD_PATH =
  'M 0,225 C 33,225 67,225 100,225 C 160,225 220,205 280,205 C 340,205 400,235 460,235 C 520,235 580,215 640,215 C 700,215 760,230 820,230 C 880,230 940,210 1000,210 C 1060,210 1120,225 1180,225 C 1247,225 1333,225 1400,225';

const CANVAS_W = 1400;
const CANVAS_H = 450;

interface JourneyRoadmapProps {
  entries: JourneyEntry[];
  roadmapVisibleCount?: number;
  title?: string;
}

export function JourneyRoadmap({
  entries,
  roadmapVisibleCount = DEFAULT_ROADMAP_VISIBLE_COUNT,
  title = 'My Journey Roadmap',
}: JourneyRoadmapProps) {
  const [isFullJourneyOpen, setIsFullJourneyOpen] = useState(false);
  const roadmapNodes = useMemo(
    () => getRoadmapNodes(entries, roadmapVisibleCount),
    [entries, roadmapVisibleCount]
  );
  const hiddenCount = useMemo(
    () => getHiddenJourneyCount(entries.length, roadmapVisibleCount),
    [entries.length, roadmapVisibleCount]
  );

  useEffect(() => {
    if (!isFullJourneyOpen) {
      return;
    }

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsFullJourneyOpen(false);
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onEscape);

    return () => {
      window.removeEventListener('keydown', onEscape);
      document.body.style.overflow = originalOverflow;
    };
  }, [isFullJourneyOpen]);

  return (
    <section className="w-full font-[Nunito,system-ui,sans-serif]" aria-label={title}>
      <div className="hidden w-full overflow-x-auto md:block">
        <div
          className="relative rounded-2xl bg-stone-100/90"
          style={{ width: CANVAS_W, height: CANVAS_H, minWidth: CANVAS_W }}
        >
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
            {Array.from({ length: 30 }).map((_, i) => {
              const size = ((i * 17) % 6) + 2;

              return (
                <div
                  key={i}
                  className="absolute rounded-full bg-stone-300 opacity-40"
                  style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    left: `${(i * 37) % 100}%`,
                    top: `${(i * 53) % 100}%`,
                  }}
                />
              );
            })}
          </div>

          <svg
            viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
            width={CANVAS_W}
            height={CANVAS_H}
            className="absolute inset-0"
            aria-hidden="true"
          >
            <path
              d={ROAD_PATH}
              fill="none"
              stroke="#d6d3d1"
              strokeWidth="10"
              strokeLinecap="round"
              opacity="0.6"
            />
            <path
              id="journey-path"
              d={ROAD_PATH}
              fill="none"
              stroke="#b45309"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="8 12"
            />
          </svg>

          <nav role="list" aria-label="Journey timeline" className="absolute inset-0">
            {roadmapNodes.map((node, idx) => (
              <JourneyNode key={node.id} {...node} animationDelay={idx * 100} />
            ))}
          </nav>

          {hiddenCount > 0 && (
            <div className="absolute bottom-4 right-4 z-10">
              <button
                type="button"
                onClick={() => setIsFullJourneyOpen(true)}
                className="rounded-full bg-white/90 px-4 py-2 text-xs font-semibold text-stone-700 shadow-sm transition-colors hover:bg-white"
                aria-label="Open full journey"
              >
                View Full Journey (+{hiddenCount})
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="md:hidden">
        <JourneyTimeline nodes={roadmapNodes} />

        {hiddenCount > 0 && (
          <div className="px-4 pb-4">
            <button
              type="button"
              onClick={() => setIsFullJourneyOpen(true)}
              className="w-full rounded-full bg-stone-200 px-4 py-2 text-sm font-semibold text-stone-700"
              aria-label="Open full journey"
            >
              View Full Journey (+{hiddenCount})
            </button>
          </div>
        )}
      </div>

      <FullJourneyPanel
        isOpen={isFullJourneyOpen}
        onClose={() => setIsFullJourneyOpen(false)}
        nodes={entries}
      />
    </section>
  );
}