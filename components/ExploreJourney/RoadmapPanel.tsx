import { X, MapPin } from 'lucide-react';
import type { JourneyEntry } from './types';

const PANEL_WIDTH = 280;
const HEADER_OFFSET = 88;

type RoadmapPanelProps = {
  isOpen: boolean;
  entries: JourneyEntry[];
  onClose: () => void;
};

function formatVisitDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

function PanelTimelineItem({
  entry,
  isLast,
}: {
  entry: JourneyEntry;
  isLast: boolean;
}) {
  return (
    <li className="flex gap-3">
      <div className="flex flex-shrink-0 flex-col items-center">
        <div
          className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full"
          style={{
            background: entry.isRecent
              ? 'rgba(52, 211, 153, 0.12)'
              : 'rgba(255,255,255,0.06)',
            border: entry.isRecent
              ? '2px solid rgba(52, 211, 153, 0.4)'
              : '2px solid rgba(255,255,255,0.1)',
            boxShadow: entry.isRecent ? '0 0 12px rgba(52,211,153,0.2)' : 'none',
          }}
        >
          {entry.flagUrl ? (
            <img
              src={entry.flagUrl}
              alt={`${entry.countryName} flag`}
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <div
              className="flex items-center justify-center rounded-full bg-white/10 text-[10px] text-white/60"
              style={{ width: 28, height: 28 }}
            >
              ?
            </div>
          )}

          <div
            className="absolute flex items-center justify-center rounded-full"
            style={{
              width: 16,
              height: 16,
              top: -4,
              right: -4,
              background: entry.isRecent ? '#34D399' : '#FBBF24',
              border: '1.5px solid rgba(10,20,40,0.9)',
              fontSize: 8,
              fontWeight: 700,
              color: '#fff',
              fontFamily: 'Nunito, system-ui, sans-serif',
            }}
          >
            {entry.visitNumber}
          </div>
        </div>

        {!isLast && (
          <div
            className="mt-1 flex-1"
            style={{ width: 1, minHeight: 16, background: 'rgba(255,255,255,0.08)' }}
          />
        )}
      </div>

      <div className={`pt-1.5 ${isLast ? 'pb-2' : 'pb-4'}`}>
        <p
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: entry.isRecent ? '#34D399' : '#D8EEFF',
            fontFamily: 'Nunito, system-ui, sans-serif',
            lineHeight: 1.3,
          }}
        >
          {entry.countryName}
        </p>

        <p
          style={{
            fontSize: 11,
            color: 'rgba(160,200,255,0.45)',
            marginTop: 2,
            fontFamily: 'Nunito, system-ui, sans-serif',
          }}
        >
          {formatVisitDate(entry.visitedAt)}
        </p>

        {entry.isRecent && (
          <div
            className="mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5"
            style={{
              background: 'rgba(52, 211, 153, 0.12)',
              border: '1px solid rgba(52, 211, 153, 0.25)',
            }}
          >
            <span
              className="inline-block animate-pulse rounded-full"
              style={{ width: 5, height: 5, background: '#34D399' }}
            />
            <span
              style={{
                fontSize: 10,
                color: '#34D399',
                fontWeight: 600,
                fontFamily: 'Nunito, system-ui, sans-serif',
              }}
            >
              Current visit
            </span>
          </div>
        )}
      </div>
    </li>
  );
}

