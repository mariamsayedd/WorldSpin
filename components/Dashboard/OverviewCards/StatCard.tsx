import type { ReactNode } from 'react';

type StatCardProps = {
  icon: string;
  title: string;
  children: ReactNode;
  className?: string;
};

export function StatCard({ icon, title, children, className = '' }: StatCardProps) {
  return (
    <article
      className={`rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-all hover:bg-white/10 ${className}`}
    >
      <div className="mb-4 flex items-center gap-2">
        <span className="text-2xl" aria-hidden>
          {icon}
        </span>
        <h3 className="text-sm font-semibold uppercase tracking-wider text-white/60">{title}</h3>
      </div>
      {children}
    </article>
  );
}
