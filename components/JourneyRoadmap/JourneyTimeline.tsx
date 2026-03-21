import React, { useMemo } from 'react';
import { VisitBadge } from './VisitBadge';
import type { JourneyEntry } from '@/app/types/JourneyNode';

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

interface JourneyTimelineProps {
  nodes: JourneyEntry[];
}

function TimelineItem({ node, isLast }: { node: JourneyEntry; isLast: boolean }) {
  const formattedDate = useMemo(() => formatDate(node.visitedAt), [node.visitedAt]);

  return (
    <li
      className="timeline-item flex gap-4"
      style={{ animationDelay: `${node.visitNumber * 100}ms`, animationFillMode: 'both' }}
      aria-label={`Visit ${node.visitNumber}: ${node.countryName}, visited ${formattedDate}`}
    >
      <div className="flex flex-col items-center">
        <div
          className={`relative flex h-[64px] w-[64px] flex-shrink-0 items-center justify-center rounded-full border-4 bg-white shadow-md ${
            node.isRecent
              ? 'border-green-400 ring-4 ring-green-300 ring-offset-2'
              : 'border-amber-700'
          }`}
        >
          {node.flagUrl ? (
        <img
          src={node.flagUrl}
          alt={`${node.countryName} flag`}
          className="h-[50px] w-[50px] rounded-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="h-[50px] w-[50px] rounded-full bg-stone-300 flex items-center justify-center text-xs text-stone-600">
          ?
        </div>
      )}
          <VisitBadge number={node.visitNumber} isRecent={node.isRecent} />
        </div>

        {!isLast && <div className="mt-2 min-h-[32px] w-[2px] flex-1 bg-stone-300" aria-hidden="true" />}
      </div>

      <div className="pt-2 pb-6">
        <p className="text-base font-bold leading-tight text-stone-900">{node.countryName}</p>
        <p className="mt-1 text-xs text-stone-500">{formattedDate}</p>

        {node.isRecent && (
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
            Current visit
          </span>
        )}
      </div>
    </li>
  );
}

export function JourneyTimeline({ nodes }: JourneyTimelineProps) {
  return (
    <ol className="flex flex-col px-4 py-2" role="list" aria-label="Journey timeline">
      {nodes.map((node, idx) => (
        <TimelineItem key={node.id} node={node} isLast={idx === nodes.length - 1} />
      ))}
    </ol>
  );
}