export default function RoadmapPanel({
  isOpen,
  entries,
  onClose,
}: RoadmapPanelProps) {
  return (
    <>
      <aside
        className="absolute right-0 bottom-0 z-30 hidden flex-col overflow-hidden md:flex"
        style={{
          top: HEADER_OFFSET,
          width: isOpen ? PANEL_WIDTH : 0,
          transition: 'width 0.4s cubic-bezier(0.32, 0.72, 0, 1)',
        }}
        aria-label="Journey roadmap"
        aria-expanded={isOpen}
      >
        <div
          className="glass flex h-full flex-col"
          style={{
            width: PANEL_WIDTH,
            borderLeft: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 0,
          }}
        >
          <div
            className="flex flex-shrink-0 items-center justify-between px-4 pt-5 pb-3"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div>
              <p
                style={{
                  fontSize: 11,
                  color: 'rgba(160,200,255,0.45)',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  fontFamily: 'Nunito, system-ui, sans-serif',
                }}
              >
                My Journey
              </p>
              <h3
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: '#E8F4FF',
                  marginTop: 1,
                  fontFamily: 'Nunito, system-ui, sans-serif',
                }}
              >
                {entries.length} countries visited
              </h3>
            </div>

            <button
              onClick={onClose}
              className="flex items-center justify-center rounded-xl transition-all"
              style={{
                width: 30,
                height: 30,
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'rgba(180,210,255,0.5)',
              }}
              aria-label="Close journey panel"
            >
              <X size={14} strokeWidth={2.2} />
            </button>
          </div>

          <div className="ws-scrollbar flex-1 overflow-y-auto px-4 py-4">
            <ol className="flex flex-col" role="list" aria-label="Journey timeline">
              {entries.map((entry, i) => (
                <PanelTimelineItem
                  key={entry.id}
                  entry={entry}
                  isLast={i === entries.length - 1}
                />
              ))}
            </ol>

            <div
              className="mt-4 flex items-center gap-2 rounded-2xl px-3 py-2.5"
              style={{
                background: 'rgba(96,165,250,0.07)',
                border: '1px solid rgba(96,165,250,0.12)',
              }}
            >
              <MapPin size={12} style={{ color: 'rgba(96,165,250,0.6)', flexShrink: 0 }} />
              <p
                style={{
                  fontSize: 11,
                  color: 'rgba(150,190,255,0.55)',
                  fontFamily: 'Nunito, system-ui, sans-serif',
                  lineHeight: 1.45,
                }}
              >
                Click any country on the globe to explore and mark as visited.
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div
        className="fixed inset-0 z-40 md:hidden"
        style={{
          pointerEvents: isOpen ? 'auto' : 'none',
          opacity: isOpen ? 1 : 0,
          transition: 'opacity 0.3s ease',
        }}
      >
        <div
          className="absolute inset-0"
          style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={onClose}
        />

        <div
          className="glass-dark ws-slide-up absolute right-0 bottom-0 left-0 flex flex-col rounded-t-3xl"
          style={{
            maxHeight: '70vh',
            transform: isOpen ? 'translateY(0)' : 'translateY(100%)',
            transition: 'transform 0.42s cubic-bezier(0.32, 0.72, 0, 1)',
          }}
        >
          <div className="flex justify-center pt-3 pb-2">
            <div
              className="rounded-full"
              style={{ width: 36, height: 4, background: 'rgba(255,255,255,0.2)' }}
            />
          </div>

          <div
            className="flex items-center justify-between px-5 pb-3"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
          >
            <div>
              <p
                style={{
                  fontSize: 11,
                  color: 'rgba(160,200,255,0.45)',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  fontFamily: 'Nunito, system-ui, sans-serif',
                }}
              >
                My Journey
              </p>
              <h3
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: '#E8F4FF',
                  fontFamily: 'Nunito, system-ui, sans-serif',
                }}
              >
                {entries.length} countries visited
              </h3>
            </div>

            <button
              onClick={onClose}
              aria-label="Close journey panel"
              style={{
                color: 'rgba(180,210,255,0.5)',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12,
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={15} strokeWidth={2.2} />
            </button>
          </div>

          <div className="ws-scrollbar flex-1 overflow-y-auto px-5 py-4">
            <ol className="flex flex-col" role="list" aria-label="Journey timeline">
              {entries.map((entry, i) => (
                <PanelTimelineItem
                  key={entry.id}
                  entry={entry}
                  isLast={i === entries.length - 1}
                />
              ))}
            </ol>
          </div>
        </div>
      </div>
    </>
  );
}