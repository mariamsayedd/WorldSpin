import { Globe2 } from 'lucide-react';

type DiscoveryCounterProps = {
  visited: number;
  total?: number;
  className?: string;
};

export default function DiscoveryCounter({
  visited,
  total = 195,
  className = '',
}: DiscoveryCounterProps) {
  const safeTotal = total > 0 ? total : 1;
  const pct = Math.round((visited / safeTotal) * 100);
  const circumference = 2 * Math.PI * 13;
  const dashOffset = circumference * (1 - pct / 100);

  return (
    <div
      className={`flex items-center gap-2.5 rounded-2xl px-4 py-2.5 ${className}`}
      style={{
        background: 'rgba(255,255,255,0.08)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.12)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.22)',
      }}
    >
      <div
        className="flex h-7 w-7 items-center justify-center rounded-full"
        style={{ background: 'rgba(52, 211, 153, 0.15)' }}
      >
        <Globe2 size={14} strokeWidth={2.2} style={{ color: '#34D399' }} />
      </div>

      <div>
        <div
          style={{
            fontSize: 10,
            color: 'rgba(200,220,255,0.5)',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            fontFamily: 'Nunito, system-ui, sans-serif',
          }}
        >
          Discovered
        </div>

        <div
          className="flex items-baseline gap-1"
          style={{ fontFamily: 'Nunito, system-ui, sans-serif' }}
        >
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: '#F0F6FF',
              lineHeight: 1.2,
            }}
          >
            {visited}
          </span>
          <span
            style={{
              fontSize: 12,
              color: 'rgba(200,220,255,0.4)',
              lineHeight: 1.2,
            }}
          >
            / {total}
          </span>
        </div>
      </div>

      <div
        className="relative flex items-center justify-center"
        style={{ width: 32, height: 32 }}
        aria-label={`${pct}% discovered`}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          style={{ transform: 'rotate(-90deg)' }}
          aria-hidden="true"
        >
          <circle
            cx="16"
            cy="16"
            r="13"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="2.5"
          />
          <circle
            cx="16"
            cy="16"
            r="13"
            fill="none"
            stroke="#34D399"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={`${dashOffset}`}
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>

        <span
          className="absolute"
          style={{
            fontSize: 8,
            fontWeight: 700,
            color: '#34D399',
            lineHeight: 1,
            fontFamily: 'Nunito, system-ui, sans-serif',
          }}
        >
          {pct}%
        </span>
      </div>
    </div>
  );
}