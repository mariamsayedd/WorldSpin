'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'worldspin-visited';

export interface VisitedCountry {
  code: string;
  visitedAt: Date;
}

export function useVisitedCountries() {
  const [visitedCountries, setVisitedCountries] = useState<VisitedCountry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed: unknown = JSON.parse(saved);

          if (Array.isArray(parsed)) {
            const withDates = parsed
              .filter(
                (item): item is { code: string; visitedAt: string } =>
                  typeof item === 'object' &&
                  item !== null &&
                  'code' in item &&
                  'visitedAt' in item &&
                  typeof (item as { code?: unknown }).code === 'string' &&
                  typeof (item as { visitedAt?: unknown }).visitedAt === 'string'
              )
              .map((item) => ({
                code: item.code,
                visitedAt: new Date(item.visitedAt),
              }));

            setVisitedCountries(withDates);
          }
        } catch (error) {
          console.error('Failed to load visited countries:', error);
        }
      }
    }

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded && typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(visitedCountries));
    }
  }, [visitedCountries, isLoaded]);

  const markAsVisited = (countryCode: string) => {
    setVisitedCountries((prev) => {
      if (prev.some((c) => c.code === countryCode)) return prev;

      return [
        ...prev,
        {
          code: countryCode,
          visitedAt: new Date(),
        },
      ];
    });
  };

  const isVisited = (countryCode: string): boolean => {
    return visitedCountries.some((c) => c.code === countryCode);
  };

  const unmarkVisited = (countryCode: string) => {
    setVisitedCountries((prev) => prev.filter((c) => c.code !== countryCode));
  };

  const clearAll = () => {
    if (typeof window === 'undefined') return;

    if (window.confirm('Are you sure you want to reset all progress?')) {
      setVisitedCountries([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const visited = visitedCountries.map((c) => c.code);

  return {
    visited,
    visitedCountries,
    visitedCount: visitedCountries.length,
    markAsVisited,
    isVisited,
    unmarkVisited,
    clearAll,
  };
}