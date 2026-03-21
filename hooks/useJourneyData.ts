'use client';

import { useMemo } from 'react';
import type { CountryData } from '@/lib/data';
import type { VisitedCountry } from './useVisitedCountries';
import type { JourneyEntry } from '@/app/types/JourneyNode';
import {
  transformToJourneyEntries,
  calculateContinentCount,
  createCountryLookup,
} from '@/lib/journey-utils';

interface UseJourneyDataParams {
  visitedCountries: VisitedCountry[];
  allCountries: CountryData[];
}

interface JourneyData {
  entries: JourneyEntry[];
  continentCount: number;
  countriesByCode: Map<string, CountryData>;
}

/**
 * Hook to compute journey-related data
 * Memoizes expensive transformations
 */
export function useJourneyData({
  visitedCountries,
  allCountries,
}: UseJourneyDataParams): JourneyData {
  // Create lookup map (memoized)
  const countriesByCode = useMemo(
    () => createCountryLookup(allCountries),
    [allCountries]
  );

  // Transform to journey entries (memoized)
  const entries = useMemo(
    () => transformToJourneyEntries(visitedCountries, countriesByCode),
    [visitedCountries, countriesByCode]
  );

  // Calculate continent count (memoized)
  const continentCount = useMemo(
    () => calculateContinentCount(visitedCountries, countriesByCode),
    [visitedCountries, countriesByCode]
  );

  return {
    entries,
    continentCount,
    countriesByCode,
  };
}