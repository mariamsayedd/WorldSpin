// components/StarField.tsx
import { useMemo } from 'react';

function pseudo(seed: number) {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

type StarFieldProps = {
  count?: number;
};

export default function StarField({ count = 130 }: StarFieldProps) {
  const stars = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: pseudo(i * 3) * 100,
      y: pseudo(i * 3 + 1) * 100,
      size: pseudo(i * 3 + 2) * 1.8 + 0.4,
      opacity: pseudo(i * 7 + 5) * 0.55 + 0.08,
    }));
  }, [count]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {stars.map((star, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
            opacity: star.opacity,
          }}
        />
      ))}
    </div>
  );
}