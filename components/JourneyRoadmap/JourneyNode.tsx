import React, { useMemo } from 'react';
import { VisitBadge } from './VisitBadge';
import type { JourneyRoadmapNode } from '@/app/types/JourneyNode';

const FLAG_SIZE = 72;
const CONNECTOR_HEIGHT = 40;

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

interface JourneyNodeProps extends JourneyRoadmapNode {
  animationDelay?: number;
}

export const JourneyNode = React.memo(
  ({
    countryName,
    flagUrl,
    visitedAt,
    position,
    visitNumber,
    isRecent,
    animationDelay = 0,
  }: JourneyNodeProps) => {
    const formattedDate = useMemo(() => formatDate(visitedAt), [visitedAt]);

    return (
      <div
        className="journey-node-item absolute flex cursor-pointer flex-col items-center group"
        style={{
          left: position.x,
          top: position.y - FLAG_SIZE - CONNECTOR_HEIGHT,
          transform: 'translateX(-50%)',
          animationDelay: `${animationDelay}ms`,
          animationFillMode: 'both',
        }}
        role="listitem"
        aria-label={`Visit ${visitNumber}: ${countryName}, visited ${formattedDate}`}
        tabIndex={0}
      >
        <div
          className={`relative flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 bg-white shadow-lg transition-all duration-200 group-hover:scale-105 group-hover:shadow-xl focus-within:scale-105 ${
            isRecent
              ? 'border-green-400 ring-4 ring-green-300 ring-offset-2'
              : 'border-amber-700'
          }`}
        >
        {flagUrl ? (
        <img
            src={flagUrl}
            alt={`${countryName} flag`}
            className="h-[50px] w-[50px] rounded-full object-cover"
            loading="lazy"
        />
        ) : (
        <div className="h-[50px] w-[50px] rounded-full bg-stone-300 flex items-center justify-center text-xs text-stone-600">
            ?
        </div>
        )}
          <VisitBadge number={visitNumber} isRecent={isRecent} />
        </div>

        <div className="h-[40px] w-[2px] bg-amber-700" aria-hidden="true" />

        <div
          className="-mt-[3px] h-3 w-3 rounded-full border-2 border-stone-100 bg-amber-700 shadow-sm"
          aria-hidden="true"
        />

        <div className="mt-2 text-center">
          <p className="whitespace-nowrap text-sm font-semibold leading-tight text-stone-900">
            {countryName}
          </p>
          <p className="mt-0.5 text-xs leading-tight text-stone-600">{formattedDate}</p>
        </div>
      </div>
    );
  }
);

JourneyNode.displayName = 'JourneyNode';