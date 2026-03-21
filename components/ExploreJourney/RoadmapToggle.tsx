import { ChevronRight, MapPin } from 'lucide-react';

const PANEL_WIDTH = 280;
const HEADER_OFFSET = 88;

type RoadmapToggleProps = {
  isOpen: boolean;
  count: number;
  onClick: () => void;
};

export default function RoadmapToggle({
  isOpen,
  count,
  onClick,
}: RoadmapToggleProps) {
  return (
    <button
      onClick={onClick}
      className="ws-slide-right absolute z-20 hidden flex-col items-center justify-center gap-1.5 transition-all md:flex"
      style={{
        top: HEADER_OFFSET,
        right: isOpen ? PANEL_WIDTH : 0,
        transition: 'right 0.4s cubic-bezier(0.32, 0.72, 0, 1)',
        background: 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRight: isOpen ? '1px solid rgba(255,255,255,0.1)' : 'none',
        borderRadius: '14px 0 0 14px',
        padding: '12px 8px',
        width: 38,
      }}
      aria-label={isOpen ? 'Close journey panel' : 'Open journey panel'}
    >
      <MapPin size={14} style={{ color: 'rgba(160,200,255,0.7)' }} />

      <span
        style={{
          fontSize: 9,
          fontWeight: 700,
          color: 'rgba(160,200,255,0.55)',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          fontFamily: 'Nunito, system-ui, sans-serif',
          writingMode: 'vertical-rl',
          textOrientation: 'mixed',
        }}
      >
        Journey
      </span>

      <div
        className="flex items-center justify-center rounded-full"
        style={{
          width: 18,
          height: 18,
          background: 'rgba(52, 211, 153, 0.85)',
          fontSize: 9,
          fontWeight: 700,
          color: '#fff',
          fontFamily: 'Nunito, system-ui, sans-serif',
        }}
      >
        {count}
      </div>

      <ChevronRight
        size={12}
        style={{
          color: 'rgba(160,200,255,0.4)',
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.3s ease',
        }}
      />
    </button>
  );
}