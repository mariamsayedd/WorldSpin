import React from 'react';

interface VisitBadgeProps {
  number: number;
  isRecent?: boolean;
}

export const VisitBadge = React.memo(({ number, isRecent }: VisitBadgeProps) => {
  return (
    <div
      className={`absolute -top-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white shadow-sm ${
        isRecent ? 'bg-green-400' : 'bg-yellow-400'
      }`}
      aria-label={`Visit number ${number}`}
    >
      <span className="text-xs font-bold leading-none text-white">{number}</span>
    </div>
  );
});

VisitBadge.displayName = 'VisitBadge';