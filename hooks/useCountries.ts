'use client';

import { useEffect, useState } from 'react';
import type { CountryData } from '@/lib/data';
import { fetchCountries } from '@/lib/data';
 
interface UseCountriesReturn {
  countries: CountryData[];
  isLoading: boolean;
  error: Error | null;
}

/**
 * Hook to fetch and manage country data
 */
export function useCountries(): UseCountriesReturn {
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadCountries = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await fetchCountries();
        
        if (!cancelled) {
          setCountries(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err : new Error('Failed to fetch countries'));
          console.error('Failed to fetch countries:', err);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadCountries();

    return () => {
      cancelled = true;
    };
  }, []);

  return { countries, isLoading, error };
}