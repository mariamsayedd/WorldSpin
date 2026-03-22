'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Globe2, BookOpen, Brain, BarChart3 } from 'lucide-react';

// ─── Nav items config ─────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: 'explore',  path: '/',          label: 'Explore',  Icon: Globe2,    color: '#60A5FA' },
  { id: 'passport', path: '/passport',  label: 'Passport', Icon: BookOpen,  color: '#A78BFA' },
  { id: 'quiz',     path: '/quiz',      label: 'Quiz',     Icon: Brain,     color: '#F59E0B' },
  { id: 'stats',    path: '/dashboard', label: 'Dashboard',    Icon: BarChart3, color: '#34D399' },
] as const;

// ─── Navigation Component ─────────────────────────────────────────────────────
export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();

  const activeId =
    NAV_ITEMS.find(item =>
      item.path === '/' ? pathname === '/' : pathname.startsWith(item.path)
    )?.id ?? 'explore';

  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2"
    >
      {/* Outer pill */}
      <div
        className="flex items-center gap-0.5 p-1.5"
        style={{
          background: 'rgba(8, 14, 30, 0.82)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 24,
          boxShadow:
            '0 8px 32px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.05) inset',
        }}
      >
        {NAV_ITEMS.map(({ id, path, label, Icon, color }) => {
          const isActive = activeId === id;

          return (
            <button
              key={id}
              onClick={() => router.push(path)}
              className="relative flex items-center gap-2 rounded-2xl outline-none focus-visible:ring-2"
              style={{
                padding: isActive ? '9px 18px' : '9px 14px',
                background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                boxShadow: isActive
                  ? '0 1px 0 rgba(255,255,255,0.08) inset, 0 2px 8px rgba(0,0,0,0.2)'
                  : 'none',
                border: isActive
                  ? '1px solid rgba(255,255,255,0.1)'
                  : '1px solid transparent',
                color: isActive ? '#F0F6FF' : 'rgba(160,185,230,0.45)',
                transition: 'all 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
            >
              {/* Icon */}
              <Icon
                size={16}
                strokeWidth={isActive ? 2.2 : 1.8}
                style={{
                  color: isActive ? color : 'rgba(150,175,225,0.45)',
                  transition: 'color 0.2s ease',
                }}
              />

              {/* Desktop label */}
              <span
                className="hidden sm:block"
                style={{
                  fontSize: 13,
                  fontWeight: isActive ? 700 : 500,
                  fontFamily: 'Nunito, system-ui, sans-serif',
                  whiteSpace: 'nowrap',
                  maxWidth: isActive ? 80 : 0,
                  overflow: 'hidden',
                  opacity: isActive ? 1 : 0,
                  transition: 'max-width 0.25s ease, opacity 0.2s ease',
                }}
              >
                {label}
              </span>

              {/* Mobile label */}
              <span
                className="sm:hidden"
                style={{
                  fontSize: 10,
                  fontWeight: isActive ? 700 : 500,
                  fontFamily: 'Nunito, system-ui, sans-serif',
                  color: isActive
                    ? '#F0F6FF'
                    : 'rgba(150,175,225,0.4)',
                  marginTop: 1,
                }}
              >
                {label}
              </span>

              {/* Active dot */}
              {isActive && (
                <span
                  className="absolute"
                  style={{
                    bottom: 3,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 3,
                    height: 3,
                    borderRadius: '50%',
                    background: color,
                    opacity: 0.8,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}