'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'worldspin-visited';

export function useVisitedCountries() {
  const [visited, setVisited] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed: unknown = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setVisited(parsed.filter((code): code is string => typeof code === 'string'));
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify(visited));
    }
  }, [visited, isLoaded]);

  const markAsVisited = (countryCode: string) => {
    setVisited((prev) => (prev.includes(countryCode) ? prev : [...prev, countryCode]));
  };

  const isVisited = (countryCode: string): boolean => visited.includes(countryCode);

  const unmarkVisited = (countryCode: string) => {
    setVisited((prev) => prev.filter((code) => code !== countryCode));
  };

  const clearAll = () => {
    if (typeof window === 'undefined') return;
    if (window.confirm('Are you sure you want to reset all progress?')) {
      setVisited([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  return {
    visited,
    visitedCount: visited.length,
    markAsVisited,
    isVisited,
    unmarkVisited,
    clearAll,
  };
}
